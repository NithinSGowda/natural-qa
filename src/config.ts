
import { z } from 'zod';
import * as fs from 'fs';
import * as path from 'path';

export const ConfigSchema = z.object({
  engine: z.enum(['stagehand']).default('stagehand'),
  llm: z.object({
    provider: z.enum(['openai', 'anthropic', 'google', 'groq', 'azure-openai']),
    model: z.string(),
    apiKeyEnv: z.string().default('OPENAI_API_KEY'),
  }),
  execution: z.object({
    parallelism: z.union([z.number(), z.literal('max')]).default('max'),
    browserReuse: z.boolean().default(false),
    timeoutMs: z.number().default(60000),
  }).default({
    parallelism: 'max',
    browserReuse: false,
    timeoutMs: 60000
  }),
  assertions: z.object({
    aiSemantic: z.boolean().default(false),
  }).default({
    aiSemantic: false
  }),
  cache: z.object({
    enabled: z.boolean().default(true),
    directory: z.string().default('.natural-qa/cache'),
  }).default({
    enabled: true,
    directory: '.natural-qa/cache'
  }),
  report: z.object({
    type: z.enum(['html']).default('html'),
    outputDir: z.string().default('.natural-qa/report'),
  }).default({
    type: 'html',
    outputDir: '.natural-qa/report'
  }),
});

export type Config = z.infer<typeof ConfigSchema>;

export function loadConfig(cwd: string = process.cwd()): Config {
  const configPath = path.join(cwd, 'natural-qa.config.json');
  
  if (!fs.existsSync(configPath)) {
    throw new Error(`Configuration file not found at ${configPath}`);
  }

  try {
    const rawConfig = JSON.parse(fs.readFileSync(configPath, 'utf-8'));
    return ConfigSchema.parse(rawConfig);
  } catch (error: any) {
    if (error instanceof z.ZodError) {
        // ZodError has issues/errors
      throw new Error(`Invalid configuration: ${error.issues.map((e: any) => `${e.path.join('.')}: ${e.message}`).join(', ')}`);
    }
    throw error;
  }
}
