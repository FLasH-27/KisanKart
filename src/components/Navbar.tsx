import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { Sprout, LogOut, User, ShoppingCart, LayoutDashboard, Truck, ShieldCheck } from "lucide-react";
import { motion } from "motion/react";

const Navbar: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <nav className="sticky top-0 z-50 glass border-b border-primary/10 px-4 py-3">
      <div className="container mx-auto flex justify-between items-center">
        <Link to="/" className="flex items-center gap-2 group">
          <motion.div
            whileHover={{ rotate: 15 }}
            className="bg-primary p-2 rounded-lg"
          >
            <Sprout className="text-white w-6 h-6" />
          </motion.div>
          <span className="text-2xl font-bold text-primary tracking-tight">KisanKart</span>
        </Link>

        <div className="flex items-center gap-6">
          {user ? (
            <>
              {user.role === "farmer" && (
                <Link to="/farmer" className="flex items-center gap-1 text-primary font-medium hover:text-primary-light transition-colors">
                  <LayoutDashboard size={18} />
                  <span>Dashboard</span>
                </Link>
              )}
              {user.role === "consumer" && (
                <Link to="/consumer" className="flex items-center gap-1 text-primary font-medium hover:text-primary-light transition-colors">
                  <ShoppingCart size={18} />
                  <span>Market</span>
                </Link>
              )}
              {user.role === "delivery" && (
                <Link to="/delivery" className="flex items-center gap-1 text-primary font-medium hover:text-primary-light transition-colors">
                  <Truck size={18} />
                  <span>Deliveries</span>
                </Link>
              )}
              {user.role === "admin" && (
                <Link to="/admin" className="flex items-center gap-1 text-primary font-medium hover:text-primary-light transition-colors">
                  <ShieldCheck size={18} />
                  <span>Admin</span>
                </Link>
              )}
              
              <div className="flex items-center gap-3 pl-6 border-l border-primary/20">
                <div className="flex flex-col items-end">
                  <span className="text-sm font-semibold text-slate-800">{user.name}</span>
                  <span className="text-xs text-slate-500 capitalize">{user.role}</span>
                </div>
                <button
                  onClick={handleLogout}
                  className="p-2 text-slate-400 hover:text-red-600 transition-colors"
                  title="Logout"
                >
                  <LogOut size={20} />
                </button>
              </div>
            </>
          ) : (
            <div className="flex items-center gap-4">
              <Link to="/login" className="text-primary font-medium hover:text-primary-light transition-colors">
                Login
              </Link>
              <Link
                to="/register"
                className="bg-primary text-white px-6 py-2 rounded-full font-semibold hover:bg-primary-light transition-all shadow-md hover:shadow-lg"
              >
                Get Started
              </Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
