
import * as fs from 'fs';
import * as path from 'path';
import { glob } from 'glob';

export interface TestStep {
  type: 'given' | 'when' | 'then';
  content: string;
}

export interface TestSuite {
  name: string;
  files: TestFile[];
}

export interface TestFile {
  path: string;
  name: string;
  suiteName: string;
  steps: TestStep[];
  rawContent: string;
}

export async function findTests(testsDir: string = 'tests'): Promise<TestSuite[]> {
  const files = await glob('**/*.md', { cwd: testsDir, absolute: true });
  const suites: Record<string, TestSuite> = {};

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

export function parseTestFile(filePath: string, suiteName: string): TestFile {
  const content = fs.readFileSync(filePath, 'utf-8');
  const lines = content.split('\n');
  const steps: TestStep[] = [];
  
  let currentSection: 'given' | 'when' | 'then' | null = null;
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
    if (!trimmed) continue;

    if (trimmed.startsWith('## Given')) {
      currentSection = 'given';
    } else if (trimmed.startsWith('## When')) {
      currentSection = 'when';
    } else if (trimmed.startsWith('## Then')) {
      currentSection = 'then';
    } else if (currentSection && !trimmed.startsWith('#')) {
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
