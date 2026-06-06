import { createClient } from "@supabase/supabase-js";

const supabaseUrl = "https://xsuydfgyonoitobdallg.supabase.co";
const supabaseKey =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InhzdXlkZmd5b25vaXRvYmRhbGxnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjUyMDMzMzksImV4cCI6MjA4MDc3OTMzOX0.hbGXu4F5bHEbxtvfAm_swVPljF1lP3iBdtmHMtYmzkc";

export const supabase = createClient(supabaseUrl, supabaseKey, {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
    detectSessionInUrl: false,
  },
});

/**
 * Save a completed route to history
 */
export const saveRouteHistory = async (routeData) => {
  const { data, error } = await supabase
    .from("route_history")
    .insert([
      {
        distance: routeData.stats?.distance || "0 km",
        duration: routeData.stats?.time || "0 mins",
        fuel: routeData.stats?.fuel || "0 L",
        co2_saved: routeData.stats?.co2 || "0 kg",
        savings: routeData.stats?.savings || "₹0",
        stops_count: routeData.stops?.length || 0,
        stops_data: JSON.stringify(routeData.stops || []),
        coordinates: JSON.stringify(routeData.coordinates || []),
        optimization_mode: routeData.optimizationMode || "balanced",
        completed_at: new Date().toISOString(),
      },
    ])
    .select();

  if (error) {
    console.error("Error saving route:", error);
    throw error;
  }

  return data;
};

/**
 * Get all route history
 */
export const getRouteHistory = async () => {
  const { data, error } = await supabase
    .from("route_history")
    .select("*")
    .order("completed_at", { ascending: false });

  if (error) {
    console.error("Error fetching history:", error);
    throw error;
  }

  return data;
};

/**
 * Get a single route by ID
 */
export const getRouteById = async (id) => {
  const { data, error } = await supabase
    .from("route_history")
    .select("*")
    .eq("id", id)
    .single();

  if (error) {
    console.error("Error fetching route:", error);
    throw error;
  }

  return data;
};

/**
 * Delete a route from history
 */
export const deleteRoute = async (id) => {
  const { error } = await supabase.from("route_history").delete().eq("id", id);

  if (error) {
    console.error("Error deleting route:", error);
    throw error;
  }

  return true;
};
