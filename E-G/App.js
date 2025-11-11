// File: App.js
// Purpose: Main app entry point with navigation setup

import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { Provider as PaperProvider } from 'react-native-paper';
import { StatusBar } from 'expo-status-bar';

// Import screens
import HomeScreen from './screens/HomeScreen';
import AddRecordScreen from './screens/AddRecordScreen';
import ViewRecordScreen from './screens/ViewRecordScreen';
import EditRecordScreen from './screens/EditRecordScreen';

/**
 * Main App component with navigation configuration
 * Uses React Navigation for screen management
 * React Native Paper for consistent Material Design UI
 */

const Stack = createStackNavigator();

// App theme configuration
const theme = {
  colors: {
    primary: '#6200ea',
    accent: '#03dac4',
    background: '#f5f5f5',
    surface: '#ffffff',
    text: '#000000',
    disabled: '#0000001f',
    placeholder: '#00000061',
    backdrop: '#0000004d',
  },
};

export default function App() {
  return (
    <PaperProvider theme={theme}>
      <NavigationContainer>
        <StatusBar style="auto" />
        <Stack.Navigator
          initialRouteName="Home"
          screenOptions={{
            headerStyle: {
              backgroundColor: theme.colors.primary,
            },
            headerTintColor: '#fff',
            headerTitleStyle: {
              fontWeight: 'bold',
            },
          }}
        >
          {/* Home Screen - List of all records */}
          <Stack.Screen
            name="Home"
            component={HomeScreen}
            options={{
              title: 'E-G Field Records',
              headerStyle: {
                backgroundColor: theme.colors.primary,
              },
            }}
          />

          {/* Add Record Screen - Form to create new records */}
          <Stack.Screen
            name="AddRecord"
            component={AddRecordScreen}
            options={{
              title: 'Add New Record',
              headerStyle: {
                backgroundColor: theme.colors.primary,
              },
            }}
          />

          {/* View Record Screen - Display record details */}
          <Stack.Screen
            name="ViewRecord"
            component={ViewRecordScreen}
            options={({ route }) => ({
              title: route.params?.record?.title || 'Record Details',
              headerStyle: {
                backgroundColor: theme.colors.primary,
              },
            })}
          />

          {/* Edit Record Screen - Edit existing records */}
          <Stack.Screen
            name="EditRecord"
            component={EditRecordScreen}
            options={{
              title: 'Edit Hike',
              headerStyle: {
                backgroundColor: theme.colors.primary,
              },
            }}
          />
        </Stack.Navigator>
      </NavigationContainer>
    </PaperProvider>
  );
}

/**
 * App Features Overview:
 * 
 * 1. Navigation Stack:
 *    - HomeScreen: Main list view of all records
 *    - AddRecordScreen: Form to create new records with GPS and photo
 *    - ViewRecordScreen: Detailed view of individual records
 * 
 * 2. UI Components:
 *    - Uses React Native Paper for Material Design components
 *    - Consistent theming across the app
 *    - Status bar configuration
 * 
 * 3. Data Flow:
 *    - SQLite database for local storage
 *    - GPS location integration
 *    - Photo capture and selection
 *    - CRUD operations for field records
 * 
 * Setup Instructions:
 * 1. npm install
 * 2. npx expo start
 * 3. Scan QR code with Expo Go app or run in simulator
 */