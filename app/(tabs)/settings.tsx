import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function SettingsScreen() {
  const [gridSize, setGridSize] = useState(9);
  const [wallCount, setWallCount] = useState(10);

  const showComingSoon = () => {
    Alert.alert(
      'Coming Soon',
      'This feature will be available in the online version!',
      [{ text: 'OK' }]
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Game Settings</Text>
        
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Current Game</Text>
          <View style={styles.settingRow}>
            <Text style={styles.settingLabel}>Grid Size</Text>
            <Text style={styles.settingValue}>{gridSize}×{gridSize}</Text>
          </View>
          <View style={styles.settingRow}>
            <Text style={styles.settingLabel}>Walls per Player</Text>
            <Text style={styles.settingValue}>{wallCount}</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Coming Soon</Text>
          <TouchableOpacity style={styles.comingSoonButton} onPress={showComingSoon}>
            <Text style={styles.buttonText}>Online Multiplayer</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.comingSoonButton} onPress={showComingSoon}>
            <Text style={styles.buttonText}>AI Opponent</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.comingSoonButton} onPress={showComingSoon}>
            <Text style={styles.buttonText}>Custom Themes</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.comingSoonButton} onPress={showComingSoon}>
            <Text style={styles.buttonText}>Statistics</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.section}>
          <Text style={styles.aboutTitle}>About Maze Race</Text>
          <Text style={styles.aboutText}>
            A strategic turn-based game where two players race to reach the opposite side of the board. 
            Use walls to block your opponent while finding the fastest path to victory!
          </Text>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  content: {
    flex: 1,
    padding: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 30,
    textAlign: 'center',
  },
  section: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 15,
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  settingLabel: {
    fontSize: 16,
    color: '#6b7280',
  },
  settingValue: {
    fontSize: 16,
    fontWeight: '500',
    color: '#3b82f6',
  },
  comingSoonButton: {
    backgroundColor: '#e5e7eb',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    marginBottom: 10,
  },
  buttonText: {
    fontSize: 16,
    color: '#6b7280',
    textAlign: 'center',
  },
  aboutTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 10,
  },
  aboutText: {
    fontSize: 14,
    color: '#6b7280',
    lineHeight: 20,
  },
});