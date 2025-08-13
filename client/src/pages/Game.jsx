import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../utils/api';
import { 
  Plus, 
  Users, 
  Trophy, 
  Edit, 
  Trash2, 
  ArrowLeft,
  Save,
  X,
  Play,
  History,
  Target
} from 'lucide-react';

const Game = () => {
  const { id } = useParams();
  const [game, setGame] = useState(null);
  const [rounds, setRounds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showAddPlayer, setShowAddPlayer] = useState(false);
  const [showAddRound, setShowAddRound] = useState(false);
  const [newPlayerName, setNewPlayerName] = useState('');
  const [newRoundData, setNewRoundData] = useState({
    winnerId: '',
    points: ''
  });
  const [adding, setAdding] = useState(false);
  const [addingRound, setAddingRound] = useState(false);

  useEffect(() => {
    fetchGame();
    fetchRounds();
  }, [id]);

  const fetchGame = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/games/${id}`);
      setGame(response.data);
    } catch (error) {
      console.error('Error fetching game:', error);
      setError('Failed to load game');
    } finally {
      setLoading(false);
    }
  };

  const fetchRounds = async () => {
    try {
      const response = await api.get(`/rounds/game/${id}`);
      setRounds(response.data);
    } catch (error) {
      console.error('Error fetching rounds:', error);
    }
  };

  const handleAddPlayer = async (e) => {
    e.preventDefault();
    if (!newPlayerName.trim()) return;

    try {
      setAdding(true);
      const response = await api.post('/players', {
        name: newPlayerName,
        gameId: id
      });
      setGame({
        ...game,
        players: [...game.players, response.data]
      });
      setNewPlayerName('');
      setShowAddPlayer(false);
    } catch (error) {
      console.error('Error adding player:', error);
      setError('Failed to add player');
    } finally {
      setAdding(false);
    }
  };

  const handleAddRound = async (e) => {
    e.preventDefault();
    if (!newRoundData.winnerId || !newRoundData.points) return;

    try {
      setAddingRound(true);
      await api.post('/rounds', {
        gameId: id,
        winnerId: newRoundData.winnerId,
        points: parseInt(newRoundData.points)
      });
      
      // Refresh game and rounds data
      await fetchGame();
      await fetchRounds();
      
      setNewRoundData({ winnerId: '', points: '' });
      setShowAddRound(false);
    } catch (error) {
      console.error('Error adding round:', error);
      setError('Failed to add round');
    } finally {
      setAddingRound(false);
    }
  };

  const handleDeletePlayer = async (playerId) => {
    if (!window.confirm('Are you sure you want to remove this player?')) return;

    try {
      await api.delete(`/players/${playerId}`);
      setGame({
        ...game,
        players: game.players.filter(player => player.id !== playerId)
      });
    } catch (error) {
      console.error('Error deleting player:', error);
      setError('Failed to remove player');
    }
  };

  const handleDeleteRound = async (roundId) => {
    if (!window.confirm('Are you sure you want to delete this round?')) return;

    try {
      await api.delete(`/rounds/${roundId}`);
      await fetchGame();
      await fetchRounds();
    } catch (error) {
      console.error('Error deleting round:', error);
      setError('Failed to delete round');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (!game) {
    return (
      <div className="text-center py-12">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
          Game not found
        </h2>
        <Link to="/dashboard" className="btn-primary">
          Back to Dashboard
        </Link>
      </div>
    );
  }

  const sortedPlayers = [...game.players].sort((a, b) => b.score - a.score);
  const isGameComplete = sortedPlayers.length > 0 && sortedPlayers[0].score >= game.maxPoints;

  return (
    <div className="max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center space-x-4">
          <Link 
            to="/dashboard" 
            className="p-2 text-gray-600 dark:text-gray-400 hover:text-primary-600 dark:hover:text-primary-400 transition-colors"
          >
            <ArrowLeft className="h-6 w-6" />
          </Link>
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              {game.name}
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mt-1">
              {game.players.length} players • Target: {game.maxPoints} points • {rounds.length} rounds
            </p>
          </div>
        </div>
        <div className="flex space-x-3">
          <button
            onClick={() => setShowAddPlayer(true)}
            className="btn-secondary flex items-center space-x-2"
          >
            <Plus className="h-5 w-5" />
            <span>Add Player</span>
          </button>
          {game.players.length >= 2 && (
            <button
              onClick={() => setShowAddRound(true)}
              className="btn-primary flex items-center space-x-2"
            >
              <Play className="h-5 w-5" />
              <span>Add Round</span>
            </button>
          )}
        </div>
      </div>

      {error && (
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 px-4 py-3 rounded-lg mb-6">
          {error}
        </div>
      )}

      {/* Game Status */}
      {isGameComplete && (
        <div className="card p-6 mb-6 bg-yellow-50 dark:bg-yellow-900/20 border-yellow-200 dark:border-yellow-800">
          <div className="flex items-center space-x-3">
            <Trophy className="h-8 w-8 text-yellow-600 dark:text-yellow-400" />
            <div>
              <h3 className="text-lg font-semibold text-yellow-800 dark:text-yellow-200">
                Game Complete!
              </h3>
              <p className="text-yellow-700 dark:text-yellow-300">
                {sortedPlayers[0].name} has won with {sortedPlayers[0].score} points!
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Players List */}
        <div className="card p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white flex items-center space-x-2">
              <Users className="h-5 w-5" />
              <span>Players</span>
            </h2>
            <span className="text-sm text-gray-500 dark:text-gray-400">
              {game.players.length} player{game.players.length !== 1 ? 's' : ''}
            </span>
          </div>

          {game.players.length === 0 ? (
            <div className="text-center py-8">
              <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                No players yet
              </h3>
              <p className="text-gray-600 dark:text-gray-400 mb-4">
                Add players to start tracking scores
              </p>
              <button
                onClick={() => setShowAddPlayer(true)}
                className="btn-primary"
              >
                Add First Player
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {sortedPlayers.map((player, index) => (
                <div key={player.id} className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                  <div className="flex items-center space-x-4">
                    <div className="flex items-center justify-center w-8 h-8 bg-primary-100 dark:bg-primary-900 text-primary-600 dark:text-primary-400 rounded-full font-semibold">
                      {index + 1}
                    </div>
                    <div className="flex items-center space-x-2">
                      {index === 0 && (
                        <Trophy className="h-5 w-5 text-yellow-500" />
                      )}
                      <span className="font-medium text-gray-900 dark:text-white">
                        {player.name}
                      </span>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-3">
                    <div className="text-right">
                      <span className="text-lg font-bold text-gray-900 dark:text-white">
                        {player.score} pts
                      </span>
                      <div className="text-xs text-gray-500 dark:text-gray-400">
                        {game.maxPoints - player.score > 0 
                          ? `${game.maxPoints - player.score} to win`
                          : 'Winner!'
                        }
                      </div>
                    </div>
                    <button
                      onClick={() => handleDeletePlayer(player.id)}
                      className="p-1 text-red-600 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Rounds History */}
        <div className="card p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white flex items-center space-x-2">
              <History className="h-5 w-5" />
              <span>Rounds</span>
            </h2>
            <span className="text-sm text-gray-500 dark:text-gray-400">
              {rounds.length} round{rounds.length !== 1 ? 's' : ''}
            </span>
          </div>

          {rounds.length === 0 ? (
            <div className="text-center py-8">
              <Play className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                No rounds yet
              </h3>
              <p className="text-gray-600 dark:text-gray-400 mb-4">
                Add rounds to start scoring
              </p>
              {game.players.length >= 2 && (
                <button
                  onClick={() => setShowAddRound(true)}
                  className="btn-primary"
                >
                  Add First Round
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-3">
              {rounds.map((round) => (
                <div key={round.id} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className="flex items-center justify-center w-6 h-6 bg-primary-100 dark:bg-primary-900 text-primary-600 dark:text-primary-400 rounded-full text-sm font-semibold">
                      {round.roundNumber}
                    </div>
                    <div>
                      <span className="font-medium text-gray-900 dark:text-white">
                        {round.winner.name}
                      </span>
                      <span className="text-sm text-gray-500 dark:text-gray-400 ml-2">
                        won {round.points} points
                      </span>
                    </div>
                  </div>
                  <button
                    onClick={() => handleDeleteRound(round.id)}
                    className="p-1 text-red-600 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Add Player Modal */}
      {showAddPlayer && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="card p-6 w-full max-w-md">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
              Add New Player
            </h2>
            <form onSubmit={handleAddPlayer}>
              <div className="mb-4">
                <label htmlFor="playerName" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Player Name
                </label>
                <input
                  type="text"
                  id="playerName"
                  value={newPlayerName}
                  onChange={(e) => setNewPlayerName(e.target.value)}
                  className="input"
                  placeholder="Enter player name"
                  required
                />
              </div>
              <div className="flex space-x-3">
                <button
                  type="button"
                  onClick={() => setShowAddPlayer(false)}
                  className="flex-1 btn-secondary"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={adding || !newPlayerName.trim()}
                  className="flex-1 btn-primary disabled:opacity-50"
                >
                  {adding ? 'Adding...' : 'Add Player'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Round Modal */}
      {showAddRound && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="card p-6 w-full max-w-md">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
              Add New Round
            </h2>
            <form onSubmit={handleAddRound}>
              <div className="mb-4">
                <label htmlFor="winner" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Winner
                </label>
                <select
                  id="winner"
                  value={newRoundData.winnerId}
                  onChange={(e) => setNewRoundData({...newRoundData, winnerId: e.target.value})}
                  className="input"
                  required
                >
                  <option value="">Select winner</option>
                  {game.players.map(player => (
                    <option key={player.id} value={player.id}>
                      {player.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="mb-4">
                <label htmlFor="points" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Points for this round
                </label>
                <input
                  type="number"
                  id="points"
                  value={newRoundData.points}
                  onChange={(e) => setNewRoundData({...newRoundData, points: e.target.value})}
                  className="input"
                  placeholder="Enter points"
                  min="1"
                  required
                />
              </div>
              <div className="flex space-x-3">
                <button
                  type="button"
                  onClick={() => setShowAddRound(false)}
                  className="flex-1 btn-secondary"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={addingRound || !newRoundData.winnerId || !newRoundData.points}
                  className="flex-1 btn-primary disabled:opacity-50"
                >
                  {addingRound ? 'Adding...' : 'Add Round'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Game; 