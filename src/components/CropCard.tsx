import React from 'react';
import { View, Text, Image, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeInUp } from 'react-native-reanimated';
import { theme } from '../constants/theme';
import { CropData } from '../utils/storage';

interface CropCardProps {
  item: CropData;
  onPress: () => void;
  onDelete: () => void;
  index: number;
}

export function CropCard({ item, onPress, onDelete, index }: CropCardProps) {
  const date = new Date(item.date).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });

  return (
    <Animated.View entering={FadeInUp.delay(index * 100).duration(400)}>
      <TouchableOpacity style={styles.container} onPress={onPress} activeOpacity={0.9}>
        <Image source={{ uri: item.originalUri }} style={styles.image} resizeMode="cover" />
        <View style={styles.content}>
          <View style={styles.header}>
            <Text style={styles.title} numberOfLines={1}>{item.name}</Text>
            <TouchableOpacity onPress={onDelete} style={styles.deleteButton}>
              <Ionicons name="trash-outline" size={18} color={theme.colors.error} />
            </TouchableOpacity>
          </View>
          <Text style={styles.date}>{date}</Text>
          <View style={styles.platforms}>
            {item.crops.slice(0, 3).map((crop, idx) => (
              <View key={idx} style={styles.platformBadge}>
                <Text style={styles.platformText}>{crop.platform}</Text>
              </View>
            ))}
            {item.crops.length > 3 && (
              <Text style={styles.moreText}>+{item.crops.length - 3}</Text>
            )}
          </View>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.borderRadius.xxl,
    marginHorizontal: theme.spacing.lg,
    marginBottom: theme.spacing.lg,
    ...theme.shadows.md,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  image: {
    width: '100%',
    height: 180,
    backgroundColor: theme.colors.border,
  },
  content: {
    padding: theme.spacing.lg,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.xs,
  },
  title: {
    fontFamily: 'PlusJakartaSans-Bold',
    fontSize: 16,
    color: theme.colors.text,
    flex: 1,
  },
  deleteButton: {
    padding: theme.spacing.sm,
    marginRight: -theme.spacing.sm,
  },
  date: {
    fontFamily: 'PlusJakartaSans',
    fontSize: 13,
    color: theme.colors.textSecondary,
    marginBottom: theme.spacing.md,
  },
  platforms: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
  },
  platformBadge: {
    backgroundColor: theme.colors.background,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.xs,
    borderRadius: theme.borderRadius.md,
  },
  platformText: {
    fontFamily: 'PlusJakartaSans-SemiBold',
    fontSize: 12,
    color: theme.colors.textSecondary,
  },
  moreText: {
    fontFamily: 'PlusJakartaSans-SemiBold',
    fontSize: 12,
    color: theme.colors.accent,
  },
});
