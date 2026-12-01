Type: grilling
Status: open

## Question

What is the canonical relationship between phases, non-phase work periods, booking types, and resource requirements?

The decision must define:

- Whether a phase is a time container, a demand category, a scheduling dependency, or a combination.
  - The latest discussion answered this as all three: a time container, a demand category, and a scheduling dependency.
- Whether resource requirements can span multiple phases without appearing as confusing duplicate rows.
  - Strong direction: create the resource requirement once, then tag individual timeline blocks with the phase. This allows one requirement to cover multiple phases without duplicate rows. Different roles may still require separate requirements.
- How non-phase customers use generic work periods.
  - Non-phase customers do not necessarily need booking types. The simplest model is a resource requirement with a duration and effort against a neutral time bucket, using the default booking colour.
- Whether work periods and phases share one underlying model.
  - The strongest direction is now resource-first rather than container-first: a resource requirement owns time blocks, and each block may be tagged with a phase or optional booking type. Whether Work Periods remain an explicit stored concept is not answered yet.
- Which fields are structural and which are derived from the Gantt.
  - Resource requirements, timeline blocks, duration, and effort are the primary authored values. Phase proportions and the phase summary should be derived from the resulting shape. The exact storage ownership of duration is not answered yet.
- Likely relationship: `template → resource requirements → timeline blocks → optional phase/booking-type tags`.
- How booking types fit when there are named phases.
  - Booking types appear to be optional tags, including in a phase world. Multiple booking types may be attached, with a primary booking type driving colour in the existing product. Whether that is the right template UI still needs customer validation.

## Current understanding — grounded in shipped code (17 Nov 2026)

Steven Mayo's Job Phase Editor (PR #8977, merged 27 Oct 2026) is the first real, shipped phase-configuration surface, and it clarifies what a "Phase" actually is today:

- A Phase is an instance-level **Task Phase definition** (a Trait), configured once per Dayshape instance — not something a user types freely into a Job or a template. A Job "participates" in a chosen subset of these definitions; a Phase already used by one row is marked "in use" and can't be picked again, so **one Job can currently only use each Phase type once**.
- Phase configuration is persisted through a **dedicated endpoint** (`GET`/`PUT /api/jobs/{jobId}/phases`), completely separate from the general Job save/discard lifecycle — changes save immediately, independent of other unsaved Job edits.
- **This entire capability is gated behind the Tax App feature flag.** It is explicitly Tax/high-volume-scoped today — exactly the generalisation gap Seal flagged in the 16 Nov meeting ("the design must support both high-volume use cases and customers that do not use phases"). There is no evidence yet of a non-Tax-App phase model in the codebase.
- Confirms the resource-first direction isn't contradicted by anything shipped: Phase participation here is still a Job-level concept, not a resource-requirement-level one, which matches "tag timeline blocks with the phase" rather than "phases own resource requirements."

Open implication for templates: if templates are meant to serve non-Tax-App customers too (per the meeting), the template phase model can't simply assume the same fixed, instance-level Task Phase catalogue — this needs explicit product discovery, not just engineering reuse.
