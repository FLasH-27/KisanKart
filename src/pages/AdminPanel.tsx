import React, { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { motion } from "motion/react";
import { 
  ShieldCheck, 
  Users, 
  ShoppingBag, 
  TrendingUp, 
  AlertTriangle, 
  Settings, 
  BarChart3,
  Search,
  Loader2,
  MoreVertical
} from "lucide-react";
import toast from "react-hot-toast";
import { formatCurrency } from "../lib/utils";

const AdminPanel: React.FC = () => {
  const { token } = useAuth();
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const fetchStats = async () => {
    try {
      const res = await fetch("/api/admin/stats", {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      setStats(data);
    } catch (err) {
      toast.error("Failed to fetch admin stats");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, [token]);

  if (loading) return <div className="flex items-center justify-center h-96"><Loader2 className="animate-spin text-primary" size={48} /></div>;

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-black text-primary tracking-tight">ADMIN COMMAND CENTER</h2>
        <div className="flex gap-3">
          <button className="bg-white border border-slate-200 p-2.5 rounded-xl text-slate-500 hover:text-primary transition-colors">
            <Settings size={20} />
          </button>
          <button className="bg-primary text-white px-6 py-2.5 rounded-xl font-bold flex items-center gap-2 hover:bg-primary-light transition-all shadow-lg">
            <BarChart3 size={20} /> Export Report
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {[
          { icon: <Users />, label: "Total Farmers", value: stats.totalFarmers, color: "text-blue-600", bg: "bg-blue-100" },
          { icon: <ShoppingBag />, label: "Total Orders", value: stats.totalOrders, color: "text-orange-600", bg: "bg-orange-100" },
          { icon: <TrendingUp />, label: "Revenue", value: formatCurrency(stats.totalRevenue), color: "text-green-600", bg: "bg-green-100" },
          { icon: <ShieldCheck />, label: "Active Users", value: stats.totalConsumers + stats.totalFarmers, color: "text-purple-600", bg: "bg-purple-100" }
        ].map((stat, i) => (
          <motion.div
            key={i}
            whileHover={{ y: -5 }}
            className="glass p-6 rounded-3xl space-y-2"
          >
            <div className={`${stat.bg} ${stat.color} w-12 h-12 rounded-2xl flex items-center justify-center`}>
              {stat.icon}
            </div>
            <p className="text-sm font-bold text-slate-500 uppercase tracking-wider">{stat.label}</p>
            <h3 className={`text-3xl font-black ${stat.color}`}>{stat.value}</h3>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Recent Activity */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="text-xl font-black text-slate-800 tracking-tight">RECENT TRANSACTIONS</h3>
            <div className="relative">
              <Search className="absolute left-3 top-2.5 text-slate-400" size={16} />
              <input
                type="text"
                placeholder="Search orders..."
                className="pl-10 pr-4 py-2 rounded-xl border border-slate-200 text-sm focus:border-primary focus:outline-none"
              />
            </div>
          </div>

          <div className="bg-white rounded-3xl border border-slate-100 overflow-hidden shadow-sm">
            <table className="w-full text-left">
              <thead className="bg-slate-50 border-b border-slate-100">
                <tr>
                  <th className="px-6 py-4 text-xs font-black text-slate-400 uppercase tracking-widest">Order ID</th>
                  <th className="px-6 py-4 text-xs font-black text-slate-400 uppercase tracking-widest">Status</th>
                  <th className="px-6 py-4 text-xs font-black text-slate-400 uppercase tracking-widest">Amount</th>
                  <th className="px-6 py-4 text-xs font-black text-slate-400 uppercase tracking-widest">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {[101, 102, 103, 104, 105].map((id) => (
                  <tr key={id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4 font-bold text-slate-700">#ORD-{id}</td>
                    <td className="px-6 py-4">
                      <span className="bg-green-100 text-green-600 text-[10px] font-black px-2 py-1 rounded-lg uppercase">
                        Delivered
                      </span>
                    </td>
                    <td className="px-6 py-4 font-black text-primary">₹1,240.00</td>
                    <td className="px-6 py-4">
                      <button className="p-2 text-slate-400 hover:text-primary transition-colors">
                        <MoreVertical size={18} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* System Health / Alerts */}
        <div className="space-y-6">
          <h3 className="text-xl font-black text-slate-800 tracking-tight">SYSTEM ALERTS</h3>
          <div className="space-y-4">
            {[
              { type: "warning", msg: "5 Farmers have wallet balance below ₹0", icon: <AlertTriangle className="text-orange-500" /> },
              { type: "error", msg: "Delivery partner #DP-24 reported 3 rejections", icon: <AlertTriangle className="text-red-500" /> },
              { type: "info", msg: "Commission rates updated to 12% for Grains", icon: <ShieldCheck className="text-blue-500" /> }
            ].map((alert, i) => (
              <div key={i} className="glass p-4 rounded-2xl flex gap-4 items-start border-l-4 border-slate-200 hover:border-primary transition-all">
                <div className="mt-1">{alert.icon}</div>
                <div className="space-y-1">
                  <p className="text-sm font-bold text-slate-800">{alert.msg}</p>
                  <p className="text-[10px] text-slate-400 font-bold uppercase">2 hours ago</p>
                </div>
              </div>
            ))}
          </div>

          <div className="bg-primary/5 p-6 rounded-3xl space-y-4">
            <h4 className="font-black text-primary text-sm uppercase tracking-widest">Quick Controls</h4>
            <div className="space-y-3">
              <button className="w-full bg-white text-primary py-3 rounded-xl font-bold text-sm shadow-sm hover:shadow-md transition-all">
                Trigger 12 PM Cron Job
              </button>
              <button className="w-full bg-white text-primary py-3 rounded-xl font-bold text-sm shadow-sm hover:shadow-md transition-all">
                Clear Redis Cache
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminPanel;
