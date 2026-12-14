import {test} from 'node:test';
import assert from 'node:assert/strict';

import {BACK_BUTTON_MODE, checkBackButtonMode} from '@/ui/navigation/backButtonMode.js';

test('los dos modos de BackButton pasan', () => {
    assert.doesNotThrow(() => checkBackButtonMode(BACK_BUTTON_MODE.history));
    assert.doesNotThrow(() => checkBackButtonMode(BACK_BUTTON_MODE.link));
});

test('un modo que no existe truena diciendo los que sí', () => {
    assert.throws(() => checkBackButtonMode('liga'), /history o link \(llegó "liga"\)/);
    assert.throws(() => checkBackButtonMode(undefined), RangeError);
});
