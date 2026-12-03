export const LEVELS = [
    {id:'easy', label:'Easy', code:'1'},
    {id:'medium', label:'Medium', code:'2'},
    {id:'hard', label:'Hard', code:'3'},
    {id:'expert', label:'Expert', code:'4'},
    {id:'master', label:'Master', code:'5'},
];

export const TECHNIQUE_GROUPS = [
    {name:'Basics', items:[
        ['FULL_HOUSE','Full house'], ['NAKED_SINGLE','Naked single'], ['HIDDEN_SINGLE','Hidden single'],
        ['LOCKED_CANDIDATES','Locked candidates'], ['LOCKED_PAIR','Locked pair'], ['LOCKED_TRIPLE','Locked triple'],
        ['NAKED_PAIR','Naked pair'], ['HIDDEN_PAIR','Hidden pair'], ['NAKED_TRIPLE','Naked triple'],
        ['HIDDEN_TRIPLE','Hidden triple'], ['NAKED_QUADRUPLE','Naked quadruple'], ['HIDDEN_QUADRUPLE','Hidden quadruple'],
    ]},
    {name:'Fish', items:[
        ['X_WING','X-Wing'], ['SWORDFISH','Swordfish'], ['JELLYFISH','Jellyfish'],
        ['FINNED_X_WING','Finned X-Wing'], ['SASHIMI_X_WING','Sashimi X-Wing'],
        ['FINNED_SWORDFISH','Finned Swordfish'], ['SASHIMI_SWORDFISH','Sashimi Swordfish'],
        ['FINNED_JELLYFISH','Finned Jellyfish'], ['SASHIMI_JELLYFISH','Sashimi Jellyfish'],
        ['FRANKEN_FISH','Franken fish'], ['KRAKEN_FISH','Kraken fish'],
    ]},
    {name:'Patterns and wings', items:[
        ['SKYSCRAPER','Skyscraper'], ['TWO_STRING_KITE','2-String Kite'],
        ['EMPTY_RECTANGLE','Empty Rectangle'], ['TURBOT_FISH','Turbot Fish'],
        ['XY_WING','XY-Wing'], ['XYZ_WING','XYZ-Wing'], ['W_WING','W-Wing'],
        ['UNIQUE_RECTANGLE','Unique Rectangle (types 1-6)'], ['HIDDEN_RECTANGLE','Hidden Rectangle'],
        ['AVOIDABLE_RECTANGLE','Avoidable Rectangle'], ['BUG_PLUS_1','BUG+1'],
        ['SIMPLE_COLORS','Simple coloring'], ['MULTI_COLORS','Multi-coloring'],
    ]},
    {name:'Chains and advanced', items:[
        ['REMOTE_PAIR','Remote pairs'], ['X_CHAIN','X-Chains'], ['XY_CHAIN','XY-Chains'],
        ['AIC','AIC / Nice Loops'], ['GROUPED_AIC','Grouped AIC / Nice Loops'],
        ['ALS_XZ','ALS-XZ'], ['ALS_XY_WING','ALS-XY-Wing'], ['ALS_XY_CHAIN','ALS-XY-Chain'],
        ['SUE_DE_COQ','Sue de Coq'], ['FORCING_CHAIN','Forcing chains'], ['FORCING_NET','Forcing nets'],
    ]},
];

export function normalizeTechnique(type) {
    if (/^UNIQUENESS_[1-6]$/.test(type)) return 'UNIQUE_RECTANGLE';
    if (/^LOCKED_CANDIDATES(?:_[12])?$/.test(type)) return 'LOCKED_CANDIDATES';
    if (/^AVOIDABLE_RECTANGLE/.test(type)) return 'AVOIDABLE_RECTANGLE';
    if (/^FORCING_CHAIN/.test(type)) return 'FORCING_CHAIN';
    if (/^FORCING_NET/.test(type)) return 'FORCING_NET';
    if (/^GROUPED_.*(?:AIC|NICE_LOOP)/.test(type)) return 'GROUPED_AIC';
    if (/^(?:AIC|.*NICE_LOOP)$/.test(type)) return 'AIC';
    if (/^SIMPLE_COLORS/.test(type)) return 'SIMPLE_COLORS';
    if (/^MULTI_COLORS/.test(type)) return 'MULTI_COLORS';
    if (/^(?:FINNED_)?FRANKEN_/.test(type)) return 'FRANKEN_FISH';
    if (/^KRAKEN_FISH/.test(type)) return 'KRAKEN_FISH';
    if (/^EMPTY_RECTANGLE/.test(type)) return 'EMPTY_RECTANGLE';
    if (/^TWO_STRING_KITE/.test(type)) return 'TWO_STRING_KITE';
    return type;
}

export function classicLevel(rating) {
    return rating < 1.5 ? 'easy' : rating < 2.5 ? 'medium' :
        rating < 5 ? 'hard' : rating < 7 ? 'expert' : 'master';
}

export function techniqueMatches(techniques, selections, mode) {
    if (!Array.isArray(techniques)) return false;
    const required = Object.keys(selections).filter(key => selections[key] === 'required');
    const excluded = Object.keys(selections).filter(key => selections[key] === 'excluded');
    const present = new Set(techniques);
    if (excluded.some(key => present.has(key))) return false;
    if (mode === 'surprise' || required.length === 0) return true;
    return mode === 'random' ? required.some(key => present.has(key)) :
        required.every(key => present.has(key));
}

export function shuffle(items, rng = Math.random) {
    const result = items.slice();
    for (let i = result.length - 1; i > 0; i--) {
        const j = Math.floor(rng() * (i + 1));
        [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
}

export function availablePuzzles(puzzles, level, seen, avoidSeen) {
    return puzzles.filter(p => (level === 'any' || p.level === level) &&
        (!avoidSeen || !seen.has(p.digits)));
}


// Roll a feasible configuration using a real, fully analyzed puzzle as a witness.
// Required techniques are present in its solution path; exclusions are absent.
export function rollConfiguration(puzzles, previous, rng = Math.random) {
    const ids = TECHNIQUE_GROUPS.flatMap(g => g.items.map(([id]) => id));
    const basics = new Set(TECHNIQUE_GROUPS[0].items.map(([id]) => id));
    const eligible = puzzles.filter(p => LEVELS.some(l => l.id === p.level) &&
        Array.isArray(p.techniques) && p.techniques.some(t => ids.includes(t)));
    if (!eligible.length) return null;
    const signature = config => config ? JSON.stringify([config.level,
        Object.entries(config.selections).sort(([a],[b]) => a.localeCompare(b))]) : '';
    const before = signature(previous);
    let config, witness;
    for (let attempt = 0; attempt < 20; attempt++) {
        witness = eligible[Math.floor(rng() * eligible.length)];
        const present = ids.filter(t => witness.techniques.includes(t));
        const advanced = present.filter(t => !basics.has(t));
        const absent = ids.filter(t => !present.includes(t));
        const must = advanced.length ? advanced : present;
        const count = 1 + Math.floor(rng() * Math.min(3, must.length));
        const required = shuffle(must, rng).slice(0, count);
        const excluded = shuffle(absent, rng).slice(0, Math.floor(rng() * (Math.min(3, absent.length) + 1)));
        config = {level:witness.level, selections:Object.fromEntries([
            ...required.map(t => [t,'required']), ...excluded.map(t => [t,'excluded']),
        ])};
        if (signature(config) !== before) return config;
    }
    // Even an identical RNG roll can produce a different feasible configuration.
    const extra = ids.find(t => !witness.techniques.includes(t));
    if (extra) {
        if (config.selections[extra] === 'excluded') delete config.selections[extra];
        else config.selections[extra] = 'excluded';
    }
    else {
        const extraRequired = ids.find(t => !config.selections[t]);
        if (extraRequired) config.selections[extraRequired] = 'required';
    }
    return config;
}
