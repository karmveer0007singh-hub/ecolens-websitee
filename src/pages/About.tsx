import React from 'react';
import { motion } from 'motion/react';

export function About() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800 p-8 md:p-12"
      >
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-6">About EcoLens</h1>
        <div className="prose prose-slate max-w-none">
          <p className="text-lg text-slate-600 dark:text-slate-400 mb-6">
            EcoLens is a Smart Campus Issue Reporting and Management System designed to empower students, faculty, and administration to collaboratively maintain a pristine and functional university environment.
          </p>
          <h2 className="text-xl font-semibold text-slate-900 dark:text-white mb-4 mt-8">Our Mission</h2>
          <p className="text-slate-600 dark:text-slate-400 mb-6">
            To provide a transparent, efficient, and user-friendly platform where campus infrastructure issues—from broken lights to water leakage—can be reported, tracked, and resolved rapidly.
          </p>
          <h2 className="text-xl font-semibold text-slate-900 dark:text-white mb-4 mt-8">System Workflow & Architecture</h2>
          <div className="my-6 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 shadow-sm bg-slate-50 dark:bg-slate-800/50">
            <img 
              src="/src/assets/images/app_workflow_flowchart_1785592240564.jpg" 
              alt="System Workflow Flowchart" 
              className="w-full h-auto object-cover" 
              referrerPolicy="no-referrer"
            />
          </div>

          <h2 className="text-xl font-semibold text-slate-900 dark:text-white mb-4 mt-8">Who We Serve</h2>
          <ul className="list-disc pl-5 text-slate-600 dark:text-slate-400 space-y-2 mb-6">
            <li><strong>Students & Faculty:</strong> The eyes and ears of the campus, reporting issues they encounter daily.</li>
            <li><strong>Maintenance Staff:</strong> Dedicated teams receiving streamlined tasks with exact locations and photographic evidence.</li>
            <li><strong>Administration:</strong> Overseeing campus health through detailed analytics and resolving bottlenecks.</li>
          </ul>
        </div>
      </motion.div>
    </div>
  );
}
