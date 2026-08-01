import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import { AlertTriangle, Map, BarChart3, ShieldCheck, ArrowRight } from 'lucide-react';
import { db } from '../lib/firebase';
import { collection, onSnapshot, query } from 'firebase/firestore';

export function Home() {
  const [stats, setStats] = useState({
    active: 0,
    resolved: 0,
    pending: 0,
  });

  useEffect(() => {
    const q = query(collection(db, 'complaints'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      let active = 0;
      let resolved = 0;
      let pending = 0;

      snapshot.forEach((doc) => {
        const status = doc.data().status;
        if (status === 'resolved') {
          resolved++;
        } else if (status === 'submitted') {
          pending++;
        } else {
          active++;
        }
      });

      setStats({ active, resolved, pending });
    });

    return () => unsubscribe();
  }, []);

  return (
    <div className="flex-1 flex flex-col gap-6 p-6 overflow-hidden max-w-7xl mx-auto w-full">
      {/* Hero & Stats Summary */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 shrink-0 mt-4">
        <motion.div 
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className="col-span-1 md:col-span-7 bg-slate-900 rounded-2xl p-8 text-white relative overflow-hidden"
        >
          <div className="relative z-10">
            <h1 className="text-3xl md:text-4xl font-extrabold leading-tight mb-2">
              Together We Build a Cleaner,<br/>Safer and Smarter Campus
            </h1>
            <p className="text-slate-300 text-sm mb-6 max-w-md">
              Report campus problems instantly and help improve your university environment through transparency and rapid resolution.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link 
                to="/report"
                className="px-6 py-2.5 bg-emerald-600 text-white rounded-xl font-semibold text-sm hover:bg-emerald-700 transition-colors flex items-center gap-2 shadow-sm"
              >
                <AlertTriangle className="w-4 h-4" />
                Report New Issue
              </Link>
              <Link 
                to="/track"
                className="px-6 py-2.5 bg-white dark:bg-slate-900/10 backdrop-blur-md text-white border border-white/20 rounded-xl font-semibold text-sm hover:bg-white dark:bg-slate-900/20 transition-colors"
              >
                View Complaints
              </Link>
            </div>
          </div>
          {/* Decorative Abstract Shapes */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-600/20 blur-[80px] rounded-full translate-x-1/2 -translate-y-1/2"></div>
          <div className="absolute bottom-0 right-10 w-32 h-32 bg-blue-600/20 blur-[40px] rounded-full"></div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1 }}
          className="col-span-1 md:col-span-5 grid grid-cols-3 gap-4"
        >
          <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm flex flex-col justify-center">
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Total Active</p>
            <h3 className="text-3xl font-bold text-slate-800 dark:text-slate-200">{stats.active}</h3>
            <p className="mt-2 text-xs text-slate-400">In Progress</p>
          </div>
          <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm flex flex-col justify-center">
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Resolved</p>
            <h3 className="text-3xl font-bold text-emerald-600 dark:text-emerald-400">{stats.resolved}</h3>
            <p className="mt-2 text-xs text-slate-400">Across all sectors</p>
          </div>
          <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm flex flex-col justify-center">
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Pending</p>
            <h3 className="text-3xl font-bold text-red-500">{stats.pending}</h3>
            <p className="mt-2 text-xs text-slate-400">Recently submitted</p>
          </div>
        </motion.div>
      </div>

      {/* Features Section */}
      <div className="py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-4">How EcoLens Works</h2>
            <p className="text-lg text-slate-600 dark:text-slate-400 max-w-2xl mx-auto">
              A streamlined process to ensure every campus issue is documented, tracked, and resolved efficiently.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: AlertTriangle,
                title: "Report Issues Instantly",
                description: "Spot a problem? Snap a photo, add details, and submit it directly to the relevant department with exact GPS coordinates.",
                color: "text-emerald-600 dark:text-emerald-400",
                bg: "bg-emerald-50 dark:bg-emerald-900/20"
              },
              {
                icon: Map,
                title: "Track & Map Progress",
                description: "Follow the status of your complaints and view all campus issues on an interactive live map.",
                color: "text-blue-600",
                bg: "bg-blue-50 dark:bg-blue-900/20"
              },
              {
                icon: ShieldCheck,
                title: "Swift Resolution",
                description: "Maintenance staff receives assigned tasks instantly, allowing for quick action and verified before-and-after tracking.",
                color: "text-amber-600",
                bg: "bg-amber-50 dark:bg-amber-900/20"
              }
            ].map((feature, index) => (
              <motion.div 
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="bg-white dark:bg-slate-900 p-8 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800 hover:shadow-md transition-shadow text-center"
              >
                <div className={`w-16 h-16 mx-auto rounded-2xl ${feature.bg} flex items-center justify-center mb-6`}>
                  <feature.icon className={`w-8 h-8 ${feature.color}`} />
                </div>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-3">{feature.title}</h3>
                <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                  {feature.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
