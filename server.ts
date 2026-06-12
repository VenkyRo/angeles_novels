import express from 'express';
import path from 'path';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';
import { connectDB } from './src/server/config/db.js';
import apiRouter from './src/server/routes/api.js';

// Load environment variables
dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Initialize DB Connection
  await connectDB();

  // Basic Middlewares
  app.use(cors({
    origin: process.env.CLIENT_URL || '*',
    credentials: true
  }));

  // Protect headers but keep Content Security Policy flexible enough for external fonts & images & iFrames
  app.use(helmet({
    contentSecurityPolicy: false, 
    crossOriginEmbedderPolicy: false
  }));

  app.use(morgan('dev'));
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ limit: '10mb', extended: true }));

  // Serve uploads folder statically if local storage is used
  const uploadsPath = path.join(process.cwd(), 'public', 'uploads');
  app.use('/uploads', express.static(uploadsPath));

  // ==========================================
  // Health & Routing Endpoints First
  // ==========================================
  app.get('/api/health', (req, res) => {
    res.json({
      success: true,
      message: 'Novel Threads API is running'
    });
  });

  // Mount central API router
  app.use('/api', apiRouter);

  // Global Express Error Handler
  app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
    console.error('Core Unhandled Exception:', err);
    res.status(err.status || 500).json({
      success: false,
      message: err.message || 'Server encountered an unexpected error.'
    });
  });

  // ==========================================
  // Client Rendering (Vite Middleware Setup)
  // ==========================================
  if (process.env.NODE_ENV !== 'production') {
    console.log('Mounting dynamic Vite dev server middleware...');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    console.log('Serving production builds statically...');
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[OK] Server listening smoothly on http://0.0.0.0:${PORT}`);
  });
}

startServer();
