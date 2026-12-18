import { chooseCpuMove } from './game.js';

self.addEventListener('message', ({ data: state }) => {
  self.postMessage(chooseCpuMove(state));
});
