import React, { useState, useEffect } from "react";
import { useNavigate, useSearchParams, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { motion } from "motion/react";
import { Phone, Lock, User, MapPin, ArrowRight, Loader2, Sprout, ShoppingBag, Truck, ShieldCheck } from "lucide-react";
import toast from "react-hot-toast";

const Register: React.FC = () => {
  const [searchParams] = useSearchParams();
  const [role, setRole] = useState(searchParams.get("role") || "consumer");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [address, setAddress] = useState("");
  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [loading, setLoading] = useState(false);
  const [gettingLocation, setGettingLocation] = useState(false);
  
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleGetLocation = () => {
    setGettingLocation(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setGettingLocation(false);
        toast.success("Location captured successfully!");
      },
      (err) => {
        setGettingLocation(false);
        toast.error("Could not get location. Please enable GPS.");
      }
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!location) {
      toast.error("Location is mandatory for registration.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          phone, 
          password, 
          role, 
          name, 
          lat: location.lat, 
          lng: location.lng, 
          address 
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      
      login(data.token, data.user);
      toast.success(`Welcome to KisanKart, ${data.user.name}!`);
      
      if (data.user.role === "farmer") navigate("/farmer");
      else if (data.user.role === "consumer") navigate("/consumer");
      else if (data.user.role === "delivery") navigate("/delivery");
      else if (data.user.role === "admin") navigate("/admin");
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto mt-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass p-8 rounded-3xl space-y-8"
      >
        <div className="text-center space-y-2">
          <h2 className="text-3xl font-black text-primary tracking-tight">JOIN KISANKART</h2>
          <p className="text-slate-500 font-medium">Create your account to get started</p>
        </div>

        {/* Role Selector */}
        <div className="grid grid-cols-4 gap-3">
          {[
            { id: "farmer", icon: <Sprout size={18} />, label: "Farmer" },
            { id: "consumer", icon: <ShoppingBag size={18} />, label: "Consumer" },
            { id: "delivery", icon: <Truck size={18} />, label: "Delivery" },
            { id: "admin", icon: <ShieldCheck size={18} />, label: "Admin" }
          ].map((r) => (
            <button
              key={r.id}
              type="button"
              onClick={() => setRole(r.id)}
              className={`flex flex-col items-center gap-2 p-4 rounded-2xl border-2 transition-all ${
                role === r.id 
                  ? "border-primary bg-primary/5 text-primary" 
                  : "border-slate-100 text-slate-400 hover:border-slate-200"
              }`}
            >
              {r.icon}
              <span className="text-xs font-bold uppercase tracking-wider">{r.label}</span>
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="grid md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-sm font-bold text-slate-700 ml-1">Full Name</label>
            <div className="relative">
              <User className="absolute left-4 top-3.5 text-slate-400" size={18} />
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="John Doe"
                className="w-full pl-12 pr-4 py-3.5 rounded-2xl border-2 border-slate-100 focus:border-primary focus:outline-none transition-all"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-bold text-slate-700 ml-1">Phone Number</label>
            <div className="relative">
              <Phone className="absolute left-4 top-3.5 text-slate-400" size={18} />
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="10 digit number"
                className="w-full pl-12 pr-4 py-3.5 rounded-2xl border-2 border-slate-100 focus:border-primary focus:outline-none transition-all"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-bold text-slate-700 ml-1">Password</label>
            <div className="relative">
              <Lock className="absolute left-4 top-3.5 text-slate-400" size={18} />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-12 pr-4 py-3.5 rounded-2xl border-2 border-slate-100 focus:border-primary focus:outline-none transition-all"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-bold text-slate-700 ml-1">Address / Village</label>
            <div className="relative">
              <MapPin className="absolute left-4 top-3.5 text-slate-400" size={18} />
              <input
                type="text"
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Village, Pincode"
                className="w-full pl-12 pr-4 py-3.5 rounded-2xl border-2 border-slate-100 focus:border-primary focus:outline-none transition-all"
              />
            </div>
          </div>

          <div className="md:col-span-2 space-y-4">
            <button
              type="button"
              onClick={handleGetLocation}
              disabled={gettingLocation}
              className={`w-full py-4 rounded-2xl border-2 border-dashed flex items-center justify-center gap-2 transition-all ${
                location 
                  ? "border-green-500 bg-green-50 text-green-700" 
                  : "border-primary/30 text-primary hover:bg-primary/5"
              }`}
            >
              {gettingLocation ? (
                <Loader2 className="animate-spin" />
              ) : (
                <>
                  <MapPin size={20} />
                  {location ? "Location Captured ✓" : "Capture GPS Location (Mandatory)"}
                </>
              )}
            </button>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-primary text-white py-4 rounded-2xl font-bold text-lg hover:bg-primary-light transition-all shadow-lg hover:shadow-xl flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {loading ? <Loader2 className="animate-spin" /> : <>Create Account <ArrowRight size={20} /></>}
            </button>
          </div>
        </form>

        <p className="text-center text-slate-500 font-medium">
          Already have an account?{" "}
          <Link to="/login" className="text-primary font-bold hover:underline">
            Login
          </Link>
        </p>
      </motion.div>
    </div>
  );
};

export default Register;
