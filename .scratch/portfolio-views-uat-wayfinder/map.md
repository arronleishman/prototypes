## Destination

Produce a decision-ready specification for improving Portfolio Views after UAT, separating verified product defects from unfamiliarity with Dayshape conventions and unresolved product choices. No prototype implementation is part of this map.

## Notes

- This is a planning map only; do not change the mock or product behaviour while decisions remain open.
- Treat the tester feedback as evidence and hypotheses, not as automatic requirements.
- Preserve Dayshape conventions where they are intentional, especially Save placement, portfolio navigation, dynamic versus manual membership, and existing table interactions.
- Verify persistence and state-management claims against the current environment before proposing UI changes.
- Primary feedback source: Portfolio Views UAT observations supplied on 22 September 2026.

## Decisions so far

<!-- Closed tickets are added here only when their decision is resolved. -->

- [Verify portfolio membership persistence](issues/01-verify-portfolio-membership-persistence.md): The local mock loses dynamic and manual membership on save/refresh and permits duplicate rule cards; Glaikit production behaviour remains unverified.

## Not yet specified

- The intended mental model and screen hierarchy for viewing, editing, and analysing a portfolio.
- Whether manual additions and dynamic-filter membership should be shown as separate, inspectable groups.
- The canonical meaning and placement of Save, Add to Portfolio, Search Results, and Portfolio actions.
- The required scope of portfolio roll-up and engagement-level metrics.
- The accepted behaviour for relative-date dynamic portfolios.

## Out of scope

- Implementing fixes in the HTML mock or production application before the relevant decisions are resolved.
- Treating every tester preference as a required change without checking product conventions and the underlying state model.
- Redesigning unrelated Performance or Team Gantt functionality.
