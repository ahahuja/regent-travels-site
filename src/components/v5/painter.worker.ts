// Off the main thread, so the scroll and the words stay smooth while a heavy scene is being drawn.
import { painter, type Look } from './painter';

let paint: ReturnType<typeof painter> = null;
self.onmessage = ({ data }: MessageEvent<Look | { canvas: OffscreenCanvas; base: string; old: boolean }>) => {
  if ('canvas' in data) paint = painter(data.canvas, data.base, (word) => self.postMessage(word), data.old);
  else paint?.see(data);
};
