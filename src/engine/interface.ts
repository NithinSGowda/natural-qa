
export interface TestContext {
  env: Record<string, string>;
}

export interface TestResult {
  success: boolean;
  logs: string[];
  error?: string;
  screenshotPath?: string;
  durationMs: number;
}

export interface TestEngine {
  run(code: string, context: TestContext): Promise<TestResult>;
}
