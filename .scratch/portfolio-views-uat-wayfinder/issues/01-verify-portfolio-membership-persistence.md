Type: research
Status: resolved

## Question

Is the reported loss of dynamic-filter memberships after refresh/save a real persistence defect, an expected consequence of the current dynamic/manual membership model, or a test-flow issue?

Trace the Hunter Booth scenario end to end:

- create and save a portfolio with 18 dynamically selected engagements;
- add four manual engagements;
- add three further engagements from Search Results;
- refresh and reopen the portfolio;
- edit the dynamic filter and save again.

Identify which membership sets are persisted at each step, whether duplicate dynamic filters can be created, and whether the UI is displaying stale, empty, or duplicate filter state. Record the smallest reproducible cause before proposing any UI change.

## Answer

This is a real persistence gap in the local mock, not an expected consequence of the hybrid membership model.

- Dynamic rules, manual additions, and exclusions live only in in-memory `modalState`; Save does not serialize them to `portfolios`, localStorage, or Supabase.
- Refresh persistence covers only the selected view, portfolio name, and tab.
- Reopening Edit reconstructs a hard-coded hybrid example instead of loading the saved membership state.
- Duplicate dynamic filters can be added. Effective engagement codes are deduplicated, but duplicate rule cards still render.
- The exact Hunter Booth scenario cannot be reproduced locally because the mock dataset contains 13 engagements, not the reported 18 plus manual additions.
- The smallest reproducible case is: add any membership, save, refresh or reopen Edit, and observe that the membership is gone.

The local mock does not establish whether the Glaikit environment has the same production/API defect; that requires reproducing the scenario there.
