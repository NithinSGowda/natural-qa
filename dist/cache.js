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
exports.Cache = void 0;
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
const crypto = __importStar(require("crypto"));
class Cache {
    cacheDir;
    enabled;
    constructor(config) {
        this.enabled = config.cache.enabled;
        this.cacheDir = config.cache.directory;
    }
    getCachePath(hash, engine) {
        return path.join(this.cacheDir, engine, `${hash}.json`);
    }
    computeHash(content, engine, model) {
        const hash = crypto.createHash('sha256');
        hash.update(content);
        hash.update(engine);
        hash.update(model);
        // Include minimal other things that might affect generation
        return hash.digest('hex');
    }
    async get(hash, engine) {
        if (!this.enabled)
            return null;
        const cachePath = this.getCachePath(hash, engine);
        if (fs.existsSync(cachePath)) {
            try {
                const data = fs.readFileSync(cachePath, 'utf-8');
                return JSON.parse(data);
            }
            catch (e) {
                console.error(`Failed to read cache at ${cachePath}`, e);
                return null;
            }
        }
        return null;
    }
    async set(hash, engine, entry) {
        if (!this.enabled)
            return;
        const cachePath = this.getCachePath(hash, engine);
        const dir = path.dirname(cachePath);
        if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir, { recursive: true });
        }
        const fullEntry = {
            hash,
            engine,
            generatedAt: new Date().toISOString(),
            ...entry
        };
        fs.writeFileSync(cachePath, JSON.stringify(fullEntry, null, 2));
    }
}
exports.Cache = Cache;
