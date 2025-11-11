// File: ViewRecordScreen.js
// Purpose: Detailed view screen for displaying, editing, and deleting field records

import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  Alert,
  Image,
  Dimensions,
  Platform,
} from 'react-native';
import {
  Card,
  Title,
  Paragraph,
  Button,
  Chip,
  IconButton,
  Text,
  ActivityIndicator,
  Snackbar,
} from 'react-native-paper';
import { StatusBar } from 'expo-status-bar';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';

import database from '../database/Database';

const { width } = Dimensions.get('window');

/**
 * ViewRecordScreen Component
 * Displays full record details with options to edit or delete
 */
export default function ViewRecordScreen({ route, navigation }) {
  const { recordId } = route.params;

  // Record state
  const [record, setRecord] = useState(null);
  const [loading, setLoading] = useState(true);

  // UI state
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [snackbarVisible, setSnackbarVisible] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');

  /**
   * Load record details from database
   */
  useEffect(() => {
    loadRecord();
  }, [recordId]);

  /**
   * Fetch record data from database
   */
  const loadRecord = async () => {
    try {
      setLoading(true);
      const records = await database.getAllRecords();
      const foundRecord = records.find(r => r.id === recordId);
      
      if (foundRecord) {
        setRecord(foundRecord);
      } else {
        Alert.alert(
          'Record Not Found',
          'The requested record could not be found.',
          [
            {
              text: 'Go Back',
              onPress: () => navigation.goBack(),
            },
          ]
        );
      }
    } catch (error) {
      console.error('Load record error:', error);
      Alert.alert(
        'Error',
        'Failed to load record details. Please try again.',
        [
          {
            text: 'Retry',
            onPress: loadRecord,
          },
          {
            text: 'Go Back',
            onPress: () => navigation.goBack(),
          },
        ]
      );
    } finally {
      setLoading(false);
    }
  };

  /**
   * Navigate to edit screen
   */
  const editRecord = () => {
    navigation.navigate('EditRecord', { recordId });
  };

  /**
   * Delete record with confirmation
   */
  const deleteRecord = () => {
    setMenuVisible(false);
    
    Alert.alert(
      'Delete Record',
      'Are you sure you want to delete this record? This action cannot be undone.',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: confirmDelete,
        },
      ]
    );
  };

  /**
   * Confirm and execute record deletion
   */
  const confirmDelete = async () => {
    try {
      setDeleteLoading(true);
      
      const success = await database.deleteRecord(recordId);
      
      if (success) {
        showSnackbar('Record deleted successfully');
        
        // Navigate back after short delay
        setTimeout(() => {
          navigation.goBack();
        }, 1000);
      } else {
        Alert.alert('Error', 'Failed to delete record. Please try again.');
      }
    } catch (error) {
      console.error('Delete error:', error);
      Alert.alert('Error', 'Failed to delete record. Please try again.');
    } finally {
      setDeleteLoading(false);
    }
  };

  /**
   * Share record details (placeholder for future implementation)
   */
  const shareRecord = () => {
    // TODO: Implement share functionality
    Alert.alert(
      'Share Feature',
      'Share functionality will be implemented in a future update.',
      [{ text: 'OK' }]
    );
  };

  /**
   * Show options menu
   */
  const showOptionsMenu = () => {
    Alert.alert(
      'Options',
      'Choose an action',
      [
        {
          text: 'Edit',
          onPress: editRecord,
        },
        {
          text: 'Share',
          onPress: shareRecord,
        },
        {
          text: 'Delete',
          onPress: deleteRecord,
          style: 'destructive',
        },
        {
          text: 'Cancel',
          style: 'cancel',
        },
      ]
    );
  };

  /**
   * Show snackbar message
   */
  const showSnackbar = (message) => {
    setSnackbarMessage(message);
    setSnackbarVisible(true);
  };

  /**
   * Format date for display
   */
  const formatDate = (dateString) => {
    if (!dateString) return 'No date';
    
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      });
    } catch {
      return dateString;
    }
  };

  /**
   * Format coordinates for display
   */
  const formatCoordinates = () => {
    if (!record?.latitude || !record?.longitude) return null;
    
    return `${record.latitude.toFixed(6)}, ${record.longitude.toFixed(6)}`;
  };

  /**
   * Open coordinates in maps app
   */
  const openInMaps = () => {
    if (!record?.latitude || !record?.longitude) return;
    
    const lat = record.latitude;
    const lng = record.longitude;
    const label = encodeURIComponent(record.name || record.title || 'Hike Location');
    
    // Open in Google Maps
    const url = Platform.select({
      ios: `maps:0,0?q=${lat},${lng}(${label})`,
      android: `geo:0,0?q=${lat},${lng}(${label})`,
      default: `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`
    });
    
    import('react-native').then(({ Linking }) => {
      Linking.openURL(url).catch(err => {
        Alert.alert('Error', 'Could not open maps app');
        console.error('Error opening maps:', err);
      });
    });
  };

  // Loading state
  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" />
        <Text style={styles.loadingText}>Loading record...</Text>
      </View>
    );
  }

  // Error state
  if (!record) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Record not found</Text>
        <Button onPress={() => navigation.goBack()}>Go Back</Button>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      
      {/* Header with menu */}
      <View style={styles.header}>
        <IconButton
          icon="arrow-left"
          size={24}
          onPress={() => navigation.goBack()}
          iconColor="#fff"
        />
        
        <View style={styles.headerTitle}>
          <Text style={styles.headerTitleText} numberOfLines={1}>
            {record.name || record.title}
          </Text>
        </View>

        <IconButton
          icon="dots-vertical"
          size={24}
          onPress={showOptionsMenu}
          iconColor="#fff"
        />
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        
        {/* Photo Section */}
        {record.photo_uri && (
          <View style={styles.photoContainer}>
            <Image source={{ uri: record.photo_uri }} style={styles.photo} />
          </View>
        )}

        {/* Main Details Card */}
        <Card style={styles.card}>
          <Card.Content>
            <Title style={styles.title}>{record.name || record.title}</Title>
            
            <View style={styles.metaContainer}>
              <Chip
                icon="calendar"
                style={styles.metaChip}
                textStyle={styles.chipText}
              >
                {formatDate(record.date)}
              </Chip>
            </View>

            {record.description && (
              <View style={styles.descriptionContainer}>
                <Text style={styles.sectionLabel}>Description</Text>
                <Paragraph style={styles.description}>
                  {record.description}
                </Paragraph>
              </View>
            )}
          </Card.Content>
        </Card>

        {/* Location Card */}
        {(record.latitude && record.longitude) && (
          <Card style={styles.card}>
            <Card.Content>
              <Title style={styles.cardTitle}>GPS Location</Title>
              
              <View style={styles.locationContainer}>
                <View style={styles.coordinatesContainer}>
                  <Text style={styles.sectionLabel}>Coordinates</Text>
                  <Text style={styles.coordinates}>{formatCoordinates()}</Text>
                </View>
                
                <Button
                  mode="outlined"
                  onPress={openInMaps}
                  icon="map-marker"
                  style={styles.mapButton}
                  compact
                >
                  View on Map
                </Button>
              </View>

              <View style={styles.coordinateDetails}>
                <View style={styles.coordinateRow}>
                  <Text style={styles.coordinateLabel}>Latitude:</Text>
                  <Text style={styles.coordinateValue}>{record.latitude.toFixed(6)}</Text>
                </View>
                <View style={styles.coordinateRow}>
                  <Text style={styles.coordinateLabel}>Longitude:</Text>
                  <Text style={styles.coordinateValue}>{record.longitude.toFixed(6)}</Text>
                </View>
              </View>

              {/* Map Action */}
              <View style={styles.mapActionContainer}>
                <Button
                  mode="contained"
                  onPress={openInMaps}
                  icon="map-marker"
                  style={styles.openMapButton}
                >
                  Open in Google Maps
                </Button>
              </View>
            </Card.Content>
          </Card>
        )}

        {/* Record Metadata Card */}
        <Card style={styles.card}>
          <Card.Content>
            <Title style={styles.cardTitle}>Record Information</Title>
            
            <View style={styles.metadataRow}>
              <Text style={styles.metadataLabel}>Record ID:</Text>
              <Text style={styles.metadataValue}>{record.id}</Text>
            </View>
            
            <View style={styles.metadataRow}>
              <Text style={styles.metadataLabel}>Created:</Text>
              <Text style={styles.metadataValue}>{formatDate(record.date)}</Text>
            </View>
            
            <View style={styles.metadataRow}>
              <Text style={styles.metadataLabel}>Has Photo:</Text>
              <Text style={styles.metadataValue}>
                {record.photo_uri ? 'Yes' : 'No'}
              </Text>
            </View>
            
            <View style={styles.metadataRow}>
              <Text style={styles.metadataLabel}>Has Location:</Text>
              <Text style={styles.metadataValue}>
                {(record.latitude && record.longitude) ? 'Yes' : 'No'}
              </Text>
            </View>
          </Card.Content>
        </Card>

        <View style={styles.bottomSpacer} />
      </ScrollView>

      {/* Delete Loading Overlay */}
      {deleteLoading && (
        <View style={styles.deleteOverlay}>
          <View style={styles.deleteLoader}>
            <ActivityIndicator size="large" color="#d32f2f" />
            <Text style={styles.deleteText}>Deleting record...</Text>
          </View>
        </View>
      )}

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
 * Stylesheet for ViewRecordScreen component
 */
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#6200ea',
    paddingTop: 44,
    paddingBottom: 12,
    paddingHorizontal: 8,
  },
  headerTitle: {
    flex: 1,
    marginHorizontal: 8,
  },
  headerTitleText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '500',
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
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
    padding: 32,
  },
  errorText: {
    fontSize: 18,
    color: '#666',
    marginBottom: 16,
  },
  scrollView: {
    flex: 1,
  },
  photoContainer: {
    backgroundColor: '#fff',
    marginBottom: 1,
  },
  photo: {
    width: width,
    height: width * 0.75,
    backgroundColor: '#f0f0f0',
  },
  card: {
    margin: 16,
    marginBottom: 8,
    elevation: 2,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  cardTitle: {
    fontSize: 18,
    marginBottom: 12,
  },
  metaContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 16,
  },
  metaChip: {
    marginRight: 8,
    marginBottom: 4,
    backgroundColor: '#e8f4f8',
  },
  chipText: {
    fontSize: 12,
  },
  descriptionContainer: {
    marginTop: 8,
  },
  sectionLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: '#333',
    marginBottom: 4,
  },
  description: {
    fontSize: 16,
    lineHeight: 24,
    color: '#555',
  },
  locationContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  coordinatesContainer: {
    flex: 1,
  },
  coordinates: {
    fontSize: 14,
    fontFamily: 'monospace',
    color: '#333',
  },
  mapButton: {
    marginLeft: 8,
  },
  coordinateDetails: {
    backgroundColor: '#f8f9fa',
    padding: 12,
    borderRadius: 8,
  },
  coordinateRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  coordinateLabel: {
    fontSize: 14,
    color: '#666',
  },
  coordinateValue: {
    fontSize: 14,
    fontFamily: 'monospace',
    fontWeight: '500',
  },
  mapActionContainer: {
    marginTop: 16,
  },
  openMapButton: {
    backgroundColor: '#2196F3',
  },
  metadataRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  metadataLabel: {
    fontSize: 14,
    color: '#666',
  },
  metadataValue: {
    fontSize: 14,
    fontWeight: '500',
  },
  bottomSpacer: {
    height: 32,
  },
  deleteOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  deleteLoader: {
    backgroundColor: '#fff',
    padding: 32,
    borderRadius: 12,
    alignItems: 'center',
  },
  deleteText: {
    marginTop: 16,
    fontSize: 16,
    color: '#333',
  },
});

/**
 * ViewRecordScreen Features:
 * 
 * 1. Record Display:
 *    - Full-screen photo display
 *    - Complete record details
 *    - Formatted date and coordinates
 *    - Metadata information
 * 
 * 2. Navigation & Header:
 *    - Custom header with back button
 *    - Options menu with edit, share, delete
 *    - Dynamic title display
 * 
 * 3. Location Details:
 *    - GPS coordinates display
 *    - Individual lat/lng values
 *    - Map integration placeholder
 * 
 * 4. Record Management:
 *    - Delete with confirmation dialog
 *    - Loading states for operations
 *    - Error handling and fallbacks
 * 
 * 5. User Experience:
 *    - Smooth scrolling with proper spacing
 *    - Loading and error states
 *    - Snackbar notifications
 *    - Future-ready placeholders for edit/share
 */