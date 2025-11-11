// File: HikeAdapter.java
// Purpose: RecyclerView adapter for displaying list of hikes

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
import com.example.hiking.models.Hike;

import java.util.List;

/**
 * HikeAdapter - RecyclerView adapter for displaying hikes in a list
 */
public class HikeAdapter extends RecyclerView.Adapter<HikeAdapter.HikeViewHolder> {
    
    private Context context;
    private List<Hike> hikes;
    private OnHikeClickListener listener;
    
    public interface OnHikeClickListener {
        void onHikeClick(Hike hike);
        void onHikeEdit(Hike hike);
        void onHikeDelete(Hike hike);
    }
    
    public HikeAdapter(Context context, List<Hike> hikes, OnHikeClickListener listener) {
        this.context = context;
        this.hikes = hikes;
        this.listener = listener;
    }
    
    @NonNull
    @Override
    public HikeViewHolder onCreateViewHolder(@NonNull ViewGroup parent, int viewType) {
        View view = LayoutInflater.from(context).inflate(R.layout.item_hike, parent, false);
        return new HikeViewHolder(view);
    }
    
    @Override
    public void onBindViewHolder(@NonNull HikeViewHolder holder, int position) {
        Hike hike = hikes.get(position);
        holder.bind(hike);
    }
    
    @Override
    public int getItemCount() {
        return hikes.size();
    }
    
    class HikeViewHolder extends RecyclerView.ViewHolder {
        TextView tvHikeName, tvLocation, tvDate, tvLength, tvDifficulty;
        ImageButton btnEdit, btnDelete;
        
        public HikeViewHolder(@NonNull View itemView) {
            super(itemView);
            
            tvHikeName = itemView.findViewById(R.id.tvHikeName);
            tvLocation = itemView.findViewById(R.id.tvLocation);
            tvDate = itemView.findViewById(R.id.tvDate);
            tvLength = itemView.findViewById(R.id.tvLength);
            tvDifficulty = itemView.findViewById(R.id.tvDifficulty);
            btnEdit = itemView.findViewById(R.id.btnEdit);
            btnDelete = itemView.findViewById(R.id.btnDelete);
        }
        
        public void bind(Hike hike) {
            tvHikeName.setText(hike.getName());
            tvLocation.setText(hike.getLocation());
            tvDate.setText(hike.getDate());
            tvLength.setText(hike.getLength() + " km");
            tvDifficulty.setText(hike.getDifficulty());
            
            // Set click listeners
            itemView.setOnClickListener(v -> {
                if (listener != null) {
                    listener.onHikeClick(hike);
                }
            });
            
            btnEdit.setOnClickListener(v -> {
                if (listener != null) {
                    listener.onHikeEdit(hike);
                }
            });
            
            btnDelete.setOnClickListener(v -> {
                if (listener != null) {
                    listener.onHikeDelete(hike);
                }
            });
            
            // Set difficulty color/styling based on level
            switch (hike.getDifficulty().toLowerCase()) {
                case "easy":
                    tvDifficulty.setTextColor(context.getResources().getColor(android.R.color.holo_green_dark));
                    break;
                case "medium":
                    tvDifficulty.setTextColor(context.getResources().getColor(android.R.color.holo_orange_dark));
                    break;
                case "hard":
                    tvDifficulty.setTextColor(context.getResources().getColor(android.R.color.holo_red_dark));
                    break;
                default:
                    tvDifficulty.setTextColor(context.getResources().getColor(android.R.color.black));
                    break;
            }
        }
    }
}