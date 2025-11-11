// File: Observation.java
// Purpose: Model class representing observations made during a hike

package com.example.hiking.models;

import java.io.Serializable;

/**
 * Observation model class for recording hike observations
 * Links to a specific hike via hikeId
 */
public class Observation implements Serializable {
    private long id;
    private long hikeId; // Foreign key to Hike
    private String observation;
    private String dateTime;
    private String additionalComments;

    // Default constructor
    public Observation() {}

    // Constructor with required fields
    public Observation(long hikeId, String observation, String dateTime) {
        this.hikeId = hikeId;
        this.observation = observation;
        this.dateTime = dateTime;
    }

    // Constructor with all fields
    public Observation(long hikeId, String observation, String dateTime, String additionalComments) {
        this.hikeId = hikeId;
        this.observation = observation;
        this.dateTime = dateTime;
        this.additionalComments = additionalComments;
    }

    // Getters and setters
    public long getId() { return id; }
    public void setId(long id) { this.id = id; }

    public long getHikeId() { return hikeId; }
    public void setHikeId(long hikeId) { this.hikeId = hikeId; }

    public String getObservation() { return observation; }
    public void setObservation(String observation) { this.observation = observation; }

    public String getDateTime() { return dateTime; }
    public void setDateTime(String dateTime) { this.dateTime = dateTime; }

    public String getAdditionalComments() { return additionalComments; }
    public void setAdditionalComments(String additionalComments) { this.additionalComments = additionalComments; }

    /**
     * Validates required fields are not empty
     * @return true if all required fields are valid
     */
    public boolean isValid() {
        return observation != null && !observation.trim().isEmpty() &&
               dateTime != null && !dateTime.trim().isEmpty();
    }

    @Override
    public String toString() {
        return "Observation{" +
                "id=" + id +
                ", hikeId=" + hikeId +
                ", observation='" + observation + '\'' +
                ", dateTime='" + dateTime + '\'' +
                ", additionalComments='" + additionalComments + '\'' +
                '}';
    }
}