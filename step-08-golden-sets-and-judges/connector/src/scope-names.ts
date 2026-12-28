// The three inventory scopes. Kept in a file with no imports, because
// auth-options.ts (which Better Auth's CLI loads) needs them too.
//
// A scope is what the APP may do (granted when the person clicks Allow); the
// role (staff or manager, from D1) is what the PERSON may do. Every tool
// checks both.
export const SCOPE_READ = "inventory:read"; // look at stock, suppliers and purchase orders
export const SCOPE_WRITE = "inventory:write"; // record stock, make purchase orders, confirm deliveries
export const SCOPE_ADMIN = "inventory:admin"; // run the stockroom: approvals, products, suppliers, imports, members

// Part II, step 03: the AP worker's only scope. It is NOT in INVENTORY_SCOPES,
// so no person's app is offered it, and it opens nothing but the four AP tools.
export const SCOPE_AP_READ = "ap:read";

export const INVENTORY_SCOPES = [SCOPE_READ, SCOPE_WRITE, SCOPE_ADMIN] as const;
