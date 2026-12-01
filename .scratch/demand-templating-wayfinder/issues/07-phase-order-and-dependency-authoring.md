Type: grilling
Status: open

## Question

How is phase order or dependency established when users build resource requirements first?

The latest discussion raised three possible approaches:

- The order in which phases are created.
- A workflow that supplies the valid phase order.
- Explicit dependency links between timeline blocks.

Decide:

- Can users create phases in any order and fix the order later?
- Should a workflow constrain which phase can be added next?
- Are dependencies attached to phases, resource requirements, or individual timeline blocks?
- What is the minimum viable behaviour for sequencing without introducing a dependency-builder UI?
- How should the system behave when a user creates Sign-off before Review or Prep?

## Current understanding — grounded in shipped code (17 Nov 2026)

Steven Mayo's **Job Phase Editor** (PR #8977, merged 27 Oct 2026 into `release/26.6.0.0`, behind the Tax App flag) already answers this question for the *job-level* phase editor, and settles the "dependency lines vs. drag-reorder" debate Seal raised in the 16 Nov meeting — in favour of drag-reorder, not dependency lines:

- Phases can be added to a Job in **any order**, picked from a fixed catalogue of instance-level "Task Phase" definitions (Traits). There is no workflow constraining which phase comes next.
- **Row order is the entire dependency model.** Dragging a row (or moving it with the keyboard-accessible handle) re-sequences it. On save, row order is serialised as a single linear predecessor chain — the first row has no predecessor, each later row depends on the one directly above it.
- There is no separate dependency-builder UI, no explicit "link phase A to phase B" control, and no support for branching/parallel phases in the editor UI (the underlying data model supports a full graph, but the editor only ever writes a linear chain).
- Dependencies are attached to **Job-level phase participation records** (`JobTaskPhase` + predecessor relationships), not to resource requirements or individual timeline blocks.
- Sequencing is validated for cycles and duplicate/self-referencing edges, but carries **no overlap policy** and never triggers Booking Shunting — see ticket 03.
- This directly matches what our demand-templates mock already does (drag-to-reorder phases), which is a good sign of alignment. The gap is our mock's separate global "Allow work to overlap" toggle tied into phase sequencing — the real model has no such toggle at the phase level (see ticket 03's update).

This doesn't fully close the ticket for *templates* specifically — a template still isn't a Job, and it's not yet decided whether a template's phases are also drawn from the same fixed Task Phase definitions catalogue. But it's strong, concrete precedent: **build template phase ordering as drag-reorder-only, with row order as the sole source of sequencing**, for consistency with the pattern the team just shipped.
