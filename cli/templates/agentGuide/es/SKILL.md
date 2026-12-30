---
name: calcita
description: Cómo armar y cambiar pantallas con Calcita (@stackcraftmx/calcita) en este proyecto, con qué pieza, las reglas de la casa y cómo revisar. Úsala antes de crear o cambiar una pantalla, un módulo, una tabla, un formulario, un diálogo o un texto.
---

# Calcita en este proyecto

Este archivo lo escribe `calcita make:agent-guide`. Si se cambia a mano, el cambio se pierde al ponerle el de una versión
nueva. Lo de abajo apunta a la guía que viaja con el paquete instalado, así siempre es la de su versión.

1. **Antes de escribir código, lea la guía:** `node_modules/@stackcraftmx/calcita/dist/agents/es/guia.md`. Tiene las reglas
   de la casa, lo que cambia entre MUI 7 y MUI 9, ejemplos cortos y cómo revisar.
2. **Para encontrar una pieza:**
   - el índice es `node_modules/@stackcraftmx/calcita/dist/agents/llms.txt`;
   - el catálogo de cada puerta, `node_modules/@stackcraftmx/calcita/dist/agents/es/piezas/<puerta>.md`. Búsquela con
     grep por lo que hace («tabla», «confirmación», «fecha»).

   Si Calcita ya la tiene, se usa esa; no se arma otra con MUI suelto.
3. **Las opciones completas de una pieza** están en su archivo de tipos (`dist/types/…d.ts`, el renglón «tipos» del
   catálogo).
4. **Si el proyecto salió de `calcita new` (su `calcita.json` dice `createdWithCalcita`), lo nuevo se arma con el CLI** y
   después se cambia:

   ```bash
   pnpm exec calcita make:module <módulo> --label-es "…" --label-en "…" --yes
   pnpm exec calcita make:page <módulo> <Pantalla> --yes
   pnpm exec calcita make:form <módulo> <Formulario> --yes
   ```
5. **Antes de decir que terminó:**
   - `pnpm lint`, `pnpm check:texts`, `pnpm check:pieces`, `pnpm test` y `pnpm build` (los que tenga el proyecto). Las dos
     revisiones de Calcita sirven en cualquiera: `npx calcita check:pieces` (con `--source resources/js` en Laravel);
   - la pantalla abierta con `pnpm dev`, sin avisos en la consola.
