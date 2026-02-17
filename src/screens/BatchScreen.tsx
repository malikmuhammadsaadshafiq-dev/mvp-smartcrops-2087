import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  FlatList, 
  Image,
  ActivityIndicator,
  Alert
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as MediaLibrary from 'expo-media-library';
import * as ImageManipulator from 'expo-image-manipulator';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeInUp, FadeIn } from 'react-native-reanimated';
import { analyzeImage } from '../api/ai';
import { theme } from '../constants/theme';

interface BatchItem {
  id: string;
  uri: string;
  status: 'pending' | 'processing' | 'completed' | 'error';
  progress: number;
}

export function BatchScreen() {
  const [items, setItems] = useState<BatchItem[]>([]);
  const [processing, setProcessing] = useState(false);
  const [overallProgress, setOverallProgress] = useState(0);

  const pickImages = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission needed', 'Please grant access to your photo library');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: false,
      quality: 1,
      allowsMultipleSelection: true,
    });

    if (!result.canceled && result.assets) {
      const newItems: BatchItem[] = result.assets.map((asset, index) => ({
        id: `${Date.now()}-${index}`,
        uri: asset.uri,
        status: 'pending',
        progress: 0,
      }));
      setItems(prev => [...prev, ...newItems]);
    }
  };

  const removeItem = (id: string) => {
    setItems(prev => prev.filter(item => item.id !== id));
  };

  const processBatch = async () => {
    if (items.length === 0) return;
    
    const { status } = await MediaLibrary.requestPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission needed', 'Camera roll access required to save crops');
      return;
    }

    setProcessing(true);
    const total = items.length;
    
    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      setItems(prev => prev.map(p => p.id === item.id ? { ...p, status: 'processing' } : p));
      
      try {
        // Analyze image
        const analysis = await analyzeImage(item.uri);
        
        // Process Instagram Square crop
        const crop = analysis.suggestedCrops.find(c => c.platform === 'Instagram' && c.type === 'Square');
        if (crop) {
          const manipulated = await ImageManipulator.manipulateAsync(
            item.uri,
            [{ crop: { originX: crop.x * 1000, originY: crop.y * 1000, width: crop.width * 1000, height: crop.height * 1000 } }],
            { format: ImageManipulator.SaveFormat.JPEG }
          );
          await MediaLibrary.saveToLibraryAsync(manipulated.uri);
        }
        
        setItems(prev => prev.map(p => p.id === item.id ? { ...p, status: 'completed', progress: 100 } : p));
      } catch (error) {
        setItems(prev => prev.map(p => p.id === item.id ? { ...p, status: 'error' } : p));
      }
      
      setOverallProgress(Math.round(((i + 1) / total) * 100));
    }
    
    setProcessing(false);
    Alert.alert('Complete', `Processed ${items.length} images`);
  };

  const renderItem = ({ item, index }: { item: BatchItem; index: number }) => (
    <Animated.View entering={FadeInUp.delay(index * 50)} style={styles.itemContainer}>
      <Image source={{ uri: item.uri }} style={styles.thumbnail} />
      <View style={styles.itemInfo}>
        <Text style={styles.itemName}>Image {index + 1}</Text>
        <View style={styles.statusContainer}>
          {item.status === 'pending' && (
            <Text style={styles.statusText}>Ready to process</Text>
          )}
          {item.status === 'processing' && (
            <View style={styles.processingRow}>
              <ActivityIndicator size="small" color={theme.colors.accent} />
              <Text style={[styles.statusText, { marginLeft: 8 }]}>Analyzing...</Text>
            </View>
          )}
          {item.status === 'completed' && (
            <Text style={[styles.statusText, { color: theme.colors.success }]}>✓ Saved to camera roll</Text>
          )}
          {item.status === 'error' && (
            <Text style={[styles.statusText, { color: theme.colors.error }]}>Failed</Text>
          )}
        </View>
      </View>
      <TouchableOpacity onPress={() => removeItem(item.id)} style={styles.removeButton}>
        <Ionicons name="close-circle" size={24} color={theme.colors.textSecondary} />
      </TouchableOpacity>
    </Animated.View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Batch Processor</Text>
        <Text style={styles.subtitle}>Process multiple images with one tap</Text>
      </View>

      {items.length === 0 ? (
        <Animated.View entering={FadeIn} style={styles.emptyState}>
          <Ionicons name="images-outline" size={64} color={theme.colors.textSecondary} />
          <Text style={styles.emptyTitle}>No images selected</Text>
          <Text style={styles.emptyText}>Select multiple photos to crop them all at once</Text>
        </Animated.View>
      ) : (
        <FlatList
          data={items}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={styles.list}
        />
      )}

      {processing && (
        <View style={styles.progressContainer}>
          <Text style={styles.progressText}>Processing... {overallProgress}%</Text>
          <View style={styles.progressBar}>
            <View style={[styles.progressFill, { width: `${overallProgress}%` }]} />
          </View>
        </View>
      )}

      <View style={styles.footer}>
        <TouchableOpacity 
          style={[styles.button, styles.secondaryButton]} 
          onPress={pickImages}
          disabled={processing}
        >
          <Ionicons name="add" size={20} color={theme.colors.text} />
          <Text style={styles.secondaryButtonText}>Add Photos</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[styles.button, styles.primaryButton, (items.length === 0 || processing) && styles.disabledButton]}
          onPress={processBatch}
          disabled={items.length === 0 || processing}
        >
          {processing ? (
            <ActivityIndicator color="white" />
          ) : (
            <>
              <Ionicons name="crop" size={20} color="white" />
              <Text style={styles.primaryButtonText}>Process All</Text>
            </>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  header: {
    padding: theme.spacing.lg,
    paddingTop: theme.spacing.xl,
  },
  title: {
    fontFamily: 'PlusJakartaSans-Bold',
    fontSize: 28,
    color: theme.colors.text,
  },
  subtitle: {
    fontFamily: 'PlusJakartaSans',
    fontSize: 15,
    color: theme.colors.textSecondary,
    marginTop: theme.spacing.xs,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: theme.spacing.xxl,
  },
  emptyTitle: {
    fontFamily: 'PlusJakartaSans-Bold',
    fontSize: 18,
    color: theme.colors.text,
    marginTop: theme.spacing.lg,
  },
  emptyText: {
    fontFamily: 'PlusJakartaSans',
    fontSize: 14,
    color: theme.colors.textSecondary,
    marginTop: theme.spacing.sm,
    textAlign: 'center',
  },
  list: {
    padding: theme.spacing.lg,
  },
  itemContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.card,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.md,
    marginBottom: theme.spacing.md,
    ...theme.shadows.sm,
  },
  thumbnail: {
    width: 60,
    height: 60,
    borderRadius: theme.borderRadius.md,
    backgroundColor: theme.colors.border,
  },
  itemInfo: {
    flex: 1,
    marginLeft: theme.spacing.md,
  },
  itemName: {
    fontFamily: 'PlusJakartaSans-SemiBold',
    fontSize: 15,
    color: theme.colors.text,
  },
  statusContainer: {
    marginTop: theme.spacing.xs,
  },
  statusText: {
    fontFamily: 'PlusJakartaSans',
    fontSize: 13,
    color: theme.colors.textSecondary,
  },
  processingRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  removeButton: {
    padding: theme.spacing.sm,
  },
  progressContainer: {
    padding: theme.spacing.lg,
    backgroundColor: theme.colors.card,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
  },
  progressText: {
    fontFamily: 'PlusJakartaSans-SemiBold',
    fontSize: 14,
    color: theme.colors.text,
    marginBottom: theme.spacing.sm,
  },
  progressBar: {
    height: 4,
    backgroundColor: theme.colors.border,
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: theme.colors.accent,
    borderRadius: 2,
  },
  footer: {
    flexDirection: 'row',
    padding: theme.spacing.lg,
    gap: theme.spacing.md,
    backgroundColor: theme.colors.card,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
  },
  button: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: theme.spacing.md,
    borderRadius: theme.borderRadius.xl,
    gap: theme.spacing.sm,
  },
  primaryButton: {
    backgroundColor: theme.colors.accent,
    ...theme.shadows.sm,
  },
  secondaryButton: {
    backgroundColor: theme.colors.background,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  disabledButton: {
    opacity: 0.5,
  },
  primaryButtonText: {
    fontFamily: 'PlusJakartaSans-Bold',
    color: 'white',
    fontSize: 15,
  },
  secondaryButtonText: {
    fontFamily: 'PlusJakartaSans-SemiBold',
    color: theme.colors.text,
    fontSize: 15,
  },
});
