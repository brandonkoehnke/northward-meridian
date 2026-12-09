import { UtilityError, type Analysis, type Progress } from "./types.ts";
import type { Request, Reply } from "./protocol.ts";
const scope = self as unknown as { onmessage: ((event: MessageEvent<Request>) => void) | null; postMessage: (reply: Reply) => void };
scope.onmessage = (event) => {
  const { id, job } = event.data;
  let lastProgress = -Infinity;
  const progress = (value: Progress) => {
    const now = performance.now();
    if (now - lastProgress >= 100 || value.processed === value.total) { lastProgress = now; scope.postMessage({ id, type: "progress", progress: value }); }
  };
  const run = async (): Promise<Analysis> => {
    switch (job.kind) {
      case "csv": return (await import("./csv.ts")).analyzeCsv(job.file,job.options,progress);
      case "text": return (await import("./text.ts")).analyzeText(job.file,job.encoding,progress);
      case "filenames": return (await import("./filenames.ts")).analyzePaths(job.paths,job.options,progress);
      case "metadata": return (await import("./images.ts")).analyzeMetadata(job.file,progress);
      case "photo-dimensions": return (await import("./images.ts")).analyzeImageDimensions(job.file,progress);
      case "subtitles": return (await import("./subtitles.ts")).analyzeSubtitles(job.file,job.options,progress);
    }
  };
  void run().then(result => scope.postMessage({id,type:"result",result})).catch(error => {
    scope.postMessage({id,type:"error",code:error instanceof UtilityError ? error.code : "PROCESSING_FAILED"});
  });
};
