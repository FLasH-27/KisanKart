import React, { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { motion } from "motion/react";
import { 
  Plus, 
  Package, 
  Wallet, 
  TrendingUp, 
  Clock, 
  CheckCircle, 
  AlertCircle,
  Image as ImageIcon,
  Trash2,
  Edit2,
  Loader2
} from "lucide-react";
import toast from "react-hot-toast";
import { formatCurrency } from "../lib/utils";

const FarmerDashboard: React.FC = () => {
  const { token } = useAuth();
  const [produce, setProduce] = useState<any[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [wallet, setWallet] = useState({ balance: 0, transactions: [] });
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  
  // New Produce Form
  const [newProduce, setNewProduce] = useState({
    name: "",
    description: "",
    category: "Vegetables",
    price_per_kg: "",
    quantity_kg: "",
    image_url: "https://images.unsplash.com/photo-1566385925601-57450978f935?auto=format&fit=crop&w=800&q=80",
    tag: "Fresh Today"
  });

  const fetchData = async () => {
    try {
      const headers = { Authorization: `Bearer ${token}` };
      
      const [produceRes, ordersRes, walletRes] = await Promise.all([
        fetch("/api/produce", { headers }),
        fetch("/api/orders/my", { headers }),
        fetch("/api/wallet", { headers })
      ]);

      const [produceData, ordersData, walletData] = await Promise.all([
        produceRes.json(),
        ordersRes.json(),
        walletRes.json()
      ]);

      // Filter produce for this farmer
      const myProduce = produceData.filter((p: any) => p.farmer_id === JSON.parse(localStorage.getItem("user")!).id);
      
      setProduce(myProduce);
      setOrders(ordersData);
      setWallet(walletData);
    } catch (err) {
      toast.error("Failed to fetch dashboard data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [token]);

  const handleAddProduce = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/produce", {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(newProduce),
      });
      if (!res.ok) throw new Error("Failed to add produce");
      toast.success("Produce listed successfully!");
      setShowAddModal(false);
      fetchData();
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  if (loading) return <div className="flex items-center justify-center h-96"><Loader2 className="animate-spin text-primary" size={48} /></div>;

  return (
    <div className="space-y-8">
      {/* Header Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <motion.div whileHover={{ y: -5 }} className="glass p-6 rounded-3xl space-y-2">
          <div className="bg-primary/10 w-12 h-12 rounded-2xl flex items-center justify-center text-primary">
            <Wallet size={24} />
          </div>
          <p className="text-sm font-bold text-slate-500 uppercase tracking-wider">Wallet Balance</p>
          <h3 className="text-3xl font-black text-primary">{formatCurrency(wallet.balance)}</h3>
          {wallet.balance < 100 && (
            <p className="text-xs text-red-500 font-bold flex items-center gap-1">
              <AlertCircle size={12} /> Low balance! Recharge soon.
            </p>
          )}
        </motion.div>

        <motion.div whileHover={{ y: -5 }} className="glass p-6 rounded-3xl space-y-2">
          <div className="bg-blue-100 w-12 h-12 rounded-2xl flex items-center justify-center text-blue-600">
            <Package size={24} />
          </div>
          <p className="text-sm font-bold text-slate-500 uppercase tracking-wider">Active Listings</p>
          <h3 className="text-3xl font-black text-blue-600">{produce.length}</h3>
        </motion.div>

        <motion.div whileHover={{ y: -5 }} className="glass p-6 rounded-3xl space-y-2">
          <div className="bg-orange-100 w-12 h-12 rounded-2xl flex items-center justify-center text-orange-600">
            <Clock size={24} />
          </div>
          <p className="text-sm font-bold text-slate-500 uppercase tracking-wider">Pending Orders</p>
          <h3 className="text-3xl font-black text-orange-600">
            {orders.filter(o => o.status === 'pending').length}
          </h3>
        </motion.div>

        <motion.div whileHover={{ y: -5 }} className="glass p-6 rounded-3xl space-y-2">
          <div className="bg-green-100 w-12 h-12 rounded-2xl flex items-center justify-center text-green-600">
            <TrendingUp size={24} />
          </div>
          <p className="text-sm font-bold text-slate-500 uppercase tracking-wider">Trust Score</p>
          <h3 className="text-3xl font-black text-green-600">98/100</h3>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Produce Management */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-black text-primary tracking-tight">MY PRODUCE</h2>
            <button
              onClick={() => setShowAddModal(true)}
              className="bg-primary text-white px-6 py-2.5 rounded-full font-bold flex items-center gap-2 hover:bg-primary-light transition-all shadow-lg"
            >
              <Plus size={20} /> Add Produce
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {produce.map((item) => (
              <motion.div
                key={item.id}
                layout
                className="bg-white rounded-3xl border border-slate-100 overflow-hidden shadow-sm hover:shadow-md transition-all flex"
              >
                <img
                  src={item.image_url}
                  alt={item.name}
                  className="w-32 h-full object-cover"
                  referrerPolicy="no-referrer"
                />
                <div className="p-4 flex-1 space-y-2">
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="font-bold text-slate-800">{item.name}</h4>
                      <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full font-bold">
                        {item.tag}
                      </span>
                    </div>
                    <div className="flex gap-1">
                      <button className="p-1.5 text-slate-400 hover:text-primary transition-colors">
                        <Edit2 size={16} />
                      </button>
                      <button className="p-1.5 text-slate-400 hover:text-red-500 transition-colors">
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                  <div className="flex justify-between items-end">
                    <div>
                      <p className="text-xs text-slate-500">Price</p>
                      <p className="font-black text-primary">{formatCurrency(item.price_per_kg)}/kg</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-slate-500">Stock</p>
                      <p className="font-bold text-slate-700">{item.quantity_kg} kg</p>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Live Orders */}
        <div className="space-y-6">
          <h2 className="text-2xl font-black text-primary tracking-tight">LIVE ORDERS</h2>
          <div className="space-y-4">
            {orders.length === 0 ? (
              <div className="text-center py-12 glass rounded-3xl">
                <Package className="mx-auto text-slate-300 mb-2" size={48} />
                <p className="text-slate-500 font-medium">No active orders yet.</p>
              </div>
            ) : (
              orders.map((order) => (
                <div key={order.id} className="glass p-5 rounded-3xl space-y-4 border-l-4 border-orange-500">
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-black text-slate-400 uppercase">Order #{order.id}</span>
                    <span className="text-xs font-bold bg-orange-100 text-orange-600 px-2 py-1 rounded-full uppercase">
                      {order.status}
                    </span>
                  </div>
                  <div className="flex justify-between items-end">
                    <div>
                      <p className="text-sm font-bold text-slate-800">Total Amount</p>
                      <p className="text-xl font-black text-primary">{formatCurrency(order.total_amount)}</p>
                    </div>
                    <button className="bg-primary text-white px-4 py-2 rounded-xl text-sm font-bold hover:bg-primary-light transition-all">
                      View Details
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Add Produce Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white w-full max-w-lg rounded-3xl p-8 space-y-6 shadow-2xl"
          >
            <div className="flex justify-between items-center">
              <h3 className="text-2xl font-black text-primary">LIST NEW PRODUCE</h3>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-slate-600">
                <Plus className="rotate-45" size={24} />
              </button>
            </div>

            <form onSubmit={handleAddProduce} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase">Produce Name</label>
                <input
                  required
                  value={newProduce.name}
                  onChange={(e) => setNewProduce({ ...newProduce, name: e.target.value })}
                  placeholder="e.g. Organic Tomatoes"
                  className="w-full px-4 py-3 rounded-xl border-2 border-slate-100 focus:border-primary focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500 uppercase">Price (₹/kg)</label>
                  <input
                    type="number"
                    required
                    value={newProduce.price_per_kg}
                    onChange={(e) => setNewProduce({ ...newProduce, price_per_kg: e.target.value })}
                    placeholder="40"
                    className="w-full px-4 py-3 rounded-xl border-2 border-slate-100 focus:border-primary focus:outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500 uppercase">Quantity (kg)</label>
                  <input
                    type="number"
                    required
                    value={newProduce.quantity_kg}
                    onChange={(e) => setNewProduce({ ...newProduce, quantity_kg: e.target.value })}
                    placeholder="50"
                    className="w-full px-4 py-3 rounded-xl border-2 border-slate-100 focus:border-primary focus:outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase">Tag</label>
                <select
                  value={newProduce.tag}
                  onChange={(e) => setNewProduce({ ...newProduce, tag: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border-2 border-slate-100 focus:border-primary focus:outline-none"
                >
                  <option>Fresh Today</option>
                  <option>Harvested Yesterday</option>
                  <option>Organic Certified</option>
                </select>
              </div>

              <button
                type="submit"
                className="w-full bg-primary text-white py-4 rounded-2xl font-bold text-lg hover:bg-primary-light transition-all shadow-lg"
              >
                List Produce
              </button>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default FarmerDashboard;
