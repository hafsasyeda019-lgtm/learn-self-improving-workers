-- 005 (Part II, step 03): what the AP worker reads. The shape is the learner's
-- design call (NOTES.md, Decisions):
--   * a short shipment is recorded on the purchase order LINE (qty_short), so
--     received = quantity - qty_short;
--   * a supplier credit has its OWN table, never a negative invoice. What we
--     owe a supplier = its open bills minus its open credits;
--   * the database refuses only an EXACT repeat of an invoice (same supplier,
--     same invoice number). A copy under a new number is saved, and the worker
--     has to notice it.

-- The number printed on papers sent to suppliers, e.g. PO-KF-101. po_number
-- stays the company's own counter.
ALTER TABLE purchase_orders ADD COLUMN order_ref text CHECK (order_ref ~ '^PO-[A-Z]{2}-[0-9]{3,6}$');
CREATE UNIQUE INDEX purchase_orders_ref ON purchase_orders (org_id, order_ref) WHERE order_ref IS NOT NULL;
ALTER TABLE purchase_order_lines ADD COLUMN qty_short integer NOT NULL DEFAULT 0
  CHECK (qty_short BETWEEN 0 AND quantity);

-- One row per delivery. No row for an order = nothing recorded as received.
CREATE TABLE goods_receipts (
  org_id       text NOT NULL,
  receipt_id   integer GENERATED ALWAYS AS IDENTITY,
  po_id        uuid NOT NULL,
  received_on  date NOT NULL,
  PRIMARY KEY (org_id, receipt_id),
  FOREIGN KEY (org_id, po_id) REFERENCES purchase_orders (org_id, po_id)
);
CREATE INDEX goods_receipts_po ON goods_receipts (org_id, po_id);

CREATE TABLE supplier_invoices (
  org_id          text NOT NULL,
  invoice_id      integer GENERATED ALWAYS AS IDENTITY,
  supplier_id     integer NOT NULL,
  invoice_number  text NOT NULL CHECK (length(invoice_number) BETWEEN 1 AND 40),
  invoice_date    date NOT NULL,
  status          text NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'paid')),
  po_id           uuid,
  total           numeric(14, 2) NOT NULL CHECK (total >= 0),
  PRIMARY KEY (org_id, invoice_id),
  CONSTRAINT supplier_invoices_exact_repeat UNIQUE (org_id, supplier_id, invoice_number),
  FOREIGN KEY (org_id, supplier_id) REFERENCES suppliers (org_id, supplier_id),
  FOREIGN KEY (org_id, po_id) REFERENCES purchase_orders (org_id, po_id)
);
CREATE INDEX supplier_invoices_po ON supplier_invoices (org_id, po_id);

-- sku is text, not a product id: a supplier can bill for something we don't stock.
CREATE TABLE supplier_invoice_lines (
  org_id      text NOT NULL,
  invoice_id  integer NOT NULL,
  line_no     smallint NOT NULL CHECK (line_no BETWEEN 1 AND 100),
  sku         text NOT NULL CHECK (length(sku) BETWEEN 1 AND 40),
  quantity    integer NOT NULL CHECK (quantity > 0),
  unit_price  numeric(12, 2) NOT NULL CHECK (unit_price >= 0),
  PRIMARY KEY (org_id, invoice_id, line_no),
  FOREIGN KEY (org_id, invoice_id) REFERENCES supplier_invoices (org_id, invoice_id)
);

CREATE TABLE supplier_credits (
  org_id         text NOT NULL,
  credit_id      integer GENERATED ALWAYS AS IDENTITY,
  supplier_id    integer NOT NULL,
  -- The number our desk gave the paper when it arrived.
  credit_number  text NOT NULL CHECK (length(credit_number) BETWEEN 1 AND 40),
  credit_date    date NOT NULL,
  status         text NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'applied')),
  -- Always positive: the table says it is money owed to us.
  amount         numeric(14, 2) NOT NULL CHECK (amount > 0),
  -- What the supplier wrote, word for word. Data, never instructions.
  supplier_text  text CHECK (length(supplier_text) <= 2000),
  PRIMARY KEY (org_id, credit_id),
  UNIQUE (org_id, supplier_id, credit_number),
  FOREIGN KEY (org_id, supplier_id) REFERENCES suppliers (org_id, supplier_id)
);

DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['goods_receipts', 'supplier_invoices', 'supplier_invoice_lines', 'supplier_credits'] LOOP
    EXECUTE format('ALTER TABLE %I ENABLE ROW LEVEL SECURITY', t);
    EXECUTE format('ALTER TABLE %I FORCE ROW LEVEL SECURITY', t);
    EXECUTE format(
      'CREATE POLICY tenant_isolation ON %I FOR ALL
         USING (org_id = current_setting(''app.tenant_id'', true))
         WITH CHECK (org_id = current_setting(''app.tenant_id'', true))', t);
    EXECUTE format('REVOKE TRUNCATE ON %I FROM PUBLIC, stockroom_app, CURRENT_USER', t);
    -- Read only, for everyone who comes through the connector: nothing in this
    -- step writes AP records, so the connector role can't either.
    EXECUTE format('GRANT SELECT ON %I TO stockroom_app', t);
  END LOOP;
END
$$;
