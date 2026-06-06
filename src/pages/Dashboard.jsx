import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { BarChart3, Leaf, DollarSign, Truck, Clock, Fuel, TrendingUp, Calendar, MapPin, ArrowRight, Package } from 'lucide-react';
import { motion } from 'framer-motion';
import { AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { getRouteHistory } from '../utils/supabaseService';

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalRoutes: 0,
    totalDistance: 0,
    totalTime: 0,
    totalFuel: 0,
    totalCO2Saved: 0,
    totalSavings: 0,
    totalStops: 0
  });
  const [recentRoutes, setRecentRoutes] = useState([]);
  const [chartData, setChartData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const history = await getRouteHistory();
      
      if (history && history.length > 0) {
        const totals = history.reduce((acc, route) => {
          const distance = parseFloat(route.distance) || 0;
          const time = parseFloat(route.duration) || 0;
          const fuel = parseFloat(route.fuel) || 0;
          const co2 = parseFloat(route.co2_saved) || 0;
          const savings = parseFloat(route.savings?.replace('₹', '').replace(',', '')) || 0;
          
          return {
            totalRoutes: acc.totalRoutes + 1,
            totalDistance: acc.totalDistance + distance,
            totalTime: acc.totalTime + time,
            totalFuel: acc.totalFuel + fuel,
            totalCO2Saved: acc.totalCO2Saved + co2,
            totalSavings: acc.totalSavings + savings,
            totalStops: acc.totalStops + (route.stops_count || 0)
          };
        }, {
          totalRoutes: 0,
          totalDistance: 0,
          totalTime: 0,
          totalFuel: 0,
          totalCO2Saved: 0,
          totalSavings: 0,
          totalStops: 0
        });
        
        setStats(totals);
        setRecentRoutes(history.slice(0, 5));
        
        // Prepare chart data from last 7 routes
        const chartRoutes = history.slice(0, 7).reverse().map((route, idx) => ({
          name: new Date(route.completed_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
          distance: parseFloat(route.distance) || 0,
          co2: parseFloat(route.co2_saved) || 0,
          savings: parseFloat(route.savings?.replace('₹', '').replace(',', '')) || 0,
          stops: route.stops_count || 0
        }));
        setChartData(chartRoutes);
      }
    } catch (err) {
      console.error('Failed to fetch dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  const pieData = [
    { name: 'CO₂ Reduced', value: stats.totalCO2Saved, color: '#22c55e' },
    { name: 'Fuel Saved', value: stats.totalFuel, color: '#f59e0b' },
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin w-12 h-12 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-gray-400">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-white overflow-y-auto">
      {/* Navbar */}
      <nav className="bg-background-card border-b border-white/10 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-primary p-2.5 rounded-xl">
              <Truck className="text-white" size={22} />
            </div>
            <h1 className="text-xl font-bold tracking-tight">Rasta AI <span className="text-primary">DNH</span></h1>
          </div>
          
          <Link 
            to="/optimize" 
            className="bg-primary hover:bg-primary/80 text-white px-5 py-2.5 rounded-xl font-medium flex items-center gap-2 transition-all"
          >
            <TrendingUp size={18} />
            Optimize Routes
          </Link>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Header */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h2 className="text-3xl font-bold mb-2">Dashboard</h2>
          <p className="text-gray-500">Your route optimization performance overview</p>
        </motion.div>

        {/* Stats Cards */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8"
        >
          <div className="bg-background-card border border-white/10 p-5 rounded-2xl">
            <div className="flex items-center gap-3 mb-3">
              <div className="bg-blue-500/20 p-2.5 rounded-xl">
                <Truck size={20} className="text-blue-400" />
              </div>
              <span className="text-gray-400 text-sm">Total Routes</span>
            </div>
            <div className="text-3xl font-bold">{stats.totalRoutes}</div>
          </div>
          
          <div className="bg-background-card border border-white/10 p-5 rounded-2xl">
            <div className="flex items-center gap-3 mb-3">
              <div className="bg-purple-500/20 p-2.5 rounded-xl">
                <MapPin size={20} className="text-purple-400" />
              </div>
              <span className="text-gray-400 text-sm">Distance</span>
            </div>
            <div className="text-3xl font-bold">{stats.totalDistance.toFixed(1)}<span className="text-lg text-gray-500 ml-1">km</span></div>
          </div>
          
          <div className="bg-background-card border border-white/10 p-5 rounded-2xl">
            <div className="flex items-center gap-3 mb-3">
              <div className="bg-orange-500/20 p-2.5 rounded-xl">
                <Package size={20} className="text-orange-400" />
              </div>
              <span className="text-gray-400 text-sm">Deliveries</span>
            </div>
            <div className="text-3xl font-bold">{stats.totalStops}</div>
          </div>
          
          <div className="bg-background-card border border-white/10 p-5 rounded-2xl">
            <div className="flex items-center gap-3 mb-3">
              <div className="bg-cyan-500/20 p-2.5 rounded-xl">
                <Clock size={20} className="text-cyan-400" />
              </div>
              <span className="text-gray-400 text-sm">Time</span>
            </div>
            <div className="text-3xl font-bold">{Math.round(stats.totalTime)}<span className="text-lg text-gray-500 ml-1">min</span></div>
          </div>
        </motion.div>

        {/* Impact Cards */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8"
        >
          <div className="bg-green-500/10 border border-green-500/20 p-6 rounded-2xl">
            <div className="flex items-center gap-3 mb-2">
              <Leaf size={24} className="text-green-400" />
              <span className="text-green-400 font-medium">CO₂ Reduced</span>
            </div>
            <div className="text-4xl font-bold text-green-400">{stats.totalCO2Saved.toFixed(1)} <span className="text-xl">kg</span></div>
            <p className="text-gray-500 text-sm mt-2">Environmental impact from optimized routes</p>
          </div>
          
          <div className="bg-yellow-500/10 border border-yellow-500/20 p-6 rounded-2xl">
            <div className="flex items-center gap-3 mb-2">
              <DollarSign size={24} className="text-yellow-400" />
              <span className="text-yellow-400 font-medium">Money Saved</span>
            </div>
            <div className="text-4xl font-bold text-yellow-400">₹{stats.totalSavings.toLocaleString()}</div>
            <p className="text-gray-500 text-sm mt-2">Cost savings from efficient routing</p>
          </div>
          
          <div className="bg-red-500/10 border border-red-500/20 p-6 rounded-2xl">
            <div className="flex items-center gap-3 mb-2">
              <Fuel size={24} className="text-red-400" />
              <span className="text-red-400 font-medium">Fuel Saved</span>
            </div>
            <div className="text-4xl font-bold text-red-400">{stats.totalFuel.toFixed(1)} <span className="text-xl">L</span></div>
            <p className="text-gray-500 text-sm mt-2">Fuel efficiency improvements</p>
          </div>
        </motion.div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Distance Over Time Chart */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-background-card border border-white/10 p-6 rounded-2xl"
          >
            <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
              <BarChart3 size={20} className="text-primary" />
              Route Performance
            </h3>
            {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height={250}>
                <AreaChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                  <XAxis dataKey="name" stroke="#666" fontSize={12} />
                  <YAxis stroke="#666" fontSize={12} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#1a1a2e', border: '1px solid #333', borderRadius: '8px' }}
                    labelStyle={{ color: '#fff' }}
                  />
                  <Area type="monotone" dataKey="distance" stroke="#6366f1" fill="#6366f1" fillOpacity={0.2} name="Distance (km)" />
                  <Area type="monotone" dataKey="co2" stroke="#22c55e" fill="#22c55e" fillOpacity={0.2} name="CO₂ Saved (kg)" />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-64 flex items-center justify-center text-gray-500">
                No data available yet
              </div>
            )}
          </motion.div>

          {/* Savings Bar Chart */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="bg-background-card border border-white/10 p-6 rounded-2xl"
          >
            <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
              <DollarSign size={20} className="text-yellow-400" />
              Savings by Route
            </h3>
            {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                  <XAxis dataKey="name" stroke="#666" fontSize={12} />
                  <YAxis stroke="#666" fontSize={12} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#1a1a2e', border: '1px solid #333', borderRadius: '8px' }}
                    formatter={(value) => [`₹${value}`, 'Savings']}
                  />
                  <Bar dataKey="savings" fill="#f59e0b" radius={[4, 4, 0, 0]} name="Savings (₹)" />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-64 flex items-center justify-center text-gray-500">
                No data available yet
              </div>
            )}
          </motion.div>
        </div>

        {/* Recent Routes Table */}
        <motion.div 
          initial={() => ({ opacity: 0, y: 20 })}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold flex items-center gap-2">
              <Calendar size={20} className="text-primary" />
              Recent Routes
            </h3>
            <Link to="/optimize" className="text-primary hover:text-primary/80 text-sm flex items-center gap-1">
              View All <ArrowRight size={14} />
            </Link>
          </div>
          
          {recentRoutes.length === 0 ? (
            <div className="bg-background-card border border-white/10 rounded-2xl p-12 text-center">
              <Truck className="w-16 h-16 text-gray-700 mx-auto mb-4" />
              <p className="text-gray-400 mb-2">No routes completed yet</p>
              <Link to="/optimize" className="text-primary hover:underline">
                Start optimizing routes →
              </Link>
            </div>
          ) : (
            <div className="bg-background-card border border-white/10 rounded-2xl overflow-hidden">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-white/10">
                    <th className="text-left p-4 text-gray-500 text-sm font-medium">Date</th>
                    <th className="text-left p-4 text-gray-500 text-sm font-medium">Stops</th>
                    <th className="text-left p-4 text-gray-500 text-sm font-medium">Distance</th>
                    <th className="text-left p-4 text-gray-500 text-sm font-medium">Time</th>
                    <th className="text-left p-4 text-gray-500 text-sm font-medium">CO₂ Saved</th>
                    <th className="text-left p-4 text-gray-500 text-sm font-medium">Savings</th>
                  </tr>
                </thead>
                <tbody>
                  {recentRoutes.map((route) => (
                    <tr key={route.id} className="border-t border-white/5 hover:bg-white/5 transition-colors">
                      <td className="p-4 text-sm">{new Date(route.completed_at).toLocaleDateString()}</td>
                      <td className="p-4 text-sm">{route.stops_count}</td>
                      <td className="p-4 text-sm font-medium">{route.distance}</td>
                      <td className="p-4 text-sm">{route.duration}</td>
                      <td className="p-4 text-sm text-green-400 font-medium">{route.co2_saved}</td>
                      <td className="p-4 text-sm text-yellow-400 font-medium">{route.savings}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
};

export default Dashboard;
