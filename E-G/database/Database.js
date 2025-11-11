// File: Database.js
// Purpose: SQLite database setup and CRUD operations for field records

import * as SQLite from 'expo-sqlite';
import { Platform } from 'react-native';

/**
 * Database helper class for M-Hike Cross-Platform app
 * Handles all SQLite operations including CRUD for hikes and observations
 * Implements COMP1786 coursework requirements
 */
class Database {
  constructor() {
    this.db = null;
    this.isWeb = Platform.OS === 'web';
    this.webData = []; // In-memory storage for web
    this.isInitialized = false;
    this.initPromise = this.init();
  }

  /**
   * Initialize database connection and create tables
   */
  async init() {
    if (this.isInitialized) {
      return;
    }

    try {
      // Web fallback: Use in-memory storage
      if (this.isWeb) {
        console.log('Running on web - using in-memory storage');
        await this.insertSampleHikes();
        this.isInitialized = true;
        return;
      }

      // Open database connection
      this.db = await SQLite.openDatabaseAsync('mhike.db');
      console.log('Database connection opened successfully');
      
      // Create hikes table with all COMP1786 required fields
      await this.db.execAsync(`
        CREATE TABLE IF NOT EXISTS hikes (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          name TEXT NOT NULL,
          location TEXT NOT NULL,
          date TEXT NOT NULL,
          parking_available INTEGER NOT NULL,
          length REAL NOT NULL,
          difficulty TEXT NOT NULL,
          description TEXT,
          weather_condition TEXT,
          terrain_type TEXT,
          latitude REAL,
          longitude REAL,
          photo_uri TEXT,
          created_at TEXT DEFAULT CURRENT_TIMESTAMP,
          updated_at TEXT DEFAULT CURRENT_TIMESTAMP
        );
      `);

      // Create observations table for Feature c)
      await this.db.execAsync(`
        CREATE TABLE IF NOT EXISTS observations (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          hike_id INTEGER NOT NULL,
          observation TEXT NOT NULL,
          time TEXT NOT NULL,
          additional_comments TEXT,
          created_at TEXT DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (hike_id) REFERENCES hikes (id) ON DELETE CASCADE
        );
      `);

      console.log('M-Hike database initialized successfully');
      
      // Insert sample hikes if table is empty
      await this.insertSampleHikes();
      
      this.isInitialized = true;
      
    } catch (error) {
      console.error('Database initialization failed:', error);
      this.isInitialized = false;
      throw error;
    }
  }

  async insertSampleHikes() {
    try {
      if (this.isWeb) {
        if (this.webData.length > 0) return;
      } else {
        const count = await this.db.getFirstAsync('SELECT COUNT(*) as count FROM hikes');
        if (count.count > 0) return;
      }

      const sampleHikes = [
        {
          name: 'Snowdon Summit Trail',
          location: 'Snowdonia National Park, Wales',
          date: '2025-10-15',
          parking_available: 1,
          length: 14.5,
          difficulty: 'Hard',
          description: 'Classic hike to the highest peak in Wales with stunning views.',
          weather_condition: 'Partly Cloudy',
          terrain_type: 'Rocky Mountain Path',
          latitude: 53.0685,
          longitude: -4.0756,
          photo_uri: null
        },
        {
          name: 'Brecon Beacons Circular',
          location: 'Brecon Beacons National Park',
          date: '2025-10-20',
          parking_available: 1,
          length: 8.2,
          difficulty: 'Medium',
          description: 'Beautiful circular route with waterfalls and panoramic views.',
          weather_condition: 'Sunny',
          terrain_type: 'Mixed Terrain',
          latitude: 51.8838,
          longitude: -3.4360,
          photo_uri: null
        },
        {
          name: 'Lake District Fell Walk',
          location: 'Lake District, Cumbria',
          date: '2025-10-25',
          parking_available: 0,
          length: 12.0,
          difficulty: 'Hard',
          description: 'Challenging fell walk with lake views and steep ascents.',
          weather_condition: 'Misty',
          terrain_type: 'Fell and Moorland',
          latitude: 54.4609,
          longitude: -3.0886,
          photo_uri: null
        }
      ];

      if (this.isWeb) {
        this.webData = sampleHikes.map((hike, index) => ({
          ...hike,
          id: index + 1,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        }));
      } else {
        for (const hike of sampleHikes) {
          const result = await this.db.runAsync(
            `INSERT INTO hikes (name, location, date, parking_available, length, difficulty, 
             description, weather_condition, terrain_type, latitude, longitude, photo_uri) 
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
              hike.name,
              hike.location,
              hike.date,
              hike.parking_available,
              hike.length,
              hike.difficulty,
              hike.description || null,
              hike.weather_condition || null,
              hike.terrain_type || null,
              hike.latitude || null,
              hike.longitude || null,
              hike.photo_uri || null
            ]
          );
          console.log('Sample hike added with ID:', result.lastInsertRowId);
        }
      }

      await this.addObservation({
        hike_id: 1,
        observation: 'Spotted red kites circling the summit',
        time: '2025-10-15T14:30:00Z',
        additional_comments: 'Beautiful birds of prey, approximately 3-4 individuals'
      });

      await this.addObservation({
        hike_id: 2,
        observation: 'Waterfall at full flow after recent rain',
        time: '2025-10-20T11:15:00Z',
        additional_comments: 'Perfect conditions for photography'
      });
      
      console.log('Sample hikes and observations inserted successfully');
    } catch (error) {
      console.error('Failed to insert sample data:', error);
    }
  }

  // ==================== HIKE CRUD OPERATIONS ====================
  
  /**
   * Add a new hike to the database (Feature a + b)
   * @param {Object} hikeData - Hike information
   * @returns {number} - The ID of the inserted hike
   */
  async addHike(hikeData) {
    await this.initPromise; // Ensure database is initialized
    
    try {
      if (this.isWeb) {
        const newId = this.webData.length > 0 
          ? Math.max(...this.webData.map(h => h.id)) + 1 
          : 1;
        const newHike = {
          ...hikeData,
          id: newId,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        };
        this.webData.push(newHike);
        console.log('Hike added successfully with ID:', newId);
        return newId;
      }

      const result = await this.db.runAsync(
        `INSERT INTO hikes (name, location, date, parking_available, length, difficulty, 
         description, weather_condition, terrain_type, latitude, longitude, photo_uri) 
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          hikeData.name,
          hikeData.location,
          hikeData.date,
          hikeData.parking_available,
          hikeData.length,
          hikeData.difficulty,
          hikeData.description || null,
          hikeData.weather_condition || null,
          hikeData.terrain_type || null,
          hikeData.latitude || null,
          hikeData.longitude || null,
          hikeData.photo_uri || null
        ]
      );
      
      console.log('Hike added successfully with ID:', result.lastInsertRowId);
      return result.lastInsertRowId;
    } catch (error) {
      console.error('Failed to add hike:', error);
      throw error;
    }
  }

  /**
   * Get all hikes from database (Feature b)
   * @returns {Array} - Array of all hikes
   */
  async getAllHikes() {
    await this.initPromise; // Ensure database is initialized
    
    try {
      if (this.isWeb) {
        return [...this.webData].sort((a, b) => 
          new Date(b.created_at) - new Date(a.created_at)
        );
      }
      const hikes = await this.db.getAllAsync('SELECT * FROM hikes ORDER BY created_at DESC');
      return hikes;
    } catch (error) {
      console.error('Failed to get hikes:', error);
      throw error;
    }
  }

  /**
   * Get hike by ID
   * @param {number} id - Hike ID
   * @returns {Object|null} - Hike object or null if not found
   */
  async getHikeById(id) {
    await this.initPromise; // Ensure database is initialized
    
    try {
      if (this.isWeb) {
        return this.webData.find(hike => hike.id === id) || null;
      }
      const hike = await this.db.getFirstAsync('SELECT * FROM hikes WHERE id = ?', [id]);
      return hike || null;
    } catch (error) {
      console.error('Failed to get hike by ID:', error);
      throw error;
    }
  }

  /**
   * Search hikes by name (Feature d)
   * @param {string} searchTerm - Search term for hike name
   * @returns {Array} - Array of matching hikes
   */
  async searchHikes(searchTerm) {
    await this.initPromise; // Ensure database is initialized
    
    try {
      const hikes = await this.db.getAllAsync(
        'SELECT * FROM hikes WHERE name LIKE ? ORDER BY name',
        [`%${searchTerm}%`]
      );
      return hikes;
    } catch (error) {
      console.error('Failed to search hikes:', error);
      throw error;
    }
  }

  /**
   * Advanced search hikes (Feature d)
   * @param {Object} criteria - Search criteria
   * @returns {Array} - Array of matching hikes
   */
  async advancedSearchHikes(criteria) {
    await this.initPromise; // Ensure database is initialized
    
    try {
      let query = 'SELECT * FROM hikes WHERE 1=1';
      const params = [];

      if (criteria.name) {
        query += ' AND name LIKE ?';
        params.push(`%${criteria.name}%`);
      }
      if (criteria.location) {
        query += ' AND location LIKE ?';
        params.push(`%${criteria.location}%`);
      }
      if (criteria.length) {
        query += ' AND length = ?';
        params.push(criteria.length);
      }
      if (criteria.date) {
        query += ' AND date = ?';
        params.push(criteria.date);
      }

      query += ' ORDER BY name';
      
      const hikes = await this.db.getAllAsync(query, params);
      return hikes;
    } catch (error) {
      console.error('Failed to perform advanced search:', error);
      throw error;
    }
  }

  /**
   * Update hike (Feature b)
   * @param {number} id - Hike ID
   * @param {Object} hikeData - Updated hike data
   * @returns {boolean} - Success status
   */
  async updateHike(id, hikeData) {
    await this.initPromise; // Ensure database is initialized
    
    try {
      const result = await this.db.runAsync(
        `UPDATE hikes SET name = ?, location = ?, date = ?, parking_available = ?, 
         length = ?, difficulty = ?, description = ?, weather_condition = ?, 
         terrain_type = ?, latitude = ?, longitude = ?, photo_uri = ?, updated_at = CURRENT_TIMESTAMP 
         WHERE id = ?`,
        [
          hikeData.name,
          hikeData.location,
          hikeData.date,
          hikeData.parking_available,
          hikeData.length,
          hikeData.difficulty,
          hikeData.description || null,
          hikeData.weather_condition || null,
          hikeData.terrain_type || null,
          hikeData.latitude || null,
          hikeData.longitude || null,
          hikeData.photo_uri || null,
          id
        ]
      );
      
      return result.changes > 0;
    } catch (error) {
      console.error('Failed to update hike:', error);
      throw error;
    }
  }

  /**
   * Delete hike (Feature b)
   * @param {number} id - Hike ID
   * @returns {boolean} - Success status
   */
  async deleteHike(id) {
    await this.initPromise; // Ensure database is initialized
    
    try {
      const result = await this.db.runAsync('DELETE FROM hikes WHERE id = ?', [id]);
      return result.changes > 0;
    } catch (error) {
      console.error('Failed to delete hike:', error);
      throw error;
    }
  }

  /**
   * Reset database - delete all hikes (Feature b)
   * @returns {boolean} - Success status
   */
  async resetDatabase() {
    await this.initPromise; // Ensure database is initialized
    
    try {
      await this.db.runAsync('DELETE FROM observations');
      await this.db.runAsync('DELETE FROM hikes');
      console.log('Database reset successfully');
      return true;
    } catch (error) {
      console.error('Failed to reset database:', error);
      throw error;
    }
  }

  // ==================== OBSERVATIONS CRUD OPERATIONS (Feature c) ====================
  
  /**
   * Add observation to a hike (Feature c)
   * @param {Object} observationData - Observation information
   * @returns {number} - The ID of the inserted observation
   */
  async addObservation(observationData) {
    await this.initPromise; // Ensure database is initialized
    
    try {
      const result = await this.db.runAsync(
        'INSERT INTO observations (hike_id, observation, time, additional_comments) VALUES (?, ?, ?, ?)',
        [
          observationData.hike_id,
          observationData.observation,
          observationData.time,
          observationData.additional_comments || null
        ]
      );
      
      console.log('Observation added successfully with ID:', result.lastInsertRowId);
      return result.lastInsertRowId;
    } catch (error) {
      console.error('Failed to add observation:', error);
      throw error;
    }
  }

  /**
   * Get all observations for a specific hike (Feature c)
   * @param {number} hikeId - Hike ID
   * @returns {Array} - Array of observations
   */
  async getObservationsForHike(hikeId) {
    await this.initPromise; // Ensure database is initialized
    
    try {
      const observations = await this.db.getAllAsync(
        'SELECT * FROM observations WHERE hike_id = ? ORDER BY time DESC',
        [hikeId]
      );
      return observations;
    } catch (error) {
      console.error('Failed to get observations:', error);
      throw error;
    }
  }

  /**
   * Update observation (Feature c)
   * @param {number} id - Observation ID
   * @param {Object} observationData - Updated observation data
   * @returns {boolean} - Success status
   */
  async updateObservation(id, observationData) {
    await this.initPromise; // Ensure database is initialized
    
    try {
      const result = await this.db.runAsync(
        'UPDATE observations SET observation = ?, time = ?, additional_comments = ? WHERE id = ?',
        [
          observationData.observation,
          observationData.time,
          observationData.additional_comments || null,
          id
        ]
      );
      
      return result.changes > 0;
    } catch (error) {
      console.error('Failed to update observation:', error);
      throw error;
    }
  }

  /**
   * Delete observation (Feature c)
   * @param {number} id - Observation ID
   * @returns {boolean} - Success status
   */
  async deleteObservation(id) {
    await this.initPromise; // Ensure database is initialized
    
    try {
      const result = await this.db.runAsync('DELETE FROM observations WHERE id = ?', [id]);
      return result.changes > 0;
    } catch (error) {
      console.error('Failed to delete observation:', error);
      throw error;
    }
  }

  // ==================== LEGACY RECORD METHODS (for compatibility) ====================

  /**
   * Add a new record to the database
   * @param {Object} record - Record object with title, description, date, etc.
   * @returns {Promise<number>} - The ID of the inserted record
   */
  async addRecord(record) {
    await this.initPromise; // Ensure database is initialized
    
    try {
      const { title, description, date, latitude, longitude, photo_uri } = record;
      
      const result = await this.db.runAsync(
        `INSERT INTO records (title, description, date, latitude, longitude, photo_uri, updated_at) 
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [title, description, date, latitude, longitude, photo_uri, new Date().toISOString()]
      );

      console.log('Record added successfully with ID:', result.lastInsertRowId);
      return result.lastInsertRowId;
      
    } catch (error) {
      console.error('Failed to add record:', error);
      throw error;
    }
  }

  /**
   * Get all records from the database
   * @returns {Promise<Array>} - Array of all records
   */
  async getAllRecords() {
    await this.initPromise; // Ensure database is initialized
    
    try {
      if (this.isWeb) {
        return [...this.webData].sort((a, b) => 
          new Date(b.created_at) - new Date(a.created_at)
        );
      }

      const records = await this.db.getAllAsync(
        'SELECT * FROM hikes ORDER BY created_at DESC'
      );
      
      console.log(`Retrieved ${records.length} records`);
      return records;
      
    } catch (error) {
      console.error('Failed to get records:', error);
      throw error;
    }
  }

  /**
   * Get a single record by ID
   * @param {number} id - Record ID
   * @returns {Promise<Object|null>} - Record object or null if not found
   */
  async getRecordById(id) {
    await this.initPromise; // Ensure database is initialized
    
    try {
      if (this.isWeb) {
        return this.webData.find(r => r.id === id) || null;
      }

      const record = await this.db.getFirstAsync(
        'SELECT * FROM hikes WHERE id = ?',
        [id]
      );
      
      return record || null;
      
    } catch (error) {
      console.error('Failed to get record by ID:', error);
      throw error;
    }
  }

  /**
   * Update an existing record
   * @param {number} id - Record ID
   * @param {Object} updates - Object with fields to update
   * @returns {Promise<boolean>} - Success status
   */
  async updateRecord(id, updates) {
    await this.initPromise; // Ensure database is initialized
    
    try {
      const { title, description, date, latitude, longitude, photo_uri } = updates;
      
      const result = await this.db.runAsync(
        `UPDATE records 
         SET title = ?, description = ?, date = ?, latitude = ?, longitude = ?, 
             photo_uri = ?, updated_at = ?
         WHERE id = ?`,
        [title, description, date, latitude, longitude, photo_uri, new Date().toISOString(), id]
      );

      console.log('Record updated successfully, rows affected:', result.changes);
      return result.changes > 0;
      
    } catch (error) {
      console.error('Failed to update record:', error);
      throw error;
    }
  }

  /**
   * Delete a record by ID
   * @param {number} id - Record ID
   * @returns {Promise<boolean>} - Success status
   */
  async deleteRecord(id) {
    await this.initPromise; // Ensure database is initialized
    
    try {
      if (this.isWeb) {
        const index = this.webData.findIndex(r => r.id === id);
        if (index > -1) {
          this.webData.splice(index, 1);
          console.log('Record deleted successfully from web storage');
          return true;
        }
        return false;
      }

      const result = await this.db.runAsync(
        'DELETE FROM hikes WHERE id = ?',
        [id]
      );

      console.log('Record deleted successfully, rows affected:', result.changes);
      return result.changes > 0;
      
    } catch (error) {
      console.error('Failed to delete record:', error);
      throw error;
    }
  }

  /**
   * Search records by title or description
   * @param {string} searchTerm - Search term
   * @returns {Promise<Array>} - Array of matching records
   */
  async searchRecords(searchTerm) {
    await this.initPromise; // Ensure database is initialized
    
    try {
      if (this.isWeb) {
        const term = searchTerm.toLowerCase();
        return this.webData.filter(record => 
          record.name.toLowerCase().includes(term) ||
          (record.description && record.description.toLowerCase().includes(term))
        ).sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
      }

      const records = await this.db.getAllAsync(
        `SELECT * FROM hikes 
         WHERE name LIKE ? OR description LIKE ? 
         ORDER BY created_at DESC`,
        [`%${searchTerm}%`, `%${searchTerm}%`]
      );
      
      console.log(`Found ${records.length} matching records`);
      return records;
      
    } catch (error) {
      console.error('Failed to search records:', error);
      throw error;
    }
  }

  /**
   * Clear all records from the database (for reset functionality)
   * @returns {Promise<boolean>} - Success status
   */
  async clearAllRecords() {
    await this.initPromise; // Ensure database is initialized
    
    try {
      const result = await this.db.runAsync('DELETE FROM records');
      
      console.log('All records cleared, rows affected:', result.changes);
      return true;
      
    } catch (error) {
      console.error('Failed to clear records:', error);
      throw error;
    }
  }

  /**
   * Get database statistics
   * @returns {Promise<Object>} - Database stats
   */
  async getStats() {
    await this.initPromise; // Ensure database is initialized
    
    try {
      const totalRecords = await this.db.getFirstAsync('SELECT COUNT(*) as count FROM records');
      const recordsWithPhotos = await this.db.getFirstAsync('SELECT COUNT(*) as count FROM records WHERE photo_uri IS NOT NULL');
      const recordsWithLocation = await this.db.getFirstAsync('SELECT COUNT(*) as count FROM records WHERE latitude IS NOT NULL AND longitude IS NOT NULL');
      
      return {
        totalRecords: totalRecords.count,
        recordsWithPhotos: recordsWithPhotos.count,
        recordsWithLocation: recordsWithLocation.count
      };
      
    } catch (error) {
      console.error('Failed to get stats:', error);
      throw error;
    }
  }
}

// Create and export a singleton instance
const database = new Database();
export default database;