import React from 'react';
import { View, StyleSheet, Text, Animated } from 'react-native';
import { Player } from '@/types/game';

interface PlayerPieceProps {
  player: Player;
  size: number;
  position: {
    top: number;
    left: number;
  };
}

export default function PlayerPiece({ player, size, position }: PlayerPieceProps) {
  const animatedValue = React.useRef(new Animated.Value(1)).current;

  React.useEffect(() => {
    // Pulse animation when piece moves
    Animated.sequence([
      Animated.timing(animatedValue, {
        toValue: 1.2,
        duration: 150,
        useNativeDriver: true,
      }),
      Animated.timing(animatedValue, {
        toValue: 1,
        duration: 150,
        useNativeDriver: true,
      }),
    ]).start();
  }, [position.top, position.left]);

  return (
    <Animated.View
      style={[
        styles.piece,
        {
          width: size,
          height: size,
          backgroundColor: player.color,
          top: position.top,
          left: position.left,
          transform: [{ scale: animatedValue }],
        },
      ]}
    >
      <Text style={styles.playerNumber}>{player.id}</Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  piece: {
    position: 'absolute',
    borderRadius: 50,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
    zIndex: 5,
  },
  playerNumber: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: 'bold',
  },
});