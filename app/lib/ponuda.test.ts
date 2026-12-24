import assert from 'node:assert/strict';
import test from 'node:test';
import { tileFitsTable, type PonudaTile } from './ponuda-shared.ts';

function tile(lengthCm: number, widthCm: number): Pick<PonudaTile, 'lengthCm' | 'widthCm'> {
  return { lengthCm, widthCm };
}

test('rect fit: 120×60 covers 100×60 top', () => {
  assert.equal(tileFitsTable(tile(120, 60), { d: 100, s: 60 }), true);
});

test('rect fit: 60×60 does not cover 100×60', () => {
  assert.equal(tileFitsTable(tile(60, 60), { d: 100, s: 60 }), false);
});

test('with height 40, 120×60 covers D×Š, D×V and Š×V', () => {
  assert.equal(tileFitsTable(tile(120, 60), { d: 100, s: 60, v: 40 }), true);
});

test('80×80 fails for table 100×60×40', () => {
  assert.equal(tileFitsTable(tile(80, 80), { d: 100, s: 60, v: 40 }), false);
});

test('fixture mix: 42 of 54 tiles fit 100×60×40', () => {
  const fixtures = [
    ...Array.from({ length: 30 }, () => tile(120, 60)),
    ...Array.from({ length: 6 }, () => tile(100, 100)),
    ...Array.from({ length: 6 }, () => tile(120, 120)),
    ...Array.from({ length: 8 }, () => tile(60, 60)),
    ...Array.from({ length: 4 }, () => tile(80, 80)),
  ];

  assert.equal(fixtures.length, 54);
  const matching = fixtures.filter((t) =>
    tileFitsTable(t, { d: 100, s: 60, v: 40 })
  );
  assert.equal(matching.length, 42);
});
