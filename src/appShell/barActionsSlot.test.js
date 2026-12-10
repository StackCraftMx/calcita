// Pruebas de dónde pide la app las acciones de sus pantallas (AppLayout barActionsPlacement): pnpm test.
import assert from 'node:assert/strict';
import {test} from 'node:test';

import {BAR_ACTIONS_PLACEMENT_MODE, checkBarActionsPlacementMode} from '@/appShell/barActionsSlot.js';

test('los dos lugares que existen pasan: en la barra y en la pantalla en escritorio', () => {
    assert.doesNotThrow(() => checkBarActionsPlacementMode(BAR_ACTIONS_PLACEMENT_MODE.bar));
    assert.doesNotThrow(() => checkBarActionsPlacementMode(BAR_ACTIONS_PLACEMENT_MODE.inlineOnDesktop));
});

test('un lugar mal escrito se dice al arrancar, con lo que llegó y los que sí existen', () => {
    assert.throws(() => checkBarActionsPlacementMode('inline'), {name: 'RangeError', message: /bar o inlineOnDesktop \(llegó "inline"\)/});
    assert.throws(() => checkBarActionsPlacementMode(null), {name: 'RangeError', message: /llegó null/});
});
