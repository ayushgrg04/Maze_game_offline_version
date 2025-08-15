import React from 'react';
import { TouchableOpacity, StyleSheet, View } from 'react-native';
import { WallOrientation } from '@/types/game';

interface GridCellProps {
  row: number;
  col: number;
  size: number;
  isSelected: boolean;
  isValidMove: boolean;
  isCurrentPlayer: boolean;
  onPress: (row: number, col: number) => void;
  placingWall: boolean;
  onWallPlace: (row: number, col: number, orientation: WallOrientation) => void;
}

export default function GridCell({
  row,
  col,
  size,
  isSelected,
  isValidMove,
  isCurrentPlayer,
  onPress,
  placingWall,
  onWallPlace,
}: GridCellProps) {
  const cellStyle = {
    width: size,
    height: size,
    position: 'absolute' as const,
    top: row * size,
    left: col * size,
  };

  const handlePress = () => {
    onPress(row, col);
  };

  const handleWallPress = (orientation: WallOrientation, event: any) => {
    event.stopPropagation();
    onWallPlace(row, col, orientation);
  };

  return (
    <View style={[styles.cell, cellStyle]}>
      <TouchableOpacity
        style={[
          styles.cellButton,
          isSelected && styles.selectedCell,
          isValidMove && styles.validMoveCell,
          isCurrentPlayer && styles.currentPlayerCell,
        ]}
        onPress={handlePress}
        activeOpacity={0.7}
      >
        {placingWall && (
          <>
            {/* Horizontal wall button (top of cell) */}
            <TouchableOpacity
              style={[styles.wallButton, styles.horizontalWallButton]}
              onPress={(e) => handleWallPress('horizontal', e)}
              activeOpacity={0.8}
            >
              <View style={styles.horizontalWallPreview} />
            </TouchableOpacity>

            {/* Vertical wall button (left of cell) */}
            <TouchableOpacity
              style={[styles.wallButton, styles.verticalWallButton]}
              onPress={(e) => handleWallPress('vertical', e)}
              activeOpacity={0.8}
            >
              <View style={styles.verticalWallPreview} />
            </TouchableOpacity>
          </>
        )}
        
        {/* Valid move indicator */}
        {isValidMove && !placingWall && (
          <View style={styles.validMoveIndicator} />
        )}
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  cell: {
    zIndex: 1,
  },
  cellButton: {
    flex: 1,
    backgroundColor: '#f9fafb',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    justifyContent: 'center',
    alignItems: 'center',
  },
  selectedCell: {
    backgroundColor: '#dbeafe',
    borderColor: '#3b82f6',
    borderWidth: 2,
  },
  validMoveCell: {
    backgroundColor: '#f0f9ff',
    borderColor: '#3b82f6',
    borderWidth: 1,
  },
  currentPlayerCell: {
    backgroundColor: '#fef3c7',
    borderColor: '#f59e0b',
    borderWidth: 2,
  },
  wallButton: {
    position: 'absolute',
    backgroundColor: '#3b82f6',
    opacity: 0.7,
    zIndex: 10,
  },
  horizontalWallButton: {
    top: -3,
    left: 0,
    right: 0,
    height: 6,
    justifyContent: 'center',
    alignItems: 'center',
  },
  verticalWallButton: {
    left: -3,
    top: 0,
    bottom: 0,
    width: 6,
    justifyContent: 'center',
    alignItems: 'center',
  },
  horizontalWallPreview: {
    width: '80%',
    height: 2,
    backgroundColor: '#ffffff',
  },
  verticalWallPreview: {
    width: 2,
    height: '80%',
    backgroundColor: '#ffffff',
  },
  validMoveIndicator: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#3b82f6',
    opacity: 0.8,
  },
});