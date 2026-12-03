import { solvePuzzle, generateXSample, DIAGONALS } from './diagonal-sudoku';
import { modelHelpers, newSudokuModel } from './sudoku-model';

test('diagonal uniqueness and diagonal-only conflicts',()=>{
    const digits='1'+'0'.repeat(39)+'1'+'0'.repeat(40);
    expect(modelHelpers.checkDigits(digits).hasErrors).toBeUndefined();
    expect(modelHelpers.checkDigits(digits,undefined,true).hasErrors).toBe(true);
    expect(solvePuzzle(digits,{diagonal:true}).solutions).toEqual([]);
});
test('generated X puzzles have one X solution and valid diagonals',()=>{
    const puzzles=generateXSample();
    expect(puzzles.length).toBeGreaterThan(0);
    for(const p of puzzles){
        const result=solvePuzzle(p.digits,{diagonal:true});
        expect(result.timedOut).toBe(false);
        expect(result.solutions).toHaveLength(1);
        for(const unit of DIAGONALS)expect(new Set(unit.map(i=>result.solutions[0][i])).size).toBe(9);
    }
});
test('X model preserves the rule variant and its separate save key',()=>{
    const p=generateXSample()[0];
    const grid=newSudokuModel({initialDigits:p.digits,diagonal:true,skipCheck:true});
    expect(grid.get('diagonal')).toBe(true);
    expect(grid.get('puzzleStateKey')).toBe('save-x-'+p.digits);
});
