// The pinned upstream source is fetched by the Pages build.
import { Board, SudokuSolver, SOLVER_STEPS_SORTED } from '../.puzzle-tools/hodoku-ts/src/index.ts';
import { normalizeTechnique } from '../src/lib/puzzle-search.js';

const steps = SOLVER_STEPS_SORTED.filter(c => !['BRUTE_FORCE','GIVE_UP','TEMPLATE_SET','TEMPLATE_DEL'].includes(c.type));

export function analyzePuzzle(digits) {
    const result = new SudokuSolver().solve(Board.fromString(digits), {steps});
    if (!result.solved || result.steps.some(s => ['BRUTE_FORCE','GIVE_UP'].includes(s.type))) return null;
    return [...new Set(result.steps.map(s => normalizeTechnique(s.type)))];
}

export { generateXSample } from '../src/lib/diagonal-sudoku.js';
