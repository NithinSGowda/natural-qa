
import yargs from 'yargs';
import { hideBin } from 'yargs/helpers';
import { loadConfig } from './config';
import { Runner } from './runner';
import { generateReport } from './reporter';

export async function main() {
  await yargs(hideBin(process.argv))
    .command('run', 'Run tests', (yargs) => {
      return yargs
        .option('config', {
            alias: 'c',
            type: 'string',
            description: 'Path to config file'
        })
    }, async (argv) => {
      try {
        const config = loadConfig(process.cwd()); // TODO: support custom config path
        const runner = new Runner(config);
        const results = await runner.run();
        
        generateReport(results, config);
        
        const hasFailure = results.some(s => s.testResults.some(t => !t.result.success));
        if (hasFailure) {
          process.exit(1);
        }
      } catch (error: any) {
        console.error(error.message);
        process.exit(1);
      }
    })
    .help()
    .argv;
}
