// File: EditHikeActivity.java
// Purpose: Activity for editing existing hike records

package com.example.hiking.activities;

import android.app.DatePickerDialog;
import android.os.Bundle;
import android.view.MenuItem;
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
 * EditHikeActivity - Form for editing existing hike records
 */
public class EditHikeActivity extends AppCompatActivity {
    
    private EditText etHikeName, etLocation, etDate, etLength, etDescription, etEstimatedTime;
    private RadioGroup rgParking;
    private RadioButton rbParkingYes, rbParkingNo;
    private Spinner spinnerDifficulty, spinnerHikeType;
    private Button btnUpdate, btnCancel;
    
    private DatabaseHelper databaseHelper;
    private Calendar calendar;
    private long hikeId;
    private Hike currentHike;
    
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_edit_hike);
        
        // Get hike ID from intent
        hikeId = getIntent().getLongExtra("hike_id", -1);
        if (hikeId == -1) {
            Toast.makeText(this, "Error: Invalid hike ID", Toast.LENGTH_SHORT).show();
            finish();
            return;
        }
        
        // Enable back button in action bar
        if (getSupportActionBar() != null) {
            getSupportActionBar().setDisplayHomeAsUpEnabled(true);
            getSupportActionBar().setTitle("Edit Hike");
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
        
        // Load hike data
        loadHikeData();
    }
    
    private void initViews() {
        etHikeName = findViewById(R.id.etHikeName);
        etLocation = findViewById(R.id.etLocation);
        etDate = findViewById(R.id.etDate);
        etLength = findViewById(R.id.etLength);
        etDescription = findViewById(R.id.etDescription);
        etEstimatedTime = findViewById(R.id.etEstimatedTime);
        rgParking = findViewById(R.id.rgParking);
        rbParkingYes = findViewById(R.id.rbParkingYes);
        rbParkingNo = findViewById(R.id.rbParkingNo);
        spinnerDifficulty = findViewById(R.id.spinnerDifficulty);
        spinnerHikeType = findViewById(R.id.spinnerHikeType);
        btnUpdate = findViewById(R.id.btnUpdate);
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
                    EditHikeActivity.this,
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
    }
    
    private void setupButtons() {
        btnUpdate.setOnClickListener(v -> updateHike());
        btnCancel.setOnClickListener(v -> finish());
    }
    
    private void loadHikeData() {
        currentHike = databaseHelper.getHike(hikeId);
        if (currentHike == null) {
            Toast.makeText(this, "Error: Hike not found", Toast.LENGTH_SHORT).show();
            finish();
            return;
        }
        
        // Populate form fields
        etHikeName.setText(currentHike.getName());
        etLocation.setText(currentHike.getLocation());
        etDate.setText(currentHike.getDate());
        etLength.setText(String.valueOf(currentHike.getLength()));
        etDescription.setText(currentHike.getDescription());
        etEstimatedTime.setText(currentHike.getEstimatedTime());
        
        // Set parking radio button
        if (currentHike.isParkingAvailable()) {
            rbParkingYes.setChecked(true);
        } else {
            rbParkingNo.setChecked(true);
        }
        
        // Set difficulty spinner
        String[] difficulties = {"Easy", "Medium", "Hard"};
        for (int i = 0; i < difficulties.length; i++) {
            if (difficulties[i].equals(currentHike.getDifficulty())) {
                spinnerDifficulty.setSelection(i);
                break;
            }
        }
        
        // Set hike type spinner
        String[] hikeTypes = {"Day Hike", "Overnight", "Multi-day", "Trail Running", "Family Walk", "Mountain Climbing"};
        for (int i = 0; i < hikeTypes.length; i++) {
            if (hikeTypes[i].equals(currentHike.getHikeType())) {
                spinnerHikeType.setSelection(i);
                break;
            }
        }
    }
    
    private void updateHike() {
        if (!validateInputs()) {
            return;
        }
        
        // Update hike object with new values
        currentHike.setName(etHikeName.getText().toString().trim());
        currentHike.setLocation(etLocation.getText().toString().trim());
        currentHike.setDate(etDate.getText().toString().trim());
        
        // Get parking availability
        currentHike.setParkingAvailable(rbParkingYes.isChecked());
        
        // Get length
        double length = Double.parseDouble(etLength.getText().toString().trim());
        currentHike.setLength(length);
        
        // Get difficulty and hike type from spinners
        currentHike.setDifficulty(spinnerDifficulty.getSelectedItem().toString());
        currentHike.setHikeType(spinnerHikeType.getSelectedItem().toString());
        
        // Optional fields
        currentHike.setDescription(etDescription.getText().toString().trim());
        currentHike.setEstimatedTime(etEstimatedTime.getText().toString().trim());
        
        // Update in database
        int result = databaseHelper.updateHike(currentHike);
        
        if (result > 0) {
            Toast.makeText(this, "Hike updated successfully!", Toast.LENGTH_SHORT).show();
            finish(); // Return to previous activity
        } else {
            Toast.makeText(this, "Failed to update hike. Please try again.", Toast.LENGTH_SHORT).show();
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