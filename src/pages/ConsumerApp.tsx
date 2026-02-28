import React, { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { motion, AnimatePresence } from "motion/react";
import { 
  Search, 
  Filter, 
  ShoppingCart, 
  MapPin, 
  Star, 
  Clock, 
  Plus, 
  Minus, 
  X,
  ShoppingBag,
  Loader2,
  CheckCircle
} from "lucide-react";
import toast from "react-hot-toast";
import { formatCurrency } from "../lib/utils";

const ConsumerApp: React.FC = () => {
  const { token } = useAuth();
  const [produce, setProduce] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [cart, setCart] = useState<any[]>([]);
  const [showCart, setShowCart] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [category, setCategory] = useState("All");

  const fetchProduce = async () => {
    try {
      const res = await fetch("/api/produce");
      const data = await res.json();
      setProduce(data);
    } catch (err) {
      toast.error("Failed to fetch produce");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProduce();
  }, []);

  const addToCart = (item: any) => {
    const existing = cart.find(c => c.id === item.id);
    if (existing) {
      setCart(cart.map(c => c.id === item.id ? { ...c, quantity: c.quantity + 1 } : c));
    } else {
      setCart([...cart, { ...item, quantity: 1 }]);
    }
    toast.success(`Added ${item.name} to cart`);
  };

  const removeFromCart = (id: number) => {
    const existing = cart.find(c => c.id === id);
    if (existing?.quantity === 1) {
      setCart(cart.filter(c => c.id !== id));
    } else {
      setCart(cart.map(c => c.id === id ? { ...c, quantity: c.quantity - 1 } : c));
    }
  };

  const cartTotal = cart.reduce((sum, item) => sum + (item.price_per_kg * item.quantity), 0);
  const deliveryFee = cart.length > 0 ? 30 : 0;

  const handleCheckout = async () => {
    try {
      // Group items by farmer (simplified for demo: assume one farmer per order)
      const farmerId = cart[0].farmer_id;
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          farmer_id: farmerId,
          items: cart.map(c => ({ produce_id: c.id, quantity: c.quantity, price: c.price_per_kg })),
          total_amount: cartTotal + deliveryFee,
          delivery_fee: deliveryFee
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      
      toast.success(`Order placed! Your OTP is ${data.otp}`);
      setCart([]);
      setShowCart(false);
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  const filteredProduce = produce.filter(p => 
    p.name.toLowerCase().includes(searchQuery.toLowerCase()) &&
    (category === "All" || p.category === category)
  );

  if (loading) return <div className="flex items-center justify-center h-96"><Loader2 className="animate-spin text-primary" size={48} /></div>;

  return (
    <div className="space-y-8 pb-24">
      {/* Search & Filter */}
      <div className="flex flex-col md:flex-row gap-4 items-center">
        <div className="relative flex-1 w-full">
          <Search className="absolute left-4 top-3.5 text-slate-400" size={20} />
          <input
            type="text"
            placeholder="Search fresh produce..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-12 pr-4 py-3.5 rounded-2xl border-2 border-slate-100 focus:border-primary focus:outline-none transition-all shadow-sm"
          />
        </div>
        <div className="flex gap-2 overflow-x-auto pb-2 w-full md:w-auto">
          {["All", "Vegetables", "Fruits", "Grains", "Dairy"].map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`px-6 py-3 rounded-full font-bold whitespace-nowrap transition-all ${
                category === cat 
                  ? "bg-primary text-white shadow-lg" 
                  : "bg-white text-slate-600 border border-slate-100 hover:border-primary/30"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Produce Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {filteredProduce.map((item) => (
          <motion.div
            key={item.id}
            whileHover={{ y: -5 }}
            className="bg-white rounded-3xl border border-slate-100 overflow-hidden shadow-sm hover:shadow-xl transition-all group"
          >
            <div className="relative h-48 overflow-hidden">
              <img
                src={item.image_url}
                alt={item.name}
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                referrerPolicy="no-referrer"
              />
              <div className="absolute top-3 left-3">
                <span className="bg-white/90 backdrop-blur-sm text-primary text-[10px] font-black uppercase tracking-widest px-2 py-1 rounded-lg shadow-sm">
                  {item.tag}
                </span>
              </div>
            </div>
            <div className="p-5 space-y-3">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="font-bold text-slate-800 text-lg leading-tight">{item.name}</h3>
                  <p className="text-xs text-slate-500 flex items-center gap-1">
                    <MapPin size={12} /> {item.farmer_name} • 2.4km
                  </p>
                </div>
                <div className="flex items-center gap-1 bg-yellow-50 text-yellow-600 px-2 py-0.5 rounded-lg">
                  <Star size={12} fill="currentColor" />
                  <span className="text-xs font-bold">4.8</span>
                </div>
              </div>
              
              <div className="flex justify-between items-end pt-2">
                <div>
                  <p className="text-2xl font-black text-primary">{formatCurrency(item.price_per_kg)}<span className="text-xs font-medium text-slate-400">/kg</span></p>
                </div>
                <button
                  onClick={() => addToCart(item)}
                  className="bg-primary text-white p-3 rounded-2xl hover:bg-primary-light transition-all shadow-md hover:shadow-lg active:scale-95"
                >
                  <Plus size={20} />
                </button>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Floating Cart Button */}
      {cart.length > 0 && (
        <motion.button
          initial={{ scale: 0, y: 100 }}
          animate={{ scale: 1, y: 0 }}
          onClick={() => setShowCart(true)}
          className="fixed bottom-8 right-8 bg-primary text-white px-8 py-4 rounded-full font-bold shadow-2xl flex items-center gap-3 hover:bg-primary-light transition-all z-50"
        >
          <div className="relative">
            <ShoppingCart size={24} />
            <span className="absolute -top-2 -right-2 bg-accent text-white text-[10px] font-black w-5 h-5 rounded-full flex items-center justify-center border-2 border-primary">
              {cart.reduce((sum, i) => sum + i.quantity, 0)}
            </span>
          </div>
          <span>View Cart • {formatCurrency(cartTotal)}</span>
        </motion.button>
      )}

      {/* Cart Sidebar/Modal */}
      <AnimatePresence>
        {showCart && (
          <div className="fixed inset-0 z-[100] flex justify-end">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowCart(false)}
              className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            />
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              className="relative w-full max-w-md bg-white h-full shadow-2xl flex flex-col"
            >
              <div className="p-6 border-b border-slate-100 flex justify-between items-center">
                <h2 className="text-2xl font-black text-primary tracking-tight">YOUR CART</h2>
                <button onClick={() => setShowCart(false)} className="p-2 text-slate-400 hover:text-slate-600">
                  <X size={24} />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-6 space-y-6">
                {cart.map((item) => (
                  <div key={item.id} className="flex gap-4">
                    <img
                      src={item.image_url}
                      alt={item.name}
                      className="w-20 h-20 rounded-2xl object-cover"
                      referrerPolicy="no-referrer"
                    />
                    <div className="flex-1 space-y-1">
                      <h4 className="font-bold text-slate-800">{item.name}</h4>
                      <p className="text-sm text-slate-500">{formatCurrency(item.price_per_kg)}/kg</p>
                      <div className="flex items-center gap-3 pt-1">
                        <button
                          onClick={() => removeFromCart(item.id)}
                          className="w-8 h-8 rounded-lg border border-slate-200 flex items-center justify-center text-slate-400 hover:border-primary hover:text-primary transition-all"
                        >
                          <Minus size={14} />
                        </button>
                        <span className="font-bold text-slate-700">{item.quantity}</span>
                        <button
                          onClick={() => addToCart(item)}
                          className="w-8 h-8 rounded-lg border border-slate-200 flex items-center justify-center text-slate-400 hover:border-primary hover:text-primary transition-all"
                        >
                          <Plus size={14} />
                        </button>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-black text-primary">{formatCurrency(item.price_per_kg * item.quantity)}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="p-6 bg-slate-50 space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-500">Subtotal</span>
                    <span className="font-bold text-slate-700">{formatCurrency(cartTotal)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-500">Delivery Fee (Prepaid)</span>
                    <span className="font-bold text-slate-700">{formatCurrency(deliveryFee)}</span>
                  </div>
                  <div className="pt-2 border-t border-slate-200 flex justify-between items-center">
                    <span className="text-lg font-black text-slate-800">Total</span>
                    <span className="text-2xl font-black text-primary">{formatCurrency(cartTotal + deliveryFee)}</span>
                  </div>
                </div>
                <button
                  onClick={handleCheckout}
                  className="w-full bg-primary text-white py-4 rounded-2xl font-bold text-lg hover:bg-primary-light transition-all shadow-lg flex items-center justify-center gap-2"
                >
                  Place Order <CheckCircle size={20} />
                </button>
                <p className="text-[10px] text-center text-slate-400 uppercase font-bold tracking-widest">
                  Pay {formatCurrency(cartTotal)} to farmer at delivery
                </p>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ConsumerApp;
