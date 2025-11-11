// File: Hike.java
// Purpose: Model class representing a hiking record with all required fields

package com.example.hiking.models;

import java.io.Serializable;

/**
 * Hike model class containing all hike details
 * Implements Serializable for passing between activities
 */
public class Hike implements Serializable {
    private long id;
    private String name;
    private String location;
    private String date;
    private boolean parkingAvailable;
    private double length; // in kilometers
    private String difficulty; // easy, medium, hard
    private String description;
    private String estimatedTime; // custom field 1
    private String hikeType; // custom field 2 (day hike, overnight, etc.)

    // Default constructor
    public Hike() {}

    // Constructor with all fields
    public Hike(String name, String location, String date, boolean parkingAvailable, 
                double length, String difficulty, String description, 
                String estimatedTime, String hikeType) {
        this.name = name;
        this.location = location;
        this.date = date;
        this.parkingAvailable = parkingAvailable;
        this.length = length;
        this.difficulty = difficulty;
        this.description = description;
        this.estimatedTime = estimatedTime;
        this.hikeType = hikeType;
    }

    // Getters and setters
    public long getId() { return id; }
    public void setId(long id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getLocation() { return location; }
    public void setLocation(String location) { this.location = location; }

    public String getDate() { return date; }
    public void setDate(String date) { this.date = date; }

    public boolean isParkingAvailable() { return parkingAvailable; }
    public void setParkingAvailable(boolean parkingAvailable) { this.parkingAvailable = parkingAvailable; }

    public double getLength() { return length; }
    public void setLength(double length) { this.length = length; }

    public String getDifficulty() { return difficulty; }
    public void setDifficulty(String difficulty) { this.difficulty = difficulty; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public String getEstimatedTime() { return estimatedTime; }
    public void setEstimatedTime(String estimatedTime) { this.estimatedTime = estimatedTime; }

    public String getHikeType() { return hikeType; }
    public void setHikeType(String hikeType) { this.hikeType = hikeType; }

    /**
     * Validates required fields are not empty
     * @return true if all required fields are valid
     */
    public boolean isValid() {
        return name != null && !name.trim().isEmpty() &&
               location != null && !location.trim().isEmpty() &&
               date != null && !date.trim().isEmpty() &&
               length > 0 &&
               difficulty != null && !difficulty.trim().isEmpty();
    }

    @Override
    public String toString() {
        return "Hike{" +
                "id=" + id +
                ", name='" + name + '\'' +
                ", location='" + location + '\'' +
                ", date='" + date + '\'' +
                ", length=" + length +
                ", difficulty='" + difficulty + '\'' +
                '}';
    }
}