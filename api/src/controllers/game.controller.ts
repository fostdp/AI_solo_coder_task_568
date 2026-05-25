
import express from 'express';
import { gameService } from '../services/game.service.js';
import { FlowerColor, InsectType } from '../../../shared/game.types.js';

const router = express.Router();

router.get('/', (req, res) => {
  try {
    const state = gameService.getGameState();
    res.json(state);
  } catch (error) {
    res.status(500).json({ error: 'Failed to get game state' });
  }
});

router.post('/', (req, res) => {
  try {
    const state = gameService.createNewGame();
    res.json(state);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create new game' });
  }
});

router.put('/', (req, res) => {
  try {
    const result = gameService.saveGameState(req.body);
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: 'Failed to save game state' });
  }
});

router.post('/flowers', (req, res) => {
  try {
    const { x, y, color } = req.body;
    if (x === undefined || y === undefined || !color) {
      return res.status(400).json({ error: 'Missing required fields: x, y, color' });
    }
    const result = gameService.plantFlower(x, y, color as FlowerColor);
    if ('error' in result) {
      return res.status(400).json(result);
    }
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: 'Failed to plant flower' });
  }
});

router.delete('/flowers/:id', (req, res) => {
  try {
    const result = gameService.removeFlower(req.params.id);
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: 'Failed to remove flower' });
  }
});

router.post('/insects', (req, res) => {
  try {
    const { type, x, y } = req.body;
    if (!type || x === undefined || y === undefined) {
      return res.status(400).json({ error: 'Missing required fields: type, x, y' });
    }
    const result = gameService.placeInsect(type as InsectType, x, y);
    if ('error' in result) {
      return res.status(400).json(result);
    }
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: 'Failed to place insect' });
  }
});

router.delete('/insects/:id', (req, res) => {
  try {
    const result = gameService.removeInsect(req.params.id);
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: 'Failed to remove insect' });
  }
});

export default router;
