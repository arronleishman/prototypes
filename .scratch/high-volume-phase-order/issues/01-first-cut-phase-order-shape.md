Type: grilling
Status: claimed

## Question

For the Kanban first cut, is phase order on an engagement a single sequence, or a predecessor graph?

A single sequence gives each phase one position. A predecessor graph lets a phase start after more than one other phase, which is what the current job-editor control does with its "starts after" multi-select.

This has to be decided before parallel phases, overlap, overtake, and the editing surface can be specified. The 30 September session left both models alive: Boney favoured a draggable list for the first screen, and Steve Mayo noted that numbering breaks once a phase can have several predecessors.

## Docs check, 7 October

The Tax app docs at commit `20a7e686` already settle the data model. ADR 0022 (accepted, 15 September) makes phase sequencing a graph of predecessor links on the Job. It allows multiple predecessors, multiple roots and parallel branches. Zero links means an explicit "no sequence", and booking dates are never used to infer one. The Job Phase Editor plan (`docs/decisions/job-phase-editor.md`, DEVO-30800) puts editing in a Configure modal on the Job Editor Details tab, with a predecessor multi-select on each row. The links store no overlap rule and never trigger shunting.

So the open question narrows. It is no longer graph versus sequence. It is whether the first screen keeps the planned picker on each row, or offers Boney's draggable list that saves as a linear chain on top of the same graph. Overlap and overtake stay a separate scheduling decision (open question Q26 in the docs).
