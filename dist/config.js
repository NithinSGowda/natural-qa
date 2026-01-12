"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.ConfigSchema = void 0;
exports.loadConfig = loadConfig;
const zod_1 = require("zod");
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
exports.ConfigSchema = zod_1.z.object({
    engine: zod_1.z.enum(['stagehand']).default('stagehand'),
    llm: zod_1.z.object({
        provider: zod_1.z.enum(['openai', 'anthropic', 'google', 'groq', 'azure-openai']),
        model: zod_1.z.string(),
        apiKeyEnv: zod_1.z.string().default('OPENAI_API_KEY'),
    }),
    execution: zod_1.z.object({
        parallelism: zod_1.z.union([zod_1.z.number(), zod_1.z.literal('max')]).default('max'),
        browserReuse: zod_1.z.boolean().default(false),
        timeoutMs: zod_1.z.number().default(60000),
    }).default({
        parallelism: 'max',
        browserReuse: false,
        timeoutMs: 60000
    }),
    assertions: zod_1.z.object({
        aiSemantic: zod_1.z.boolean().default(false),
    }).default({
        aiSemantic: false
    }),
    cache: zod_1.z.object({
        enabled: zod_1.z.boolean().default(true),
        directory: zod_1.z.string().default('.natural-qa/cache'),
    }).default({
        enabled: true,
        directory: '.natural-qa/cache'
    }),
    report: zod_1.z.object({
        type: zod_1.z.enum(['html']).default('html'),
        outputDir: zod_1.z.string().default('.natural-qa/report'),
    }).default({
        type: 'html',
        outputDir: '.natural-qa/report'
    }),
});
function loadConfig(cwd = process.cwd()) {
    const configPath = path.join(cwd, 'natural-qa.config.json');
    if (!fs.existsSync(configPath)) {
        throw new Error(`Configuration file not found at ${configPath}`);
    }
    try {
        const rawConfig = JSON.parse(fs.readFileSync(configPath, 'utf-8'));
        return exports.ConfigSchema.parse(rawConfig);
    }
    catch (error) {
        if (error instanceof zod_1.z.ZodError) {
            // ZodError has issues/errors
            throw new Error(`Invalid configuration: ${error.issues.map((e) => `${e.path.join('.')}: ${e.message}`).join(', ')}`);
        }
        throw error;
    }
}
