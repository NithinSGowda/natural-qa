"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.main = main;
const yargs_1 = __importDefault(require("yargs"));
const helpers_1 = require("yargs/helpers");
const config_1 = require("./config");
const runner_1 = require("./runner");
const reporter_1 = require("./reporter");
async function main() {
    await (0, yargs_1.default)((0, helpers_1.hideBin)(process.argv))
        .command('run', 'Run tests', (yargs) => {
        return yargs
            .option('config', {
            alias: 'c',
            type: 'string',
            description: 'Path to config file'
        });
    }, async (argv) => {
        try {
            const config = (0, config_1.loadConfig)(process.cwd()); // TODO: support custom config path
            const runner = new runner_1.Runner(config);
            const results = await runner.run();
            (0, reporter_1.generateReport)(results, config);
            const hasFailure = results.some(s => s.testResults.some(t => !t.result.success));
            if (hasFailure) {
                process.exit(1);
            }
        }
        catch (error) {
            console.error(error.message);
            process.exit(1);
        }
    })
        .help()
        .argv;
}
