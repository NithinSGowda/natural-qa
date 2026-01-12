"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.OpenAIProvider = void 0;
const openai_1 = __importDefault(require("openai"));
class OpenAIProvider {
    client;
    model;
    constructor(config) {
        const apiKey = process.env[config.llm.apiKeyEnv];
        if (!apiKey) {
            throw new Error(`Environment variable ${config.llm.apiKeyEnv} is not set`);
        }
        this.client = new openai_1.default({
            apiKey: apiKey,
        });
        this.model = config.llm.model;
    }
    async generateCode(prompt) {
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
exports.OpenAIProvider = OpenAIProvider;
