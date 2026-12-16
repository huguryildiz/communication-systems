# Communication Systems — operating instructions

This file is authoritative for routine work. `AGENTS.md` carries the same text so Codex and Claude
share one root contract. This file, `DESIGN.md`, `PRODUCT.md`, and selected `.claude/` instruction
files are tracked. Working plans, reports, source material, and other local records remain outside git
and must be backed up with the working copy.

## Communication and authority

- Be exact about what was verified. Do not invent source content, references, results, or gate
  outcomes.
- The build pipeline, content schema, and sections of `DESIGN.md` marked LOCKED are locked. If a
  requested change needs one of them to change, report the issue before modifying it.
- Use `TODO.md` for current work and release state. Files in `.claude/plans/` are historical when
  their status conflicts with `TODO.md` or a later report.
- Read `DESIGN.md` before editing a scene, figure, or style; read `PRODUCT.md` before design work.
  Read `.claude/reference/history.md` when the reason for a decision is unclear.
- `DESIGN.md` and `.claude/rules/` came with the engine from `digital-communications`. The scene ids
  they cite as mechanism references (`m1-ex-nyquist-b`, `m2-eye`, the `7?_labs_m*.js` files) are that
  repository's; read them there. When a design question is not settled by `DESIGN.md`,
  `.claude/rules/` or Module 2 of this course, take the answer from
  `~/Documents/GitHub/digital-communications` (its `DESIGN.md`, source and built output), then from
  `~/Documents/GitHub/signals-and-systems`, rather than inventing one. Read them only; never edit those
  repositories from here.

## Facts

- The artifact is `dist/Communication_Systems.html`, built by `build/build.js` from `build/src/*`.
- Six modules, shown to students as 1–6, with internal ids M0–M5 declared in
  `build/src/80_content_core.js` (`CONTENT.MODULES`): displayed number = id + 1. Module 1 (M0) is the
  orientation; Modules 1–6 follow Chapters 1–6 of Proakis and Salehi,
  *Fundamentals of Communication Systems*, 2nd edition. Chapter 7 onward belongs to the sibling
  course `digital-communications`. Addresses, sections and textbook anchors are declared once in
  `build/src/89_sections.js`.
- Module 2 (amplitude modulation) is the reference design for the other modules. `TODO.md` carries
  the state of each module.
- Textbook anchors are marked `PS` (for example PS 3.2.2). Course chapter `n` is textbook Chapter
  `n`; section numbers still differ, so keep the mark. "Module k" in `DESIGN.md`, `TODO.md` and
  `.claude/rules/` means the internal id `Mk`, shown to students as `k+1`. The book's printed page number plus 21 is its page in `source/book.pdf`. The scan's text
  layer is poor: read every equation from the page image.
- Each teaching module has thirty practice questions. Past examinations (`source/exams/`, two years
  and a make-up) are the first source for them. Where they do not reach thirty, the rest are written
  from textbook problems, reworded and with new numbers.

## Task-specific rules

Claude Code loads path-scoped `.claude/rules/` files automatically when it reads matching files.
Codex must read the relevant rule files before making the corresponding change:

| Task | Read |
| --- | --- |
| Student-facing content, examples, questions, mathematics | `.claude/rules/content-writing.md` |
| Scenes, figures, plotting, styles, KaTeX | `.claude/rules/figures-and-math.md` and `DESIGN.md` |
| Notes or PDF production | `.claude/rules/notes-and-pdf.md` |
| Source-based authoring or correction | `.claude/rules/source-audit.md` |
| Build, verification, site, or generated output | `.claude/rules/build-pipeline.md` |

Read all applicable rows. These files hold the detailed editorial rules, fixed mathematical and
content decisions, commands, and known implementation traps. Keep them as the single source of those
details; do not duplicate their full text here.

## Repository and working loop

- `build/src/` holds the interactive artifact; `notes/src/` holds lecture notes; `web/` builds the
  public page; `verify/` holds numerical checks; `dist/` is generated output. `source/` contains
  private reference material; never reproduce or redistribute it, and never copy text from the
  textbook scan into the repository.
- The one place for chapter, section, address, and textbook anchors is `build/src/89_sections.js`.
  Scene order is assembled in `build/src/99_tail.html`.
- `verify/verify_scenes.py` collects `verify/scenes_m<N>.py` and `verify/verify_drills.py` collects
  `verify/drills_m<N>.py`; each module adds its own file.
- Run `git status` before writing generated output. Preserve unrelated changes in this shared tree.
  Stage only task-owned paths and state what a commit contains beyond your own work.
- Never hand-edit `dist/`, run `npm install`, or fetch dependencies from the network. Do not run
  blanket search-and-replace across `build/src/*.js`.
- `.claude/settings.json` and `.codex/hooks.json` call one repository guard: `agent_guard.py` blocks
  common `npm install` calls and direct agent edits to `dist/` before a tool runs. These agent hooks
  are not CI gates.
- For routine source changes (styling, wording, a single figure), rebuild and inspect a screenshot;
  that is the whole loop. Run the full gate chain only before a release, after a change to
  mathematics or laboratory logic, or when the owner asks. Report actual gate numbers.
- Commit rebuilt tracked `dist/` files with the sources that produced them. Commit and push to `main`
  only when the owner asks. No pull requests or AI attribution in commits.
- Six course repositories under `~/Documents/GitHub` are siblings and share one engine:
  `signals-and-systems`, `probability-and-random-variables`, `communication-systems`,
  `digital-communications`, `quantum-computing` and `optimization-for-communication-networks`.
  `build/src/40_core.js` is kept byte-identical in all six; `60_plot.js`, `90_app.js`, `10_style.css`, `notes/src/notes.css`,
  `notes/src/render.js`, `notes/topdf.js`, and `web/` share their machinery but carry course-specific
  parts. A fix to shared machinery goes into every sibling in the same working session, each rebuilt
  and checked, and each commit message names the sync. Course-specific additions stay in their own
  repository.
- If work spans hours or is interrupted, update `TODO.md` and append durable context to
  `.claude/reference/history.md` before ending.
