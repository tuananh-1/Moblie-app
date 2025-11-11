// File: AddRecordScreen.js
// Purpose: Form screen for adding new field records with GPS location and photo capture

import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  Alert,
  Image,
  Platform,
  Modal,
} from 'react-native';
import {
  TextInput,
  Button,
  Card,
  Title,
  Paragraph,
  Chip,
  IconButton,
  ActivityIndicator,
  Snackbar,
  Text,
} from 'react-native-paper';
import * as Location from 'expo-location';
import * as ImagePicker from 'expo-image-picker';
import { StatusBar } from 'expo-status-bar';

import database from '../database/Database';

/**
 * AddRecordScreen Component
 * Form for creating new field records with GPS coordinates and photo attachment
 */
export default function AddRecordScreen({ navigation }) {
  // Form state - Required fields
  const [title, setTitle] = useState('');
  const [locationText, setLocationText] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [parkingAvailable, setParkingAvailable] = useState(true);
  const [length, setLength] = useState('');
  const [difficulty, setDifficulty] = useState('Easy');
  
  // Form state - Optional fields
  const [description, setDescription] = useState('');
  const [weatherCondition, setWeatherCondition] = useState('');
  const [terrainType, setTerrainType] = useState('');
  
  // GPS and Photo
  const [gpsLocation, setGpsLocation] = useState(null);
  const [photoUri, setPhotoUri] = useState(null);

  // UI state
  const [loading, setLoading] = useState(false);
  const [locationLoading, setLocationLoading] = useState(false);
  const [snackbarVisible, setSnackbarVisible] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');
  const [showConfirmation, setShowConfirmation] = useState(false);

  // Validation state
  const [titleError, setTitleError] = useState('');
  const [locationError, setLocationError] = useState('');
  const [lengthError, setLengthError] = useState('');

  /**
   * Request location permissions and get current location
   */
  const getCurrentLocation = async () => {
    try {
      setLocationLoading(true);

      // Check if location services are enabled
      const isEnabled = await Location.hasServicesEnabledAsync();
      if (!isEnabled) {
        Alert.alert(
          'Location Services Disabled',
          'Please enable Location Services in your device settings to capture GPS coordinates.',
          [{ text: 'OK' }]
        );
        return;
      }

      // Request permission
      const { status } = await Location.requestForegroundPermissionsAsync();
      
      if (status !== 'granted') {
        Alert.alert(
          'Permission Required',
          'Location permission is required to add GPS coordinates to your record. You can still save the record without location data.',
          [{ text: 'OK' }]
        );
        return;
      }

      // Show loading message
      showSnackbar('Getting GPS location... Please wait');

      // Try to get last known location first (faster)
      let currentLocation = await Location.getLastKnownPositionAsync({
        maxAge: 60000, // Accept location from last 60 seconds
        requiredAccuracy: 100, // Accept accuracy within 100 meters
      });

      // If no recent location, get fresh one
      if (!currentLocation) {
        currentLocation = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced, // Changed from High to Balanced for better indoor performance
          timeout: 20000, // Increased timeout to 20 seconds
          maximumAge: 10000,
        });
      }

      setGpsLocation({
        latitude: currentLocation.coords.latitude,
        longitude: currentLocation.coords.longitude,
        accuracy: currentLocation.coords.accuracy,
      });

      const accuracyText = currentLocation.coords.accuracy 
        ? ` (±${Math.round(currentLocation.coords.accuracy)}m)`
        : '';
      showSnackbar(`GPS location captured successfully${accuracyText}`);
      
    } catch (error) {
      console.error('Location error:', error);
      Alert.alert(
        'Location Error',
        `Failed to get current location: ${error.message}\n\nTips:\n• Make sure GPS is enabled\n• Try moving outdoors for better signal\n• Check Location permissions in Settings`,
        [{ text: 'OK' }]
      );
    } finally {
      setLocationLoading(false);
    }
  };

  /**
   * Remove captured GPS location
   */
  const removeLocation = () => {
    setGpsLocation(null);
    showSnackbar('Location removed');
  };

  /**
   * Show image picker options
   */
  const showImagePicker = () => {
    Alert.alert(
      'Add Photo',
      'Choose how you want to add a photo to your record',
      [
        {
          text: 'Camera',
          onPress: () => takePhoto(),
        },
        {
          text: 'Gallery',
          onPress: () => pickImage(),
        },
        {
          text: 'Cancel',
          style: 'cancel',
        },
      ]
    );
  };

  /**
   * Take photo with camera
   */
  const takePhoto = async () => {
    try {
      // Request camera permissions
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      
      if (status !== 'granted') {
        Alert.alert(
          'Permission Required',
          'Camera permission is required to take photos.',
          [{ text: 'OK' }]
        );
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        setPhotoUri(result.assets[0].uri);
        showSnackbar('Photo captured successfully');
      }
    } catch (error) {
      console.error('Camera error:', error);
      Alert.alert('Error', 'Failed to take photo. Please try again.');
    }
  };

  /**
   * Pick image from gallery
   */
  const pickImage = async () => {
    try {
      // Request media library permissions
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      
      if (status !== 'granted') {
        Alert.alert(
          'Permission Required',
          'Photo library permission is required to select photos.',
          [{ text: 'OK' }]
        );
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        setPhotoUri(result.assets[0].uri);
        showSnackbar('Photo selected successfully');
      }
    } catch (error) {
      console.error('Image picker error:', error);
      Alert.alert('Error', 'Failed to select photo. Please try again.');
    }
  };

  /**
   * Remove selected photo
   */
  const removePhoto = () => {
    setPhotoUri(null);
    showSnackbar('Photo removed');
  };

  /**
   * Validate form inputs
   */
  const validateForm = () => {
    let isValid = true;

    // Reset errors
    setTitleError('');
    setLocationError('');
    setLengthError('');

    // Validate name (title)
    if (!title.trim()) {
      setTitleError('Hike name is required');
      isValid = false;
    }

    // Validate location
    if (!locationText.trim()) {
      setLocationError('Location is required');
      isValid = false;
    }

    // Validate length
    if (!length.trim()) {
      setLengthError('Length is required');
      isValid = false;
    } else if (isNaN(parseFloat(length)) || parseFloat(length) <= 0) {
      setLengthError('Length must be a positive number');
      isValid = false;
    }

    return isValid;
  };

  /**
   * Show confirmation dialog before saving
   */
  const handleSavePress = () => {
    if (!validateForm()) {
      return;
    }
    setShowConfirmation(true);
  };

  /**
   * Save record to database
   */
  const saveRecord = async () => {
    setShowConfirmation(false);
    
    try {
      setLoading(true);

      const hikeData = {
        name: title.trim(),
        location: locationText.trim(),
        date,
        parking_available: parkingAvailable ? 1 : 0,
        length: parseFloat(length),
        difficulty,
        description: description.trim() || null,
        weather_condition: weatherCondition.trim() || null,
        terrain_type: terrainType.trim() || null,
        latitude: gpsLocation?.latitude || null,
        longitude: gpsLocation?.longitude || null,
        photo_uri: photoUri,
      };

      const recordId = await database.addHike(hikeData);
      
      if (recordId) {
        showSnackbar('Record saved successfully');
        
        // Navigate back to home screen after a short delay
        setTimeout(() => {
          navigation.goBack();
        }, 1000);
      } else {
        Alert.alert('Error', 'Failed to save record. Please try again.');
      }
    } catch (error) {
      console.error('Save error:', error);
      Alert.alert('Error', 'Failed to save record. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  /**
   * Show snackbar message
   */
  const showSnackbar = (message) => {
    setSnackbarMessage(message);
    setSnackbarVisible(true);
  };

  /**
   * Format coordinates for display
   */
  const formatCoordinates = () => {
    if (!gpsLocation) return '';
    const coords = `${gpsLocation.latitude.toFixed(6)}, ${gpsLocation.longitude.toFixed(6)}`;
    if (gpsLocation.accuracy) {
      return `${coords} (±${Math.round(gpsLocation.accuracy)}m)`;
    }
    return coords;
  };

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        
        {/* Basic Information */}
        <Card style={styles.card}>
          <Card.Content>
            <Title>Basic Information</Title>
            
            <TextInput
              label="Hike Name *"
              value={title}
              onChangeText={setTitle}
              error={!!titleError}
              style={styles.input}
              mode="outlined"
              placeholder="e.g. Snowdon Summit Trail"
            />
            {titleError ? <Text style={styles.errorText}>{titleError}</Text> : null}

            <TextInput
              label="Location *"
              value={locationText}
              onChangeText={setLocationText}
              error={!!locationError}
              style={styles.input}
              mode="outlined"
              placeholder="e.g. Snowdonia National Park, Wales"
            />
            {locationError ? <Text style={styles.errorText}>{locationError}</Text> : null}

            <TextInput
              label="Date of Hike *"
              value={date}
              onChangeText={setDate}
              style={styles.input}
              mode="outlined"
              placeholder="YYYY-MM-DD"
            />

            <TextInput
              label="Length (km) *"
              value={length}
              onChangeText={setLength}
              error={!!lengthError}
              style={styles.input}
              mode="outlined"
              keyboardType="decimal-pad"
              placeholder="e.g. 14.5"
            />
            {lengthError ? <Text style={styles.errorText}>{lengthError}</Text> : null}

            <View style={styles.fieldContainer}>
              <Text style={styles.label}>Difficulty *</Text>
              <View style={styles.difficultyButtons}>
                {['Easy', 'Medium', 'Hard'].map((level) => (
                  <Button
                    key={level}
                    mode={difficulty === level ? "contained" : "outlined"}
                    onPress={() => setDifficulty(level)}
                    style={styles.difficultyButton}
                    compact
                  >
                    {level}
                  </Button>
                ))}
              </View>
            </View>

            <View style={styles.fieldContainer}>
              <Text style={styles.label}>Parking Available *</Text>
              <View style={styles.radioGroup}>
                <Button
                  mode={parkingAvailable === true ? "contained" : "outlined"}
                  onPress={() => setParkingAvailable(true)}
                  icon="check-circle"
                  style={styles.radioButton}
                >
                  Yes
                </Button>
                <Button
                  mode={parkingAvailable === false ? "contained" : "outlined"}
                  onPress={() => setParkingAvailable(false)}
                  icon="close-circle"
                  style={styles.radioButton}
                >
                  No
                </Button>
              </View>
            </View>

            <TextInput
              label="Description (Optional)"
              value={description}
              onChangeText={setDescription}
              style={styles.input}
              mode="outlined"
              multiline
              numberOfLines={4}
              placeholder="Detailed description of the hike..."
            />
          </Card.Content>
        </Card>

        {/* Additional Details */}
        <Card style={styles.card}>
          <Card.Content>
            <Title>Additional Details</Title>
            
            <TextInput
              label="Weather Condition (Optional)"
              value={weatherCondition}
              onChangeText={setWeatherCondition}
              style={styles.input}
              mode="outlined"
              placeholder="e.g. Partly Cloudy, Sunny, Rainy"
            />

            <TextInput
              label="Terrain Type (Optional)"
              value={terrainType}
              onChangeText={setTerrainType}
              style={styles.input}
              mode="outlined"
              placeholder="e.g. Rocky Mountain Path, Forest Trail"
            />
          </Card.Content>
        </Card>

        {/* Location Section */}
        <Card style={styles.card}>
          <Card.Content>
            <Title>GPS Location</Title>
            <Paragraph style={styles.subtitle}>
              Capture your current location to add GPS coordinates to this record.
            </Paragraph>

            {gpsLocation ? (
              <View style={styles.locationContainer}>
                <Chip
                  icon="map-marker"
                  style={styles.locationChip}
                  textStyle={styles.chipText}
                >
                  {formatCoordinates()}
                </Chip>
                <IconButton
                  icon="close"
                  size={20}
                  onPress={removeLocation}
                  style={styles.removeButton}
                />
              </View>
            ) : (
              <Button
                mode="outlined"
                onPress={getCurrentLocation}
                loading={locationLoading}
                disabled={locationLoading}
                icon="crosshairs-gps"
                style={styles.button}
              >
                {locationLoading ? 'Getting Location...' : 'Get Current Location'}
              </Button>
            )}
          </Card.Content>
        </Card>

        {/* Photo Section */}
        <Card style={styles.card}>
          <Card.Content>
            <Title>Photo</Title>
            <Paragraph style={styles.subtitle}>
              Add a photo to your record using the camera or photo library.
            </Paragraph>

            {photoUri ? (
              <View style={styles.photoContainer}>
                <Image source={{ uri: photoUri }} style={styles.photo} />
                <IconButton
                  icon="close"
                  size={20}
                  onPress={removePhoto}
                  style={styles.removePhotoButton}
                />
              </View>
            ) : (
              <Button
                mode="outlined"
                onPress={showImagePicker}
                icon="camera"
                style={styles.button}
              >
                Add Photo
              </Button>
            )}
          </Card.Content>
        </Card>

        {/* Action Buttons */}
        <View style={styles.actionButtons}>
          <Button
            mode="outlined"
            onPress={() => navigation.goBack()}
            style={[styles.actionButton, styles.cancelButton]}
            disabled={loading}
          >
            Cancel
          </Button>

          <Button
            mode="contained"
            onPress={handleSavePress}
            loading={loading}
            disabled={loading}
            style={[styles.actionButton, styles.saveButton]}
          >
            {loading ? 'Saving...' : 'Save Record'}
          </Button>
        </View>

        <View style={styles.bottomSpacer} />
      </ScrollView>

      {/* Confirmation Modal */}
      <Modal
        visible={showConfirmation}
        transparent={false}
        animationType="slide"
        onRequestClose={() => setShowConfirmation(false)}
      >
        <View style={styles.modalFullScreen}>
          <View style={styles.modalHeader}>
            <Title style={styles.modalHeaderTitle}>Confirm Hike Details</Title>
            <Paragraph style={styles.modalHeaderSubtitle}>Please review before saving</Paragraph>
          </View>
          
          <ScrollView style={styles.modalContent} showsVerticalScrollIndicator={false}>
                  
                  {/* Basic Information Section */}
                  <View style={styles.confirmSection}>
                    <Text style={styles.confirmSectionTitle}>📋 Basic Information</Text>
                    
                    <View style={styles.confirmRow}>
                      <Text style={styles.confirmLabel}>Name</Text>
                      <Text style={styles.confirmValue}>{title}</Text>
                    </View>
                    
                    <View style={styles.confirmRow}>
                      <Text style={styles.confirmLabel}>Location</Text>
                      <Text style={styles.confirmValue}>{locationText}</Text>
                    </View>
                    
                    <View style={styles.confirmRow}>
                      <Text style={styles.confirmLabel}>Date</Text>
                      <Text style={styles.confirmValue}>{date}</Text>
                    </View>
                    
                    <View style={styles.confirmRow}>
                      <Text style={styles.confirmLabel}>Length</Text>
                      <Text style={styles.confirmValue}>{length} km</Text>
                    </View>
                    
                    <View style={styles.confirmRow}>
                      <Text style={styles.confirmLabel}>Difficulty</Text>
                      <Text style={[styles.confirmValue, styles.difficultyBadge]}>{difficulty}</Text>
                    </View>
                    
                    <View style={styles.confirmRow}>
                      <Text style={styles.confirmLabel}>Parking</Text>
                      <Text style={styles.confirmValue}>{parkingAvailable ? '✅ Yes' : '❌ No'}</Text>
                    </View>
                  </View>

                  {/* Additional Details Section */}
                  {(description || weatherCondition || terrainType) ? (
                    <View style={styles.confirmSection}>
                      <Text style={styles.confirmSectionTitle}>📝 Additional Details</Text>
                      
                      {description ? (
                        <View style={styles.confirmRow}>
                          <Text style={styles.confirmLabel}>Description</Text>
                          <Text style={styles.confirmValue}>{description}</Text>
                        </View>
                      ) : null}
                      
                      {weatherCondition ? (
                        <View style={styles.confirmRow}>
                          <Text style={styles.confirmLabel}>Weather</Text>
                          <Text style={styles.confirmValue}>{weatherCondition}</Text>
                        </View>
                      ) : null}
                      
                      {terrainType ? (
                        <View style={styles.confirmRow}>
                          <Text style={styles.confirmLabel}>Terrain</Text>
                          <Text style={styles.confirmValue}>{terrainType}</Text>
                        </View>
                      ) : null}
                    </View>
                  ) : null}

                  {/* GPS & Photo Section */}
                  {(gpsLocation || photoUri) ? (
                    <View style={styles.confirmSection}>
                      <Text style={styles.confirmSectionTitle}>📍 Location & Media</Text>
                      
                      {gpsLocation ? (
                        <View style={styles.confirmRow}>
                          <Text style={styles.confirmLabel}>GPS Coordinates</Text>
                          <Text style={styles.confirmValue}>{formatCoordinates()}</Text>
                        </View>
                      ) : null}
                      
                      {photoUri ? (
                        <View style={styles.confirmRow}>
                          <Text style={styles.confirmLabel}>Photo</Text>
                          <Text style={styles.confirmValue}>📷 Attached</Text>
                        </View>
                      ) : null}
                    </View>
                  ) : null}

          </ScrollView>

          <View style={styles.modalFooter}>
            <Button 
              onPress={() => setShowConfirmation(false)}
              mode="outlined"
              style={styles.editButton}
            >
              ✏️ Edit
            </Button>
            <Button 
              onPress={saveRecord} 
              mode="contained"
              style={styles.saveButton}
              loading={loading}
              disabled={loading}
            >
              💾 Confirm & Save
            </Button>
          </View>
        </View>
      </Modal>

      {/* Snackbar for notifications */}
      <Snackbar
        visible={snackbarVisible}
        onDismiss={() => setSnackbarVisible(false)}
        duration={3000}
      >
        {snackbarMessage}
      </Snackbar>
    </View>
  );
}

/**
 * Stylesheet for AddRecordScreen component
 */
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  scrollView: {
    flex: 1,
  },
  card: {
    margin: 16,
    elevation: 2,
  },
  input: {
    marginBottom: 12,
  },
  subtitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: 12,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  fieldContainer: {
    marginBottom: 16,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  halfWidth: {
    flex: 1,
  },
  difficultyButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  difficultyButton: {
    flex: 1,
  },
  radioGroup: {
    flexDirection: 'row',
    gap: 12,
  },
  radioButton: {
    flex: 1,
  },
  modalFullScreen: {
    flex: 1,
    backgroundColor: '#fff',
  },
  modalHeader: {
    backgroundColor: '#6200ee',
    padding: 20,
    paddingTop: 40,
    elevation: 4,
  },
  modalHeaderTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 4,
  },
  modalHeaderSubtitle: {
    fontSize: 14,
    color: '#fff',
    opacity: 0.9,
  },
  modalContent: {
    flex: 1,
    padding: 16,
  },
  confirmCard: {
    elevation: 0,
    backgroundColor: 'transparent',
  },
  confirmSection: {
    marginBottom: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  confirmSectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  confirmRow: {
    marginBottom: 12,
  },
  confirmLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#666',
    marginBottom: 4,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  confirmValue: {
    fontSize: 15,
    color: '#000',
    lineHeight: 22,
  },
  difficultyBadge: {
    fontWeight: '600',
    color: '#6200ee',
  },
  modalFooter: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 16,
    gap: 12,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
    elevation: 8,
  },
  editButton: {
    flex: 1,
  },
  saveButton: {
    flex: 2,
  },
  button: {
    marginTop: 8,
  },
  locationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  locationChip: {
    flex: 1,
    backgroundColor: '#e8f4f8',
  },
  chipText: {
    fontSize: 12,
  },
  removeButton: {
    margin: 0,
  },
  photoContainer: {
    position: 'relative',
    marginTop: 8,
  },
  photo: {
    width: '100%',
    height: 200,
    borderRadius: 8,
    backgroundColor: '#f0f0f0',
  },
  removePhotoButton: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: 'rgba(0,0,0,0.6)',
  },
  actionButtons: {
    flexDirection: 'row',
    margin: 16,
    marginTop: 8,
  },
  actionButton: {
    flex: 1,
    marginHorizontal: 4,
  },
  cancelButton: {
    backgroundColor: 'transparent',
  },
  saveButton: {
    backgroundColor: '#6200ea',
  },
  bottomSpacer: {
    height: 32,
  },
  errorText: {
    color: '#d32f2f',
    fontSize: 12,
    marginBottom: 8,
  },
});

/**
 * AddRecordScreen Features:
 * 
 * 1. Form Management:
 *    - Title (required) and description inputs
 *    - Date field with default current date
 *    - Input validation with error messages
 * 
 * 2. GPS Integration:
 *    - Request location permissions
 *    - Get current GPS coordinates
 *    - Display coordinates with remove option
 *    - Handle location errors gracefully
 * 
 * 3. Photo Functionality:
 *    - Camera capture with permissions
 *    - Photo library selection
 *    - Image preview with remove option
 *    - Proper aspect ratio and quality settings
 * 
 * 4. User Experience:
 *    - Loading states for all async operations
 *    - Snackbar notifications for feedback
 *    - Confirmation and error dialogs
 *    - Smooth navigation back to home
 * 
 * 5. Data Persistence:
 *    - Save to SQLite database
 *    - Handle save errors appropriately
 *    - Automatic navigation after successful save
 */