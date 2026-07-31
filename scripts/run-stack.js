import { spawn } from 'node:child_process';
import net from 'node:net';

const mode = process.argv[2] === 'start' ? 'start' : 'dev';

function findAvailablePort(preferredPort) {
  return new Promise((resolve, reject) => {
    const server = net.createServer();
    server.unref();
    server.once('error', (error) => {
      if (error.code === 'EADDRINUSE') return resolve(findAvailablePort(preferredPort + 1));
      reject(error);
    });
    server.listen(preferredPort, '0.0.0.0', () => {
      const { port } = server.address();
      server.close(() => resolve(port));
    });
  });
}

function runWorkspace(workspace, script, env) {
  const child = spawn('npm', ['run', script, '--workspace', workspace], {
    cwd: process.cwd(),
    env: { ...process.env, ...env },
    stdio: 'inherit',
  });
  child.on('error', (error) => {
    console.error(`[CrustCraft] Could not start ${workspace}: ${error.message}`);
  });
  return child;
}

const preferredApiPort = Number(process.env.PORT) || 5000;
const preferredClientPort = Number(process.env.CLIENT_PORT) || (mode === 'start' ? 4173 : 5173);
const apiPort = await findAvailablePort(preferredApiPort);
const clientPort = await findAvailablePort(preferredClientPort);
const sharedEnv = {
  PORT: String(apiPort),
  API_PORT: String(apiPort),
  VITE_API_PORT: String(apiPort),
  CLIENT_PORT: String(clientPort),
  CLIENT_URL: `http://localhost:${clientPort}`,
};

console.log(`[CrustCraft] API port: ${apiPort}${apiPort !== preferredApiPort ? ` (${preferredApiPort} was unavailable)` : ''}`);
console.log(`[CrustCraft] Client URL: http://localhost:${clientPort}`);

const server = runWorkspace('server', mode, sharedEnv);
const client = runWorkspace('client', mode === 'start' ? 'preview' : 'dev', sharedEnv);
const children = [server, client];

function shutdown(signal) {
  children.forEach((child) => {
    if (!child.killed) child.kill(signal);
  });
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

for (const child of children) {
  child.on('exit', (code, signal) => {
    if (signal) return;
    if (code && code !== 0) {
      shutdown('SIGTERM');
      process.exitCode = code;
    }
  });
}
