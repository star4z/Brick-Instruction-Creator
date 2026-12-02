# Partial / Subsection Step Regeneration Design

## Overview

Users frequently refine individual steps in a generated manual (merging steps, splitting steps, moving parts between steps, adjusting cameras/nudges, or adding notes/page breaks) and then want to regenerate **only a subsection of steps** — without losing earlier or later manual work. Subsection regeneration also enables **mixing generation methods** across different parts of the same manual (for example, keeping existing file steps for an early section while auto-generating or subdividing later sections).

## Core Workflows

1. **From Step Generation (`#importModal`) on an existing manual**
   - A **Scope** single-choice button group (`Entire Manual` | `Selected Steps`) appears at the top of the right pane when editing an already-generated manual.
   - Choosing `Selected Steps` opens the **Pages & Steps** modal (`#overviewModal`) in picker mode if no steps are selected yet, or shows the selected step span(s) with a `Choose Steps…` button to adjust them.
   - The 3D preview renders non-selected parts faded (`fadePrev: true`) and target parts at full opacity (with live section colors/explode when a subdivision strategy is selected).
   - Build Organization proposals (`analyzeModelSubdivisions`) are computed specifically for the target subset of parts, allowing any method (`Single Continuous Build`, `Keep Existing File Steps`, `Horizontal Floors`, `Structural Modules`, `Numbered Bags`, etc.) to be applied solely to the selected subsection.

2. **From Pages & Steps (`#overviewModal`) selection mode**
   - Clicking `Select` enables step multi-selection (click, `Shift+click`, mobile hold-and-drag, page-header toggle, and a `To End` shortcut that extends from the selected step to the end of the manual).
   - Edited steps display a subtle `Edited` badge so users can spot manual edits before selecting a range.
   - Clicking `Regenerate Steps…` opens Step Generation pre-configured with `Scope = Selected Steps` and the exact chosen steps.

## Edited-Step Conflict Handling

A step is considered **manually edited** if any of the following hold:
- `step.manuallyEdited === true` (marked on step merge, step split, part move, or custom subassembly callout creation)
- Split step ID pattern (`_s_` or `_step_split_`)
- Any step override in `state.overrides[step.id]` (camera angle/zoom/framing, custom part nudges, page break, bag break, or callout layout override)
- Any step notes/inserts in `state.stepInserts[step.id]`

When the user's selected steps include one or more manually edited steps, Step Generation displays an inline **Edited Steps in Selection** single-choice control with applicable policies:

| Policy | Label | Behavior |
|---|---|---|
| `stop_before_first` | `Stop before #N` | Regenerates only selected steps strictly before the first edited step (e.g. between Step 4 and edited Step 45). Shown whenever unedited steps precede the first edited step. |
| `preserve_edited` | `Keep Edited` | Keeps all edited steps inside the selection intact (preserving their parts, overrides, and notes) and regenerates the unedited spans around them. Shown whenever unedited steps exist after any edited step. |
| `overwrite` | `Overwrite` | Regenerates the entire selected range, replacing edits inside it (accompanied by an inline amber destructive notice per `docs/DESTRUCTIVE_ACTIONS_DESIGN.md`). |

The default policy selects the safest non-destructive choice (`stop_before_first` if available, else `preserve_edited` if available, else `overwrite`). Switching policies immediately updates the effective step range, part count, Build Organization proposals, and 3D preview.

## Engine Invariants

- **Exact part conservation**: Every part in the manual appears in `workingParts` exactly once. Regenerating a span `[start..end]` collects all parts from steps `start..end`, treats all parts from steps `1..(start - 1)` as `prePlacedSet` for physical adjacency/support/camera continuity, and leaves all parts outside `[start..end]` untouched.
- **Override & metadata preservation**: Kept steps retain their exact `step.id`, `state.overrides[step.id]`, `state.stepInserts[step.id]`, `state.dividerAfter[step.id]`, and `manuallyEdited` flags. Replaced step IDs are pruned from `overrides` and `stepInserts`.
- **Layout group remapping**: `state.layoutGroups` absolute step ranges after each regenerated span are shifted by `delta = newCount - oldCount` via `remapLayoutGroupsAfterPartialRegen`.
- **Full undo/redo**: `pushUndo()` snapshots the manual before applying partial regeneration so `Ctrl/⌘+Z` restores the prior manual state immediately.
- **Portable `.biw` & demo support**: If `_parsed` is unavailable (e.g. a `.biw` project without a raw `.io`/`.ldr` source), `buildSyntheticParsedFromModel` synthesizes a compatible parsed representation directly from the manual's parts.
