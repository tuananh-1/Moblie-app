// File: ObservationAdapter.java
// Purpose: RecyclerView adapter for displaying observations

package com.example.hiking.adapters;

import android.content.Context;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.ImageButton;
import android.widget.TextView;

import androidx.annotation.NonNull;
import androidx.recyclerview.widget.RecyclerView;

import com.example.hiking.R;
import com.example.hiking.models.Observation;

import java.util.List;

/**
 * ObservationAdapter - RecyclerView adapter for displaying observations
 */
public class ObservationAdapter extends RecyclerView.Adapter<ObservationAdapter.ObservationViewHolder> {
    
    private Context context;
    private List<Observation> observations;
    private OnObservationClickListener listener;
    
    public interface OnObservationClickListener {
        void onObservationEdit(Observation observation);
        void onObservationDelete(Observation observation);
    }
    
    public ObservationAdapter(Context context, List<Observation> observations, OnObservationClickListener listener) {
        this.context = context;
        this.observations = observations;
        this.listener = listener;
    }
    
    @NonNull
    @Override
    public ObservationViewHolder onCreateViewHolder(@NonNull ViewGroup parent, int viewType) {
        View view = LayoutInflater.from(context).inflate(R.layout.item_observation, parent, false);
        return new ObservationViewHolder(view);
    }
    
    @Override
    public void onBindViewHolder(@NonNull ObservationViewHolder holder, int position) {
        Observation observation = observations.get(position);
        holder.bind(observation);
    }
    
    @Override
    public int getItemCount() {
        return observations.size();
    }
    
    class ObservationViewHolder extends RecyclerView.ViewHolder {
        TextView tvObservation, tvDateTime, tvComments;
        ImageButton btnEdit, btnDelete;
        
        public ObservationViewHolder(@NonNull View itemView) {
            super(itemView);
            
            tvObservation = itemView.findViewById(R.id.tvObservation);
            tvDateTime = itemView.findViewById(R.id.tvDateTime);
            tvComments = itemView.findViewById(R.id.tvComments);
            btnEdit = itemView.findViewById(R.id.btnEdit);
            btnDelete = itemView.findViewById(R.id.btnDelete);
        }
        
        public void bind(Observation observation) {
            tvObservation.setText(observation.getObservation());
            tvDateTime.setText(observation.getDateTime());
            
            // Handle optional comments
            String comments = observation.getAdditionalComments();
            if (comments != null && !comments.trim().isEmpty()) {
                tvComments.setText(comments);
                tvComments.setVisibility(View.VISIBLE);
            } else {
                tvComments.setVisibility(View.GONE);
            }
            
            // Set click listeners
            btnEdit.setOnClickListener(v -> {
                if (listener != null) {
                    listener.onObservationEdit(observation);
                }
            });
            
            btnDelete.setOnClickListener(v -> {
                if (listener != null) {
                    listener.onObservationDelete(observation);
                }
            });
        }
    }
}