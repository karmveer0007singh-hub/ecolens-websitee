import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Complaint, IssueCategory, IssueStatus } from '../types';
import { Search, Filter, Clock, CheckCircle2, AlertCircle, MapPin, Loader2, X } from 'lucide-react';
import { format } from 'date-fns';
import { cn } from '../lib/utils';
import { db } from '../lib/firebase';
import { collection, query, orderBy, onSnapshot, doc, updateDoc, deleteDoc } from 'firebase/firestore';
import { useAuthStore } from '../store/useAuthStore';

const STATUS_COLORS: Record<IssueStatus, string> = {
  submitted: 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700',
  under_review: 'bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400 border-blue-200 dark:border-blue-800',
  assigned: 'bg-purple-50 dark:bg-purple-900/20 text-purple-700 dark:text-purple-400 border-purple-200 dark:border-purple-800',
  in_progress: 'bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-800',
  resolved: 'bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400 border-emerald-200',
};

const CATEGORIES = [
  'All', 'Plastic Waste', 'Overflowing Dustbins', 'Water Leakage', 'Broken Street Lights',
  'Unsafe Electric Wires', 'Damaged Roads', 'Footpath Damage', 'Hostel Maintenance',
  'Classroom Maintenance', 'Toilet Maintenance', 'Parking Issues', 'Garden Maintenance',
  'Overcrowding Areas', 'Other Campus Issues'
];

export function TrackComplaints() {
  const { user } = useAuthStore();
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [loading, setLoading] = useState(true);
  
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  const [selectedComplaint, setSelectedComplaint] = useState<Complaint | null>(null);
  const [updatingStatus, setUpdatingStatus] = useState(false);

  useEffect(() => {
    const q = query(collection(db, 'complaints'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data: Complaint[] = [];
      snapshot.forEach((doc) => data.push({ id: doc.id, ...doc.data() } as Complaint));
      setComplaints(data);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const filteredComplaints = complaints.filter(c => {
    const matchesSearch = c.title.toLowerCase().includes(searchTerm.toLowerCase()) || c.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = categoryFilter === 'All' || c.category === categoryFilter;
    const matchesStatus = statusFilter === 'All' || c.status === statusFilter;
    return matchesSearch && matchesCategory && matchesStatus;
  });

  const handleStatusUpdate = async (complaintId: string, newStatus: IssueStatus) => {
    try {
      setUpdatingStatus(true);
      const complaintRef = doc(db, 'complaints', complaintId);
      
      if (newStatus === 'resolved') {
        await deleteDoc(complaintRef);
      } else {
        await updateDoc(complaintRef, {
          status: newStatus,
          updatedAt: Date.now()
        });
      }
      setSelectedComplaint(null);
    } catch (err) {
      console.error("Error updating status:", err);
      alert("Failed to update status");
    } finally {
      setUpdatingStatus(false);
    }
  };

  const isStaff = user?.role === 'maintenance' || user?.role === 'administration';

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 w-full">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">{isStaff ? 'Manage Issues' : 'Track Complaints'}</h1>
        <p className="text-slate-600 dark:text-slate-400">View and track the status of reported issues across the campus.</p>
      </div>

      <div className="bg-white dark:bg-slate-900 p-3 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 mb-8 flex flex-col md:flex-row gap-3">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
          <input 
            type="text" 
            placeholder="Search issues..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 rounded-xl text-sm border border-slate-200 dark:border-slate-700 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 bg-slate-50 dark:bg-slate-800/50"
          />
        </div>
        <div className="flex gap-3">
          <select 
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="px-4 py-2 rounded-xl text-sm border border-slate-200 dark:border-slate-700 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 bg-slate-50 dark:bg-slate-800/50 min-w-[150px]"
          >
            {CATEGORIES.map(cat => <option key={cat} value={cat}>{cat}</option>)}
          </select>
          <select 
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-4 py-2 rounded-xl text-sm border border-slate-200 dark:border-slate-700 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 bg-slate-50 dark:bg-slate-800/50 min-w-[150px]"
          >
            <option value="All">All Statuses</option>
            <option value="submitted">Submitted</option>
            <option value="under_review">Under Review</option>
            <option value="assigned">Assigned</option>
            <option value="in_progress">In Progress</option>
            <option value="resolved">Resolved</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center items-center py-20">
          <Loader2 className="w-8 h-8 text-emerald-500 animate-spin" />
        </div>
      ) : filteredComplaints.length === 0 ? (
        <div className="text-center py-20 bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800">
          <CheckCircle2 className="w-12 h-12 text-slate-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-slate-900 dark:text-white">No complaints found</h3>
          <p className="text-slate-500 dark:text-slate-400">Try adjusting your search or filters.</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredComplaints.map((complaint, i) => (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              key={complaint.id}
              onClick={() => setSelectedComplaint(complaint)}
              className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden flex flex-col hover:shadow-md transition-shadow cursor-pointer hover:ring-2 hover:ring-emerald-500 hover:border-transparent"
            >
              <div className="h-48 relative bg-slate-100 dark:bg-slate-800">
                <img 
                  src={complaint.imageUrl} 
                  alt={complaint.title}
                  className="w-full h-full object-cover"
                />
                <div className="absolute top-3 right-3">
                  <span className={cn("px-2.5 py-1 rounded-full text-xs font-semibold border capitalize shadow-sm", STATUS_COLORS[complaint.status])}>
                    {complaint.status.replace('_', ' ')}
                  </span>
                </div>
              </div>
              <div className="p-4 flex-1 flex flex-col">
                <div className="flex justify-between items-start mb-2">
                  <span className="px-2 py-0.5 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-[9px] font-bold rounded uppercase">
                    {complaint.category}
                  </span>
                  <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">
                    {format(complaint.createdAt, 'MMM d, yyyy')}
                  </span>
                </div>
                <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200 mb-2 line-clamp-1">{complaint.title}</h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 mb-4 line-clamp-2 flex-1">{complaint.description}</p>
                
                <div className="flex items-center gap-2 mt-auto pt-3 border-t border-slate-100 dark:border-slate-800">
                  <div className={cn(
                    "w-2 h-2 rounded-full",
                    complaint.status === 'resolved' ? "bg-emerald-500" :
                    complaint.status === 'in_progress' ? "bg-blue-600" :
                    complaint.status === 'assigned' ? "bg-amber-500" :
                    complaint.status === 'under_review' ? "bg-purple-500" : "bg-slate-400"
                  )}></div>
                  <span className={cn(
                    "text-[10px] font-bold uppercase",
                    complaint.status === 'resolved' ? "text-emerald-600 dark:text-emerald-400" :
                    complaint.status === 'in_progress' ? "text-blue-600" :
                    complaint.status === 'assigned' ? "text-amber-500" :
                    complaint.status === 'under_review' ? "text-purple-600" : "text-slate-500 dark:text-slate-400"
                  )}>
                    {complaint.status.replace('_', ' ')}
                  </span>
                  
                  {complaint.urgency === 'high' && (
                     <span className="ml-auto text-[9px] text-red-500 font-bold uppercase">Urgent</span>
                  )}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Staff Management Modal */}
      <AnimatePresence>
        {selectedComplaint && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white dark:bg-slate-900 rounded-2xl shadow-xl w-full max-w-lg overflow-hidden border border-slate-200 dark:border-slate-700"
            >
              <div className="p-4 border-b border-slate-200 dark:border-slate-700 flex justify-between items-center bg-slate-50 dark:bg-slate-800/50">
                <h3 className="font-bold text-lg text-slate-900 dark:text-white">{isStaff ? 'Manage Issue' : 'Issue Details'}</h3>
                <button onClick={() => setSelectedComplaint(null)} className="p-1 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg text-slate-500 transition-colors">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="p-6">
                <div className="mb-4">
                  <div className="flex items-center gap-2 mb-2">
                    <span className={cn("px-2.5 py-1 rounded-full text-[10px] font-bold uppercase", STATUS_COLORS[selectedComplaint.status])}>
                      {selectedComplaint.status.replace('_', ' ')}
                    </span>
                    <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">{selectedComplaint.category}</span>
                  </div>
                  <h4 className="text-xl font-bold text-slate-900 dark:text-white mb-2">{selectedComplaint.title}</h4>
                  {selectedComplaint.imageUrl && (
                    <div className="bg-slate-100 dark:bg-slate-800 rounded-xl mb-4 overflow-hidden flex justify-center">
                      <img 
                        src={selectedComplaint.imageUrl} 
                        alt={selectedComplaint.title} 
                        className="w-full max-h-80 object-contain"
                      />
                    </div>
                  )}
                  <p className="text-sm text-slate-600 dark:text-slate-400 mb-4">{selectedComplaint.description}</p>
                  {selectedComplaint.location?.landmark && (
                    <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 mb-4">
                      <MapPin className="w-4 h-4" />
                      <span>{selectedComplaint.location.landmark}</span>
                    </div>
                  )}
                </div>

                {isStaff && (
                  <div className="space-y-3 pt-4 border-t border-slate-200 dark:border-slate-700">
                    <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300">Update Status</label>
                    <div className="grid grid-cols-2 gap-2">
                      {['submitted', 'under_review', 'assigned', 'in_progress', 'resolved'].map((status) => (
                        <button
                          key={status}
                          onClick={() => handleStatusUpdate(selectedComplaint.id, status as IssueStatus)}
                          disabled={updatingStatus || selectedComplaint.status === status}
                          className={cn(
                            "px-3 py-2 text-xs font-bold uppercase tracking-wide rounded-lg border transition-all flex justify-center items-center",
                            selectedComplaint.status === status 
                              ? "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-400 dark:border-emerald-800" 
                              : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700 dark:hover:bg-slate-700",
                            updatingStatus && "opacity-50 cursor-not-allowed"
                          )}
                        >
                          {updatingStatus && selectedComplaint.status !== status ? <Loader2 className="w-3 h-3 mr-2 animate-spin" /> : null}
                          {status.replace('_', ' ')}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
