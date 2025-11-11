// File: EditRecordScreen.js
// Purpose: Form screen for editing existing hike records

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

export default function EditRecordScreen({ route, navigation }) {
  const { recordId } = route.params;

  // Form state - Required fields
  const [title, setTitle] = useState('');
  const [locationText, setLocationText] = useState('');
  const [date, setDate] = useState('');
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
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [locationLoading, setLocationLoading] = useState(false);
  const [snackbarVisible, setSnackbarVisible] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');
  const [showConfirmation, setShowConfirmation] = useState(false);

  // Validation state
  const [titleError, setTitleError] = useState('');
  const [locationError, setLocationError] = useState('');
  const [lengthError, setLengthError] = useState('');

  /**
   * Load record data on mount
   */
  useEffect(() => {
    loadRecord();
  }, []);

  const loadRecord = async () => {
    try {
      const record = await database.getHikeById(recordId);
      if (record) {
        setTitle(record.name || '');
        setLocationText(record.location || '');
        setDate(record.date || '');
        setParkingAvailable(record.parking_available === 1);
        setLength(record.length ? record.length.toString() : '');
        setDifficulty(record.difficulty || 'Easy');
        setDescription(record.description || '');
        setWeatherCondition(record.weather_condition || '');
        setTerrainType(record.terrain_type || '');
        setPhotoUri(record.photo_uri || null);
        
        if (record.latitude && record.longitude) {
          setGpsLocation({
            latitude: record.latitude,
            longitude: record.longitude,
            accuracy: null,
          });
        }
      } else {
        Alert.alert('Error', 'Record not found');
        navigation.goBack();
      }
    } catch (error) {
      console.error('Load record error:', error);
      Alert.alert('Error', 'Failed to load record');
      navigation.goBack();
    } finally {
      setLoading(false);
    }
  };

  /**
   * Get current GPS location
   */
  const getCurrentLocation = async () => {
    try {
      setLocationLoading(true);

      const isEnabled = await Location.hasServicesEnabledAsync();
      if (!isEnabled) {
        Alert.alert(
          'Location Services Disabled',
          'Please enable Location Services in your device settings.',
          [{ text: 'OK' }]
        );
        return;
      }

      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert(
          'Permission Denied',
          'Location permission is required to capture GPS coordinates.',
          [{ text: 'OK' }]
        );
        return;
      }

      const lastKnown = await Location.getLastKnownPositionAsync();
      if (lastKnown) {
        setGpsLocation({
          latitude: lastKnown.coords.latitude,
          longitude: lastKnown.coords.longitude,
          accuracy: lastKnown.coords.accuracy,
        });
      }

      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
        timeout: 20000,
      });

      setGpsLocation({
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
        accuracy: location.coords.accuracy,
      });

      showSnackbar('GPS location updated successfully');
    } catch (error) {
      console.error('Location error:', error);
      Alert.alert('Error', 'Failed to get location. Please try again.');
    } finally {
      setLocationLoading(false);
    }
  };

  /**
   * Pick image from camera or gallery
   */
  const pickImage = async () => {
    try {
      Alert.alert(
        'Add Photo',
        'Choose photo source',
        [
          {
            text: 'Camera',
            onPress: async () => {
              const { status } = await ImagePicker.requestCameraPermissionsAsync();
              if (status !== 'granted') {
                Alert.alert('Permission Denied', 'Camera permission is required.');
                return;
              }

              const result = await ImagePicker.launchCameraAsync({
                mediaTypes: ImagePicker.MediaTypeOptions.Images,
                allowsEditing: true,
                aspect: [4, 3],
                quality: 0.8,
              });

              if (!result.canceled) {
                setPhotoUri(result.assets[0].uri);
              }
            },
          },
          {
            text: 'Gallery',
            onPress: async () => {
              const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
              if (status !== 'granted') {
                Alert.alert('Permission Denied', 'Gallery permission is required.');
                return;
              }

              const result = await ImagePicker.launchImageLibraryAsync({
                mediaTypes: ImagePicker.MediaTypeOptions.Images,
                allowsEditing: true,
                aspect: [4, 3],
                quality: 0.8,
              });

              if (!result.canceled) {
                setPhotoUri(result.assets[0].uri);
              }
            },
          },
          { text: 'Cancel', style: 'cancel' },
        ]
      );
    } catch (error) {
      console.error('Image picker error:', error);
      Alert.alert('Error', 'Failed to pick image');
    }
  };

  /**
   * Validate form
   */
  const validateForm = () => {
    let isValid = true;

    if (!title.trim()) {
      setTitleError('Name is required');
      isValid = false;
    } else {
      setTitleError('');
    }

    if (!locationText.trim()) {
      setLocationError('Location is required');
      isValid = false;
    } else {
      setLocationError('');
    }

    if (!length.trim() || isNaN(parseFloat(length)) || parseFloat(length) <= 0) {
      setLengthError('Valid length is required');
      isValid = false;
    } else {
      setLengthError('');
    }

    return isValid;
  };

  /**
   * Show confirmation modal
   */
  const handleSavePress = () => {
    if (validateForm()) {
      setShowConfirmation(true);
    }
  };

  /**
   * Save updated record
   */
  const saveRecord = async () => {
    try {
      setSaving(true);
      setShowConfirmation(false);

      const hikeData = {
        name: title.trim(),
        location: locationText.trim(),
        date: date,
        parking_available: parkingAvailable ? 1 : 0,
        length: parseFloat(length),
        difficulty: difficulty,
        description: description.trim(),
        weather_condition: weatherCondition.trim(),
        terrain_type: terrainType.trim(),
        latitude: gpsLocation?.latitude || null,
        longitude: gpsLocation?.longitude || null,
        photo_uri: photoUri || null,
      };

      const success = await database.updateHike(recordId, hikeData);

      if (success) {
        showSnackbar('Hike updated successfully');
        setTimeout(() => {
          navigation.goBack();
        }, 1000);
      } else {
        Alert.alert('Error', 'Failed to update hike');
      }
    } catch (error) {
      console.error('Save error:', error);
      Alert.alert('Error', 'Failed to update hike');
    } finally {
      setSaving(false);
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

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" />
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    );
  }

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
            />
            {titleError ? <Text style={styles.errorText}>{titleError}</Text> : null}

            <TextInput
              label="Location *"
              value={locationText}
              onChangeText={setLocationText}
              error={!!locationError}
              style={styles.input}
              mode="outlined"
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
              numberOfLines={3}
            />
          </Card.Content>
        </Card>

        {/* Additional Details */}
        <Card style={styles.card}>
          <Card.Content>
            <Title>Additional Details</Title>
            
            <TextInput
              label="Weather Condition"
              value={weatherCondition}
              onChangeText={setWeatherCondition}
              style={styles.input}
              mode="outlined"
              placeholder="e.g. Sunny, Cloudy, Rainy"
            />

            <TextInput
              label="Terrain Type"
              value={terrainType}
              onChangeText={setTerrainType}
              style={styles.input}
              mode="outlined"
              placeholder="e.g. Mountain, Forest, Coastal"
            />
          </Card.Content>
        </Card>

        {/* GPS Location */}
        <Card style={styles.card}>
          <Card.Content>
            <Title>GPS Location</Title>
            <Paragraph style={styles.subtitle}>
              Update GPS coordinates for this hike
            </Paragraph>

            {gpsLocation ? (
              <View style={styles.locationContainer}>
                <Chip
                  icon="map-marker"
                  style={styles.locationChip}
                >
                  {formatCoordinates()}
                </Chip>
                <IconButton
                  icon="close"
                  size={20}
                  onPress={() => setGpsLocation(null)}
                />
              </View>
            ) : (
              <Paragraph style={styles.noLocation}>No GPS coordinates</Paragraph>
            )}

            <Button
              mode="contained"
              onPress={getCurrentLocation}
              loading={locationLoading}
              disabled={locationLoading}
              icon="crosshairs-gps"
              style={styles.button}
            >
              {locationLoading ? 'Getting Location...' : 'Update GPS Location'}
            </Button>
          </Card.Content>
        </Card>

        {/* Photo */}
        <Card style={styles.card}>
          <Card.Content>
            <Title>Photo</Title>
            <Paragraph style={styles.subtitle}>
              Update photo for this hike
            </Paragraph>

            {photoUri && (
              <View style={styles.imageContainer}>
                <Image source={{ uri: photoUri }} style={styles.image} />
                <IconButton
                  icon="close-circle"
                  size={30}
                  onPress={() => setPhotoUri(null)}
                  style={styles.removeImageButton}
                  iconColor="#fff"
                  containerColor="rgba(0,0,0,0.5)"
                />
              </View>
            )}

            <Button
              mode="outlined"
              onPress={pickImage}
              icon="camera"
              style={styles.button}
            >
              {photoUri ? 'Change Photo' : 'Add Photo'}
            </Button>
          </Card.Content>
        </Card>

        {/* Action Buttons */}
        <View style={styles.actionButtons}>
          <Button
            mode="outlined"
            onPress={() => navigation.goBack()}
            style={[styles.actionButton, styles.cancelButton]}
          >
            Cancel
          </Button>
          <Button
            mode="contained"
            onPress={handleSavePress}
            loading={saving}
            disabled={saving}
            style={[styles.actionButton, styles.saveButton]}
          >
            {saving ? 'Saving...' : 'Save Changes'}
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
            <Title style={styles.modalHeaderTitle}>Confirm Changes</Title>
            <Paragraph style={styles.modalHeaderSubtitle}>Please review before saving</Paragraph>
          </View>
          
          <ScrollView style={styles.modalContent} showsVerticalScrollIndicator={false}>
                  
            <View style={styles.confirmSection}>
              <Text style={styles.confirmSectionTitle}>📋 Basic Information</Text>
              
              <View style={styles.confirmRow}>
                <Text style={styles.confirmLabel}>Name</Text>
                <Text style={styles.confirmValue}>{title || 'N/A'}</Text>
              </View>
              
              <View style={styles.confirmRow}>
                <Text style={styles.confirmLabel}>Location</Text>
                <Text style={styles.confirmValue}>{locationText || 'N/A'}</Text>
              </View>
              
              <View style={styles.confirmRow}>
                <Text style={styles.confirmLabel}>Date</Text>
                <Text style={styles.confirmValue}>{date || 'N/A'}</Text>
              </View>
              
              <View style={styles.confirmRow}>
                <Text style={styles.confirmLabel}>Length</Text>
                <Text style={styles.confirmValue}>{length || '0'} km</Text>
              </View>
              
              <View style={styles.confirmRow}>
                <Text style={styles.confirmLabel}>Difficulty</Text>
                <Text style={[styles.confirmValue, styles.difficultyBadge]}>{difficulty || 'N/A'}</Text>
              </View>
              
              <View style={styles.confirmRow}>
                <Text style={styles.confirmLabel}>Parking</Text>
                <Text style={styles.confirmValue}>{parkingAvailable === true ? '✅ Yes' : parkingAvailable === false ? '❌ No' : 'N/A'}</Text>
              </View>
            </View>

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

            {(gpsLocation || photoUri) ? (
              <View style={styles.confirmSection}>
                <Text style={styles.confirmSectionTitle}>📍 Location & Media</Text>
                
                {gpsLocation && gpsLocation.latitude && gpsLocation.longitude ? (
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
              loading={saving}
              disabled={saving}
            >
              💾 Save Changes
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

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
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
  errorText: {
    color: '#d32f2f',
    fontSize: 12,
    marginTop: -8,
    marginBottom: 8,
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
  noLocation: {
    fontSize: 14,
    color: '#999',
    fontStyle: 'italic',
    marginBottom: 8,
  },
  imageContainer: {
    position: 'relative',
    marginBottom: 12,
  },
  image: {
    width: '100%',
    height: 200,
    borderRadius: 8,
  },
  removeImageButton: {
    position: 'absolute',
    top: 8,
    right: 8,
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 12,
    marginHorizontal: 16,
    marginTop: 8,
  },
  actionButton: {
    flex: 1,
  },
  cancelButton: {
    borderColor: '#666',
  },
  saveButton: {
    backgroundColor: '#6200ee',
  },
  bottomSpacer: {
    height: 32,
  },
  // Modal styles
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
});
