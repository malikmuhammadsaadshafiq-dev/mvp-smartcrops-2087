import React from 'react';
import { View, StyleSheet } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { theme } from '../constants/theme';

interface FocalGridProps {
  focalPoint: { x: number; y: number };
  width: number;
  height: number;
}

export function FocalGrid({ focalPoint, width, height }: FocalGridProps) {
  const focalX = focalPoint.x * width;
  const focalY = focalPoint.y * height;

  return (
    <View style={[styles.container, { width, height }]} pointerEvents="none">
      {/* Rule of thirds grid */}
      <View style={[styles.line, { left: width / 3, height }]} />
      <View style={[styles.line, { left: (width / 3) * 2, height }]} />
      <View style={[styles.line, { top: height / 3, width }]} />
      <View style={[styles.line, { top: (height / 3) * 2, width }]} />
      
      {/* Focal point indicator */}
      <Animated.View 
        entering={FadeIn.duration(500)}
        style={[
          styles.focalPoint,
          { 
            left: focalX - 20, 
            top: focalY - 20,
            borderColor: theme.colors.accent,
          }
        ]} 
      />
      <Animated.View 
        entering={FadeIn.duration(500).delay(200)}
        style={[
          styles.focalCenter,
          { 
            left: focalX - 4, 
            top: focalY - 4,
            backgroundColor: theme.colors.accent,
          }
        ]} 
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
  },
  line: {
    position: 'absolute',
    backgroundColor: 'rgba(255,255,255,0.3)',
    width: 1,
    height: 1,
  },
  focalPoint: {
    position: 'absolute',
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 2,
    backgroundColor: 'rgba(249, 115, 22, 0.2)',
  },
  focalCenter: {
    position: 'absolute',
    width: 8,
    height: 8,
    borderRadius: 4,
  },
});
