## Destination

Produce a decision-ready specification for demand-template authoring and application. It must define the domain model, effort semantics, phase/work-period behaviour, sequencing and overlap rules, and the UI for Details, Timeline, Review, and Apply-to-engagement before implementation is planned.

## Notes

- This is a planning map. Resolve decisions with the user before changing the mock or product behaviour.
- Primary sources:
  - 3 September 2026 meeting: `Steven & Arron - (In Person) Design Reviews, Discussions and Brainstorming Time.docx`
  - `templating-catch-up-summary.md`, based on the 26 August 2026 catch-up
  - `Templating Chat .docx`, 8 September 2026, which records the Miro/Wayfinder discussion with Steven
  - The earlier **Demand templates mock** conversation from 7 August 2026
  - The current **Demand templates mock** conversation, including the Timeline, Gantt, phase weighting, overlap, Figma, and catalogue work
  - 16 November 2026 Teams meeting recap (Seal, Arron, Craig): resource breakdown scope, deadline visualisation, templating generalisation and priority, applying templates to jobs
  - `dayshape/dayshape` PR #8977 "Job Phase Editor" (Steven Mayo, merged 27 Oct 2026, Tax App flag) — the first real, shipped Job-level phase-configuration surface; used as grounding evidence in tickets 02, 03, and 07
- Existing terminology to preserve unless a ticket resolves it: demand template, phase, work period, resource requirement, phase weighting, resource weighting, booking type, overlap, shunting, effort mode, and application-time scaling.
- Scope includes creation and apply-to-engagement UI behaviour. It does not include production API implementation, capacity-engine algorithm design, or unrelated Portfolio/Gantt screens.

## Decisions so far

<!-- Closed tickets are added here only when their decision is resolved. -->

## Not yet specified

- Whether the resource-first model should replace explicit phase/work-period authoring in the MVP.
- How phase order and dependencies are established when users create resource requirements first.
- Whether booking types belong in templates, and how optional multiple booking types interact with phases and colour.
- The default and conversion rules for mixed Hours / Percentage requirements.
- The sanity threshold for unusually large hour values.
- Which application entry points are MVP UI flows versus upload or integration capabilities.
- The exact boundary between template authoring, application-time scaling, and feasibility/capacity feedback.
- Whether templating should be delivered by the High Volume team alone or treated as a broader core UI capability, given it may touch the Job Editor and template-application flow for all customers (raised 16 Nov; Craig to investigate cross-team delivery).
- Whether template phases can reuse the Tax-App-scoped Task Phase definitions catalogue that PR #8977 introduced, or whether non-Tax-App customers need a different phase model entirely.

## Out of scope

- Implementing the final UI while the decisions remain open.
- Replacing the existing Dayshape design system or creating a separate visual language.
- Solving production scheduling, capacity allocation, or API orchestration in this map.
