const { spawn } = require('node:child_process');
const path = require('node:path');

const rootDir = __dirname;

function launch(name, dirName, args) {
  const child = spawn(process.execPath, args, {
    cwd: path.join(rootDir, dirName),
    stdio: 'inherit',
  });
  child.on('exit', (code) => {
    if (code !== 0 && code !== null) {
      console.error(`[${name}] exited with code ${code}`);
    }
  });
  return child;
}

const server = launch('server', 'server', ['--watch', 'src/server.js']);
const client = launch('client', 'client', ['node_modules/vite/bin/vite.js']);

function shutdown() {
  server.kill('SIGTERM');
  client.kill('SIGTERM');
  process.exit(0);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
