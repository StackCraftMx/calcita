---
name: calcita
description: How to build and change screens with Calcita (@stackcraftmx/calcita) in this project, with which piece, the house rules and how to check. Use it before creating or changing a screen, a module, a table, a form, a dialog or a text.
---

# Calcita in this project

This file is written by `calcita make:agent-guide`. If it is changed by hand, the change is lost when it is replaced by the
one of a new version. What is below points to the guide that ships with the installed package, so it is always the one for
its version.

1. **Before writing code, read the guide:** `node_modules/@stackcraftmx/calcita/dist/agents/en/guide.md`. It has the house
   rules, what changes between MUI 7 and MUI 9, short examples and how to check.
2. **To find a piece:**
   - the index is `node_modules/@stackcraftmx/calcita/dist/agents/llms.txt`;
   - the catalog of each entry, `node_modules/@stackcraftmx/calcita/dist/agents/en/pieces/<entry>.md`. Search it with grep
     for what it does («table», «confirm», «date»).

   If Calcita already has it, use that one; do not build another one with plain MUI.
3. **The full options of a piece** are in its types file (`dist/types/…d.ts`, the «types» line of the catalog).
4. **If the project came from `calcita new` (its `calcita.json` says `createdWithCalcita`), new things are made with the
   CLI** and then changed:

   ```bash
   pnpm exec calcita make:module <module> --label-es "…" --label-en "…" --yes
   pnpm exec calcita make:page <module> <Page> --yes
   pnpm exec calcita make:form <module> <Form> --yes
   ```
5. **Before saying it is done:**
   - `pnpm lint`, `pnpm check:texts`, `pnpm check:pieces`, `pnpm test` and `pnpm build` (whichever the project has). The two
     Calcita checks work in any project: `npx calcita check:pieces` (with `--source resources/js` in Laravel);
   - the screen open with `pnpm dev`, with no warnings in the console.
