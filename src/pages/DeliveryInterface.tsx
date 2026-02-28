import React, { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { motion } from "motion/react";
import { 
  Truck, 
  MapPin, 
  Phone, 
  CheckCircle, 
  XCircle, 
  Navigation, 
  Clock, 
  Package,
  Loader2,
  AlertCircle
} from "lucide-react";
import toast from "react-hot-toast";
import { formatCurrency } from "../lib/utils";

const DeliveryInterface: React.FC = () => {
  const { token } = useAuth();
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showOtpModal, setShowOtpModal] = useState<{ id: number; otp: string } | null>(null);
  const [enteredOtp, setEnteredOtp] = useState("");

  const fetchOrders = async () => {
    try {
      const res = await fetch("/api/orders/my", {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      setOrders(data);
    } catch (err) {
      toast.error("Failed to fetch delivery tasks");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [token]);

  const handleVerifyOtp = async () => {
    if (enteredOtp === showOtpModal?.otp) {
      toast.success("Order delivered successfully!");
      setShowOtpModal(null);
      setEnteredOtp("");
      fetchOrders();
    } else {
      toast.error("Invalid OTP. Please check with consumer.");
    }
  };

  if (loading) return <div className="flex items-center justify-center h-96"><Loader2 className="animate-spin text-primary" size={48} /></div>;

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-black text-primary tracking-tight">DELIVERY TASKS</h2>
        <div className="bg-primary/10 text-primary px-4 py-2 rounded-full font-bold flex items-center gap-2">
          <Truck size={20} /> Active
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {orders.length === 0 ? (
          <div className="col-span-full text-center py-24 glass rounded-3xl">
            <Package className="mx-auto text-slate-300 mb-4" size={64} />
            <p className="text-xl text-slate-500 font-bold">No delivery tasks assigned yet.</p>
            <p className="text-slate-400">Check back after 12:00 PM for new manifests.</p>
          </div>
        ) : (
          orders.map((order) => (
            <motion.div
              key={order.id}
              whileHover={{ y: -5 }}
              className="glass p-6 rounded-3xl space-y-6 border-l-4 border-primary shadow-sm hover:shadow-xl transition-all"
            >
              <div className="flex justify-between items-start">
                <div>
                  <span className="text-xs font-black text-slate-400 uppercase tracking-widest">Order #{order.id}</span>
                  <h3 className="text-lg font-bold text-slate-800">Delivery Task</h3>
                </div>
                <span className="bg-primary/10 text-primary text-[10px] font-black px-2 py-1 rounded-lg uppercase">
                  {order.status}
                </span>
              </div>

              <div className="space-y-4">
                <div className="flex gap-3">
                  <div className="flex flex-col items-center gap-1">
                    <div className="w-3 h-3 rounded-full bg-primary" />
                    <div className="w-0.5 h-8 bg-slate-200" />
                    <div className="w-3 h-3 rounded-full bg-accent" />
                  </div>
                  <div className="space-y-4 flex-1">
                    <div className="space-y-1">
                      <p className="text-[10px] font-black text-slate-400 uppercase">Pickup Location</p>
                      <p className="text-sm font-bold text-slate-700">Farmer's Farm, Village Area</p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-[10px] font-black text-slate-400 uppercase">Drop Location</p>
                      <p className="text-sm font-bold text-slate-700">Consumer's Address, City Area</p>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 pt-2">
                  <div className="bg-slate-50 p-3 rounded-2xl">
                    <p className="text-[10px] font-black text-slate-400 uppercase">Earnings</p>
                    <p className="text-lg font-black text-primary">{formatCurrency(order.delivery_fee)}</p>
                  </div>
                  <div className="bg-slate-50 p-3 rounded-2xl">
                    <p className="text-[10px] font-black text-slate-400 uppercase">Collect Cash</p>
                    <p className="text-lg font-black text-accent">{formatCurrency(order.total_amount - order.delivery_fee)}</p>
                  </div>
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <button className="flex-1 bg-white border-2 border-primary text-primary py-3 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-primary/5 transition-all">
                  <Navigation size={18} /> Navigate
                </button>
                <button
                  onClick={() => setShowOtpModal({ id: order.id, otp: order.otp })}
                  className="flex-1 bg-primary text-white py-3 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-primary-light transition-all shadow-lg"
                >
                  <CheckCircle size={18} /> Delivered
                </button>
              </div>
            </motion.div>
          ))
        )}
      </div>

      {/* OTP Verification Modal */}
      {showOtpModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white w-full max-w-sm rounded-3xl p-8 space-y-6 shadow-2xl text-center"
          >
            <div className="bg-primary/10 w-20 h-20 rounded-full flex items-center justify-center mx-auto text-primary">
              <CheckCircle size={40} />
            </div>
            <div className="space-y-2">
              <h3 className="text-2xl font-black text-primary">VERIFY DELIVERY</h3>
              <p className="text-slate-500 font-medium">Ask consumer for the 4-digit OTP sent to their app.</p>
            </div>

            <div className="space-y-4">
              <input
                type="text"
                maxLength={4}
                value={enteredOtp}
                onChange={(e) => setEnteredOtp(e.target.value)}
                placeholder="0 0 0 0"
                className="w-full text-center text-4xl font-black tracking-[1rem] py-4 rounded-2xl border-2 border-slate-100 focus:border-primary focus:outline-none"
              />
              <div className="flex gap-3">
                <button
                  onClick={() => setShowOtpModal(null)}
                  className="flex-1 py-4 rounded-2xl font-bold text-slate-500 hover:bg-slate-50 transition-all"
                >
                  Cancel
                </button>
                <button
                  onClick={handleVerifyOtp}
                  className="flex-1 bg-primary text-white py-4 rounded-2xl font-bold hover:bg-primary-light transition-all shadow-lg"
                >
                  Verify
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default DeliveryInterface;
