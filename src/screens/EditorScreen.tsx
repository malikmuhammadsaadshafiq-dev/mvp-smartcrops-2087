import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  Image, 
  ScrollView,
  ActivityIndicator,
  Alert,
  Dimensions,
  TextInput
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import * as ImagePicker from 'expo-image-picker';
import * as ImageManipulator from 'expo-image-manipulator';
import * as MediaLibrary from 'expo-media-library';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeIn, FadeInUp } from 'react-native-reanimated';
import { RootStackParamList } from '../navigation';
import { analyzeImage, AnalysisResult } from '../api/ai';
import { PlatformPreview } from '../components/PlatformPreview';
import { FocalGrid } from '../components/FocalGrid';
import { saveCrop } from '../utils/storage';
import { theme, platforms } from '../constants/theme';

type Props = NativeStackScreenProps<RootStackParamList, 'Editor'>;

const { width: screenWidth } = Dimensions.get('window');

export function EditorScreen({ route, navigation }: Props) {
  const [imageUri, setImageUri] = useState<string | null>(route.params?.imageUri || null);
  const [analyzing, setAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [imageDimensions, setImageDimensions] = useState({ width: 0, height: 0 });
  const [name, setName] = useState('');
  const [saving, setSaving] = useState(false);
  const [activeCrop, setActiveCrop] = useState<string | null>(null);

  useEffect(() => {
    if (imageUri) {
      analyzeCurrentImage();
    }
  }, [imageUri]);

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission needed', 'Please grant access to your photo library');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: false,
      quality: 1,
      base64: false,
    });

    if (!result.canceled && result.assets[0]) {
      setImageUri(result.assets[0].uri);
      setName('');
      setAnalysis(null);
    }
  };

  const analyzeCurrentImage = async () => {
    if (!imageUri) return;
    
    setAnalyzing(true);
    try {
      // Get actual dimensions
      const manipulated = await ImageManipulator.manipulateAsync(imageUri, [], { format: ImageManipulator.SaveFormat.JPEG });
      setImageDimensions({ width: manipulated.width, height: manipulated.height });
      
      // Real AI analysis
      const result = await analyzeImage(imageUri);
      setAnalysis(result);
      
      // Auto-generate name if empty
      if (!name) {
        setName(`Crop ${new Date().toLocaleDateString()}`);
      }
    } catch (error) {
      Alert.alert('Analysis Error', 'Failed to analyze image. Please try again.');
    } finally {
      setAnalyzing(false);
    }
  };

  const applyCrop = async (platform: string, type: string, ratio: number) => {
    if (!imageUri || !analysis) return;
    
    setActiveCrop(`${platform}-${type}`);
    
    try {
      const crop = analysis.suggestedCrops.find(c => c.platform === platform && c.type === type);
      if (!crop) return;

      const originX = crop.x * imageDimensions.width;
      const originY = crop.y * imageDimensions.height;
      const cropWidth = crop.width * imageDimensions.width;
      const cropHeight = crop.height * imageDimensions.height;

      const manipulated = await ImageManipulator.manipulateAsync(
        imageUri,
        [{ crop: { originX, originY, width: cropWidth, height: cropHeight } }],
        { format: ImageManipulator.SaveFormat.JPEG, compress: 0.9 }
      );

      // Save to library
      const { status } = await MediaLibrary.requestPermissionsAsync();
      if (status === 'granted') {
        await MediaLibrary.saveToLibraryAsync(manipulated.uri);
        Alert.alert('Success', `Saved ${platform} ${type} crop to camera roll`);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to apply crop');
    } finally {
      setActiveCrop(null);
    }
  };

  const saveToApp = async () => {
    if (!imageUri || !analysis) return;
    
    setSaving(true);
    try {
      const newCrop = {
        id: Date.now().toString(),
        originalUri: imageUri,
        name: name || 'Untitled',
        date: new Date().toISOString(),
        focalPoint: analysis.focalPoint,
        dimensions: imageDimensions,
        crops: analysis.suggestedCrops.map(c => ({
          platform: c.platform,
          type: c.type,
          uri: '',
          dimensions: `${Math.round(c.width * imageDimensions.width)}x${Math.round(c.height * imageDimensions.height)}`,
          ratio: c.ratio,
        })),
      };
      
      await saveCrop(newCrop);
      Alert.alert('Saved', 'Crop saved to your library', [
        { text: 'OK', onPress: () => navigation.goBack() }
      ]);
    } catch (error) {
      Alert.alert('Error', 'Failed to save crop');
    } finally {
      setSaving(false);
    }
  };

  if (!imageUri) {
    return (
      <View style={styles.container}>
        <Animated.View entering={FadeIn} style={styles.uploadContainer}>
          <TouchableOpacity style={styles.uploadButton} onPress={pickImage}>
            <Ionicons name="cloud-upload-outline" size={48} color={theme.colors.accent} />
            <Text style={styles.uploadText}>Tap to select a photo</Text>
            <Text style={styles.uploadSubtext}>We'll analyze the composition and suggest optimal crops</Text>
          </TouchableOpacity>
        </Animated.View>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.imageContainer}>
        <Image 
          source={{ uri: imageUri }} 
          style={[styles.image, { aspectRatio: imageDimensions.width / imageDimensions.height }]}
          resizeMode="contain"
        />
        {analysis && (
          <FocalGrid 
            focalPoint={analysis.focalPoint} 
            width={screenWidth - 32}
            height={(screenWidth - 32) / (imageDimensions.width / imageDimensions.height)}
          />
        )}
        {analyzing && (
          <View style={styles.analyzingOverlay}>
            <ActivityIndicator size="large" color={theme.colors.accent} />
            <Text style={styles.analyzingText}>Analyzing composition...</Text>
          </View>
        )}
      </View>

      <Animated.View entering={FadeInUp.delay(200)} style={styles.inputSection}>
        <Text style={styles.label}>Crop Name</Text>
        <TextInput
          style={styles.input}
          value={name}
          onChangeText={setName}
          placeholder="Enter a name for this crop"
          placeholderTextColor={theme.colors.textSecondary}
        />
      </Animated.View>

      {analysis && (
        <>
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Instagram</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.previews}>
              {platforms.instagram.map((item, index) => (
                <PlatformPreview
                  key={item.name}
                  platform="Instagram"
                  type={item.name}
                  dimensions={item.dimensions}
                  ratio={item.ratio}
                  imageUri={imageUri}
                  onApply={() => applyCrop('Instagram', item.name, item.ratio)}
                  index={index}
                  isActive={activeCrop === `Instagram-${item.name}`}
                />
              ))}
            </ScrollView>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Twitter</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.previews}>
              {platforms.twitter.map((item, index) => (
                <PlatformPreview
                  key={item.name}
                  platform="Twitter"
                  type={item.name}
                  dimensions={item.dimensions}
                  ratio={item.ratio}
                  imageUri={imageUri}
                  onApply={() => applyCrop('Twitter', item.name, item.ratio)}
                  index={index}
                  isActive={activeCrop === `Twitter-${item.name}`}
                />
              ))}
            </ScrollView>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>LinkedIn</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.previews}>
              {platforms.linkedin.map((item, index) => (
                <PlatformPreview
                  key={item.name}
                  platform="LinkedIn"
                  type={item.name}
                  dimensions={item.dimensions}
                  ratio={item.ratio}
                  imageUri={imageUri}
                  onApply={() => applyCrop('LinkedIn', item.name, item.ratio)}
                  index={index}
                  isActive={activeCrop === `LinkedIn-${item.name}`}
                />
              ))}
            </ScrollView>
          </View>

          <TouchableOpacity 
            style={[styles.saveButton, saving && styles.disabledButton]}
            onPress={saveToApp}
            disabled={saving}
          >
            {saving ? (
              <ActivityIndicator color="white" />
            ) : (
              <Text style={styles.saveButtonText}>Save to Library</Text>
            )}
          </TouchableOpacity>
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  content: {
    paddingBottom: 40,
  },
  uploadContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: theme.spacing.xxl,
  },
  uploadButton: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.borderRadius.xxl,
    padding: theme.spacing.xxl,
    alignItems: 'center',
    width: '100%',
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: theme.colors.accent,
    ...theme.shadows.md,
  },
  uploadText: {
    fontFamily: 'PlusJakartaSans-Bold',
    fontSize: 18,
    color: theme.colors.text,
    marginTop: theme.spacing.lg,
  },
  uploadSubtext: {
    fontFamily: 'PlusJakartaSans',
    fontSize: 14,
    color: theme.colors.textSecondary,
    marginTop: theme.spacing.sm,
    textAlign: 'center',
  },
  imageContainer: {
    margin: theme.spacing.lg,
    borderRadius: theme.borderRadius.xl,
    overflow: 'hidden',
    backgroundColor: theme.colors.card,
    ...theme.shadows.md,
  },
  image: {
    width: '100%',
    backgroundColor: '#000',
  },
  analyzingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  analyzingText: {
    color: 'white',
    fontFamily: 'PlusJakartaSans-SemiBold',
    marginTop: theme.spacing.md,
    fontSize: 16,
  },
  inputSection: {
    marginHorizontal: theme.spacing.lg,
    marginBottom: theme.spacing.lg,
  },
  label: {
    fontFamily: 'PlusJakartaSans-SemiBold',
    fontSize: 14,
    color: theme.colors.text,
    marginBottom: theme.spacing.sm,
  },
  input: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.md,
    fontFamily: 'PlusJakartaSans',
    fontSize: 15,
    color: theme.colors.text,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  section: {
    marginBottom: theme.spacing.lg,
  },
  sectionTitle: {
    fontFamily: 'PlusJakartaSans-Bold',
    fontSize: 18,
    color: theme.colors.text,
    marginLeft: theme.spacing.lg,
    marginBottom: theme.spacing.md,
  },
  previews: {
    paddingLeft: theme.spacing.lg,
  },
  saveButton: {
    backgroundColor: theme.colors.accent,
    marginHorizontal: theme.spacing.lg,
    padding: theme.spacing.lg,
    borderRadius: theme.borderRadius.xl,
    alignItems: 'center',
    marginTop: theme.spacing.md,
    ...theme.shadows.md,
  },
  disabledButton: {
    opacity: 0.7,
  },
  saveButtonText: {
    fontFamily: 'PlusJakartaSans-Bold',
    color: 'white',
    fontSize: 16,
  },
});
