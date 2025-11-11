// File: DatabaseHelper.java
// Purpose: SQLite database helper for managing hikes and observations

package com.example.hiking.database;

import android.content.ContentValues;
import android.content.Context;
import android.database.Cursor;
import android.database.sqlite.SQLiteDatabase;
import android.database.sqlite.SQLiteOpenHelper;
import android.util.Log;

import com.example.hiking.models.Hike;
import com.example.hiking.models.Observation;

import java.util.ArrayList;
import java.util.List;

/**
 * Database helper class for M-Hike app
 * Manages SQLite database operations for hikes and observations
 */
public class DatabaseHelper extends SQLiteOpenHelper {
    
    private static final String TAG = "DatabaseHelper";
    private static final String DATABASE_NAME = "MHike.db";
    private static final int DATABASE_VERSION = 1;
    
    // Hikes table
    public static final String TABLE_HIKES = "hikes";
    public static final String COLUMN_HIKE_ID = "id";
    public static final String COLUMN_HIKE_NAME = "name";
    public static final String COLUMN_HIKE_LOCATION = "location";
    public static final String COLUMN_HIKE_DATE = "date";
    public static final String COLUMN_HIKE_PARKING = "parking_available";
    public static final String COLUMN_HIKE_LENGTH = "length";
    public static final String COLUMN_HIKE_DIFFICULTY = "difficulty";
    public static final String COLUMN_HIKE_DESCRIPTION = "description";
    public static final String COLUMN_HIKE_ESTIMATED_TIME = "estimated_time";
    public static final String COLUMN_HIKE_TYPE = "hike_type";
    
    // Observations table
    public static final String TABLE_OBSERVATIONS = "observations";
    public static final String COLUMN_OBS_ID = "id";
    public static final String COLUMN_OBS_HIKE_ID = "hike_id";
    public static final String COLUMN_OBS_OBSERVATION = "observation";
    public static final String COLUMN_OBS_DATETIME = "datetime";
    public static final String COLUMN_OBS_COMMENTS = "additional_comments";
    
    // SQL statements for creating tables
    private static final String CREATE_HIKES_TABLE = 
        "CREATE TABLE " + TABLE_HIKES + " (" +
        COLUMN_HIKE_ID + " INTEGER PRIMARY KEY AUTOINCREMENT, " +
        COLUMN_HIKE_NAME + " TEXT NOT NULL, " +
        COLUMN_HIKE_LOCATION + " TEXT NOT NULL, " +
        COLUMN_HIKE_DATE + " TEXT NOT NULL, " +
        COLUMN_HIKE_PARKING + " INTEGER NOT NULL, " +
        COLUMN_HIKE_LENGTH + " REAL NOT NULL, " +
        COLUMN_HIKE_DIFFICULTY + " TEXT NOT NULL, " +
        COLUMN_HIKE_DESCRIPTION + " TEXT, " +
        COLUMN_HIKE_ESTIMATED_TIME + " TEXT, " +
        COLUMN_HIKE_TYPE + " TEXT" +
        ");";
    
    private static final String CREATE_OBSERVATIONS_TABLE =
        "CREATE TABLE " + TABLE_OBSERVATIONS + " (" +
        COLUMN_OBS_ID + " INTEGER PRIMARY KEY AUTOINCREMENT, " +
        COLUMN_OBS_HIKE_ID + " INTEGER NOT NULL, " +
        COLUMN_OBS_OBSERVATION + " TEXT NOT NULL, " +
        COLUMN_OBS_DATETIME + " TEXT NOT NULL, " +
        COLUMN_OBS_COMMENTS + " TEXT, " +
        "FOREIGN KEY(" + COLUMN_OBS_HIKE_ID + ") REFERENCES " + 
        TABLE_HIKES + "(" + COLUMN_HIKE_ID + ")" +
        ");";
    
    public DatabaseHelper(Context context) {
        super(context, DATABASE_NAME, null, DATABASE_VERSION);
    }
    
    @Override
    public void onCreate(SQLiteDatabase db) {
        Log.d(TAG, "Creating database tables");
        db.execSQL(CREATE_HIKES_TABLE);
        db.execSQL(CREATE_OBSERVATIONS_TABLE);
        
        // Insert sample data
        insertSampleData(db);
    }
    
    @Override
    public void onUpgrade(SQLiteDatabase db, int oldVersion, int newVersion) {
        Log.d(TAG, "Upgrading database from version " + oldVersion + " to " + newVersion);
        db.execSQL("DROP TABLE IF EXISTS " + TABLE_OBSERVATIONS);
        db.execSQL("DROP TABLE IF EXISTS " + TABLE_HIKES);
        onCreate(db);
    }
    
    /**
     * Insert sample hike data for demonstration
     */
    private void insertSampleData(SQLiteDatabase db) {
        ContentValues values = new ContentValues();
        
        // Sample hike 1
        values.put(COLUMN_HIKE_NAME, "Snowdon Peak Trail");
        values.put(COLUMN_HIKE_LOCATION, "Snowdonia National Park, Wales");
        values.put(COLUMN_HIKE_DATE, "2024-07-15");
        values.put(COLUMN_HIKE_PARKING, 1);
        values.put(COLUMN_HIKE_LENGTH, 8.5);
        values.put(COLUMN_HIKE_DIFFICULTY, "Hard");
        values.put(COLUMN_HIKE_DESCRIPTION, "Challenging hike to the highest peak in Wales");
        values.put(COLUMN_HIKE_ESTIMATED_TIME, "6-8 hours");
        values.put(COLUMN_HIKE_TYPE, "Day Hike");
        db.insert(TABLE_HIKES, null, values);
        
        // Sample hike 2
        values.clear();
        values.put(COLUMN_HIKE_NAME, "Trosley Country Park Loop");
        values.put(COLUMN_HIKE_LOCATION, "Kent, England");
        values.put(COLUMN_HIKE_DATE, "2024-08-22");
        values.put(COLUMN_HIKE_PARKING, 1);
        values.put(COLUMN_HIKE_LENGTH, 3.2);
        values.put(COLUMN_HIKE_DIFFICULTY, "Easy");
        values.put(COLUMN_HIKE_DESCRIPTION, "Gentle walk through ancient woodland");
        values.put(COLUMN_HIKE_ESTIMATED_TIME, "2-3 hours");
        values.put(COLUMN_HIKE_TYPE, "Family Walk");
        db.insert(TABLE_HIKES, null, values);
    }
    
    // HIKE CRUD OPERATIONS
    
    /**
     * Add a new hike to the database
     * @param hike The hike to add
     * @return The ID of the inserted hike, -1 if error
     */
    public long addHike(Hike hike) {
        SQLiteDatabase db = this.getWritableDatabase();
        ContentValues values = new ContentValues();
        
        values.put(COLUMN_HIKE_NAME, hike.getName());
        values.put(COLUMN_HIKE_LOCATION, hike.getLocation());
        values.put(COLUMN_HIKE_DATE, hike.getDate());
        values.put(COLUMN_HIKE_PARKING, hike.isParkingAvailable() ? 1 : 0);
        values.put(COLUMN_HIKE_LENGTH, hike.getLength());
        values.put(COLUMN_HIKE_DIFFICULTY, hike.getDifficulty());
        values.put(COLUMN_HIKE_DESCRIPTION, hike.getDescription());
        values.put(COLUMN_HIKE_ESTIMATED_TIME, hike.getEstimatedTime());
        values.put(COLUMN_HIKE_TYPE, hike.getHikeType());
        
        long id = db.insert(TABLE_HIKES, null, values);
        db.close();
        
        Log.d(TAG, "Added hike with ID: " + id);
        return id;
    }
    
    /**
     * Get all hikes from the database
     * @return List of all hikes
     */
    public List<Hike> getAllHikes() {
        List<Hike> hikes = new ArrayList<>();
        String selectQuery = "SELECT * FROM " + TABLE_HIKES + " ORDER BY " + COLUMN_HIKE_DATE + " DESC";
        
        SQLiteDatabase db = this.getReadableDatabase();
        Cursor cursor = db.rawQuery(selectQuery, null);
        
        if (cursor.moveToFirst()) {
            do {
                Hike hike = cursorToHike(cursor);
                hikes.add(hike);
            } while (cursor.moveToNext());
        }
        
        cursor.close();
        db.close();
        return hikes;
    }
    
    /**
     * Get a single hike by ID
     * @param id The hike ID
     * @return The hike object or null if not found
     */
    public Hike getHike(long id) {
        SQLiteDatabase db = this.getReadableDatabase();
        
        Cursor cursor = db.query(TABLE_HIKES, null, COLUMN_HIKE_ID + "=?",
                new String[]{String.valueOf(id)}, null, null, null);
        
        Hike hike = null;
        if (cursor != null && cursor.moveToFirst()) {
            hike = cursorToHike(cursor);
            cursor.close();
        }
        
        db.close();
        return hike;
    }
    
    /**
     * Update an existing hike
     * @param hike The hike with updated information
     * @return Number of rows affected
     */
    public int updateHike(Hike hike) {
        SQLiteDatabase db = this.getWritableDatabase();
        ContentValues values = new ContentValues();
        
        values.put(COLUMN_HIKE_NAME, hike.getName());
        values.put(COLUMN_HIKE_LOCATION, hike.getLocation());
        values.put(COLUMN_HIKE_DATE, hike.getDate());
        values.put(COLUMN_HIKE_PARKING, hike.isParkingAvailable() ? 1 : 0);
        values.put(COLUMN_HIKE_LENGTH, hike.getLength());
        values.put(COLUMN_HIKE_DIFFICULTY, hike.getDifficulty());
        values.put(COLUMN_HIKE_DESCRIPTION, hike.getDescription());
        values.put(COLUMN_HIKE_ESTIMATED_TIME, hike.getEstimatedTime());
        values.put(COLUMN_HIKE_TYPE, hike.getHikeType());
        
        int rowsAffected = db.update(TABLE_HIKES, values, COLUMN_HIKE_ID + "=?",
                new String[]{String.valueOf(hike.getId())});
        
        db.close();
        Log.d(TAG, "Updated hike ID: " + hike.getId() + ", rows affected: " + rowsAffected);
        return rowsAffected;
    }
    
    /**
     * Delete a hike and all its observations
     * @param hikeId The ID of the hike to delete
     * @return Number of rows affected
     */
    public int deleteHike(long hikeId) {
        SQLiteDatabase db = this.getWritableDatabase();
        
        // First delete all observations for this hike
        db.delete(TABLE_OBSERVATIONS, COLUMN_OBS_HIKE_ID + "=?",
                new String[]{String.valueOf(hikeId)});
        
        // Then delete the hike
        int rowsAffected = db.delete(TABLE_HIKES, COLUMN_HIKE_ID + "=?",
                new String[]{String.valueOf(hikeId)});
        
        db.close();
        Log.d(TAG, "Deleted hike ID: " + hikeId + ", rows affected: " + rowsAffected);
        return rowsAffected;
    }
    
    /**
     * Search hikes by name (partial match)
     * @param name The search term
     * @return List of matching hikes
     */
    public List<Hike> searchHikesByName(String name) {
        List<Hike> hikes = new ArrayList<>();
        SQLiteDatabase db = this.getReadableDatabase();
        
        String selection = COLUMN_HIKE_NAME + " LIKE ?";
        String[] selectionArgs = {"%" + name + "%"};
        
        Cursor cursor = db.query(TABLE_HIKES, null, selection, selectionArgs,
                null, null, COLUMN_HIKE_DATE + " DESC");
        
        if (cursor.moveToFirst()) {
            do {
                Hike hike = cursorToHike(cursor);
                hikes.add(hike);
            } while (cursor.moveToNext());
        }
        
        cursor.close();
        db.close();
        return hikes;
    }
    
    /**
     * Search hikes by location
     * @param location The search term
     * @return List of matching hikes
     */
    public List<Hike> searchHikesByLocation(String location) {
        List<Hike> hikes = new ArrayList<>();
        SQLiteDatabase db = this.getReadableDatabase();
        
        String selection = COLUMN_HIKE_LOCATION + " LIKE ?";
        String[] selectionArgs = {"%" + location + "%"};
        
        Cursor cursor = db.query(TABLE_HIKES, null, selection, selectionArgs,
                null, null, COLUMN_HIKE_DATE + " DESC");
        
        if (cursor.moveToFirst()) {
            do {
                Hike hike = cursorToHike(cursor);
                hikes.add(hike);
            } while (cursor.moveToNext());
        }
        
        cursor.close();
        db.close();
        return hikes;
    }
    
    /**
     * Search hikes by length range
     * @param minLength Minimum length in km
     * @param maxLength Maximum length in km
     * @return List of matching hikes
     */
    public List<Hike> searchHikesByLength(double minLength, double maxLength) {
        List<Hike> hikes = new ArrayList<>();
        SQLiteDatabase db = this.getReadableDatabase();
        
        String selection = COLUMN_HIKE_LENGTH + " BETWEEN ? AND ?";
        String[] selectionArgs = {String.valueOf(minLength), String.valueOf(maxLength)};
        
        Cursor cursor = db.query(TABLE_HIKES, null, selection, selectionArgs,
                null, null, COLUMN_HIKE_DATE + " DESC");
        
        if (cursor.moveToFirst()) {
            do {
                Hike hike = cursorToHike(cursor);
                hikes.add(hike);
            } while (cursor.moveToNext());
        }
        
        cursor.close();
        db.close();
        return hikes;
    }
    
    // OBSERVATION CRUD OPERATIONS
    
    /**
     * Add a new observation to the database
     * @param observation The observation to add
     * @return The ID of the inserted observation, -1 if error
     */
    public long addObservation(Observation observation) {
        SQLiteDatabase db = this.getWritableDatabase();
        ContentValues values = new ContentValues();
        
        values.put(COLUMN_OBS_HIKE_ID, observation.getHikeId());
        values.put(COLUMN_OBS_OBSERVATION, observation.getObservation());
        values.put(COLUMN_OBS_DATETIME, observation.getDateTime());
        values.put(COLUMN_OBS_COMMENTS, observation.getAdditionalComments());
        
        long id = db.insert(TABLE_OBSERVATIONS, null, values);
        db.close();
        
        Log.d(TAG, "Added observation with ID: " + id);
        return id;
    }
    
    /**
     * Get all observations for a specific hike
     * @param hikeId The hike ID
     * @return List of observations for the hike
     */
    public List<Observation> getObservationsForHike(long hikeId) {
        List<Observation> observations = new ArrayList<>();
        SQLiteDatabase db = this.getReadableDatabase();
        
        String selection = COLUMN_OBS_HIKE_ID + "=?";
        String[] selectionArgs = {String.valueOf(hikeId)};
        
        Cursor cursor = db.query(TABLE_OBSERVATIONS, null, selection, selectionArgs,
                null, null, COLUMN_OBS_DATETIME + " DESC");
        
        if (cursor.moveToFirst()) {
            do {
                Observation observation = cursorToObservation(cursor);
                observations.add(observation);
            } while (cursor.moveToNext());
        }
        
        cursor.close();
        db.close();
        return observations;
    }
    
    /**
     * Update an existing observation
     * @param observation The observation with updated information
     * @return Number of rows affected
     */
    public int updateObservation(Observation observation) {
        SQLiteDatabase db = this.getWritableDatabase();
        ContentValues values = new ContentValues();
        
        values.put(COLUMN_OBS_OBSERVATION, observation.getObservation());
        values.put(COLUMN_OBS_DATETIME, observation.getDateTime());
        values.put(COLUMN_OBS_COMMENTS, observation.getAdditionalComments());
        
        int rowsAffected = db.update(TABLE_OBSERVATIONS, values, COLUMN_OBS_ID + "=?",
                new String[]{String.valueOf(observation.getId())});
        
        db.close();
        Log.d(TAG, "Updated observation ID: " + observation.getId() + ", rows affected: " + rowsAffected);
        return rowsAffected;
    }
    
    /**
     * Delete an observation
     * @param observationId The ID of the observation to delete
     * @return Number of rows affected
     */
    public int deleteObservation(long observationId) {
        SQLiteDatabase db = this.getWritableDatabase();
        
        int rowsAffected = db.delete(TABLE_OBSERVATIONS, COLUMN_OBS_ID + "=?",
                new String[]{String.valueOf(observationId)});
        
        db.close();
        Log.d(TAG, "Deleted observation ID: " + observationId + ", rows affected: " + rowsAffected);
        return rowsAffected;
    }
    
    /**
     * Delete all data from both tables (reset database)
     */
    public void resetDatabase() {
        SQLiteDatabase db = this.getWritableDatabase();
        db.delete(TABLE_OBSERVATIONS, null, null);
        db.delete(TABLE_HIKES, null, null);
        
        // Re-insert sample data
        insertSampleData(db);
        
        db.close();
        Log.d(TAG, "Database reset completed");
    }
    
    // HELPER METHODS
    
    /**
     * Convert cursor to Hike object
     * @param cursor Database cursor
     * @return Hike object
     */
    private Hike cursorToHike(Cursor cursor) {
        Hike hike = new Hike();
        
        hike.setId(cursor.getLong(cursor.getColumnIndexOrThrow(COLUMN_HIKE_ID)));
        hike.setName(cursor.getString(cursor.getColumnIndexOrThrow(COLUMN_HIKE_NAME)));
        hike.setLocation(cursor.getString(cursor.getColumnIndexOrThrow(COLUMN_HIKE_LOCATION)));
        hike.setDate(cursor.getString(cursor.getColumnIndexOrThrow(COLUMN_HIKE_DATE)));
        hike.setParkingAvailable(cursor.getInt(cursor.getColumnIndexOrThrow(COLUMN_HIKE_PARKING)) == 1);
        hike.setLength(cursor.getDouble(cursor.getColumnIndexOrThrow(COLUMN_HIKE_LENGTH)));
        hike.setDifficulty(cursor.getString(cursor.getColumnIndexOrThrow(COLUMN_HIKE_DIFFICULTY)));
        hike.setDescription(cursor.getString(cursor.getColumnIndexOrThrow(COLUMN_HIKE_DESCRIPTION)));
        hike.setEstimatedTime(cursor.getString(cursor.getColumnIndexOrThrow(COLUMN_HIKE_ESTIMATED_TIME)));
        hike.setHikeType(cursor.getString(cursor.getColumnIndexOrThrow(COLUMN_HIKE_TYPE)));
        
        return hike;
    }
    
    /**
     * Convert cursor to Observation object
     * @param cursor Database cursor
     * @return Observation object
     */
    private Observation cursorToObservation(Cursor cursor) {
        Observation observation = new Observation();
        
        observation.setId(cursor.getLong(cursor.getColumnIndexOrThrow(COLUMN_OBS_ID)));
        observation.setHikeId(cursor.getLong(cursor.getColumnIndexOrThrow(COLUMN_OBS_HIKE_ID)));
        observation.setObservation(cursor.getString(cursor.getColumnIndexOrThrow(COLUMN_OBS_OBSERVATION)));
        observation.setDateTime(cursor.getString(cursor.getColumnIndexOrThrow(COLUMN_OBS_DATETIME)));
        observation.setAdditionalComments(cursor.getString(cursor.getColumnIndexOrThrow(COLUMN_OBS_COMMENTS)));
        
        return observation;
    }
}