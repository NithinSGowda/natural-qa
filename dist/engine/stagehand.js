"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.StagehandEngine = void 0;
const stagehand_1 = require("@browserbasehq/stagehand");
class StagehandEngine {
    async run(code, context) {
        const logs = [];
        const stagehand = new stagehand_1.Stagehand({
            env: "LOCAL",
            verbose: 1,
        });
        try {
            await stagehand.init();
            const page = stagehand.page;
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
            const expect = (actual) => ({
                toBe: (expected) => {
                    if (actual !== expected)
                        throw new Error(`Expected ${expected} but got ${actual}`);
                },
                toBeTruthy: () => {
                    if (!actual)
                        throw new Error(`Expected truthy value but got ${actual}`);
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
        }
        catch (error) {
            logs.push(`Error: ${error.message}`);
            return {
                success: false,
                logs,
                error: error.message,
                durationMs: 0
            };
        }
        finally {
            await stagehand.close();
        }
    }
}
exports.StagehandEngine = StagehandEngine;
