// File: ViewHikeActivity.java
// Purpose: Activity for viewing hike details and managing observations

package com.example.hiking.activities;

import android.app.AlertDialog;
import android.app.DatePickerDialog;
import android.app.TimePickerDialog;
import android.content.Intent;
import android.os.Bundle;
import android.view.Menu;
import android.view.MenuItem;
import android.view.View;
import android.widget.EditText;
import android.widget.TextView;
import android.widget.Toast;

import androidx.appcompat.app.AppCompatActivity;
import androidx.recyclerview.widget.LinearLayoutManager;
import androidx.recyclerview.widget.RecyclerView;

import com.example.hiking.R;
import com.example.hiking.adapters.ObservationAdapter;
import com.example.hiking.database.DatabaseHelper;
import com.example.hiking.models.Hike;
import com.example.hiking.models.Observation;
import com.google.android.material.floatingactionbutton.FloatingActionButton;

import java.text.SimpleDateFormat;
import java.util.ArrayList;
import java.util.Calendar;
import java.util.List;
import java.util.Locale;

/**
 * ViewHikeActivity - Display hike details and manage observations
 */
public class ViewHikeActivity extends AppCompatActivity implements ObservationAdapter.OnObservationClickListener {
    
    private TextView tvHikeName, tvLocation, tvDate, tvParking, tvLength, tvDifficulty, 
                     tvDescription, tvEstimatedTime, tvHikeType;
    private RecyclerView recyclerViewObservations;
    private FloatingActionButton fabAddObservation;
    
    private DatabaseHelper databaseHelper;
    private ObservationAdapter observationAdapter;
    private List<Observation> observations;
    
    private long hikeId;
    private Hike currentHike;
    
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_view_hike);
        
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
        }
        
        // Initialize views
        initViews();
        
        // Initialize database
        databaseHelper = new DatabaseHelper(this);
        observations = new ArrayList<>();
        
        // Setup RecyclerView
        setupRecyclerView();
        
        // Setup FAB
        setupFAB();
        
        // Load data
        loadHikeData();
        loadObservations();
    }
    
    private void initViews() {
        tvHikeName = findViewById(R.id.tvHikeName);
        tvLocation = findViewById(R.id.tvLocation);
        tvDate = findViewById(R.id.tvDate);
        tvParking = findViewById(R.id.tvParking);
        tvLength = findViewById(R.id.tvLength);
        tvDifficulty = findViewById(R.id.tvDifficulty);
        tvDescription = findViewById(R.id.tvDescription);
        tvEstimatedTime = findViewById(R.id.tvEstimatedTime);
        tvHikeType = findViewById(R.id.tvHikeType);
        recyclerViewObservations = findViewById(R.id.recyclerViewObservations);
        fabAddObservation = findViewById(R.id.fabAddObservation);
    }
    
    private void setupRecyclerView() {
        observationAdapter = new ObservationAdapter(this, observations, this);
        recyclerViewObservations.setLayoutManager(new LinearLayoutManager(this));
        recyclerViewObservations.setAdapter(observationAdapter);
    }
    
    private void setupFAB() {
        fabAddObservation.setOnClickListener(v -> showAddObservationDialog());
    }
    
    private void loadHikeData() {
        currentHike = databaseHelper.getHike(hikeId);
        if (currentHike == null) {
            Toast.makeText(this, "Error: Hike not found", Toast.LENGTH_SHORT).show();
            finish();
            return;
        }
        
        // Update action bar title
        if (getSupportActionBar() != null) {
            getSupportActionBar().setTitle(currentHike.getName());
        }
        
        // Populate views with hike data
        tvHikeName.setText(currentHike.getName());
        tvLocation.setText(currentHike.getLocation());
        tvDate.setText(currentHike.getDate());
        tvParking.setText(currentHike.isParkingAvailable() ? "Yes" : "No");
        tvLength.setText(currentHike.getLength() + " km");
        tvDifficulty.setText(currentHike.getDifficulty());
        
        // Handle optional fields
        String description = currentHike.getDescription();
        if (description != null && !description.trim().isEmpty()) {
            tvDescription.setText(description);
            tvDescription.setVisibility(View.VISIBLE);
        } else {
            tvDescription.setVisibility(View.GONE);
        }
        
        String estimatedTime = currentHike.getEstimatedTime();
        if (estimatedTime != null && !estimatedTime.trim().isEmpty()) {
            tvEstimatedTime.setText(estimatedTime);
            tvEstimatedTime.setVisibility(View.VISIBLE);
        } else {
            tvEstimatedTime.setVisibility(View.GONE);
        }
        
        String hikeType = currentHike.getHikeType();
        if (hikeType != null && !hikeType.trim().isEmpty()) {
            tvHikeType.setText(hikeType);
            tvHikeType.setVisibility(View.VISIBLE);
        } else {
            tvHikeType.setVisibility(View.GONE);
        }
    }
    
    private void loadObservations() {
        observations.clear();
        observations.addAll(databaseHelper.getObservationsForHike(hikeId));
        observationAdapter.notifyDataSetChanged();
        
        if (observations.isEmpty()) {
            // You could show an empty state message here
            Toast.makeText(this, "No observations yet. Add your first observation!", Toast.LENGTH_LONG).show();
        }
    }
    
    private void showAddObservationDialog() {
        View dialogView = getLayoutInflater().inflate(R.layout.dialog_add_observation, null);
        
        EditText etObservation = dialogView.findViewById(R.id.etObservation);
        EditText etDateTime = dialogView.findViewById(R.id.etDateTime);
        EditText etComments = dialogView.findViewById(R.id.etComments);
        
        // Set current date and time as default
        Calendar calendar = Calendar.getInstance();
        SimpleDateFormat sdf = new SimpleDateFormat("yyyy-MM-dd HH:mm", Locale.getDefault());
        etDateTime.setText(sdf.format(calendar.getTime()));
        
        // Setup date/time picker for observation
        etDateTime.setOnClickListener(v -> showDateTimePicker(etDateTime));
        
        new AlertDialog.Builder(this)
                .setTitle("Add Observation")
                .setView(dialogView)
                .setPositiveButton("Save", (dialog, which) -> {
                    String observation = etObservation.getText().toString().trim();
                    String dateTime = etDateTime.getText().toString().trim();
                    String comments = etComments.getText().toString().trim();
                    
                    if (observation.isEmpty()) {
                        Toast.makeText(this, "Observation is required", Toast.LENGTH_SHORT).show();
                        return;
                    }
                    
                    if (dateTime.isEmpty()) {
                        Toast.makeText(this, "Date/time is required", Toast.LENGTH_SHORT).show();
                        return;
                    }
                    
                    Observation newObservation = new Observation(hikeId, observation, dateTime, comments);
                    long result = databaseHelper.addObservation(newObservation);
                    
                    if (result != -1) {
                        Toast.makeText(this, "Observation added successfully!", Toast.LENGTH_SHORT).show();
                        loadObservations();
                    } else {
                        Toast.makeText(this, "Failed to add observation", Toast.LENGTH_SHORT).show();
                    }
                })
                .setNegativeButton("Cancel", null)
                .show();
    }
    
    private void showDateTimePicker(EditText etDateTime) {
        Calendar calendar = Calendar.getInstance();
        
        // Date picker
        DatePickerDialog datePickerDialog = new DatePickerDialog(
                this,
                (view, year, month, dayOfMonth) -> {
                    calendar.set(Calendar.YEAR, year);
                    calendar.set(Calendar.MONTH, month);
                    calendar.set(Calendar.DAY_OF_MONTH, dayOfMonth);
                    
                    // After date is set, show time picker
                    TimePickerDialog timePickerDialog = new TimePickerDialog(
                            this,
                            (timeView, hourOfDay, minute) -> {
                                calendar.set(Calendar.HOUR_OF_DAY, hourOfDay);
                                calendar.set(Calendar.MINUTE, minute);
                                
                                SimpleDateFormat sdf = new SimpleDateFormat("yyyy-MM-dd HH:mm", Locale.getDefault());
                                etDateTime.setText(sdf.format(calendar.getTime()));
                            },
                            calendar.get(Calendar.HOUR_OF_DAY),
                            calendar.get(Calendar.MINUTE),
                            true
                    );
                    timePickerDialog.show();
                },
                calendar.get(Calendar.YEAR),
                calendar.get(Calendar.MONTH),
                calendar.get(Calendar.DAY_OF_MONTH)
        );
        datePickerDialog.show();
    }
    
    @Override
    protected void onResume() {
        super.onResume();
        loadObservations(); // Reload observations when returning from edit
    }
    
    @Override
    public boolean onCreateOptionsMenu(Menu menu) {
        getMenuInflater().inflate(R.menu.view_hike_menu, menu);
        return true;
    }
    
    @Override
    public boolean onOptionsItemSelected(MenuItem item) {
        int id = item.getItemId();
        
        if (id == android.R.id.home) {
            finish();
            return true;
        } else if (id == R.id.action_edit_hike) {
            Intent intent = new Intent(this, EditHikeActivity.class);
            intent.putExtra("hike_id", hikeId);
            startActivity(intent);
            return true;
        } else if (id == R.id.action_delete_hike) {
            showDeleteHikeDialog();
            return true;
        }
        
        return super.onOptionsItemSelected(item);
    }
    
    private void showDeleteHikeDialog() {
        new AlertDialog.Builder(this)
                .setTitle("Delete Hike")
                .setMessage("Are you sure you want to delete \"" + currentHike.getName() + "\"? This will also delete all observations for this hike.")
                .setPositiveButton("Delete", (dialog, which) -> {
                    int result = databaseHelper.deleteHike(hikeId);
                    if (result > 0) {
                        Toast.makeText(this, "Hike deleted successfully", Toast.LENGTH_SHORT).show();
                        finish(); // Return to main activity
                    } else {
                        Toast.makeText(this, "Failed to delete hike", Toast.LENGTH_SHORT).show();
                    }
                })
                .setNegativeButton("Cancel", null)
                .show();
    }
    
    // ObservationAdapter.OnObservationClickListener implementation
    @Override
    public void onObservationEdit(Observation observation) {
        showEditObservationDialog(observation);
    }
    
    @Override
    public void onObservationDelete(Observation observation) {
        new AlertDialog.Builder(this)
                .setTitle("Delete Observation")
                .setMessage("Are you sure you want to delete this observation?")
                .setPositiveButton("Delete", (dialog, which) -> {
                    int result = databaseHelper.deleteObservation(observation.getId());
                    if (result > 0) {
                        Toast.makeText(this, "Observation deleted successfully", Toast.LENGTH_SHORT).show();
                        loadObservations();
                    } else {
                        Toast.makeText(this, "Failed to delete observation", Toast.LENGTH_SHORT).show();
                    }
                })
                .setNegativeButton("Cancel", null)
                .show();
    }
    
    private void showEditObservationDialog(Observation observation) {
        View dialogView = getLayoutInflater().inflate(R.layout.dialog_add_observation, null);
        
        EditText etObservation = dialogView.findViewById(R.id.etObservation);
        EditText etDateTime = dialogView.findViewById(R.id.etDateTime);
        EditText etComments = dialogView.findViewById(R.id.etComments);
        
        // Pre-populate fields
        etObservation.setText(observation.getObservation());
        etDateTime.setText(observation.getDateTime());
        etComments.setText(observation.getAdditionalComments());
        
        // Setup date/time picker
        etDateTime.setOnClickListener(v -> showDateTimePicker(etDateTime));
        
        new AlertDialog.Builder(this)
                .setTitle("Edit Observation")
                .setView(dialogView)
                .setPositiveButton("Update", (dialog, which) -> {
                    String observationText = etObservation.getText().toString().trim();
                    String dateTime = etDateTime.getText().toString().trim();
                    String comments = etComments.getText().toString().trim();
                    
                    if (observationText.isEmpty()) {
                        Toast.makeText(this, "Observation is required", Toast.LENGTH_SHORT).show();
                        return;
                    }
                    
                    if (dateTime.isEmpty()) {
                        Toast.makeText(this, "Date/time is required", Toast.LENGTH_SHORT).show();
                        return;
                    }
                    
                    observation.setObservation(observationText);
                    observation.setDateTime(dateTime);
                    observation.setAdditionalComments(comments);
                    
                    int result = databaseHelper.updateObservation(observation);
                    
                    if (result > 0) {
                        Toast.makeText(this, "Observation updated successfully!", Toast.LENGTH_SHORT).show();
                        loadObservations();
                    } else {
                        Toast.makeText(this, "Failed to update observation", Toast.LENGTH_SHORT).show();
                    }
                })
                .setNegativeButton("Cancel", null)
                .show();
    }
}