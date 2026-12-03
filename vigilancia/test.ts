import test from 'node:test';
import assert from 'node:assert/strict';
import {nearest,zones} from './zones.js';
test('Cada zona tiene un puesto más cercano según el plano de demostración',()=>{
  assert.deepEqual(zones.map(z=>nearest(z).id),['01','02','03']);
});
