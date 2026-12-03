import { techniqueMatches, normalizeTechnique, classicLevel, availablePuzzles } from './puzzle-search';
test('strict requires all; random requires at least one; exclusions always win',()=>{
    const s={X_WING:'required',SKYSCRAPER:'required',UNIQUE_RECTANGLE:'excluded'};
    expect(techniqueMatches(['X_WING'],s,'strict')).toBe(false);
    expect(techniqueMatches(['X_WING'],s,'random')).toBe(true);
    expect(techniqueMatches(['X_WING','SKYSCRAPER'],s,'strict')).toBe(true);
    expect(techniqueMatches(['X_WING','UNIQUE_RECTANGLE'],s,'random')).toBe(false);
    expect(techniqueMatches(['UNIQUE_RECTANGLE'],s,'surprise')).toBe(false);
    expect(techniqueMatches(undefined,s,'surprise')).toBe(false);
});
test('groups variant names and applies published rating thresholds',()=>{
    expect(normalizeTechnique('FORCING_CHAIN_CONTRADICTION')).toBe('FORCING_CHAIN');
    expect(normalizeTechnique('UNIQUENESS_6')).toBe('UNIQUE_RECTANGLE');
    expect(normalizeTechnique('GROUPED_CONTINUOUS_NICE_LOOP')).toBe('GROUPED_AIC');
    expect([1,1.5,2.5,5,7].map(classicLevel)).toEqual(['easy','medium','hard','expert','master']);
});
test('does not silently repeat previously selected puzzles',()=>{
    expect(availablePuzzles([{digits:'a',level:'hard'},{digits:'b',level:'easy'}],'hard',new Set(['a']),true)).toEqual([]);
});
