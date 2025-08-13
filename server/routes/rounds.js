const express = require('express');
const { body, validationResult } = require('express-validator');
const { PrismaClient } = require('@prisma/client');
const auth = require('../middleware/auth');

const router = express.Router();
const prisma = new PrismaClient();

// Validation middleware
const validateRound = [
  body('winnerId').notEmpty().withMessage('Winner ID is required'),
  body('points').isInt({ min: 1 }).withMessage('Points must be a positive integer')
];

// @route   POST /api/rounds
// @desc    Add a new round to a game
// @access  Private
router.post('/', auth, validateRound, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { gameId, winnerId, points } = req.body;

    // Verify game exists and user owns it
    const game = await prisma.game.findFirst({
      where: {
        id: gameId,
        ownerId: req.user.id
      },
      include: {
        players: true
      }
    });

    if (!game) {
      return res.status(404).json({ error: 'Game not found' });
    }

    // Verify winner is a player in this game
    const winner = game.players.find(player => player.id === winnerId);
    if (!winner) {
      return res.status(400).json({ error: 'Winner must be a player in this game' });
    }

    // Get the next round number
    const lastRound = await prisma.round.findFirst({
      where: { gameId },
      orderBy: { roundNumber: 'desc' }
    });

    const roundNumber = lastRound ? lastRound.roundNumber + 1 : 1;

    // Create the round
    const round = await prisma.round.create({
      data: {
        roundNumber,
        winnerId,
        points,
        gameId
      },
      include: {
        winner: true,
        game: true
      }
    });

    // Update the winner's score
    await prisma.player.update({
      where: { id: winnerId },
      data: {
        score: {
          increment: points
        }
      }
    });

    res.status(201).json(round);
  } catch (error) {
    console.error('Add round error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// @route   GET /api/rounds/game/:gameId
// @desc    Get all rounds for a specific game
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

    const rounds = await prisma.round.findMany({
      where: { gameId },
      include: {
        winner: {
          select: {
            id: true,
            name: true
          }
        }
      },
      orderBy: { roundNumber: 'asc' }
    });

    res.json(rounds);
  } catch (error) {
    console.error('Get rounds error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// @route   DELETE /api/rounds/:id
// @desc    Delete a round (and revert scores)
// @access  Private
router.delete('/:id', auth, async (req, res) => {
  try {
    const { id } = req.params;

    // Get the round and verify ownership
    const round = await prisma.round.findFirst({
      where: { id },
      include: {
        game: true,
        winner: true
      }
    });

    if (!round || round.game.ownerId !== req.user.id) {
      return res.status(404).json({ error: 'Round not found' });
    }

    // Revert the winner's score
    await prisma.player.update({
      where: { id: round.winnerId },
      data: {
        score: {
          decrement: round.points
        }
      }
    });

    // Delete the round
    await prisma.round.delete({
      where: { id }
    });

    res.json({ message: 'Round deleted successfully' });
  } catch (error) {
    console.error('Delete round error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router; 