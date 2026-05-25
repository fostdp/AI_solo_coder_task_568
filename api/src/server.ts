
import express from 'express';
import cors from 'cors';
import gameController from './controllers/game.controller.js';

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json());

app.use('/api/game', gameController);

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
  console.log(`API health check: http://localhost:${PORT}/api/health`);
});
