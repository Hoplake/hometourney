const express = require('express');
const { body, validationResult } = require('express-validator');
const { PrismaClient } = require('@prisma/client');
const auth = require('../middleware/auth');

const router = express.Router();
const prisma = new PrismaClient();

// Validation middleware
const validateGame = [
  body('name').notEmpty().trim().withMessage('Game name is required'),
  body('maxPoints').optional().isInt({ min: 1 }).withMessage('Max points must be a positive integer')
];

// @route   GET /api/games
// @desc    Get all games for authenticated user
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    const games = await prisma.game.findMany({
      where: { ownerId: req.user.id },
      include: {
        players: {
          select: {
            id: true,
            name: true,
            score: true
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    res.json(games);
  } catch (error) {
    console.error('Get games error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// @route   POST /api/games
// @desc    Create a new game
// @access  Private
router.post('/', auth, validateGame, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { name, maxPoints = 500 } = req.body;

    const game = await prisma.game.create({
      data: {
        name,
        maxPoints,
        ownerId: req.user.id
      },
      include: {
        players: true
      }
    });

    res.status(201).json(game);
  } catch (error) {
    console.error('Create game error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// @route   GET /api/games/:id
// @desc    Get a specific game with players
// @access  Private
router.get('/:id', auth, async (req, res) => {
  try {
    const { id } = req.params;

    const game = await prisma.game.findFirst({
      where: {
        id,
        ownerId: req.user.id
      },
      include: {
        players: {
          orderBy: { score: 'desc' }
        }
      }
    });

    if (!game) {
      return res.status(404).json({ error: 'Game not found' });
    }

    res.json(game);
  } catch (error) {
    console.error('Get game error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// @route   PUT /api/games/:id
// @desc    Update a game
// @access  Private
router.put('/:id', auth, validateGame, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { id } = req.params;
    const { name, maxPoints } = req.body;

    const game = await prisma.game.findFirst({
      where: {
        id,
        ownerId: req.user.id
      }
    });

    if (!game) {
      return res.status(404).json({ error: 'Game not found' });
    }

    const updatedGame = await prisma.game.update({
      where: { id },
      data: { 
        name,
        ...(maxPoints && { maxPoints })
      },
      include: {
        players: true
      }
    });

    res.json(updatedGame);
  } catch (error) {
    console.error('Update game error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// @route   DELETE /api/games/:id
// @desc    Delete a game
// @access  Private
router.delete('/:id', auth, async (req, res) => {
  try {
    const { id } = req.params;

    const game = await prisma.game.findFirst({
      where: {
        id,
        ownerId: req.user.id
      }
    });

    if (!game) {
      return res.status(404).json({ error: 'Game not found' });
    }

    await prisma.game.delete({
      where: { id }
    });

    res.json({ message: 'Game deleted successfully' });
  } catch (error) {
    console.error('Delete game error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router; 