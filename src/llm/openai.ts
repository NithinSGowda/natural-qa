
import OpenAI from 'openai';
import { LLMProvider } from './interface';
import { Config } from '../config';

export class OpenAIProvider implements LLMProvider {
  private client: OpenAI;
  private model: string;

  constructor(config: Config) {
    const apiKey = process.env[config.llm.apiKeyEnv];
    if (!apiKey) {
      throw new Error(`Environment variable ${config.llm.apiKeyEnv} is not set`);
    }

    this.client = new OpenAI({
      apiKey: apiKey,
    });
    this.model = config.llm.model;
  }

  async generateCode(prompt: string): Promise<string> {
    const response = await this.client.chat.completions.create({
      model: this.model,
      messages: [
        { role: 'system', content: 'You are an expert browser automation engineer. You generate deterministic Stagehand code based on markdown steps. Return ONLY code.' },
        { role: 'user', content: prompt }
      ],
      temperature: 0,
    });

    const content = response.choices[0].message.content || '';
    // Strip markdown code blocks if present
    return content.replace(/```typescript|```js|```/g, '').trim();
  }
}
