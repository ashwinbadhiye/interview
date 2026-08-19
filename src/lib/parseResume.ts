declare global {
  var pdfjsWorker: { WorkerMessageHandler: unknown } | undefined;
}

export async function extractTextFromPdf(buffer: Buffer): Promise<string> {
  const { PDFParse } = await import("pdf-parse");

  // pdfjs-dist (which pdf-parse wraps) falls back to `import(workerSrc)` when
  // no worker is registered, and that dynamic specifier isn't statically
  // analyzable by Next's server bundler ("Cannot find package '[project]'").
  // pdf.js checks `globalThis.pdfjsWorker` before attempting that dynamic
  // import, so statically importing the worker module ourselves and stashing
  // it there sidesteps the bundler entirely — we're in Node.js here, not a
  // browser, so this just runs the worker code on the main thread.
  if (!globalThis.pdfjsWorker) {
    globalThis.pdfjsWorker = await import(
      /* webpackIgnore: true */ "pdfjs-dist/legacy/build/pdf.worker.mjs"
    );
  }

  const parser = new PDFParse({ data: buffer });
  try {
    const result = await parser.getText();
    return result.text;
  } finally {
    await parser.destroy();
  }
}
