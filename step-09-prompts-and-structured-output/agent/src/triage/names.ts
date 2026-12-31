// Shared by the scripts here and by the portal, so nothing in this folder may need Node.
export const PROPOSE = "propose_ready_to_pay";
// The worker hands in its decisions with this tool. It ends the task.
export const SUBMIT = "submit_triage";
// How many papers one task has. Small, because the free plan allows 8,000 tokens a minute.
export const PAGE_SIZE = 3;
export const REQUEST_DEADLINE_SECONDS = 60;
