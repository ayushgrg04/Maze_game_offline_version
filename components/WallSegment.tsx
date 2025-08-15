import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Wall } from '@/types/game';

interface WallSegmentProps {
  wall: Wall;
  cellSize: number;
  playerColor: string;
}

export default function WallSegment({ wall, cellSize, playerColor }: WallSegmentProps) {
  const isHorizontal = wall.orientation === 'horizontal';
  
  const wallStyle = {
    position: 'absolute' as const,
    backgroundColor: playerColor,
    top: isHorizontal 
      ? wall.row * cellSize - 2
      : wall.row * cellSize,
    left: isHorizontal 
      ? wall.col * cellSize
      : wall.col * cellSize - 2,
    width: isHorizontal ? cellSize : 4,
    height: isHorizontal ? 4 : cellSize,
    zIndex: 10,
  };

  return <View style={[styles.wall, wallStyle]} />;
}

const styles = StyleSheet.create({
  wall: {
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.22,
    shadowRadius: 2.22,
    elevation: 3,
  },
});