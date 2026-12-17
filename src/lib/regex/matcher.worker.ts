import {
  executeMatches,
  type WorkerRequest,
  type WorkerResponse,
} from "./execute";

const post = (message: WorkerResponse) => self.postMessage(message);

self.onmessage = (event: MessageEvent<WorkerRequest>) => {
  const { id, source, flags, text } = event.data;
  post({ type: "result", id, result: executeMatches(source, flags, text) });
};

post({ type: "ready" });
