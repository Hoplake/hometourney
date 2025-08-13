const express = require('express');
const { body, validationResult } = require('express-validator');
const { PrismaClient } = require('@prisma/client');
const auth = require('../middleware/auth');

const router = express.Router();
const prisma = new PrismaClient();

// Validation middleware
const validatePlayer = [
  body('name').notEmpty().trim().withMessage('Player name is required')
];

const validateScore = [
  body('score').isInt({ min: 0 }).withMessage('Score must be a non-negative integer')
];

// @route   POST /api/players
// @desc    Add a player to a game
// @access  Private
router.post('/', auth, validatePlayer, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { name, gameId } = req.body;

    // Verify game exists and user owns it
    const game = await prisma.game.findFirst({
      where: {
        id: gameId,
        ownerId: req.user.id
      }
    });

    if (!game) {
      return res.status(404).json({ error: 'Game not found' });
    }

    // Check if player name already exists in this game
    const existingPlayer = await prisma.player.findFirst({
      where: {
        name,
        gameId
      }
    });

    if (existingPlayer) {
      return res.status(400).json({ error: 'Player with this name already exists in this game' });
    }

    const player = await prisma.player.create({
      data: {
        name,
        gameId,
        score: 0
      }
    });

    res.status(201).json(player);
  } catch (error) {
    console.error('Add player error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// @route   PUT /api/players/:id
// @desc    Update player score
// @access  Private
router.put('/:id', auth, validateScore, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { id } = req.params;
    const { score } = req.body;

    // Verify player exists and user owns the game
    const player = await prisma.player.findFirst({
      where: { 
        id,
        game: {
          ownerId: req.user.id
        }
      },
      include: {
        game: true
      }
    });

    if (!player) {
      return res.status(404).json({ error: 'Player not found' });
    }

    const updatedPlayer = await prisma.player.update({
      where: { id },
      data: { score }
    });

    res.json(updatedPlayer);
  } catch (error) {
    console.error('Update player error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// @route   DELETE /api/players/:id
// @desc    Remove a player from a game
// @access  Private
router.delete('/:id', auth, async (req, res) => {
  try {
    const { id } = req.params;

    // Verify player exists and user owns the game
    const player = await prisma.player.findFirst({
      where: { 
        id,
        game: {
          ownerId: req.user.id
        }
      },
      include: {
        game: true
      }
    });

    if (!player) {
      return res.status(404).json({ error: 'Player not found' });
    }

    await prisma.player.delete({
      where: { id }
    });

    res.json({ message: 'Player removed successfully' });
  } catch (error) {
    console.error('Remove player error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// @route   GET /api/players/game/:gameId
// @desc    Get all players for a specific game
// @access  Private
router.get('/game/:gameId', auth, async (req, res) => {
  try {
    const { gameId } = req.params;

    // Verify game exists and user owns it
    const game = await prisma.game.findFirst({
      where: {
        id: gameId,
        ownerId: req.user.id
      }
    });

    if (!game) {
      return res.status(404).json({ error: 'Game not found' });
    }

    const players = await prisma.player.findMany({
      where: { gameId },
      orderBy: { score: 'desc' }
    });

    res.json(players);
  } catch (error) {
    console.error('Get players error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router; 