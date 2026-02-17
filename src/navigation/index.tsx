import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { HomeScreen } from '../screens/HomeScreen';
import { EditorScreen } from '../screens/EditorScreen';
import { BatchScreen } from '../screens/BatchScreen';
import { theme } from '../constants/theme';

export type RootStackParamList = {
  Home: undefined;
  Editor: { imageUri?: string; batchMode?: boolean };
  Batch: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export function Navigation() {
  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerStyle: {
            backgroundColor: theme.colors.background,
          },
          headerTintColor: theme.colors.text,
          headerTitleStyle: {
            fontFamily: 'PlusJakartaSans-Bold',
          },
          contentStyle: {
            backgroundColor: theme.colors.background,
          },
        }}
      >
        <Stack.Screen 
          name="Home" 
          component={HomeScreen} 
          options={{ title: 'SmartCrops', headerLargeTitle: true }}
        />
        <Stack.Screen 
          name="Editor" 
          component={EditorScreen} 
          options={{ title: 'Crop Editor', headerBackTitle: 'Back' }}
        />
        <Stack.Screen 
          name="Batch" 
          component={BatchScreen} 
          options={{ title: 'Batch Process' }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}