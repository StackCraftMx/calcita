# Prueba con agentes

¿La guía de Calcita para agentes (`dist/agents/` y la de Claude Code que pone `calcita new`) hace que un agente arme mejor
una pantalla? Esta prueba lo mide: el mismo encargo, en un proyecto nuevo, una vez con la guía y otra sin ella.

## Qué hace

Por cada encargo de `tasks.mjs` y cada condición:

1. **Un proyecto nuevo de `calcita new`** con el Calcita de este repo (lo de `dist/`, empacado como lo publica npm), en
   una carpeta temporal.
   - Con guía: trae `.claude/skills/calcita`.
   - Sin guía: no la trae, y al paquete instalado se le borra `dist/agents`.
2. **Claude Code hace el encargo solo** (`claude -p`):
   - sin las instrucciones personales de quien lo corre (`--setting-sources project,local`);
   - con permiso solo para editar, para `pnpm` y para comandos de lectura.
3. **Se revisa el resultado:**
   - `pnpm build`, `lint`, `check:texts`, `check:pieces` y `test`;
   - las piezas de Calcita que se esperan;
   - los errores de MUI 9 que no avisan;
   - la pantalla en Chrome: lo que pide el encargo, sin errores ni avisos en la consola.

## Correrla

```bash
pnpm run build                                                   # la prueba usa lo de dist/
node evals/agents/runEval.mjs --task orders-list --condition both
node evals/agents/runEval.mjs                                    # todos los encargos, con y sin guía
```

Opciones:
- `--model sonnet`: por omisión, el modelo de quien la corre;
- `--keep`: no borra los proyectos, para verlos;
- `--out <carpeta>`: dónde deja los resultados.

**Cuesta:** cada encargo y condición es una sesión completa de Claude Code, de 10 a 30 minutos, a cargo de la cuenta de
quien la corre. **Pide:** internet (`pnpm install` y el agente), Chrome instalado y Claude Code con sesión iniciada.

## Qué deja

En `evals/agents/results/<fecha>/` (no se sube al repo):
- `resumen.md`, un renglón por encargo y condición: revisiones que pasaron, minutos, turnos, costo, cuántas veces leyó la
  guía y qué falló;
- por corrida:
  - `reporte.json`, cada revisión con su detalle;
  - `agente.jsonl`, lo que hizo el agente paso por paso;
  - `cambios.patch`, lo que cambió contra el proyecto recién creado.

## Los encargos

| id | Qué se pide | Qué se revisa en la pantalla |
| --- | --- | --- |
| `orders-list` | Lista de pedidos del servidor: se pagina, se busca y se filtra en el servidor; «Ver» lleva al detalle | renglones, totales en pesos, estatus, «Ver» como liga, buscar algo que no existe la vacía |
| `cancel-subscription` | Cancelar una suscripción con confirmación | el diálogo, que se cierra, que avisa y que la lista queda al día |
| `supplier-form` | Alta de proveedor con reglas y error del servidor en su campo | los obligatorios, el aviso, la lista, el formulario vacío y el RFC repetido marcado en su campo |

Un encargo nuevo es un objeto más en `tasks.mjs`. Los rótulos que se buscan en la pantalla se escriben en el encargo, para
que la revisión no dependa de cómo los llame el agente.
