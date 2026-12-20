import express from 'express';
import cors from 'cors';
import db from './services/db.js';
import apiRouter from './routes/api.js';



const app = express();
// Never serialize user password hashes in nested order responses.
app.set('json replacer', (key: string, value: unknown) => key === 'password' ? undefined : value);
const PORT = process.env.PORT || 4000;

// Middleware
app.use(cors({
  origin: '*', // Allow all origins for easier testing in local dev environments
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));
app.use(express.json());

// Routes
app.use('/api', apiRouter);

// Health Check
app.get('/health', async (req, res) => {
  try {
    await db.$runCommandRaw({ ping: 1 });
    res.json({ status: 'ok', database: 'mongodb' });
  } catch {
    res.status(503).json({ status: 'unavailable' });
  }
});

// Root Redirect/Welcome
app.get('/', (req, res) => {
  res.status(200).send('Welcome to the Last-Mile Delivery Tracker API. Go to /api for endpoints.');
});

// Error handling middleware
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('Unhandled Server Error:', err);
  res.status(500).json({ error: 'Internal Server Error' });
});

try {
  await db.$connect();
  await db.$runCommandRaw({ ping: 1 });
} catch {
  console.error('Cannot reach MongoDB. Check DATABASE_URL, the database user and Atlas network access.');
  process.exit(1);
}

app.listen(PORT, () => {
  console.log(`🚀 Last-Mile Delivery Tracker Server running on port ${PORT}`);
  console.log(`👉 API Base Path: http://localhost:${PORT}/api`);
});
