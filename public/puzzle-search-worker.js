import { analyzePuzzle, generateXSample } from './puzzle-analyzer.js';
self.onmessage = ({data}) => {
    try {
        if(data.action==='generate-x'){
            const deadline=Date.now()+20000;
            const seen=new Set(data.seen||[]);
            for(let attempt=0;attempt<80 && Date.now()<deadline;attempt++){
                const samples=generateXSample(Math.random,deadline).filter(p=>
                    (data.level==='any'||p.level===data.level)&&!seen.has(p.digits));
                if(samples.length){
                    self.postMessage({id:data.id,puzzle:samples[Math.floor(Math.random()*samples.length)]});return;
                }
                if(attempt%5===0)self.postMessage({id:data.id,progress:attempt+1});
            }
            self.postMessage({id:data.id,puzzle:null});return;
        }
        self.postMessage({id:data.id, techniques:analyzePuzzle(data.digits)});
    } catch (error) { self.postMessage({id:data.id, techniques:null, puzzle:null}); }
};
