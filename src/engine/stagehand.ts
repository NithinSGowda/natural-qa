
import { Stagehand } from '@browserbasehq/stagehand';
import { TestEngine, TestResult, TestContext } from './interface';

export class StagehandEngine implements TestEngine {
  async run(code: string, context: TestContext): Promise<TestResult> {
    const logs: string[] = [];
    const stagehand = new Stagehand({
      env: "LOCAL", 
      verbose: 1,
    });

    try {
      await stagehand.init();
      const page = (stagehand as any).page;
      if (!page) {
        // Fallback or error
        console.warn('stagehand.page is undefined, using stagehand instance as page');
        // If stagehand IS the page (unlikely given init), but let's try
      }
      
      // Expose context.env to the script
      const env = context.env;
      
      // We wrap the code in an async function and execute it
      // The code is expected to be a series of await statements or logic using 'page'
      // Example code: "await page.goto('...'); await page.act('...');"
      const asyncFunction = new Function('page', 'env', 'expect', `
        return (async () => {
          ${code}
        })();
      `);

      // Mock expect for now or import a real assertion library
      const expect = (actual: any) => ({
        toBe: (expected: any) => {
            if (actual !== expected) throw new Error(`Expected ${expected} but got ${actual}`);
        },
        toBeTruthy: () => {
             if (!actual) throw new Error(`Expected truthy value but got ${actual}`);
        }
      });

      const startTime = Date.now();
      await asyncFunction(page, env, expect);
      const durationMs = Date.now() - startTime;

      logs.push('Execution completed successfully');

      return {
        success: true,
        logs,
        durationMs
      };

    } catch (error: any) {
      logs.push(`Error: ${error.message}`);
      
      return {
        success: false,
        logs,
        error: error.message,
        durationMs: 0 
      };
    } finally {
      await stagehand.close();
    }
  }
}
