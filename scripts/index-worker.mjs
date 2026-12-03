import { parentPort } from 'node:worker_threads';
import { analyzePuzzle } from '../public/puzzle-analyzer.js';
parentPort.on('message', digits => {
    try { parentPort.postMessage(analyzePuzzle(digits)); }
    catch (error) { parentPort.postMessage(null); }
});
