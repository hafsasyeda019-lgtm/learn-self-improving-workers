# Changelog of the worker's instructions

`instructions.md` is what the worker gets. Each version that was tried is also in `versions/`. A change is kept only
when `npm run eval:compare` (in `evals/`) shows that something got better and nothing got worse.

## Version 1, 31 December 2026

- Moved out of `agent.yaml`, and shortened from 42 lines to 32.
- The answer goes in through `submit_triage`, with the order and the lines as evidence.
- New reason code: `unclear_item`.
- First look with the real model, 1 run of 2 cases: KF-1023 was first called `not_on_order`, LT-1023 was right. Our code
  check corrected KF-1023. The full set is not run yet.

## Version 2, 31 December 2026: a trial, not used yet

- Failure it is for: KF-1023. The bill says `SALT`, and the worker's first answer was `not_on_order`.
- The one change: a rule of its own under "Always". An item with only a part of its name is `unclear_item`, not
  `not_on_order`. The short note about it in the list of codes is gone, so the rule is said once.
- Result: `npm run eval:compare` has started. Version 1 has 6 of 44 answers, version 2 has none yet, so there is no
  conclusion.
