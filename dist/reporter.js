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
exports.generateReport = generateReport;
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
function generateReport(results, config) {
    const reportDir = config.report.outputDir;
    if (!fs.existsSync(reportDir)) {
        fs.mkdirSync(reportDir, { recursive: true });
    }
    const html = `
<!DOCTYPE html>
<html>
<head>
  <title>Natural-QA Report</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; padding: 20px; background: #f5f5f5; }
    .suite { background: white; margin-bottom: 20px; padding: 20px; border-radius: 8px; box-shadow: 0 1px 3px rgba(0,0,0,0.1); }
    .suite-header { font-size: 1.2em; font-weight: bold; margin-bottom: 10px; border-bottom: 1px solid #eee; padding-bottom: 10px; }
    .test { margin: 10px 0; padding: 10px; border: 1px solid #eee; border-radius: 4px; }
    .test.pass { border-left: 4px solid #4caf50; }
    .test.fail { border-left: 4px solid #f44336; }
    .test-header { display: flex; justify-content: space-between; align-items: center; }
    .status { padding: 4px 8px; border-radius: 4px; font-size: 0.8em; font-weight: bold; }
    .status.pass { background: #e8f5e9; color: #2e7d32; }
    .status.fail { background: #ffebee; color: #c62828; }
    .logs { background: #f5f5f5; padding: 10px; border-radius: 4px; margin-top: 10px; font-family: monospace; font-size: 0.9em; white-space: pre-wrap; display: none; }
    .test:hover .logs { display: block; }
    .duration { color: #666; font-size: 0.9em; }
    .error { color: #c62828; margin-top: 5px; }
  </style>
</head>
<body>
  <h1>Test Report</h1>
  ${results.map(suite => `
    <div class="suite">
      <div class="suite-header">${suite.suiteName}</div>
      ${suite.testResults.map(test => `
        <div class="test ${test.result.success ? 'pass' : 'fail'}">
          <div class="test-header">
            <strong>${test.testName}</strong>
            <div>
              <span class="duration">${test.result.durationMs}ms</span>
              <span class="status ${test.result.success ? 'pass' : 'fail'}">${test.result.success ? 'PASS' : 'FAIL'}</span>
            </div>
          </div>
          ${test.result.error ? `<div class="error">${test.result.error}</div>` : ''}
          <div class="logs">${test.result.logs.join('\n')}</div>
        </div>
      `).join('')}
    </div>
  `).join('')}
</body>
</html>
  `;
    fs.writeFileSync(path.join(reportDir, 'index.html'), html);
    console.log(`Report generated at ${path.join(reportDir, 'index.html')}`);
}
