import { GameState, Player, Position, Wall, WallOrientation } from '@/types/game';

export class GameLogic {
  private gridSize: number;
  private pathCache: Map<string, boolean> = new Map();

  constructor(gridSize: number) {
    this.gridSize = gridSize;
  }

  isValidMove(gameState: GameState, fromRow: number, fromCol: number, toRow: number, toCol: number): boolean {
    // Check if destination is within bounds
    if (toRow < 0 || toRow >= this.gridSize || toCol < 0 || toCol >= this.gridSize) {
      return false;
    }

    // Check if destination is occupied by another player
    const isOccupied = gameState.players.some(player => 
      player.position.row === toRow && player.position.col === toCol
    );
    if (isOccupied) {
      return false;
    }

    // Check if move is only one cell away (orthogonal)
    const rowDiff = Math.abs(toRow - fromRow);
    const colDiff = Math.abs(toCol - fromCol);
    if ((rowDiff === 1 && colDiff === 0) || (rowDiff === 0 && colDiff === 1)) {
      // Check if there's a wall blocking the move
      return !this.isWallBlocking(gameState.walls, fromRow, fromCol, toRow, toCol);
    }

    return false;
  }

  private isWallBlocking(walls: Wall[], fromRow: number, fromCol: number, toRow: number, toCol: number): boolean {
    for (const wall of walls) {
      if (wall.orientation === 'horizontal') {
        // Horizontal wall blocks vertical movement
        if (fromCol === toCol && fromCol === wall.col) {
          const wallRow = wall.row;
          if ((fromRow === wallRow - 1 && toRow === wallRow) ||
              (fromRow === wallRow && toRow === wallRow - 1)) {
            return true;
          }
        }
      } else {
        // Vertical wall blocks horizontal movement
        if (fromRow === toRow && fromRow === wall.row) {
          const wallCol = wall.col;
          if ((fromCol === wallCol - 1 && toCol === wallCol) ||
              (fromCol === wallCol && toCol === wallCol - 1)) {
            return true;
          }
        }
      }
    }
    return false;
  }

  canPlaceWall(gameState: GameState, row: number, col: number, orientation: WallOrientation): boolean {
    // Clear cache when checking wall placement
    this.pathCache.clear();
    
    // Check if wall position is within valid bounds
    if (orientation === 'horizontal') {
      if (row < 1 || row >= this.gridSize || col < 0 || col >= this.gridSize) {
        return false;
      }
    } else {
      if (row < 0 || row >= this.gridSize || col < 1 || col >= this.gridSize) {
        return false;
      }
    }

    // Check if wall already exists at this position
    const wallExists = gameState.walls.some(wall => 
      wall.row === row && wall.col === col && wall.orientation === orientation
    );
    if (wallExists) {
      return false;
    }

    // Create temporary wall to test if it blocks all paths
    const tempWalls = [...gameState.walls, { row, col, orientation, playerId: gameState.currentPlayer }];
    const tempGameState = { ...gameState, walls: tempWalls };

    // Check if both players still have a path to their goal
    for (const player of gameState.players) {
      if (!this.hasPathToGoal(tempGameState, player)) {
        return false;
      }
    }

    return true;
  }

  private hasPathToGoal(gameState: GameState, player: Player): boolean {
    // Use cache for performance
    const cacheKey = `${player.id}-${player.position.row}-${player.position.col}-${gameState.walls.length}`;
    if (this.pathCache.has(cacheKey)) {
      return this.pathCache.get(cacheKey)!;
    }

    const visited = Array(this.gridSize).fill(null).map(() => Array(this.gridSize).fill(false));
    const queue: Position[] = [player.position];
    visited[player.position.row][player.position.col] = true;

    const targetRow = player.id === 1 ? 0 : this.gridSize - 1;

    while (queue.length > 0) {
      const current = queue.shift()!;

      // Check if reached goal
      if (current.row === targetRow) {
        this.pathCache.set(cacheKey, true);
        return true;
      }

      // Check all four directions
      const directions = [
        { row: -1, col: 0 }, // up
        { row: 1, col: 0 },  // down
        { row: 0, col: -1 }, // left
        { row: 0, col: 1 },  // right
      ];

      for (const dir of directions) {
        const newRow = current.row + dir.row;
        const newCol = current.col + dir.col;

        if (newRow >= 0 && newRow < this.gridSize && 
            newCol >= 0 && newCol < this.gridSize && 
            !visited[newRow][newCol]) {
          
          // Check if move is blocked by a wall
          if (!this.isWallBlocking(gameState.walls, current.row, current.col, newRow, newCol)) {
            visited[newRow][newCol] = true;
            queue.push({ row: newRow, col: newCol });
          }
        }
      }
    }

    this.pathCache.set(cacheKey, false);
    return false;
  }

  movePlayer(gameState: GameState, playerId: number, row: number, col: number): GameState {
    const newPlayers = gameState.players.map(player => {
      if (player.id === playerId) {
        return { ...player, position: { row, col } };
      }
      return player;
    });

    return {
      ...gameState,
      players: newPlayers,
    };
  }

  placeWall(gameState: GameState, wall: Wall): GameState {
    const newWalls = [...gameState.walls, wall];
    const newPlayers = gameState.players.map(player => {
      if (player.id === wall.playerId) {
        return { ...player, wallsRemaining: player.wallsRemaining - 1 };
      }
      return player;
    });

    return {
      ...gameState,
      walls: newWalls,
      players: newPlayers,
    };
  }

  switchTurn(gameState: GameState): GameState {
    const nextPlayer = gameState.currentPlayer === 1 ? 2 : 1;
    return {
      ...gameState,
      currentPlayer: nextPlayer,
      selectedCell: null,
      placingWall: false,
    };
  }

  checkWinCondition(gameState: GameState, playerId: number): boolean {
    const player = gameState.players.find(p => p.id === playerId);
    if (!player) return false;

    // Player 1 wins by reaching row 0 (top)
    // Player 2 wins by reaching row gridSize-1 (bottom)
    const targetRow = playerId === 1 ? 0 : this.gridSize - 1;
    return player.position.row === targetRow;
  }
}