import React from 'react';
import { Link } from 'react-router-dom';
import { Leaf, MapPin, Mail, Phone, Facebook, Twitter, Instagram, Linkedin } from 'lucide-react';

export function Footer() {
  return (
    <footer className="h-12 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between px-4 sm:px-6 lg:px-8 shrink-0 transition-colors">
      <div className="flex items-center gap-4">
        <span className="hidden sm:inline-block text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">Official University Smart Management System</span>
        <span className="hidden sm:inline-block w-1 h-1 bg-slate-300 dark:bg-slate-700 rounded-full"></span>
        <span className="text-[10px] text-slate-500 dark:text-slate-400">contact@university.edu</span>
      </div>
      <div className="flex gap-4 items-center">
        <div className="flex items-center gap-1.5">
           <div className="w-2 h-2 bg-emerald-500 dark:bg-emerald-400 rounded-full"></div>
           <span className="text-[10px] font-medium text-slate-600 dark:text-slate-300">System Operational</span>
        </div>
        <span className="hidden sm:inline-block text-[10px] text-slate-400 dark:text-slate-500">v1.4.2 Production</span>
      </div>
    </footer>
  );
}
