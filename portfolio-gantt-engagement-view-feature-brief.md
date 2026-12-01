# Portfolio Gantt — Engagement view

The Main Gantt lets users pivot from Resource view to Engagement view. The Portfolio Gantt (High Volume variant) does not have this today. This feature brings the existing Engagement view pivot to the Portfolio Gantt so that it works the same as the Main Gantt.

Engagement view is also where unassigned work is shown inline, under each engagement, as decided in the Unassigned Panel brief (hybrid layout). The pivot is therefore a prerequisite for the Unassigned Panel work. While Engagement view is on, the Unassigned panel control is disabled and the panel does not open.

The control and the view names say **Engagement**, not Job.

## Key information and reference material

### Stakeholder consultation

| Role | Name |
| --- | --- |
| Product owner | Steven Cote |
| Design | Arron |
| Engineering | TBC |

### Reference material

- Jira: [DEVO-30441](https://airtsdev.atlassian.net/browse/DEVO-30441) Portfolio View Team Gantt - Engagement View (existing ticket, expected to be broken down further by the feature lead), under epic DEVO-28688 Portfolio View, fix version 27.1.0
- Feature brief: [Unassigned Panel Portfolio Gantt](https://airtsdev.atlassian.net/wiki/spaces/DEV/pages/5842894860/Feature+Brief+Unassigned+Panel+Portfolio+Gantt)
- Main Gantt Engagement view pivot (existing behaviour, behind the `engagementViewPivot` Gantt feature flag)
- Internal Slack feedback thread on layout: consensus that Resource view suits the panel and Engagement view suits inline unassigned rows
- Design comparison: `portfolio-gantt-unassigned-comparison.html`

## Goals

### Key outcomes

- Users of the Portfolio Gantt can pivot between Resource view and Engagement view
- Engagement view on the Portfolio Gantt behaves the same as on the Main Gantt
- Inline unassigned rows are available in Engagement view, completing the hybrid layout
- The Unassigned panel is not also shown in Engagement view

### Success criteria

- The first time a user opens a portfolio, the Gantt is in Resource view. A later visit opens in the view they last used on that portfolio, once storage is confirmed
- A user can switch from Resource view to Engagement view and back on the Portfolio Gantt without losing their portfolio context
- Engagement view shows all jobs in the authorised job set (see below) with their bookings, matching Main Gantt behaviour
- Each engagement is grouped as on the Main Gantt: Assigned, then Unassigned, then Not available to assign
- Unassigned work is visible inline under each engagement in Engagement view
- In Engagement view the Unassigned control is disabled and the panel is not shown
- Creating a requirement in Engagement view expands that engagement and scrolls to the new row
- The pivot is easy to find (see Outstanding questions)

## Feature requirements

### Use cases

- An Engagement manager wants to see all work for an engagement, grouped by engagement rather than by person
- An Engagement manager wants to see unassigned requirements alongside the engagement they belong to
- A user wants to return to the previous view the next time they open the Portfolio Gantt

### Authorised job set

Engagement view shows the same set of jobs the Portfolio Gantt already shows in Resource view. It does not introduce a new way of selecting or loading jobs, and no new permission model.

The job set is defined by portfolio membership: the jobs in the portfolio (including dynamic portfolio jobs).

Jobs the user is not permitted to see are excluded, using the visibility protections already in place for the read-only Portfolio Gantt (the portfolio Gantt load filters the requested jobs through the portfolio job visibility service).

Within those jobs, visible and editable unit protections already built for the read-only Portfolio Gantt continue to apply: work in visible units is shown, and only editable-unit work can be changed (subject to the Unassigned Panel brief for unassigned work).

Engagement view must not widen access: a user sees the same jobs and the same booking detail in both views.

**[CONFIRM]** with engineering that the Engagement view code path uses this same already-filtered job set and does not re-load jobs by another route.

### In scope

- Pivot control to switch between Resource view and Engagement view on the Portfolio Gantt, matching Main Gantt functionality. It is the existing swap icon. The label is **Pivot to Engagement view**, or **Pivot to Resource view** when that view is on
- Pivot goes directly to Engagement view for all jobs in the authorised job set, with no load modal, as the portfolio jobs are already known
- Switching back to Resource view
- The first open of a portfolio is Resource view. After that, the last-used view is remembered (storage mechanism to be confirmed with engineering)
- Inline unassigned rows in Engagement view, in this order under each engagement: Assigned, Unassigned, Not available to assign
- The Unassigned panel control is disabled in Engagement view. The panel does not open. It is available again in Resource view, including the open or closed state it had before the pivot
- Creating a requirement in Engagement view expands that engagement and scrolls to the new row. An empty requirement stays until someone deletes it. A fully assigned requirement stays until Refresh, then it is removed
- Non-assignable grades stay visible. They sit under Not available to assign and carry a Not assignable tag. The Main Gantt unassigned panel hides them. This portfolio keeps them. **[CONFIRM]**

### Out of scope

- A "no organise by" option, which needs its own brief for unassigned work
- Moving bookings between jobs and assigning resources (not in v1 per the Unassigned Panel brief)
- The Unassigned panel in Resource view, including arranging that list by requirement so each row is named as the engagement (covered by the Unassigned Panel brief)
- Render performance at large portfolio sizes (a broader Gantt size decision is outstanding; performance testing is tracked separately under the Portfolio View epic)
- Heat map behaviour on named unassigned rows. The comparison prototype shows it once on the requirement header when arranged by requirement, and on the named row when arranged by engagement, including a person who is not on the team. That decision is tracked in the Unassigned Panel brief, and inline rows here should not ship on a different rule

## Key components of the feature

- **Pivot control:** the existing Main Gantt swap icon and behaviour, reused on the Portfolio Team toolbar. Labels are Pivot to Engagement view and Pivot to Resource view. It is disabled when there is nothing to show, as on the Main Gantt
- **Engagement view on Portfolio:** authorised portfolio jobs grouped as engagements, with Assigned, Unassigned, and Not available to assign, and bookings shown
- **Inline unassigned rows:** unassigned requirements shown under their engagement, with row actions and Edit mode as defined in the Unassigned Panel brief. Creating one scrolls to the new row
- **Unassigned control:** disabled for the whole time Engagement view is on
- **View persistence:** last-used view remembered. The first visit stays Resource view until a view has been chosen

## Risks and assumptions

- The Portfolio Gantt is read-only today, with many Main Gantt behaviours deliberately blocked. Engagement view code paths may touch blocked behaviours and need checking **[CONFIRM]**
- Large portfolios (for example 865 jobs and about 15k bookings) froze the page in testing. Engagement view may add load, and a broader decision on Gantt size is outstanding
- The Portfolio design is not fully up to date with proper Gantt behaviour. Design to confirm Engagement view designs. The prototype linked from DEVO-30441 predates the hybrid layout decision and the internal feedback. The current comparison is `portfolio-gantt-unassigned-comparison.html`
- **Assumption:** the existing `engagementViewPivot` flag and permissions apply, or an equivalent is used for the Portfolio Gantt **[CONFIRM]**
- **Assumption:** inline unassigned rows ship with this brief, not the Unassigned Panel brief. DEVO-30441 does not currently mention them, so the breakdown needs to include them
- **Assumption:** the existing visibility and unit protections give the correct job and booking access in Engagement view without new work **[CONFIRM]**

## Proposed solution

Reuse the Main Gantt pivot control and Engagement view logic on the Portfolio Gantt, over the portfolio's existing authorised job set. Skip the engagement load modal, loading all authorised portfolio jobs directly. Persist the last-used view, and keep Resource view as the first open. Add inline unassigned rows in Engagement view, under Assigned, Unassigned, and Not available to assign, using the behaviour defined in the Unassigned Panel brief. Disable the Unassigned panel control while Engagement view is on. After a requirement is created, scroll to that row.

## Outstanding questions

- **[OPEN]** Where is the last-used view stored (per portfolio or across all portfolios), and how does this relate to the persistence question in the Unassigned Panel brief? The first open is Resource view either way
- **[OPEN]** How do we make the pivot more discoverable? Feedback is that many users do not know it exists. The control in the comparison is the existing swap icon, not a labelled button
- **[OPEN]** Should Sort and Arrange-by be decoupled? The comparison shows them split. The first cut matches the Main Gantt, where they stay together. Splitting them would also need a Main Gantt change
- **[CONFIRM]** Does the existing feature flag and permission model apply on Portfolio?
- **[OPEN]** Pivot interactions: which Engagement view interactions apply on Portfolio? The starting position is that it works the way it does on the Main Gantt, then deviations are listed explicitly (for example where the read-only Portfolio guards must stay in place, and that the Unassigned control is disabled in this view). Engineering to identify the Main Gantt Engagement view behaviours that touch blocked Portfolio guards
- **[CONFIRM]** Non-assignable grades stay visible under Not available to assign, with a Not assignable tag. Confirm this against the Main Gantt Engagement view before build

## Key dates

| Milestone | Date |
| --- | --- |
| Design complete | TBC |
| Development start | TBC |
| Target release | TBC (DEVO-30441 fix version 27.1.0; Unassigned Panel targets 27.1) |

## Details to complete

| Item | Value |
| --- | --- |
| Customers | TBC |
| Jira epic | DEVO-28688 (Portfolio View) |
| Jira ticket | DEVO-30441 (to be broken down) |
| Design links | `portfolio-gantt-unassigned-comparison.html` |
| Release confirmation | TBC |
