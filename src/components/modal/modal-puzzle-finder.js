import { useState, useEffect, useRef } from 'react';
import { LEVELS, TECHNIQUE_GROUPS, availablePuzzles, shuffle, techniqueMatches } from '../../lib/puzzle-search';
import './modal-puzzle-finder.css';

const SEEN_KEY='puzzle-finder-seen-v1';
function readSeen(variant){
    const seen=new Set();
    try{
        const records=JSON.parse(localStorage.getItem(SEEN_KEY)||'[]');
        for(const value of records)if(typeof value==='string'&&value.startsWith(variant+':'))seen.add(value.slice(variant.length+1));
        for(const key of Object.keys(localStorage)){
            const prefix=variant==='x'?'save-x-':'save-';
            if(key.startsWith(prefix)&&/^\d{81}$/.test(key.slice(prefix.length)))seen.add(key.slice(prefix.length));
        }
    }catch(error){/* storage is optional */}
    return seen;
}
function remember(puzzle,variant){
    try{
        const values=JSON.parse(localStorage.getItem(SEEN_KEY)||'[]');
        const key=variant+':'+puzzle.digits;
        localStorage.setItem(SEEN_KEY,JSON.stringify([...new Set([...values,key])].slice(-10000)));
        if(Array.isArray(puzzle.techniques)){
            sessionStorage.setItem('puzzle-techniques:'+puzzle.digits,JSON.stringify(puzzle.techniques));
        }
    }catch(error){/* private browsing may disable storage */}
}
const asset=name=>new URL(name,window.location.href).toString();

export default function ModalPuzzleFinder({modalHandler}){
    const [bank,setBank]=useState(null);
    const [loadError,setLoadError]=useState('');
    const [variant,setVariant]=useState('classic');
    const [level,setLevel]=useState('any');
    const [selections,setSelections]=useState({});
    const [searchMode,setSearchMode]=useState('strict');
    const [avoidSeen,setAvoidSeen]=useState(true);
    const [busy,setBusy]=useState(false);
    const [status,setStatus]=useState('');
    const job=useRef(null);
    const cache=useRef(new Map());
    function stopJob(){
        const current=job.current;
        if(!current)return;
        job.current=null;
        clearTimeout(current.deadline);
        clearTimeout(current.taskTimer);
        if(current.worker)current.worker.terminate();
    }
    useEffect(()=>{
        const controller=new AbortController();
        fetch(asset('puzzle-bank.json'),{signal:controller.signal})
            .then(r=>{if(!r.ok)throw Error('HTTP '+r.status);return r.json();})
            .then(data=>{
                if(!Array.isArray(data.classic)||!Array.isArray(data.diagonal))throw Error('Invalid puzzle bank');
                setBank(data);
            })
            .catch(error=>{if(error.name!=='AbortError')setLoadError('Puzzle bank unavailable: '+error.message);});
        return ()=>{controller.abort();stopJob();};
    },[]);
    const required=Object.values(selections).filter(v=>v==='required').length;
    const excluded=Object.values(selections).filter(v=>v==='excluded').length;
    const actualVariant=variant==='x'?'x':'classic';
    const pool=bank?availablePuzzles(variant==='x'?bank.diagonal:bank.classic,level,readSeen(actualVariant),avoidSeen):[];
    function finish(message){stopJob();setBusy(false);setStatus(message);}
    function launch(puzzle){
        stopJob();setBusy(false);
        remember(puzzle,actualVariant);
        const code=LEVELS.find(l=>l.id===puzzle.level)?.code;
        const params=new URLSearchParams({s:puzzle.digits});
        if(code)params.set('d',code);
        if(actualVariant==='x')params.set('x','1');
        window.location.assign('./?'+params.toString());
    }
    function generateFreshX(){
        if(busy)return;
        stopJob();
        setBusy(true);setStatus('Generating a unique Sudoku X…');
        const current={};job.current=current;
        try{
            current.worker=new Worker(asset('puzzle-search-worker.js'),{type:'module'});
        }catch(error){finish('Could not start the generator: '+error.message);return;}
        current.worker.onerror=()=>finish('The Sudoku X generator could not load.');
        current.worker.onmessage=({data})=>{
            if(job.current!==current)return;
            if(data.progress!==undefined){setStatus('Generating Sudoku X… '+data.progress+' grids tried');return;}
            if(data.puzzle)launch(data.puzzle);
            else finish('No fresh puzzle of this difficulty was found in the time limit. Try again or choose another level.');
        };
        current.deadline=setTimeout(()=>finish('Generation time limit reached. Try again.'),25000);
        current.worker.postMessage({id:1,action:'generate-x',level,seen:avoidSeen?[...readSeen('x')]:[]});
    }
    function find(mode){
        if(!bank||busy)return;
        setStatus('');
        if(variant==='technique'&&mode==='random'&&!required){setStatus('Mark at least one technique as Required, or choose Surprise me.');return;}
        if(!pool.length){setStatus('No unplayed puzzles in this difficulty. Allow repeats or choose another level.');return;}
        const filterNeeded=variant==='technique'&&(excluded>0||(mode!=='surprise'&&required>0));
        if(!filterNeeded){launch(shuffle(pool)[0]);return;}
        const known=pool.map(p=>Array.isArray(p.techniques)?p:{...p,techniques:cache.current.get(p.digits)});
        const matches=known.filter(p=>techniqueMatches(p.techniques,selections,mode));
        if(matches.length){launch(shuffle(matches)[0]);return;}
        const queue=shuffle(known.filter(p=>!Array.isArray(p.techniques)&&!cache.current.has(p.digits))).slice(0,200);
        if(!queue.length){setStatus('No matching logically analyzed puzzle. Relax one or more technique constraints.');return;}
        setBusy(true);setStatus('Searching additional puzzles…');
        const current={worker:null,index:0};job.current=current;
        current.deadline=setTimeout(()=>finish('No match within 35 seconds. Try again to search more puzzles, or relax the filters.'),35000);
        function advance(){
            if(job.current!==current)return;
            if(current.index>=queue.length){finish('No match in this search batch. Try again or relax your technique filters.');return;}
            if(!current.worker){
                try{current.worker=new Worker(asset('puzzle-search-worker.js'),{type:'module'});}
                catch(error){finish('Could not start the logical analyzer: '+error.message);return;}
                current.worker.onerror=()=>finish('The logical analyzer could not load.');
            }
            const p=queue[current.index++];
            setStatus('Analyzing puzzle '+current.index+' / '+queue.length+'…');
            current.worker.onmessage=({data})=>{
                if(job.current!==current)return;
                clearTimeout(current.taskTimer);
                cache.current.set(p.digits,data.techniques);
                if(techniqueMatches(data.techniques,selections,mode)){launch({...p,techniques:data.techniques});return;}
                advance();
            };
            current.taskTimer=setTimeout(()=>{
                if(job.current!==current)return;
                current.worker.terminate();current.worker=null;
                cache.current.set(p.digits,null);advance();
            },7000);
            current.worker.postMessage({id:current.index,digits:p.digits});
        }
        advance();
    }
    const changeVariant=v=>{stopJob();setBusy(false);setStatus('');setVariant(v);};
    return (
        <div className="modal puzzle-finder" role="dialog" aria-label="Puzzle finder">
            <h1>Find a puzzle</h1>
            <div className="finder-tabs" role="group" aria-label="Puzzle type">
                {[['classic','Regular Sudoku'],['technique','Technique finder'],['x','Sudoku X']].map(([id,label])=>
                    <button key={id} type="button" className={variant===id?'primary':''} aria-pressed={variant===id} onClick={()=>changeVariant(id)}>{label}</button>)}
            </div>
            <div className="finder-options">
                <label>Difficulty <select value={level} disabled={busy} onChange={e=>{setLevel(e.target.value);setStatus('');}}>
                    <option value="any">Any difficulty</option>
                    {LEVELS.map(l=><option key={l.id} value={l.id}>{l.label}</option>)}
                </select></label>
                <label className="finder-repeat"><input type="checkbox" checked={avoidSeen} disabled={busy} onChange={e=>setAvoidSeen(e.target.checked)}/> Avoid previously selected puzzles</label>
            </div>
            {variant==='x'&&<p className="finder-note">Both marked diagonals must also contain 1–9. X difficulty is approximate: singles, hidden singles, intersections, subsets, or beyond this grader (Master).</p>}
            {variant==='classic'&&<p className="finder-note">Random unique-solution puzzles from the public-domain SudokuExchange bank. Expert: 5.0–6.9; Master: 7.0+.</p>}
            {variant==='technique'&&<>
                <p className="finder-note">Choose your search mode and techniques, then press Start puzzle. Matches refer to the analyzer's logical solution path.</p>
                <fieldset className="finder-search-mode">
                    <legend>Search mode</legend>
                    <div className="finder-mode-options">
                        {[['strict','Strict'],['random','Random!'],['surprise','Surprise me!']].map(([id,label])=>
                            <button key={id} type="button" className={searchMode===id?'primary':''}
                                aria-pressed={searchMode===id} disabled={busy}
                                onClick={()=>{setSearchMode(id);setStatus('');}}>{label}</button>)}
                    </div>
                    <p className="finder-note">
                        {searchMode==='strict'?'All required techniques must appear.':
                            searchMode==='random'?'At least one required technique must appear.':
                                'Required techniques are ignored.'}
                        {' '}Exclusions always apply.
                    </p>
                </fieldset>
                <div className="finder-selection-summary">{required} required · {excluded} excluded <button type="button" disabled={busy} onClick={()=>setSelections({})}>Reset filters</button></div>
                <div className="finder-techniques">
                    {TECHNIQUE_GROUPS.map(group=><details key={group.name}>
                        <summary>{group.name}</summary>
                        {group.items.map(([id,label])=><label key={id} className="finder-technique">
                            <span>{label}</span>
                            <select aria-label={label} disabled={busy} value={selections[id]||'any'} onChange={e=>setSelections(old=>({...old,[id]:e.target.value}))}>
                                <option value="any">Any</option><option value="required">Require</option><option value="excluded">Exclude</option>
                            </select>
                        </label>)}
                    </details>)}
                </div>
                <p className="finder-note">No technique spoilers before solving.</p>
            </>}
            {loadError?<p role="alert">{loadError}</p>:!bank?<p role="status">Loading puzzle bank…</p>:
                <p className="finder-note">{pool.length.toLocaleString()} eligible puzzles before technique filtering.</p>}
            {status&&<p className="finder-status" role="status">{status}</p>}
            <div className="buttons finder-actions">
                {busy?<button type="button" onClick={()=>finish('Search cancelled.')}>Cancel search</button>:
                    variant==='technique'?
                        <button type="button" className="primary finder-start" disabled={!bank} onClick={()=>find(searchMode)}>Start puzzle</button>
                    :<>
                        <button className="primary" disabled={!bank} onClick={()=>find('surprise')}>Play random puzzle</button>
                        {variant==='x'&&<button type="button" onClick={generateFreshX}>Generate fresh X</button>}
                    </>}
                <button onClick={()=>modalHandler('close')}>Close</button>
            </div>
            <p className="finder-credit">Data: <a href="https://github.com/grantm/sudoku-exchange-puzzle-bank" target="_blank" rel="noreferrer">SudokuExchange</a>. Logical analyzer: <a href="https://github.com/gil/HoDoKu-ts/tree/e5b01c91b9dca647a5cf276d69f311a1517c7fcb" target="_blank" rel="noreferrer">HoDoKu-ts (GPL-3.0+)</a>, <a href="./hodoku-license.txt" target="_blank" rel="noreferrer">license</a>.</p>
        </div>
    );
}
