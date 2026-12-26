# Step 06 notes: Three Identities and a Vault per Person

Resources:
Portal:
Model:
Route: On my own
Hours:

## Decisions

| Decision | Options I considered | Who decided | Why | What would change it |
| --- | --- | --- | --- | --- |
| How long a stored credential lives | A: 10 minutes. B: 30 minutes. For renewal: the clerk signs in again, or it renews by itself. | Me | I choose 10 minutes. If a token is stolen, the damage is smaller. The clerk signs in again to get a new one, because if it renewed by itself, a stolen token could keep doing damage. If the token runs out in the middle of a run, the run stops. | If 10 minutes is not enough to complete the work, or if repeated sign-ins make the clerk's work too difficult, I would reconsider my decision. |
