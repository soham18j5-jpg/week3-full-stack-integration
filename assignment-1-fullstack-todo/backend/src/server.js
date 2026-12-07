import dotenv from 'dotenv';
import app from './app.js';
import { connectDB } from './config/db.js';

dotenv.config();

const PORT = process.env.PORT || 5001;

async function start() {
  const { inMemory } = await connectDB();
  app.listen(PORT, () => {
    console.log(
      `To-Do API listening on http://localhost:${PORT} (MongoDB: ${inMemory ? 'in-memory' : 'external'})`
    );
  });
}

start().catch((error) => {
  console.error('Failed to start server:', error);
  process.exit(1);
});
