import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import authRoutes from './routes/auth.js';
import projectRoutes from './routes/projects.js';
import aiRoutes from './routes/ai.js';

const app = express();
const PORT = process.env.PORT || 5000;

const defaultOrigins = [
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'https://ai-website-content-builder-for-busi.vercel.app',
];
const clientOrigins = (process.env.CLIENT_ORIGINS || defaultOrigins.join(','))
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean);
const origins = clientOrigins.length ? clientOrigins : defaultOrigins;
const corsOrigin = origins.length === 1 ? origins[0] : origins;
app.use(cors({ origin: corsOrigin, credentials: true }));
app.use(express.json({ limit: '2mb' }));

app.use('/api/auth', authRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/ai', aiRoutes);

app.get('/api/health', (_, res) => {
  res.json({ ok: true, mongo: mongoose.connection.readyState === 1 });
});

const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/ai-website-builder';

mongoose
  .connect(uri)
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Server listening on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('MongoDB connection error:', err.message);
    process.exit(1);
  });
