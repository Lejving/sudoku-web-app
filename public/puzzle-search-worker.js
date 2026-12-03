import { analyzePuzzle } from './puzzle-analyzer.js';
self.onmessage = ({data}) => {
    try { self.postMessage({id:data.id, techniques:analyzePuzzle(data.digits)}); }
    catch (error) { self.postMessage({id:data.id, techniques:null}); }
};
