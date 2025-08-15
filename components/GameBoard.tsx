import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, Dimensions, Vibration, Platform } from 'react-native';
import { GameState, Player, Position, Wall, WallOrientation } from '@/types/game';
import { GameLogic } from '@/utils/gameLogic';
import GridCell from './GridCell';
import PlayerPiece from './PlayerPiece';
import WallSegment from './WallSegment';

const { width } = Dimensions.get('window');
const GRID_SIZE = 9;
const WALLS_PER_PLAYER = 10;

export default function GameBoard() {
  const [gameState, setGameState] = useState<GameState>(() => ({
    board: Array(GRID_SIZE).fill(null).map(() => Array(GRID_SIZE).fill(null)),
    currentPlayer: 1,
    players: [
      { id: 1, position: { row: GRID_SIZE - 1, col: Math.floor(GRID_SIZE / 2) }, color: '#3B82F6', wallsRemaining: WALLS_PER_PLAYER },
      { id: 2, position: { row: 0, col: Math.floor(GRID_SIZE / 2) }, color: '#EC4899', wallsRemaining: WALLS_PER_PLAYER },
    ],
    walls: [],
    selectedCell: null,
    placingWall: false,
    gameOver: false,
    winner: null,
  }));

  const gameLogic = new GameLogic(GRID_SIZE);

  const handleCellPress = useCallback((row: number, col: number) => {
    if (gameState.gameOver) return;

    // Add haptic feedback for better user experience
    if (Platform.OS !== 'web') {
      Vibration.vibrate(50);
    }

    const currentPlayerData = gameState.players.find(p => p.id === gameState.currentPlayer)!;

    if (gameState.placingWall) {
      // Cancel wall placement mode
      setGameState(prev => ({ ...prev, placingWall: false, selectedCell: null }));
      return;
    }

    // Handle player movement
    if (gameState.selectedCell) {
      const { row: fromRow, col: fromCol } = gameState.selectedCell;
      
      if (gameLogic.isValidMove(gameState, fromRow, fromCol, row, col)) {
        const newGameState = gameLogic.movePlayer(gameState, gameState.currentPlayer, row, col);
        
        // Check for win condition
        if (gameLogic.checkWinCondition(newGameState, gameState.currentPlayer)) {
          setGameState({
            ...newGameState,
            selectedCell: null,
            gameOver: true,
            winner: gameState.currentPlayer,
          });
          setTimeout(() => {
            Alert.alert(
              'Game Over!',
              `Player ${gameState.currentPlayer} wins!`,
              [
                { text: 'New Game', onPress: resetGame }
              ]
            );
          }, 300);
        } else {
          setGameState({ ...gameLogic.switchTurn(newGameState), selectedCell: null });
        }
      } else {
        // Invalid move - clear selection
        setGameState(prev => ({ ...prev, selectedCell: null }));
      }
    } else if (row === currentPlayerData.position.row && col === currentPlayerData.position.col) {
      // Select current player's piece
      setGameState(prev => ({ ...prev, selectedCell: { row, col } }));
    } else {
      // Check if clicking on a valid move destination without selecting piece first
      const playerPos = currentPlayerData.position;
      if (gameLogic.isValidMove(gameState, playerPos.row, playerPos.col, row, col)) {
        // Auto-select player and move
        const newGameState = gameLogic.movePlayer(gameState, gameState.currentPlayer, row, col);
        
        // Check for win condition
        if (gameLogic.checkWinCondition(newGameState, gameState.currentPlayer)) {
          setGameState({
            ...newGameState,
            selectedCell: null,
            gameOver: true,
            winner: gameState.currentPlayer,
          });
          setTimeout(() => {
            Alert.alert(
              'Game Over!',
              `Player ${gameState.currentPlayer} wins!`,
              [
                { text: 'New Game', onPress: resetGame }
              ]
            );
          }, 300);
        } else {
          setGameState({ ...gameLogic.switchTurn(newGameState), selectedCell: null });
        }
      }
    }
  }, [gameState, gameLogic]);

  const handleWallPlacement = useCallback((row: number, col: number, orientation: WallOrientation) => {
    if (gameState.gameOver) return;

    // Add haptic feedback
    if (Platform.OS !== 'web') {
      Vibration.vibrate(100);
    }

    const currentPlayerData = gameState.players.find(p => p.id === gameState.currentPlayer)!;
    
    if (currentPlayerData.wallsRemaining <= 0) {
      Alert.alert('No Walls Left', 'You have no walls remaining!');
      return;
    }

    if (gameLogic.canPlaceWall(gameState, row, col, orientation)) {
      const newWall: Wall = { row, col, orientation, playerId: gameState.currentPlayer };
      const newGameState = gameLogic.placeWall(gameState, newWall);
      setGameState({ ...gameLogic.switchTurn(newGameState), placingWall: false });
    } else {
      Alert.alert('Invalid Wall Placement', 'Cannot place wall here - it would block a player\'s path or overlap with existing walls.');
      setGameState(prev => ({ ...prev, placingWall: false }));
    }
  }, [gameState, gameLogic]);

  const startWallPlacement = useCallback(() => {
    if (gameState.gameOver) return;
    
    const currentPlayerData = gameState.players.find(p => p.id === gameState.currentPlayer)!;
    
    if (currentPlayerData.wallsRemaining <= 0) {
      Alert.alert('No Walls Left', 'You have no walls remaining!');
      return;
    }

    setGameState(prev => ({ ...prev, placingWall: true, selectedCell: null }));
  }, [gameState]);

  const resetGame = useCallback(() => {
    setGameState({
      board: Array(GRID_SIZE).fill(null).map(() => Array(GRID_SIZE).fill(null)),
      currentPlayer: 1,
      players: [
        { id: 1, position: { row: GRID_SIZE - 1, col: Math.floor(GRID_SIZE / 2) }, color: '#3B82F6', wallsRemaining: WALLS_PER_PLAYER },
        { id: 2, position: { row: 0, col: Math.floor(GRID_SIZE / 2) }, color: '#EC4899', wallsRemaining: WALLS_PER_PLAYER },
      ],
      walls: [],
      selectedCell: null,
      placingWall: false,
      gameOver: false,
      winner: null,
    });
  }, []);

  const currentPlayerData = gameState.players.find(p => p.id === gameState.currentPlayer)!;
  const cellSize = (width - 64) / GRID_SIZE;

  // Pre-calculate valid moves for current player
  const validMoves = React.useMemo(() => {
    if (gameState.gameOver) return new Set();
    
    const moves = new Set<string>();
    const playerPos = currentPlayerData.position;
    
    // Check all adjacent cells
    const directions = [
      { row: -1, col: 0 }, // up
      { row: 1, col: 0 },  // down
      { row: 0, col: -1 }, // left
      { row: 0, col: 1 },  // right
    ];
    
    for (const dir of directions) {
      const newRow = playerPos.row + dir.row;
      const newCol = playerPos.col + dir.col;
      
      if (gameLogic.isValidMove(gameState, playerPos.row, playerPos.col, newRow, newCol)) {
        moves.add(`${newRow}-${newCol}`);
      }
    }
    
    return moves;
  }, [gameState, currentPlayerData.position, gameLogic]);

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Maze Race</Text>
        {!gameState.gameOver && (
          <View style={styles.turnIndicator}>
            <View 
              style={[
                styles.turnDot, 
                { backgroundColor: currentPlayerData.color }
              ]} 
            />
            <Text style={styles.turnText}>Player {gameState.currentPlayer}'s Turn</Text>
          </View>
        )}
        {gameState.gameOver && (
          <View style={styles.gameOverHeader}>
            <Text style={styles.winnerText}>
              Player {gameState.winner} Wins! 🎉
            </Text>
          </View>
        )}
      </View>

      {/* Player Stats */}
      <View style={styles.playersContainer}>
        {gameState.players.map((player) => (
          <View key={player.id} style={styles.playerStats}>
            <View style={[styles.playerColorDot, { backgroundColor: player.color }]} />
            <Text style={styles.playerText}>Player {player.id}</Text>
            <Text style={styles.wallsText}>{player.wallsRemaining} walls</Text>
          </View>
        ))}
      </View>

      {/* Game Board */}
      <View style={styles.boardContainer}>
        <View style={[styles.board, { width: cellSize * GRID_SIZE, height: cellSize * GRID_SIZE }]}>
          {/* Grid Cells */}
          {Array.from({ length: GRID_SIZE }, (_, row) =>
            Array.from({ length: GRID_SIZE }, (_, col) => (
              <GridCell
                key={`${row}-${col}`}
                row={row}
                col={col}
                size={cellSize}
                isSelected={gameState.selectedCell?.row === row && gameState.selectedCell?.col === col}
                isValidMove={validMoves.has(`${row}-${col}`)}
                isCurrentPlayer={currentPlayerData.position.row === row && currentPlayerData.position.col === col}
                onPress={handleCellPress}
                placingWall={gameState.placingWall}
                onWallPlace={handleWallPlacement}
              />
            ))
          )}

          {/* Player Pieces */}
          {gameState.players.map((player) => (
            <PlayerPiece
              key={player.id}
              player={player}
              size={cellSize * 0.8}
              position={{
                top: player.position.row * cellSize + cellSize * 0.1,
                left: player.position.col * cellSize + cellSize * 0.1,
              }}
            />
          ))}

          {/* Walls */}
          {gameState.walls.map((wall, index) => (
            <WallSegment
              key={index}
              wall={wall}
              cellSize={cellSize}
              playerColor={gameState.players.find(p => p.id === wall.playerId)?.color || '#666'}
            />
          ))}
        </View>
      </View>

      {/* Controls */}
      <View style={styles.controls}>
        <TouchableOpacity 
          style={[
            styles.button, 
            styles.wallButton,
            gameState.placingWall && styles.wallButtonActive,
            currentPlayerData.wallsRemaining <= 0 && styles.buttonDisabled
          ]} 
          onPress={startWallPlacement}
          disabled={gameState.gameOver || currentPlayerData.wallsRemaining <= 0}
        >
          <Text style={[
            styles.buttonText,
            gameState.placingWall && styles.buttonTextActive,
            currentPlayerData.wallsRemaining <= 0 && styles.buttonTextDisabled
          ]}>
            {gameState.placingWall ? 'Cancel Wall' : 'Place Wall'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.button, styles.resetButton]} 
          onPress={resetGame}
        >
          <Text style={styles.buttonText}>New Game</Text>
        </TouchableOpacity>
      </View>

      {/* Instructions */}
      <View style={styles.instructions}>
        <Text style={styles.instructionTitle}>How to Play:</Text>
        <Text style={styles.instructionText}>
          • Tap your piece, then tap a valid adjacent cell to move
        </Text>
        <Text style={styles.instructionText}>
          • Use "Place Wall" to block your opponent's path
        </Text>
        <Text style={styles.instructionText}>
          • Reach the opposite side to win!
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
  },
  header: {
    alignItems: 'center',
    marginBottom: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 10,
  },
  turnIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  turnDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 8,
  },
  turnText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
  },
  gameOverHeader: {
    backgroundColor: '#f0f9ff',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: '#3b82f6',
  },
  winnerText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1d4ed8',
    textAlign: 'center',
  },
  playersContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
    marginBottom: 20,
  },
  playerStats: {
    alignItems: 'center',
    backgroundColor: '#ffffff',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  playerColorDot: {
    width: 16,
    height: 16,
    borderRadius: 8,
    marginBottom: 4,
  },
  playerText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
  },
  wallsText: {
    fontSize: 12,
    color: '#6b7280',
  },
  boardContainer: {
    alignItems: 'center',
    marginBottom: 20,
  },
  board: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 8,
  },
  controls: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 20,
  },
  button: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
    minWidth: 120,
  },
  wallButton: {
    backgroundColor: '#3b82f6',
  },
  wallButtonActive: {
    backgroundColor: '#ef4444',
  },
  buttonDisabled: {
    backgroundColor: '#d1d5db',
  },
  resetButton: {
    backgroundColor: '#6b7280',
  },
  buttonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
  buttonTextActive: {
    color: '#ffffff',
  },
  buttonTextDisabled: {
    color: '#9ca3af',
  },
  instructions: {
    backgroundColor: '#ffffff',
    padding: 16,
    borderRadius: 12,
    marginHorizontal: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  instructionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  instructionText: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 4,
    lineHeight: 18,
  },
});