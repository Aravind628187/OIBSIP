import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from 'node:http';
import dotenv from 'dotenv';
import cors from 'cors';
import express from 'express';
import mongoose from 'mongoose';
import cron from 'node-cron';
import { Server } from 'socket.io';
import api from './routes/api.js';
import { Ingredient } from './models/index.js';

const directory = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(directory, '../.env') });

const app = express();
const httpServer = createServer(app);
const configuredClientUrl = process.env.CLIENT_URL || 'http://localhost:5173';
const allowedOrigins = new Set([configuredClientUrl, 'http://localhost:5173', 'http://localhost:4173']);
const corsOptions = {
  credentials: true,
  origin(origin, callback) {
    if (!origin || allowedOrigins.has(origin) || /^http:\/\/localhost:\d+$/.test(origin)) return callback(null, true);
    return callback(new Error('Origin is not allowed by CORS'));
  },
};

const io = new Server(httpServer, { cors: corsOptions });
app.set('io', io);
app.set('databaseReady', false);
app.disable('x-powered-by');
app.use(cors(corsOptions));
app.use(express.json({ limit: '2mb' }));
app.use('/api', api);

io.on('connection', (socket) => {
  socket.on('user:join', (userId) => {
    if (userId) socket.join(`user:${userId}`);
  });
});

cron.schedule('0 9 * * *', async () => {
  if (!app.get('databaseReady')) return;
  const lowStock = await Ingredient.find({ $expr: { $lte: ['$stock', '$reorderLevel'] } });
  if (lowStock.length) console.info(`[inventory] ${lowStock.length} ingredients require attention`);
});

app.use((req, res) => res.status(404).json({ message: `Route ${req.method} ${req.originalUrl} was not found` }));
app.use((error, req, res, next) => {
  if (res.headersSent) return next(error);
  const status = error.name === 'ValidationError' || error.name === 'CastError' ? 400 : error.status || 500;
  if (status >= 500) console.error('[server]', error.message);
  return res.status(status).json({ message: error.message || 'Unexpected server error' });
});

async function connectDatabase() {
  const mongoUri = process.env.MONGO_URI || 'mongodb://localhost:27017/crustcraft';
  await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 5000 });
  app.set('databaseReady', true);
  console.log('[CrustCraft] MongoDB connected');
}

function listen(port) {
  return new Promise((resolve, reject) => {
    const onError = (error) => {
      httpServer.off('listening', onListening);
      reject(error);
    };
    const onListening = () => {
      httpServer.off('error', onError);
      resolve(httpServer.address().port);
    };
    httpServer.once('error', onError);
    httpServer.once('listening', onListening);
    httpServer.listen(port, '0.0.0.0');
  });
}

async function listenWithFallback(preferredPort) {
  let port = preferredPort;
  while (port < preferredPort + 100) {
    try {
      return await listen(port);
    } catch (error) {
      if (error.code !== 'EADDRINUSE') throw error;
      console.info(`[CrustCraft] Port ${port} is occupied; trying ${port + 1}`);
      port += 1;
    }
  }
  throw new Error(`No available API port found after ${preferredPort}`);
}

async function start() {
  await connectDatabase();
  const preferredPort = Number(process.env.PORT);
  const port = await listenWithFallback(Number.isInteger(preferredPort) && preferredPort > 0 ? preferredPort : 5000);
  console.log(`[CrustCraft] API ready at http://localhost:${port}/api`);
}

async function shutdown(signal) {
  console.log(`[CrustCraft] ${signal} received; shutting down`);
  io.close();
  await new Promise((resolve) => httpServer.close(resolve));
  await mongoose.disconnect();
  process.exit(0);
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

start().catch((error) => {
  console.error(`[CrustCraft] Startup failed: ${error.message}`);
  process.exit(1);
});

export { app, httpServer };
