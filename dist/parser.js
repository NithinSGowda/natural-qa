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
exports.findTests = findTests;
exports.parseTestFile = parseTestFile;
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
const glob_1 = require("glob");
async function findTests(testsDir = 'tests') {
    const files = await (0, glob_1.glob)('**/*.md', { cwd: testsDir, absolute: true });
    const suites = {};
    for (const file of files) {
        const relativePath = path.relative(testsDir, file);
        const parts = relativePath.split(path.sep);
        // Use directory name as suite name, or 'root' if in top level
        const suiteName = parts.length > 1 ? parts[0] : 'default';
        if (!suites[suiteName]) {
            suites[suiteName] = { name: suiteName, files: [] };
        }
        const testFile = parseTestFile(file, suiteName);
        suites[suiteName].files.push(testFile);
    }
    return Object.values(suites);
}
function parseTestFile(filePath, suiteName) {
    const content = fs.readFileSync(filePath, 'utf-8');
    const lines = content.split('\n');
    const steps = [];
    let currentSection = null;
    let name = path.basename(filePath, '.md');
    // Check for Title in the first few lines
    for (const line of lines) {
        const trimmed = line.trim();
        if (trimmed.startsWith('# ')) {
            name = trimmed.substring(2).trim();
            break;
        }
    }
    for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed)
            continue;
        if (trimmed.startsWith('## Given')) {
            currentSection = 'given';
        }
        else if (trimmed.startsWith('## When')) {
            currentSection = 'when';
        }
        else if (trimmed.startsWith('## Then')) {
            currentSection = 'then';
        }
        else if (currentSection && !trimmed.startsWith('#')) {
            steps.push({
                type: currentSection,
                content: trimmed
            });
        }
    }
    return {
        path: filePath,
        name,
        suiteName,
        steps,
        rawContent: content
    };
}
