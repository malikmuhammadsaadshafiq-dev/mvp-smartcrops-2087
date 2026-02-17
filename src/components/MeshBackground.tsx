import React from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

const { width, height } = Dimensions.get('window');

export default function MeshBackground({ children }: { children: React.ReactNode }) {
  return (
    <View style={styles.container}>
      {/* Base dark background */}
      <View style={styles.baseBackground} />
      
      {/* Top left - Violet */}
      <LinearGradient
        colors={['rgba(124, 58, 237, 0.4)', 'transparent']}
        style={[styles.gradient, styles.topLeft]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      />
      
      {/* Top right - Cyan */}
      <LinearGradient
        colors={['rgba(6, 182, 212, 0.3)', 'transparent']}
        style={[styles.gradient, styles.topRight]}
        start={{ x: 1, y: 0 }}
        end={{ x: 0, y: 1 }}
      />
      
      {/* Bottom right - Pink */}
      <LinearGradient
        colors={['rgba(244, 114, 182, 0.3)', 'transparent']}
        style={[styles.gradient, styles.bottomRight]}
        start={{ x: 1, y: 1 }}
        end={{ x: 0, y: 0 }}
      />
      
      {/* Bottom left - Amber */}
      <LinearGradient
        colors={['rgba(251, 191, 36, 0.2)', 'transparent']}
        style={[styles.gradient, styles.bottomLeft]}
        start={{ x: 0, y: 1 }}
        end={{ x: 1, y: 0 }}
      />
      
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    position: 'relative',
  },
  baseBackground: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#0f172a',
  },
  gradient: {
    position: 'absolute',
    width: width * 0.8,
    height: height * 0.6,
    borderRadius: 300,
  },
  topLeft: {
    top: -100,
    left: -100,
  },
  topRight: {
    top: -50,
    right: -150,
  },
  bottomRight: {
    bottom: -100,
    right: -100,
  },
  bottomLeft: {
    bottom: -50,
    left: -150,
  },
});