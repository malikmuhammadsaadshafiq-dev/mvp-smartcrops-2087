import React from 'react';
import { View, Text, Image, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeInRight } from 'react-native-reanimated';
import { theme } from '../constants/theme';

interface PlatformPreviewProps {
  platform: string;
  type: string;
  dimensions: string;
  ratio: number;
  imageUri: string;
  onApply: () => void;
  index: number;
  isActive?: boolean;
}

export function PlatformPreview({ 
  platform, 
  type, 
  dimensions, 
  ratio, 
  imageUri, 
  onApply, 
  index,
  isActive 
}: PlatformPreviewProps) {
  const getIconName = () => {
    switch(platform.toLowerCase()) {
      case 'instagram': return 'logo-instagram';
      case 'twitter': return 'logo-twitter';
      case 'linkedin': return 'logo-linkedin';
      default: return 'image';
    }
  };

  return (
    <Animated.View entering={FadeInRight.delay(index * 100).duration(400)} style={styles.wrapper}>
      <TouchableOpacity 
        style={[styles.container, isActive && styles.activeContainer]} 
        onPress={onApply}
        activeOpacity={0.8}
      >
        <View style={[styles.previewContainer, { aspectRatio: ratio }]}>
          <Image 
            source={{ uri: imageUri }} 
            style={styles.image}
            resizeMode="cover"
          />
          <View style={styles.overlay}>
            <Ionicons name={getIconName()} size={24} color="white" />
          </View>
        </View>
        <View style={styles.info}>
          <Text style={styles.platformName}>{platform}</Text>
          <Text style={styles.typeName}>{type}</Text>
          <Text style={styles.dimensions}>{dimensions}</Text>
        </View>
        <TouchableOpacity style={styles.applyButton} onPress={onApply}>
          <Text style={styles.applyText}>Apply</Text>
        </TouchableOpacity>
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginRight: theme.spacing.md,
  },
  container: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.md,
    width: 160,
    borderWidth: 2,
    borderColor: 'transparent',
    ...theme.shadows.sm,
  },
  activeContainer: {
    borderColor: theme.colors.accent,
  },
  previewContainer: {
    width: '100%',
    backgroundColor: theme.colors.border,
    borderRadius: theme.borderRadius.md,
    overflow: 'hidden',
    marginBottom: theme.spacing.md,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  overlay: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: 'rgba(0,0,0,0.5)',
    borderRadius: 12,
    padding: 4,
  },
  info: {
    marginBottom: theme.spacing.md,
  },
  platformName: {
    fontFamily: 'PlusJakartaSans-Bold',
    fontSize: 14,
    color: theme.colors.text,
  },
  typeName: {
    fontFamily: 'PlusJakartaSans',
    fontSize: 13,
    color: theme.colors.textSecondary,
    marginTop: 2,
  },
  dimensions: {
    fontFamily: 'PlusJakartaSans',
    fontSize: 11,
    color: theme.colors.accent,
    marginTop: 4,
  },
  applyButton: {
    backgroundColor: theme.colors.background,
    paddingVertical: theme.spacing.sm,
    borderRadius: theme.borderRadius.md,
    alignItems: 'center',
  },
  applyText: {
    fontFamily: 'PlusJakartaSans-SemiBold',
    fontSize: 13,
    color: theme.colors.text,
  },
});
