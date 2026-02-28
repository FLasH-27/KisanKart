import React from "react";
import { Link } from "react-router-dom";
import { motion } from "motion/react";
import { Sprout, ShoppingBag, Truck, ShieldCheck, ArrowRight, Star, MapPin, Clock } from "lucide-react";

const Home: React.FC = () => {
  return (
    <div className="space-y-24 pb-24">
      {/* Hero Section */}
      <section className="relative h-[80vh] flex items-center justify-center overflow-hidden rounded-3xl bg-primary/5">
        <div className="absolute inset-0 z-0">
          <img
            src="https://images.unsplash.com/photo-1500382017468-9049fed747ef?ixlib=rb-4.0.3&auto=format&fit=crop&w=2000&q=80"
            alt="Farm background"
            className="w-full h-full object-cover opacity-20"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-background to-transparent" />
        </div>

        <div className="relative z-10 text-center max-w-4xl px-4 space-y-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <h1 className="text-6xl md:text-8xl font-black text-primary tracking-tighter leading-none">
              FRESH FROM <br />
              <span className="text-accent">FARM TO FORK</span>
            </h1>
          </motion.div>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-xl text-slate-600 font-medium max-w-2xl mx-auto"
          >
            KisanKart connects you directly with local farmers. Get fresh, 
            pesticide-free produce delivered within 24 hours of harvest.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="flex flex-wrap justify-center gap-4"
          >
            <Link
              to="/register"
              className="bg-primary text-white px-10 py-4 rounded-full text-lg font-bold hover:bg-primary-light transition-all shadow-xl hover:shadow-2xl flex items-center gap-2"
            >
              Start Shopping <ArrowRight size={20} />
            </Link>
            <Link
              to="/register?role=farmer"
              className="bg-white text-primary border-2 border-primary px-10 py-4 rounded-full text-lg font-bold hover:bg-primary/5 transition-all"
            >
              Sell Your Produce
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="grid md:grid-cols-3 gap-8">
        {[
          {
            icon: <MapPin className="text-primary" size={32} />,
            title: "Hyperlocal Sourcing",
            desc: "We only show farms within 10km of your location to ensure maximum freshness and minimum carbon footprint."
          },
          {
            icon: <Clock className="text-primary" size={32} />,
            title: "24h Harvest Cycle",
            desc: "Produce listed today is harvested tomorrow morning and delivered to you by evening. Guaranteed fresh."
          },
          {
            icon: <ShieldCheck className="text-primary" size={32} />,
            title: "Fair Pricing",
            desc: "Farmers set their own prices. No middlemen. You pay what the farmer deserves and a small delivery fee."
          }
        ].map((feature, i) => (
          <motion.div
            key={i}
            whileHover={{ scale: 1.02 }}
            className="p-8 rounded-3xl glass border-primary/10 space-y-4"
          >
            <div className="bg-primary/10 w-16 h-16 rounded-2xl flex items-center justify-center">
              {feature.icon}
            </div>
            <h3 className="text-2xl font-bold text-slate-800 tracking-tight">{feature.title}</h3>
            <p className="text-slate-600 leading-relaxed">{feature.desc}</p>
          </motion.div>
        ))}
      </section>

      {/* Roles Section */}
      <section className="space-y-12">
        <div className="text-center space-y-4">
          <h2 className="text-4xl font-black text-primary tracking-tight">WHO ARE YOU?</h2>
          <p className="text-slate-500 font-medium">Join our growing ecosystem as a partner or consumer.</p>
        </div>

        <div className="grid md:grid-cols-4 gap-6">
          {[
            { role: "Farmer", icon: <Sprout />, color: "bg-green-600", desc: "List produce, manage orders, and grow your business." },
            { role: "Consumer", icon: <ShoppingBag />, color: "bg-blue-600", desc: "Buy fresh, local, and healthy food for your family." },
            { role: "Delivery", icon: <Truck />, color: "bg-orange-600", desc: "Earn by delivering fresh produce in your neighborhood." },
            { role: "Admin", icon: <ShieldCheck />, color: "bg-slate-800", desc: "Manage the platform and ensure smooth operations." }
          ].map((item, i) => (
            <Link
              key={i}
              to={`/register?role=${item.role.toLowerCase()}`}
              className="group p-6 rounded-3xl bg-white border border-slate-100 shadow-sm hover:shadow-xl transition-all space-y-4 text-center"
            >
              <div className={`${item.color} text-white w-12 h-12 rounded-xl flex items-center justify-center mx-auto group-hover:scale-110 transition-transform`}>
                {item.icon}
              </div>
              <h4 className="text-xl font-bold text-slate-800">{item.role}</h4>
              <p className="text-sm text-slate-500">{item.desc}</p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
};

export default Home;
