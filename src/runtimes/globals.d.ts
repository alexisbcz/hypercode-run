// Ambient declarations for the runtimes.
export {};

declare global {
  // Globals installed by loader scripts (wasm_exec.js, CDN bundles, Emscripten).
  interface Window {
    Go: any;
    _yaegiRun: any;
    loadPyodide: any;
    THREE: any;
    [key: string]: any;
  }
}
