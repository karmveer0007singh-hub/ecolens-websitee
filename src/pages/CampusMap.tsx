import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { db } from '../lib/firebase';
import { collection, query, onSnapshot } from 'firebase/firestore';
import { Complaint, IssueStatus } from '../types';
import { Loader2, MapPin, AlertCircle, Layers, ExternalLink } from 'lucide-react';
import { format } from 'date-fns';
import { cn } from '../lib/utils';

// Default center: M.B.M. University, Jodhpur, Rajasthan, India
const defaultCenter: [number, number] = [26.26788, 73.03263];

const STATUS_COLORS: Record<IssueStatus, string> = {
  submitted: 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300',
  under_review: 'bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400',
  assigned: 'bg-purple-50 dark:bg-purple-900/20 text-purple-700 dark:text-purple-400',
  in_progress: 'bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-400',
  resolved: 'bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400',
};

const getMarkerIcon = (complaint: Complaint) => {
  let color = '#eab308'; // yellow (default/medium)
  if (complaint.status === 'resolved') color = '#22c55e'; // green
  else if (complaint.urgency === 'high') color = '#ef4444'; // red

  return L.divIcon({
    className: 'bg-transparent border-none',
    html: `<div style="background-color: ${color}; width: 16px; height: 16px; border-radius: 50%; border: 2px solid white; box-shadow: 0 2px 4px rgba(0,0,0,0.3);"></div>`,
    iconSize: [16, 16],
    iconAnchor: [8, 8]
  });
};

function MapBounds({ complaints }: { complaints: Complaint[] }) {
  const map = useMap();
  
  useEffect(() => {
    const validLocations = complaints
      .filter(c => c.location && c.location.lat && c.location.lng)
      .map(c => [c.location.lat, c.location.lng] as [number, number]);

    if (validLocations.length > 0) {
      const bounds = L.latLngBounds(validLocations);
      if (bounds.isValid()) {
        map.fitBounds(bounds, { padding: [50, 50], maxZoom: 17 });
      }
    } else {
      map.setView(defaultCenter, 16);
    }
  }, [complaints, map]);

  return null;
}

export function CampusMap() {
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'campus' | 'issues'>('campus');

  useEffect(() => {
    const q = query(collection(db, 'complaints'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data: Complaint[] = [];
      snapshot.forEach((doc) => data.push({ id: doc.id, ...doc.data() } as Complaint));
      setComplaints(data);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  if (loading) {
    return (
      <div className="flex-1 flex justify-center items-center py-20">
        <Loader2 className="w-8 h-8 animate-spin text-emerald-500" />
      </div>
    );
  }

  const center: [number, number] = complaints.length > 0 && complaints[0].location ? 
    [complaints[0].location.lat, complaints[0].location.lng] : 
    defaultCenter;

  return (
    <div className="flex-1 max-w-7xl mx-auto px-4 py-8 w-full flex flex-col">
      <div className="mb-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">Campus Map</h1>
          <p className="text-slate-600 dark:text-slate-400">Explore M.B.M. University campus layout and live reported issue locations.</p>
        </div>

        {/* View Switcher Tabs */}
        <div className="inline-flex p-1 bg-slate-100 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 self-start md:self-auto">
          <button
            onClick={() => setActiveTab('campus')}
            className={cn(
              "flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg transition-all",
              activeTab === 'campus'
                ? "bg-white dark:bg-slate-900 text-emerald-600 dark:text-emerald-400 shadow-sm"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
            )}
          >
            <MapPin className="w-4 h-4" />
            <span>M.B.M. University Map</span>
          </button>

          <button
            onClick={() => setActiveTab('issues')}
            className={cn(
              "flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg transition-all",
              activeTab === 'issues'
                ? "bg-white dark:bg-slate-900 text-emerald-600 dark:text-emerald-400 shadow-sm"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
            )}
          >
            <AlertCircle className="w-4 h-4" />
            <span>Live Reported Issues ({complaints.length})</span>
          </button>
        </div>
      </div>

      {activeTab === 'campus' ? (
        <div className="flex-1 bg-white dark:bg-slate-900 p-2 sm:p-3 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 flex flex-col" style={{ minHeight: '550px' }}>
          <div className="mb-3 px-3 pt-2 flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
              <Layers className="w-4 h-4 text-emerald-500" />
              Official Campus Map — M.B.M. University, Jodhpur
            </span>
            <a 
              href="https://maps.google.com/?q=M.B.M.+University+Jodhpur" 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-xs font-medium text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-1"
            >
              <span>Open in Google Maps</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
          <div className="flex-1 w-full rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 relative bg-slate-100 dark:bg-slate-800">
            <iframe 
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3577.8083157223887!2d73.03263407520109!3d26.267883877037427!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x39418c5ea67269fb%3A0x93b557732516d6d1!2sM.B.M.%20University!5e0!3m2!1sen!2sin!4v1785432961655!5m2!1sen!2sin" 
              width="100%" 
              height="100%" 
              style={{ border: 0, minHeight: '500px' }} 
              allowFullScreen={true} 
              loading="lazy" 
              referrerPolicy="strict-origin-when-cross-origin"
              title="M.B.M. University Campus Map"
            />
          </div>
        </div>
      ) : (
        <div className="flex-1 bg-white dark:bg-slate-900 p-2 sm:p-3 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 relative overflow-hidden" style={{ minHeight: '550px' }}>
          <MapContainer 
            center={center} 
            zoom={16} 
            style={{ width: '100%', height: '100%', minHeight: '500px', borderRadius: '12px' }}
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            <MapBounds complaints={complaints} />
            
            {complaints.map(complaint => (
              complaint.location && complaint.location.lat && complaint.location.lng && (
                <Marker
                  key={complaint.id}
                  position={[complaint.location.lat, complaint.location.lng]}
                  icon={getMarkerIcon(complaint)}
                >
                  <Popup className="custom-popup">
                    <div className="max-w-[240px] p-0 m-0">
                      {complaint.imageUrl && (
                        <img src={complaint.imageUrl} alt={complaint.title} className="w-full h-24 object-cover rounded-md mb-2" />
                      )}
                      <div className="flex items-center gap-2 mb-2 flex-wrap">
                        <span className={cn("px-2 py-0.5 rounded text-[10px] uppercase font-bold tracking-wider", STATUS_COLORS[complaint.status])}>
                          {complaint.status.replace('_', ' ')}
                        </span>
                        <span className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">
                          {complaint.category}
                        </span>
                      </div>
                      <h3 className="font-bold text-sm text-slate-900 mb-1">{complaint.title}</h3>
                      <p className="text-xs text-slate-600 mb-2 line-clamp-2 m-0">{complaint.description}</p>
                      <div className="text-[10px] text-slate-500 pt-2 border-t border-slate-100 mt-2">
                        <div className="mb-0.5">Reported by {complaint.reporterName}</div>
                        <div>{format(complaint.createdAt, 'MMM d, yyyy')}</div>
                      </div>
                    </div>
                  </Popup>
                </Marker>
              )
            ))}
          </MapContainer>
        </div>
      )}
    </div>
  );
}

