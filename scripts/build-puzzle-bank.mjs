import { mkdir, writeFile } from 'node:fs/promises';
import { Worker } from 'node:worker_threads';
import { classicLevel, shuffle, LEVELS } from '../src/lib/puzzle-search.js';
import { generateXSample, solvePuzzle } from '../src/lib/diagonal-sudoku.js';

const source='https://raw.githubusercontent.com/grantm/sudoku-exchange-puzzle-bank/d8c8ebaee0c08c412cfba96af1923dfa61c83317/';
const classic=[];
const counts=Object.fromEntries(LEVELS.map(l=>[l.id,0]));
for(const bucket of ['easy','medium','hard','diabolical']){
    const response=await fetch(source+bucket+'.txt',{signal:AbortSignal.timeout(90000)});
    if(!response.ok)throw Error('Puzzle bank download failed: '+response.status);
    const data=await response.text();
    for(const line of data.split('\n')){
        const [,raw,score]=line.trim().split(/\s+/);
        const digits=raw?.replace(/\./g,'0');
        if(!digits||!/^\d{81}$/.test(digits)||!score||!Number.isFinite(Number(score)))continue;
        const rating=Number(score),level=classicLevel(rating);
        if(counts[level]>=1600)continue;
        classic.push({digits,level,rating});
        counts[level]++;
    }
}
if(LEVELS.some(l=>!counts[l.id]))throw Error('Missing a classic difficulty tier');
console.log('Classic puzzle counts:',counts);

// Prioritize a spread of harder puzzles, while indexing some of every tier.
const candidates=[];
for(const [level,n] of [['easy',40],['medium',80],['hard',220],['expert',350],['master',450]]){
    candidates.push(...shuffle(classic.filter(p=>p.level===level)).slice(0,n));
}
const queue=shuffle(candidates);
const deadline=Date.now()+150000;
let next=0, analyzed=0;
async function indexLane(){
    let worker;
    try{
        while(next<queue.length && Date.now()<deadline){
            const p=queue[next++];
            worker ||= new Worker(new URL('./index-worker.mjs',import.meta.url));
            const result=await new Promise(resolve=>{
                const finish=value=>{clearTimeout(timer);worker.removeListener('message',message);
                    worker.removeListener('error',failure);resolve(value);};
                const message=value=>finish({value});
                const failure=()=>finish({failed:true});
                const timer=setTimeout(()=>finish({failed:true}),Math.min(8000,Math.max(1,deadline-Date.now())));
                worker.once('message',message);
                worker.once('error',failure);
                worker.postMessage(p.digits);
            });
            if(result.failed){await worker.terminate();worker=undefined;}
            else if(Array.isArray(result.value)){p.techniques=result.value;analyzed++;}
        }
    }finally{if(worker)await worker.terminate();}
}
await Promise.all([indexLane(),indexLane()]);
console.log('Logically analyzed:',analyzed);
if(!analyzed)throw Error('No puzzles successfully analyzed; check analyzer integration');

// Generate the separate X bank, independently verifying every retained puzzle.
const diagonal=[], seen=new Set(), xCounts=Object.fromEntries(LEVELS.map(l=>[l.id,0]));
const xDeadline=Date.now()+90000;
for(let attempt=0;attempt<700 && Date.now()<xDeadline;attempt++){
    if(LEVELS.every(l=>xCounts[l.id]>=100))break;
    for(const p of generateXSample(Math.random,xDeadline)){
        if(seen.has(p.digits)||xCounts[p.level]>=150)continue;
        const valid=solvePuzzle(p.digits,{diagonal:true,timeout:500,maxNodes:500000});
        if(valid.timedOut||valid.solutions.length!==1)continue;
        seen.add(p.digits);diagonal.push(p);xCounts[p.level]++;
    }
}
console.log('Sudoku X counts:',xCounts);
if(!diagonal.length)throw Error('No unique Sudoku X puzzles generated');
await mkdir('public',{recursive:true});
await writeFile('public/puzzle-bank.json',JSON.stringify({version:1,classic,diagonal}));
