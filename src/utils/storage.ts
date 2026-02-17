import AsyncStorage from '@react-native-async-storage/async-storage';

export interface CropData {
  id: string;
  originalUri: string;
  name: string;
  date: string;
  focalPoint: { x: number; y: number };
  dimensions: { width: number; height: number };
  crops: {
    platform: string;
    type: string;
    uri: string;
    dimensions: string;
    ratio: number;
  }[];
}

const STORAGE_KEY = '@smartcrops_images';

const demoData: CropData[] = [
  {
    id: '1',
    originalUri: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1200',
    name: 'Mountain Landscape',
    date: '2024-01-15T10:30:00Z',
    focalPoint: { x: 0.66, y: 0.33 },
    dimensions: { width: 1200, height: 800 },
    crops: [
      { platform: 'Instagram', type: 'Square', uri: '', dimensions: '1080x1080', ratio: 1 },
      { platform: 'Twitter', type: 'Standard', uri: '', dimensions: '1200x675', ratio: 16/9 },
    ],
  },
  {
    id: '2',
    originalUri: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=800',
    name: 'Portrait Session',
    date: '2024-01-14T15:20:00Z',
    focalPoint: { x: 0.5, y: 0.3 },
    dimensions: { width: 800, height: 1000 },
    crops: [
      { platform: 'Instagram', type: 'Portrait', uri: '', dimensions: '1080x1350', ratio: 4/5 },
      { platform: 'LinkedIn', type: 'Feed', uri: '', dimensions: '1200x627', ratio: 1.91/1 },
    ],
  },
  {
    id: '3',
    originalUri: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=1200',
    name: 'Restaurant Interior',
    date: '2024-01-13T09:15:00Z',
    focalPoint: { x: 0.5, y: 0.5 },
    dimensions: { width: 1200, height: 800 },
    crops: [
      { platform: 'Instagram', type: 'Story', uri: '', dimensions: '1080x1920', ratio: 9/16 },
      { platform: 'LinkedIn', type: 'Portrait', uri: '', dimensions: '1080x1080', ratio: 1 },
    ],
  },
  {
    id: '4',
    originalUri: 'https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=1200',
    name: 'Road Trip',
    date: '2024-01-12T14:45:00Z',
    focalPoint: { x: 0.33, y: 0.5 },
    dimensions: { width: 1200, height: 800 },
    crops: [
      { platform: 'Twitter', type: 'Card', uri: '', dimensions: '1200x600', ratio: 2/1 },
    ],
  },
  {
    id: '5',
    originalUri: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800',
    name: 'Product Shot',
    date: '2024-01-11T11:00:00Z',
    focalPoint: { x: 0.5, y: 0.4 },
    dimensions: { width: 800, height: 800 },
    crops: [
      { platform: 'Instagram', type: 'Square', uri: '', dimensions: '1080x1080', ratio: 1 },
      { platform: 'LinkedIn', type: 'Feed', uri: '', dimensions: '1200x627', ratio: 1.91/1 },
    ],
  },
  {
    id: '6',
    originalUri: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800',
    name: 'Headshot',
    date: '2024-01-10T16:30:00Z',
    focalPoint: { x: 0.5, y: 0.25 },
    dimensions: { width: 800, height: 1000 },
    crops: [
      { platform: 'Instagram', type: 'Portrait', uri: '', dimensions: '1080x1350', ratio: 4/5 },
    ],
  },
  {
    id: '7',
    originalUri: 'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=1200',
    name: 'Nature Walk',
    date: '2024-01-09T08:20:00Z',
    focalPoint: { x: 0.6, y: 0.4 },
    dimensions: { width: 1200, height: 800 },
    crops: [
      { platform: 'Twitter', type: 'Standard', uri: '', dimensions: '1200x675', ratio: 16/9 },
      { platform: 'Instagram', type: 'Story', uri: '', dimensions: '1080x1920', ratio: 9/16 },
    ],
  },
  {
    id: '8',
    originalUri: 'https://images.unsplash.com/photo-1449824913935-59a10b8d2000?w=1200',
    name: 'City Skyline',
    date: '2024-01-08T19:00:00Z',
    focalPoint: { x: 0.5, y: 0.35 },
    dimensions: { width: 1200, height: 800 },
    crops: [
      { platform: 'LinkedIn', type: 'Feed', uri: '', dimensions: '1200x627', ratio: 1.91/1 },
      { platform: 'Instagram', type: 'Square', uri: '', dimensions: '1080x1080', ratio: 1 },
    ],
  },
];

export async function getCrops(): Promise<CropData[]> {
  try {
    const jsonValue = await AsyncStorage.getItem(STORAGE_KEY);
    if (jsonValue != null) {
      return JSON.parse(jsonValue);
    }
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(demoData));
    return demoData;
  } catch (e) {
    console.error('Error loading crops:', e);
    return demoData;
  }
}

export async function saveCrop(crop: CropData): Promise<void> {
  try {
    const existing = await getCrops();
    const updated = [crop, ...existing];
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  } catch (e) {
    console.error('Error saving crop:', e);
    throw e;
  }
}

export async function deleteCrop(id: string): Promise<void> {
  try {
    const existing = await getCrops();
    const updated = existing.filter(c => c.id !== id);
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  } catch (e) {
    console.error('Error deleting crop:', e);
    throw e;
  }
}

export async function updateCrop(updatedCrop: CropData): Promise<void> {
  try {
    const existing = await getCrops();
    const updated = existing.map(c => c.id === updatedCrop.id ? updatedCrop : c);
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  } catch (e) {
    console.error('Error updating crop:', e);
    throw e;
  }
}
