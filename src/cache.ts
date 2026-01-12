
import * as fs from 'fs';
import * as path from 'path';
import * as crypto from 'crypto';
import { Config } from './config';

export interface CacheEntry {
  hash: string;
  engine: string;
  generatedAt: string;
  code: string;
  metadata: {
    testName: string;
    filePath: string;
  };
}

export class Cache {
  private cacheDir: string;
  private enabled: boolean;

  constructor(config: Config) {
    this.enabled = config.cache.enabled;
    this.cacheDir = config.cache.directory;
  }

  private getCachePath(hash: string, engine: string): string {
    return path.join(this.cacheDir, engine, `${hash}.json`);
  }

  computeHash(content: string, engine: string, model: string): string {
    const hash = crypto.createHash('sha256');
    hash.update(content);
    hash.update(engine);
    hash.update(model);
    // Include minimal other things that might affect generation
    return hash.digest('hex');
  }

  async get(hash: string, engine: string): Promise<CacheEntry | null> {
    if (!this.enabled) return null;
    
    const cachePath = this.getCachePath(hash, engine);
    if (fs.existsSync(cachePath)) {
        try {
            const data = fs.readFileSync(cachePath, 'utf-8');
            return JSON.parse(data) as CacheEntry;
        } catch (e) {
            console.error(`Failed to read cache at ${cachePath}`, e);
            return null;
        }
    }
    return null;
  }

  async set(hash: string, engine: string, entry: Omit<CacheEntry, 'hash' | 'engine' | 'generatedAt'>): Promise<void> {
    if (!this.enabled) return;

    const cachePath = this.getCachePath(hash, engine);
    const dir = path.dirname(cachePath);
    
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }

    const fullEntry: CacheEntry = {
      hash,
      engine,
      generatedAt: new Date().toISOString(),
      ...entry
    };

    fs.writeFileSync(cachePath, JSON.stringify(fullEntry, null, 2));
  }
}
