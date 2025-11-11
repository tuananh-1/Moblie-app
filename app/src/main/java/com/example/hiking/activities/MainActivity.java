// File: MainActivity.java
// Purpose: Main activity displaying list of hikes with search functionality

package com.example.hiking.activities;

import android.content.Intent;
import android.os.Bundle;
import android.text.Editable;
import android.text.TextWatcher;
import android.view.Menu;
import android.view.MenuItem;
import android.view.View;
import android.widget.EditText;
import android.widget.Toast;

import androidx.appcompat.app.AlertDialog;
import androidx.appcompat.app.AppCompatActivity;
import androidx.recyclerview.widget.LinearLayoutManager;
import androidx.recyclerview.widget.RecyclerView;

import com.example.hiking.R;
import com.example.hiking.adapters.HikeAdapter;
import com.example.hiking.database.DatabaseHelper;
import com.example.hiking.models.Hike;
import com.google.android.material.appbar.MaterialToolbar;
import com.google.android.material.floatingactionbutton.FloatingActionButton;

import java.util.ArrayList;
import java.util.List;

/**
 * MainActivity - Main screen showing list of hikes with search functionality
 */
public class MainActivity extends AppCompatActivity implements HikeAdapter.OnHikeClickListener {
    
    private RecyclerView recyclerViewHikes;
    private HikeAdapter hikeAdapter;
    private EditText editTextSearch;
    private FloatingActionButton fabAddHike;
    private MaterialToolbar toolbar;
    
    private DatabaseHelper databaseHelper;
    private List<Hike> allHikes;
    private List<Hike> filteredHikes;
    
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_main);
        
        // Initialize views
        initViews();
        
        // Setup toolbar
        setSupportActionBar(toolbar);
        
        // Initialize database
        databaseHelper = new DatabaseHelper(this);
        allHikes = new ArrayList<>();
        filteredHikes = new ArrayList<>();
        
        // Setup RecyclerView
        setupRecyclerView();
        
        // Setup search functionality
        setupSearch();
        
        // Setup FAB
        setupFAB();
        
        // Load data
        loadHikes();
    }
    
    private void initViews() {
        toolbar = findViewById(R.id.toolbar);
        recyclerViewHikes = findViewById(R.id.recyclerViewHikes);
        editTextSearch = findViewById(R.id.editTextSearch);
        fabAddHike = findViewById(R.id.fabAddHike);
    }
    
    private void setupRecyclerView() {
        hikeAdapter = new HikeAdapter(this, filteredHikes, this);
        recyclerViewHikes.setLayoutManager(new LinearLayoutManager(this));
        recyclerViewHikes.setAdapter(hikeAdapter);
    }
    
    private void setupSearch() {
        editTextSearch.addTextChangedListener(new TextWatcher() {
            @Override
            public void beforeTextChanged(CharSequence s, int start, int count, int after) {}
            
            @Override
            public void onTextChanged(CharSequence s, int start, int before, int count) {
                filterHikes(s.toString());
            }
            
            @Override
            public void afterTextChanged(Editable s) {}
        });
    }
    
    private void setupFAB() {
        fabAddHike.setOnClickListener(v -> {
            Intent intent = new Intent(MainActivity.this, AddHikeActivity.class);
            startActivity(intent);
        });
    }
    
    private void loadHikes() {
        allHikes.clear();
        allHikes.addAll(databaseHelper.getAllHikes());
        
        filteredHikes.clear();
        filteredHikes.addAll(allHikes);
        
        hikeAdapter.notifyDataSetChanged();
        
        if (allHikes.isEmpty()) {
            Toast.makeText(this, "No hikes found. Add your first hike!", Toast.LENGTH_LONG).show();
        }
    }
    
    private void filterHikes(String searchText) {
        filteredHikes.clear();
        
        if (searchText.trim().isEmpty()) {
            filteredHikes.addAll(allHikes);
        } else {
            String query = searchText.toLowerCase().trim();
            for (Hike hike : allHikes) {
                if (hike.getName().toLowerCase().contains(query) ||
                    hike.getLocation().toLowerCase().contains(query)) {
                    filteredHikes.add(hike);
                }
            }
        }
        
        hikeAdapter.notifyDataSetChanged();
    }
    
    @Override
    protected void onResume() {
        super.onResume();
        loadHikes(); // Reload data when returning from other activities
    }
    
    @Override
    public boolean onCreateOptionsMenu(Menu menu) {
        getMenuInflater().inflate(R.menu.main_menu, menu);
        return true;
    }
    
    @Override
    public boolean onOptionsItemSelected(MenuItem item) {
        int id = item.getItemId();
        
        if (id == R.id.action_reset_database) {
            showResetDatabaseDialog();
            return true;
        } else if (id == R.id.action_search_advanced) {
            showAdvancedSearchDialog();
            return true;
        }
        
        return super.onOptionsItemSelected(item);
    }
    
    private void showResetDatabaseDialog() {
        new AlertDialog.Builder(this)
                .setTitle("Reset Database")
                .setMessage("Are you sure you want to delete all hikes and reset the database? This action cannot be undone.")
                .setPositiveButton("Reset", (dialog, which) -> {
                    databaseHelper.resetDatabase();
                    loadHikes();
                    Toast.makeText(this, "Database reset successfully", Toast.LENGTH_SHORT).show();
                })
                .setNegativeButton("Cancel", null)
                .show();
    }
    
    private void showAdvancedSearchDialog() {
        // Create advanced search dialog
        View dialogView = getLayoutInflater().inflate(R.layout.dialog_advanced_search, null);
        
        EditText etName = dialogView.findViewById(R.id.etSearchName);
        EditText etLocation = dialogView.findViewById(R.id.etSearchLocation);
        EditText etMinLength = dialogView.findViewById(R.id.etSearchMinLength);
        EditText etMaxLength = dialogView.findViewById(R.id.etSearchMaxLength);
        
        new AlertDialog.Builder(this)
                .setTitle("Advanced Search")
                .setView(dialogView)
                .setPositiveButton("Search", (dialog, which) -> {
                    performAdvancedSearch(
                            etName.getText().toString(),
                            etLocation.getText().toString(),
                            etMinLength.getText().toString(),
                            etMaxLength.getText().toString()
                    );
                })
                .setNegativeButton("Cancel", null)
                .setNeutralButton("Clear", (dialog, which) -> {
                    editTextSearch.setText("");
                    loadHikes();
                })
                .show();
    }
    
    private void performAdvancedSearch(String name, String location, String minLengthStr, String maxLengthStr) {
        filteredHikes.clear();
        
        // If all fields are empty, show all hikes
        if (name.trim().isEmpty() && location.trim().isEmpty() && 
            minLengthStr.trim().isEmpty() && maxLengthStr.trim().isEmpty()) {
            filteredHikes.addAll(allHikes);
            hikeAdapter.notifyDataSetChanged();
            return;
        }
        
        // Parse length values
        double minLength = 0;
        double maxLength = Double.MAX_VALUE;
        
        try {
            if (!minLengthStr.trim().isEmpty()) {
                minLength = Double.parseDouble(minLengthStr);
            }
            if (!maxLengthStr.trim().isEmpty()) {
                maxLength = Double.parseDouble(maxLengthStr);
            }
        } catch (NumberFormatException e) {
            Toast.makeText(this, "Invalid length values", Toast.LENGTH_SHORT).show();
            return;
        }
        
        // Filter hikes
        for (Hike hike : allHikes) {
            boolean matches = true;
            
            if (!name.trim().isEmpty() && !hike.getName().toLowerCase().contains(name.toLowerCase())) {
                matches = false;
            }
            
            if (!location.trim().isEmpty() && !hike.getLocation().toLowerCase().contains(location.toLowerCase())) {
                matches = false;
            }
            
            if (hike.getLength() < minLength || hike.getLength() > maxLength) {
                matches = false;
            }
            
            if (matches) {
                filteredHikes.add(hike);
            }
        }
        
        hikeAdapter.notifyDataSetChanged();
        
        if (filteredHikes.isEmpty()) {
            Toast.makeText(this, "No hikes match your search criteria", Toast.LENGTH_SHORT).show();
        } else {
            Toast.makeText(this, "Found " + filteredHikes.size() + " hike(s)", Toast.LENGTH_SHORT).show();
        }
    }
    
    // HikeAdapter.OnHikeClickListener implementation
    @Override
    public void onHikeClick(Hike hike) {
        Intent intent = new Intent(this, ViewHikeActivity.class);
        intent.putExtra("hike_id", hike.getId());
        startActivity(intent);
    }
    
    @Override
    public void onHikeEdit(Hike hike) {
        Intent intent = new Intent(this, EditHikeActivity.class);
        intent.putExtra("hike_id", hike.getId());
        startActivity(intent);
    }
    
    @Override
    public void onHikeDelete(Hike hike) {
        new AlertDialog.Builder(this)
                .setTitle("Delete Hike")
                .setMessage("Are you sure you want to delete \"" + hike.getName() + "\"?")
                .setPositiveButton("Delete", (dialog, which) -> {
                    int result = databaseHelper.deleteHike(hike.getId());
                    if (result > 0) {
                        Toast.makeText(this, "Hike deleted successfully", Toast.LENGTH_SHORT).show();
                        loadHikes();
                    } else {
                        Toast.makeText(this, "Failed to delete hike", Toast.LENGTH_SHORT).show();
                    }
                })
                .setNegativeButton("Cancel", null)
                .show();
    }
}