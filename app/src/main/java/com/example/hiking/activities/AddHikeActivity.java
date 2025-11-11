// File: AddHikeActivity.java
// Purpose: Activity for adding new hike records with input validation

package com.example.hiking.activities;

import android.app.DatePickerDialog;
import android.os.Bundle;
import android.view.MenuItem;
import android.view.View;
import android.widget.ArrayAdapter;
import android.widget.Button;
import android.widget.EditText;
import android.widget.RadioButton;
import android.widget.RadioGroup;
import android.widget.Spinner;
import android.widget.Toast;

import androidx.appcompat.app.AppCompatActivity;

import com.example.hiking.R;
import com.example.hiking.database.DatabaseHelper;
import com.example.hiking.models.Hike;

import java.text.SimpleDateFormat;
import java.util.Calendar;
import java.util.Locale;

/**
 * AddHikeActivity - Form for adding new hike records
 */
public class AddHikeActivity extends AppCompatActivity {
    
    private EditText etHikeName, etLocation, etDate, etLength, etDescription, etEstimatedTime;
    private RadioGroup rgParking;
    private Spinner spinnerDifficulty, spinnerHikeType;
    private Button btnSave, btnCancel;
    
    private DatabaseHelper databaseHelper;
    private Calendar calendar;
    
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_add_hike);
        
        // Enable back button in action bar
        if (getSupportActionBar() != null) {
            getSupportActionBar().setDisplayHomeAsUpEnabled(true);
            getSupportActionBar().setTitle("Add New Hike");
        }
        
        // Initialize views
        initViews();
        
        // Initialize database
        databaseHelper = new DatabaseHelper(this);
        calendar = Calendar.getInstance();
        
        // Setup spinners
        setupSpinners();
        
        // Setup date picker
        setupDatePicker();
        
        // Setup buttons
        setupButtons();
    }
    
    private void initViews() {
        etHikeName = findViewById(R.id.etHikeName);
        etLocation = findViewById(R.id.etLocation);
        etDate = findViewById(R.id.etDate);
        etLength = findViewById(R.id.etLength);
        etDescription = findViewById(R.id.etDescription);
        etEstimatedTime = findViewById(R.id.etEstimatedTime);
        rgParking = findViewById(R.id.rgParking);
        spinnerDifficulty = findViewById(R.id.spinnerDifficulty);
        spinnerHikeType = findViewById(R.id.spinnerHikeType);
        btnSave = findViewById(R.id.btnSave);
        btnCancel = findViewById(R.id.btnCancel);
    }
    
    private void setupSpinners() {
        // Difficulty spinner
        String[] difficulties = {"Easy", "Medium", "Hard"};
        ArrayAdapter<String> difficultyAdapter = new ArrayAdapter<>(this, 
                android.R.layout.simple_spinner_item, difficulties);
        difficultyAdapter.setDropDownViewResource(android.R.layout.simple_spinner_dropdown_item);
        spinnerDifficulty.setAdapter(difficultyAdapter);
        
        // Hike type spinner
        String[] hikeTypes = {"Day Hike", "Overnight", "Multi-day", "Trail Running", "Family Walk", "Mountain Climbing"};
        ArrayAdapter<String> hikeTypeAdapter = new ArrayAdapter<>(this, 
                android.R.layout.simple_spinner_item, hikeTypes);
        hikeTypeAdapter.setDropDownViewResource(android.R.layout.simple_spinner_dropdown_item);
        spinnerHikeType.setAdapter(hikeTypeAdapter);
    }
    
    private void setupDatePicker() {
        etDate.setOnClickListener(v -> {
            DatePickerDialog datePickerDialog = new DatePickerDialog(
                    AddHikeActivity.this,
                    (view, year, month, dayOfMonth) -> {
                        calendar.set(Calendar.YEAR, year);
                        calendar.set(Calendar.MONTH, month);
                        calendar.set(Calendar.DAY_OF_MONTH, dayOfMonth);
                        
                        SimpleDateFormat sdf = new SimpleDateFormat("yyyy-MM-dd", Locale.getDefault());
                        etDate.setText(sdf.format(calendar.getTime()));
                    },
                    calendar.get(Calendar.YEAR),
                    calendar.get(Calendar.MONTH),
                    calendar.get(Calendar.DAY_OF_MONTH)
            );
            datePickerDialog.show();
        });
        
        // Set default date to today
        SimpleDateFormat sdf = new SimpleDateFormat("yyyy-MM-dd", Locale.getDefault());
        etDate.setText(sdf.format(calendar.getTime()));
    }
    
    private void setupButtons() {
        btnSave.setOnClickListener(v -> saveHike());
        btnCancel.setOnClickListener(v -> finish());
    }
    
    private void saveHike() {
        if (!validateInputs()) {
            return;
        }
        
        // Create new hike object
        Hike hike = new Hike();
        hike.setName(etHikeName.getText().toString().trim());
        hike.setLocation(etLocation.getText().toString().trim());
        hike.setDate(etDate.getText().toString().trim());
        
        // Get parking availability
        int checkedRadioButtonId = rgParking.getCheckedRadioButtonId();
        RadioButton radioButton = findViewById(checkedRadioButtonId);
        hike.setParkingAvailable(radioButton.getText().toString().equals("Yes"));
        
        // Get length
        double length = Double.parseDouble(etLength.getText().toString().trim());
        hike.setLength(length);
        
        // Get difficulty and hike type from spinners
        hike.setDifficulty(spinnerDifficulty.getSelectedItem().toString());
        hike.setHikeType(spinnerHikeType.getSelectedItem().toString());
        
        // Optional fields
        hike.setDescription(etDescription.getText().toString().trim());
        hike.setEstimatedTime(etEstimatedTime.getText().toString().trim());
        
        // Save to database
        long result = databaseHelper.addHike(hike);
        
        if (result != -1) {
            Toast.makeText(this, "Hike saved successfully!", Toast.LENGTH_SHORT).show();
            finish(); // Return to main activity
        } else {
            Toast.makeText(this, "Failed to save hike. Please try again.", Toast.LENGTH_SHORT).show();
        }
    }
    
    private boolean validateInputs() {
        // Reset error messages
        etHikeName.setError(null);
        etLocation.setError(null);
        etDate.setError(null);
        etLength.setError(null);
        
        boolean isValid = true;
        
        // Validate hike name
        if (etHikeName.getText().toString().trim().isEmpty()) {
            etHikeName.setError("Hike name is required");
            isValid = false;
        }
        
        // Validate location
        if (etLocation.getText().toString().trim().isEmpty()) {
            etLocation.setError("Location is required");
            isValid = false;
        }
        
        // Validate date
        if (etDate.getText().toString().trim().isEmpty()) {
            etDate.setError("Date is required");
            isValid = false;
        }
        
        // Validate length
        String lengthStr = etLength.getText().toString().trim();
        if (lengthStr.isEmpty()) {
            etLength.setError("Length is required");
            isValid = false;
        } else {
            try {
                double length = Double.parseDouble(lengthStr);
                if (length <= 0) {
                    etLength.setError("Length must be greater than 0");
                    isValid = false;
                }
            } catch (NumberFormatException e) {
                etLength.setError("Please enter a valid number");
                isValid = false;
            }
        }
        
        // Validate parking selection
        if (rgParking.getCheckedRadioButtonId() == -1) {
            Toast.makeText(this, "Please select parking availability", Toast.LENGTH_SHORT).show();
            isValid = false;
        }
        
        // Focus on first error field
        if (!isValid) {
            if (etHikeName.getError() != null) {
                etHikeName.requestFocus();
            } else if (etLocation.getError() != null) {
                etLocation.requestFocus();
            } else if (etDate.getError() != null) {
                etDate.requestFocus();
            } else if (etLength.getError() != null) {
                etLength.requestFocus();
            }
        }
        
        return isValid;
    }
    
    @Override
    public boolean onOptionsItemSelected(MenuItem item) {
        if (item.getItemId() == android.R.id.home) {
            finish();
            return true;
        }
        return super.onOptionsItemSelected(item);
    }
}