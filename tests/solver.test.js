const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const CalcStepSolver = require('../solver.js');

describe('CalcStepSolver', () => {
  it('splits and normalizes polynomial terms', () => {
    const terms = CalcStepSolver.splitTerms('3x^2 - 4x + 5');
    assert.deepEqual(terms, ['3*x^2', '-4*x', '+5']);
  });

  it('derives polynomials step by step', () => {
    const out = CalcStepSolver.solveDerivative('3x^2 + 2x - 7');
    assert.equal(out.error, undefined);
    assert.ok(Array.isArray(out.steps) && out.steps.length >= 2);
    assert.match(out.result, /6x/);
    assert.match(out.result, /2/);
  });

  it('integrates polynomials step by step with constant C', () => {
    const out = CalcStepSolver.solveIntegral('3x^2 + 2');
    assert.equal(out.error, undefined);
    assert.ok(Array.isArray(out.steps) && out.steps.length >= 2);
    assert.match(out.result, /x\^3|x\^\{3\}/);
    assert.match(out.result, /\+ C/);
  });

  it('evaluates general arithmetic and functions', () => {
    const out = CalcStepSolver.solveGeneral('sqrt(16) + 2^3 * 3');
    assert.equal(out.error, undefined);
    assert.equal(out.result, '28');
  });

  it('rejects unsafe or unknown identifiers in safeEvaluate', () => {
    assert.throws(() => CalcStepSolver.safeEvaluate('process.exit(1)'));
    const out = CalcStepSolver.solveGeneral('alert(1)');
    assert.ok(out.error);
  });
});
