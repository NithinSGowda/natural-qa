
import { Config } from './config';
import { findTests, TestFile } from './parser';
import { Cache } from './cache';
import { OpenAIProvider } from './llm/openai';
import { StagehandEngine } from './engine/stagehand';
import { TestResult } from './engine/interface';
import { LLMProvider } from './llm/interface';

export interface SuiteResult {
  suiteName: string;
  testResults: Array<{
    testName: string;
    file: string;
    result: TestResult;
  }>;
}

export class Runner {
  private config: Config;
  private cache: Cache;
  private llm: LLMProvider;
  
  constructor(config: Config) {
    this.config = config;
    this.cache = new Cache(config);
    // Factory for LLM (for now just OpenAI)
    this.llm = new OpenAIProvider(config);
  }

  async run(): Promise<SuiteResult[]> {
    const suites = await findTests();
    const results: SuiteResult[] = [];

    // Flatten tests to run them in parallel
    const allTests: Array<{ suiteName: string; test: TestFile }> = [];
    for (const suite of suites) {
      for (const test of suite.files) {
        allTests.push({ suiteName: suite.name, test });
      }
    }

    // Basic parallelism: run all at once (limited by Node event loop and system resources)
    // PRODLIMIT: implement a queue/limit if needed. For now Config.execution.parallelism is 'max' so Promise.all
    const testPromises = allTests.map(async ({ suiteName, test }) => {
      const result = await this.runTest(test);
      return { suiteName, testName: test.name, file: test.path, result };
    });

    const flatResults = await Promise.all(testPromises);

    // Group back results
    const resultsMap: Record<string, SuiteResult> = {};
    for (const res of flatResults) {
      if (!resultsMap[res.suiteName]) {
        resultsMap[res.suiteName] = { suiteName: res.suiteName, testResults: [] };
      }
      resultsMap[res.suiteName].testResults.push(res);
    }

    return Object.values(resultsMap);
  }

  private async runTest(test: TestFile): Promise<TestResult> {
    const engineName = this.config.engine;
    const modelName = this.config.llm.model;
    
    // Compute Hash
    const hash = this.cache.computeHash(test.rawContent, engineName, modelName);

    // 1. Check Cache
    let code: string | undefined;
    const cached = await this.cache.get(hash, engineName);
    
    if (cached) {
      code = cached.code;
    } else {
      // 2. Generate Code
      code = await this.generateCode(test);
      
      // 3. Cache Code
      await this.cache.set(hash, engineName, {
        code,
        metadata: {
          testName: test.name,
          filePath: test.path
        }
      });
    }

    // 4. Execute
    const engine = new StagehandEngine(); // Instantiate per test or reuse? Per test is safer for isolation.
    // However, engine might be heavy. Stagehand creation is lightweight, init() is heavy.
    
    const context = {
      // Pass all env vars for now, or filter based on config?
      // Security: ONLY pass process.env if explicitly allowed? 
      // Prompt says "allowed: env variable access".
      env: process.env as Record<string, string>
    };

    return await engine.run(code, context);
  }

  private async generateCode(test: TestFile): Promise<string> {
    const prompt = `
You are an expert automation engineer using Stagehand.
Convert the following Markdown test case into executable JavaScript/TypeScript code using Stagehand's API.

Test Name: \${test.name}

Markdown Steps:
\${test.rawContent}

Instructions:
1. Use 'page.goto(url)' to navigate.
2. Use 'page.act(action)' for interactions.
3. Use 'page.observe(instruction)' if needed check state.
4. Use standard assertions like 'expect(value).toBe(expected)' if needed.
5. The code will be wrapped in an async function (page, env, expect) => { ... }.
6. Return ONLY the code body. Do not include imports or surrounding function definition.
7. Use 'env.VAR_NAME' to access environment variables.
    `;

    return await this.llm.generateCode(prompt);
  }
}
