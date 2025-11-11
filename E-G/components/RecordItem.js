// File: RecordItem.js
// Purpose: Individual record item component for displaying in FlatList

import React from 'react';
import { View, StyleSheet, Image } from 'react-native';
import {
  Card,
  Title,
  Paragraph,
  Chip,
  IconButton,
  Text,
} from 'react-native-paper';

/**
 * RecordItem Component
 * Displays individual field record information in a card format
 * Used in FlatList on HomeScreen
 */
export default function RecordItem({ record, onPress, onDelete }) {
  /**
   * Format date for display
   */
  const formatDate = (dateString) => {
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      });
    } catch (error) {
      return dateString;
    }
  };

  /**
   * Format coordinates for display
   */
  const formatCoordinates = (latitude, longitude) => {
    if (!latitude || !longitude) return null;
    
    return `${parseFloat(latitude).toFixed(4)}, ${parseFloat(longitude).toFixed(4)}`;
  };

  /**
   * Truncate long text for preview
   */
  const truncateText = (text, maxLength = 100) => {
    if (!text) return '';
    return text.length > maxLength ? `${text.substring(0, maxLength)}...` : text;
  };

  const coordinates = formatCoordinates(record.latitude, record.longitude);

  return (
    <Card style={styles.card} onPress={onPress}>
      <Card.Content>
        {/* Header with title and delete button */}
        <View style={styles.header}>
          <View style={styles.titleContainer}>
            <Title style={styles.title}>{record.name || record.title}</Title>
            <Text style={styles.date}>{formatDate(record.date)}</Text>
          </View>
          
          <IconButton
            icon="delete-outline"
            size={20}
            onPress={onDelete}
            style={styles.deleteButton}
          />
        </View>

        {/* Description */}
        {record.description && (
          <Paragraph style={styles.description}>
            {truncateText(record.description)}
          </Paragraph>
        )}

        {/* Photo preview */}
        {record.photo_uri && (
          <View style={styles.photoContainer}>
            <Image source={{ uri: record.photo_uri }} style={styles.photo} />
          </View>
        )}

        {/* Footer with chips for location and photo indicators */}
        <View style={styles.footer}>
          <View style={styles.chips}>
            {/* Location indicator */}
            {coordinates && (
              <Chip
                icon="map-marker"
                style={styles.chip}
                textStyle={styles.chipText}
                compact
              >
                GPS
              </Chip>
            )}
            
            {/* Photo indicator */}
            {record.photo_uri && (
              <Chip
                icon="camera"
                style={[styles.chip, styles.photoChip]}
                textStyle={styles.chipText}
                compact
              >
                Photo
              </Chip>
            )}
          </View>

          {/* Coordinates display */}
          {coordinates && (
            <Text style={styles.coordinates}>{coordinates}</Text>
          )}
        </View>
      </Card.Content>
    </Card>
  );
}

/**
 * Stylesheet for RecordItem component
 */
const styles = StyleSheet.create({
  card: {
    marginBottom: 12,
    elevation: 2,
    backgroundColor: '#ffffff',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  titleContainer: {
    flex: 1,
    paddingRight: 8,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1a1a1a',
    marginBottom: 2,
  },
  date: {
    fontSize: 12,
    color: '#666666',
  },
  deleteButton: {
    margin: 0,
    padding: 4,
  },
  description: {
    fontSize: 14,
    color: '#444444',
    lineHeight: 20,
    marginBottom: 12,
  },
  photoContainer: {
    marginBottom: 12,
  },
  photo: {
    width: '100%',
    height: 150,
    borderRadius: 8,
    backgroundColor: '#f0f0f0',
  },
  footer: {
    flexDirection: 'column',
  },
  chips: {
    flexDirection: 'row',
    marginBottom: 6,
  },
  chip: {
    marginRight: 6,
    backgroundColor: '#e8f4f8',
    height: 24,
  },
  photoChip: {
    backgroundColor: '#f0e8f8',
  },
  chipText: {
    fontSize: 10,
    color: '#666666',
  },
  coordinates: {
    fontSize: 11,
    color: '#888888',
    fontFamily: 'monospace',
  },
});

/**
 * RecordItem Features:
 * 
 * 1. Visual Design:
 *    - Material Design card layout
 *    - Proper spacing and typography
 *    - Responsive layout for different content types
 * 
 * 2. Content Display:
 *    - Title and date in header
 *    - Truncated description preview
 *    - Photo preview when available
 *    - GPS coordinates display
 * 
 * 3. Interactive Elements:
 *    - Tap to view full record details
 *    - Delete button with confirmation
 *    - Visual indicators for GPS and photo availability
 * 
 * 4. Data Handling:
 *    - Safe date formatting
 *    - Coordinate formatting with precision
 *    - Text truncation for long descriptions
 * 
 * 5. Accessibility:
 *    - Proper touch targets
 *    - Clear visual hierarchy
 *    - Icon usage with text labels
 */