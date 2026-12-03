// Variant-aware units, uniqueness solver and conservative logical grading.
const ALL = 511;
const indices = Array.from({length:81}, (_, i) => i);
const rows = Array.from({length:9}, (_, r) => indices.filter(i => Math.floor(i/9) === r));
const cols = Array.from({length:9}, (_, c) => indices.filter(i => i%9 === c));
const boxes = Array.from({length:9}, (_, b) => indices.filter(i =>
    Math.floor(i/27)*3 + Math.floor((i%9)/3) === b));
export const DIAGONALS = [indices.filter(i => Math.floor(i/9) === i%9),
    indices.filter(i => Math.floor(i/9) + i%9 === 8)];
export const CLASSIC_UNITS = [...rows,...cols,...boxes];
export const X_UNITS = [...CLASSIC_UNITS,...DIAGONALS];
const unitIds = units => indices.map(i => units.map((u,j) => u.includes(i) ? j : -1).filter(j => j >= 0));
const classicIds = unitIds(CLASSIC_UNITS);
const xIds = unitIds(X_UNITS);
const xPeers = xIds.map((ids,i) => [...new Set(ids.flatMap(j => X_UNITS[j]))].filter(j => j !== i));
const countBits = mask => { let n=0; while(mask){mask &= mask-1; n++;} return n; };
const bitDigit = bit => 32 - Math.clz32(bit);
const bitList = mask => {const a=[];while(mask){const b=mask & -mask; a.push(b);mask ^= b;}return a;};
function shuffleLocal(a,rng) {
    for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]];}
    return a;
}
export function diagonalPeers(index) {
    return [...new Set(DIAGONALS.filter(u => u.includes(index)).flat())].filter(i => i !== index);
}

export function solvePuzzle(input, {diagonal=false, maxSolutions=2, timeout=3000, rng, maxNodes=500000}={}) {
    const digits = typeof input === 'string' ? input.replace(/[.]/g,'0') : Array.from(input).join('');
    if (!/^[0-9]{81}$/.test(digits)) return {solutions:[],timedOut:false,nodes:0};
    const values = Uint8Array.from(digits, Number);
    const ids = diagonal ? xIds : classicIds;
    const used = new Uint16Array(diagonal ? 29 : 27);
    const solutions=[];
    let nodes=0, timedOut=false;
    const end=Date.now()+timeout;
    for(let i=0;i<81;i++){
        if(!values[i])continue;
        const bit=1<<(values[i]-1);
        if(ids[i].some(j=>used[j]&bit))return {solutions,timedOut,nodes};
        ids[i].forEach(j=>{used[j]|=bit;});
    }
    function search(){
        if(timedOut || solutions.length>=maxSolutions)return;
        if(++nodes>maxNodes || (nodes%128===0 && Date.now()>end)){timedOut=true;return;}
        let chosen=-1,mask=0,best=10;
        for(let i=0;i<81;i++){
            if(values[i])continue;
            const candidate=ALL & ~ids[i].reduce((m,j)=>m|used[j],0);
            const n=countBits(candidate);
            if(!n)return;
            if(n<best){chosen=i;mask=candidate;best=n;if(n===1)break;}
        }
        if(chosen<0){solutions.push(Array.from(values).join(''));return;}
        let bits=bitList(mask);if(rng)bits=shuffleLocal(bits,rng);
        for(const bit of bits){
            values[chosen]=bitDigit(bit);
            ids[chosen].forEach(j=>{used[j]|=bit;});
            search();
            ids[chosen].forEach(j=>{used[j]^=bit;});
            values[chosen]=0;
            if(timedOut || solutions.length>=maxSolutions)return;
        }
    }
    search();
    return {solutions,timedOut,nodes};
}

// Grades the techniques this limited X-specific analyzer can actually solve.
// Master means beyond this analyzer, not a standardized human difficulty score.
export function gradeX(digits) {
    const values=Array.from(digits,Number);
    const masks=values.map((v,i)=>v ? 0 : ALL & ~xPeers[i].reduce((m,j)=>values[j] ? m | (1<<(values[j]-1)) : m,0));
    let hardest=0;
    const place=(i,bit)=>{values[i]=bitDigit(bit);masks[i]=0;for(const j of xPeers[i])masks[j]&=~bit;};
    function hidden(){
        for(const u of X_UNITS){
            for(let d=0;d<9;d++){
                const bit=1<<d;
                if(u.some(i=>values[i]===d+1))continue;
                const hits=u.filter(i=>masks[i]&bit);
                if(hits.length===1){place(hits[0],bit);return true;}
            }
        }
        return false;
    }
    function locked(){
        for(let a=0;a<X_UNITS.length;a++){
            const unit=X_UNITS[a];
            for(const bit of bitList(ALL)){
                const hits=unit.filter(i=>masks[i]&bit);
                if(hits.length<2)continue;
                for(let b=0;b<X_UNITS.length;b++){
                    if(a===b)continue;
                    const other=X_UNITS[b];
                    if(!hits.every(i=>other.includes(i)))continue;
                    let change=false;
                    for(const i of other)if(!unit.includes(i)&&(masks[i]&bit)){masks[i]&=~bit;change=true;}
                    if(change)return true;
                }
            }
        }
        return false;
    }
    function nakedSubsets(){
        for(const u of X_UNITS){
            const cells=u.filter(i=>masks[i]&&countBits(masks[i])<=3);
            for(let a=0;a<cells.length;a++)for(let b=a+1;b<cells.length;b++){
                const p=cells[a],q=cells[b],both=masks[p]|masks[q];
                const eliminate=(set,mask)=>{
                    let changed=false;
                    for(const i of u)if(!set.includes(i)&&(masks[i]&mask)){masks[i]&=~mask;changed=true;}
                    return changed;
                };
                if(countBits(both)===2&&eliminate([p,q],both))return true;
                for(let c=b+1;c<cells.length;c++){
                    const r=cells[c],union=both|masks[r];
                    if(countBits(union)===3&&eliminate([p,q,r],union))return true;
                }
            }
        }
        return false;
    }
    for(let n=0;n<1000;n++){
        if(values.every(Boolean))return ['easy','medium','hard','expert'][hardest];
        const i=masks.findIndex(m=>countBits(m)===1);
        if(i>=0){place(i,masks[i]);continue;}
        if(hidden()){hardest=Math.max(hardest,1);continue;}
        if(locked()){hardest=Math.max(hardest,2);continue;}
        if(nakedSubsets()){hardest=Math.max(hardest,3);continue;}
        break;
    }
    return 'master';
}

export function generateXSample(rng=Math.random, deadline=Date.now()+3000) {
    const full=solvePuzzle('0'.repeat(81),{diagonal:true,maxSolutions:1,rng,timeout:500});
    if(!full.solutions.length)return [];
    const puzzle=full.solutions[0].split('');
    const results=[];
    let clues=81;
    const milestones=new Set([44,38,34,30,26,22,18]);
    for(const i of shuffleLocal(indices.slice(),rng)){
        if(Date.now()>deadline)break;
        const previous=puzzle[i];puzzle[i]='0';
        const check=solvePuzzle(puzzle,{diagonal:true,timeout:100,maxNodes:100000});
        if(check.timedOut||check.solutions.length!==1){puzzle[i]=previous;continue;}
        clues--;
        if(milestones.has(clues)){
            const digits=puzzle.join('');
            results.push({digits,level:gradeX(digits)});
        }
    }
    const digits=puzzle.join('');
    if(!results.some(p=>p.digits===digits)&&clues<45)results.push({digits,level:gradeX(digits)});
    return results;
}
