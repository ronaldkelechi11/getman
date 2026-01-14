interface VsCodeApi {
  getState(): unknown;
  setState(newState: unknown): void;
  postMessage(message: unknown): void;
}

declare global {
  const vscode: VsCodeApi;
  function acquireVsCodeApi(): VsCodeApi;
}
