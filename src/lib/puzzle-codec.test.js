import {encodePuzzle, decodePuzzle, puzzleDefinition, puzzleQuery} from './puzzle-codec';
import {normalizeEdgeMarks} from './edge-marks';
const original = {initialDigits: '000000000000000000000000000200000006000000000800000004000000000000000000000508000', diagonal:false, difficultyLevel:'', edgeMarks:'0hV.0vX.4vX.7hV.8vX.11vV.15vV.19hX.24hX.31hV.32vX.36hV.39vX.43hV.48hV.55hX.56vV.60hX.60vV.63vX.67vX.71vX.72hV.79hV'};
test('XV puzzle round trips in fewer than 60 URL-safe characters', () => {
    const code = encodePuzzle(original);
    expect(code).toMatch(/^1[A-Za-z0-9_-]+$/);
    expect(code.length).toBeLessThan(60);
    expect(decodePuzzle(code)).toEqual(original);
});
test('dense digits, diagonal flag, difficulty and every symbol', () => {
    const def = {initialDigits:'123456789'.repeat(9), diagonal:true, difficultyLevel:'5', edgeMarks:'0hX.0vV.1hW.1vB.2hL.2vG'};
    expect(decodePuzzle(encodePuzzle(def))).toEqual(def);
});
test('all 144 edges and empty givens round trip', () => {
    const edges = [];
    for(let i=0;i<81;i++) {
        if(i%9!==8) edges.push(i+'h'+'XVWBLG'[i%6]);
        if(i<72) edges.push(i+'v'+'XVWBLG'[(i+1)%6]);
    }
    const def = {...original, initialDigits:'0'.repeat(81), edgeMarks:normalizeEdgeMarks(edges.join('.'))};
    expect(decodePuzzle(encodePuzzle(def))).toEqual(def);
});
test('legacy links remain readable and invalid codes are rejected', () => {
    expect(puzzleDefinition(new URLSearchParams('s='+original.initialDigits+'&m='+original.edgeMarks)).edgeMarks).toBe(original.edgeMarks);
    expect(puzzleQuery(original, false)).toContain('?s=');
    expect(() => decodePuzzle('2abcdef')).toThrow();
    expect(() => decodePuzzle(encodePuzzle(original).slice(0,-5))).toThrow();
});
