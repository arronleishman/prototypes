# Engagement Portfolio — Unassigned panel

Feature brief for the Portfolio Gantt Unassigned section. Target release **27.1**.

Stored 6 November 2026 from the brief Arron pasted. The Word original is `Downloads/Mob Feature Brief for Engagement Portfolio - Unassigned functionality.docx` (4 November).

Items marked **[OPEN]** are not decided and need further discussion.

## Summary

Add an Unassigned section to the Portfolio Gantt so Engagement Managers can create and curate resource requirements across every job in their portfolio, without opening each Job Edit page.

Today a Job Edit page shows requirements as inline Unassigned rows. The Main Gantt shows them in a separate Unassigned Panel built for Resource Managers to assign work. The Portfolio Gantt has no Unassigned section.

The feature is a hybrid: the Main Gantt panel’s navigation, with the Job Edit page’s curation actions and permissions.

## Key information

**Mob feature brief session, 4 November 2026:** Steven Cote (product), Matt Jenkins (engineering), Craig Ballantyne (product), Arron Leishman (design).

An earlier AI-assisted session (Steven Cote, Arron Leishman, Steven Blake) produced a Portfolio Gantt capability brief that specified inline Unassigned rows, like Job Edit. This brief replaces that for the Unassigned section.

A first attempt as a single “just make it work” ticket failed because of unconsidered intricacies. This brief exists to prevent that.

**Reference**

- Job Edit Gantt (inline Unassigned rows) and the Main Gantt Unassigned Panel are the two baselines.
- All three Gantts share one template and a permission layer keyed on `ganttType`. Portfolio has many hard-denied guards (`PORTFOLIO_GANTT_UNIMPLEMENTED_GUARDS`, DEVO-30408).
- Job Edit permissions exist per unassigned-booking action. The Portfolio guards are what would be lifted.
- The Unassigned panel renders synchronously on the client, so large loads degrade performance.
- Design, as of 6 November: the side-by-side is `portfolio-gantt-unassigned-comparison.html` in this folder. The brief names `portfolio-gantt-unassigned-comparison (2).html`. That second file is not in this folder. The designs are being run through internal stakeholders to validate the UI direction.

## Goals

Engagement Managers can create resource requirements for any job in their portfolio from the Portfolio Gantt. That covers more time on an existing resource and a net-new resource. They can curate that demand in one place: edit, clone, split, delete.

Requests route to Resource Managers through the Main Gantt Unassigned Panel, as they do today.

The layout and actions should be ready for later extensions (Resource Manager assignment from Portfolio, suggestions) without a full redesign.

## Success criteria [OPEN]

This depends on design validation.

- A user can show the Unassigned panel from a button. It is hidden by default on every page load.
- A user can create a resource requirement from the Portfolio Gantt, choosing the job from the portfolio’s jobs. The panel opens and shows it.
- Unassigned bookings across all portfolio jobs are visible, sortable and groupable.
- Users can edit requirements, clone, delete, split (including quick split), edit booking types, multi-select, and drag, move or resize in time, subject to Job Edit permissions.
- The panel can be closed (unloads data) and collapsed (keeps data), as on the Main Gantt.

## Use cases

- As an Engagement Manager, I want to add a resource requirement to any job in my portfolio from the Portfolio Gantt so that I don’t have to open each job.
- As an Engagement Manager, I want to see all unassigned demand across my portfolio so that I can curate it (split a large integration blob into weeks, clone, delete, retype).
- As an Engagement Manager, I want non-assignable grades (partners, contractors, offshore) visible so that my budget and economics picture is complete.
- As a Resource Manager (future), I want to assign unassigned work from a Portfolio view, given the right permissions.

## In scope [OPEN]

This depends on design validation.

- A button to show and hide the Unassigned panel. Hidden by default. Loads unassigned work for all portfolio jobs. No wizard and no job sub-selection.
- **Add resource requirement**, with a job dropdown limited to jobs in the portfolio. Already built by the team. The panel auto-opens after a requirement is created, even if it was hidden and even if it has no bookings, and the list scrolls to the new row.
- Close (unload) and Collapse (keep data). Gantt zoom is shared and already incorporated.
- Sorting ascending and descending on the same fields as the Main Gantt panel: engagement name or number, price, % scheduled, % clashed, earliest booking, total fee.
- Actions: edit requirement (including skills), clone, delete, split (including quick split, a dropdown item on Split alongside Duration and Effort), edit booking types, multi-select, drag, move and resize in time.
- Permissions: reuse Job Edit permissions (for example Jobs_Team_Edit plus unit permissions), including Job Edit’s “always editable” behaviour for skills and drag. Rows with visible but non-editable units are read-only. Non-visible units rely on existing validation.
- Empty requirements: a never-booked requirement shows as a blank row and stays until someone deletes it. A fully assigned-out requirement stays until Refresh, then it is removed.
- Arranged by requirement, the header stays the person or role and each row under it is the engagement name, as on the Main Gantt. Arranged by engagement, the rows stay the requirement name.
- Non-assignable grades: shown, visually distinct as on Job Edit. In Resource view they sit in the Unassigned section under a “non-assignable” header. In Engagement view they are specified in the Engagement view brief.

## Out of scope

- Moving bookings between jobs.
- Assignment of any kind (assign-to-requested, Resource Manager assignment).
- Sub-selecting a subset of portfolio jobs for the panel. Use sorting and grouping instead.
- Render performance at very large scale (batching, virtualisation, caps, warnings, the re-sort freeze). A broader Gantt sizing decision is outstanding.
- Persisting panel open or closed state between visits.
- Suggestions (“suggest people for unassigned work”). Future, but the layout must not block it.
- Redesigning the Main Gantt Unassigned Panel.

## Key components

- Unassigned panel on the Portfolio Gantt, plus the show and hide button.
- A load of unassigned work for portfolio jobs, distinct from the main schedule load.
- Add resource requirement, with a job picker.
- Per-gantt-type state, following the existing Portfolio sidebar-section pattern.
- Lifting Portfolio guards: feature flags (`taskClone`, `taskDelete`, `splitTask`, `traits.edit`), `editResourceRow`, `canCloneTask` / `canDeleteTask` unassigned deny, the portfolio case in `Movement.mjs` `hasPermissionToEditUnassignedWork`, and `resourceRowsEditable`.
- Sort and group controls, reusing the shared sorting logic.
- **[OPEN]** Availability heat map for requested resources. The comparison prototype shows it once on the requirement header when arranged by requirement, and on the named row when arranged by engagement, including a person who is not on the team. Whether that ships in 27.1 is still open.
- Resource view / Engagement view pivot on the Portfolio Gantt, including inline unassigned rows. See `portfolio-gantt-engagement-view-feature-brief.md`. The Unassigned control is disabled while Engagement view is on.

## Risks and assumptions

**Performance.** In a test, loading 865 jobs and about 15,000 bookings froze the page, and sorting reruns the same render. Hiding the panel by default and loading it only on request limits exposure. It does not remove the risk. A broader decision on supported Gantt sizes is outstanding and out of scope here.

**UX hybrid.** The Main Gantt panel was built for assigning. Reusing it for requesting risks a crowded UI. The earlier build looked busy, with pencils and three-dot menus repeated on every row.

**Duplicated people.** A person requested on three jobs appears three times in the Unassigned section, and once in the assigned Gantt. Design should mitigate this.

**Missed requirement.** The Portfolio Gantt is expected to pivot between Resource and Engagement view. That is not implemented, and it affects how non-assignable grades display. A separate feature brief is needed. Owner: Steven Cote.

**Layout decision.** The unresolved layout blocks design and engineering.

**Assumptions**

- Job Edit permissions are an adequate model for 27.1. Scheduling’s deeper permission layer is not ready.
- Empty-requirement logic is server-side and applies to the Portfolio load path. Unverified. Engineering to confirm.

**Dependency:** DEVO-30408 (Portfolio guards) and existing portfolio job loading.

## Proposed solution [OPEN]

This depends on design validation.

Add a hidden-by-default, closable and collapsible Unassigned panel to the Portfolio Gantt. An explicit button loads it for all portfolio jobs. Bookings use Job Edit’s curation actions and permissions.

The lean is a separate panel rather than inline rows. The Portfolio Gantt can be very long, so inline rows would put the requests at the bottom and make navigation poor. Suggestions will later need requests and people visible together.

**[OPEN]** pending a side-by-side prototype (50 jobs by 5 requests, panel versus inline) reviewed by Resource Manager SMEs and Value Optimizers.

## Outstanding questions

- **Layout: panel, inline rows, or staged?** Arron to build the side-by-side and post it in UAT for Resource Manager SME and Value Optimizer feedback. Due early in the week commencing 9 November 2026.
- **Row action clutter.** How do edit, clone, delete and split appear without repeated icons? Options raised: on hover (discoverability cost), or an edit mode (extra clicks).
- **Availability heat map** for requested people. They may not be on the Gantt. Does it ship in v1? How does the settings toggle apply to the separate panel? Is duplication accepted? Engineering flags it as tricky. It may be descoped.
- **Grouping and duplicate person rows.** Default grouping by engagement, or by requirement and resource?
- **Resource / Engagement pivot** on the Portfolio Gantt. Separate brief. See Risks.
- **Rollout.** Feature flag or permission, and which customers first? Communication to Product, Services and CS.
- **Who must agree the design before refinement.**
- **Chunking.** One epic or several? Engineering (Matt, David) to decide. Test strategy and Testmo cases per chunk.

## Dates

| Milestone | Date |
| --- | --- |
| Mob feature brief session | 4 Nov 2026 |
| Draft feature brief | 5 Nov 2026 |
| Layout prototypes (Arron) | TBD. The brief asks for early week commencing 9 Nov 2026 |
| RM SME / Value Optimizer feedback | TBD |
| Layout decision | TBD |
| Three amigos | TBD |
| Refinement | TBD |
| Target release | 27.1 |

## Still to fill in

| Item | Value |
| --- | --- |
| Customers consulted / affected | |
| Jira epic / ticket IDs | DEVO-30408 is the guard dependency. The epic is not named here. |
| Design file link | |
| Prototype / UAT link | `portfolio-gantt-unassigned-comparison.html` |
| Target release confirmation | 27.1, not confirmed |
| Other | |
