import React, { useState, useRef, useEffect } from 'react';
import { motion } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import { Camera, Upload, MapPin, Loader2, Image as ImageIcon, X } from 'lucide-react';
import { useAuthStore } from '../store/useAuthStore';
import { db } from '../lib/firebase';
import { collection, addDoc } from 'firebase/firestore';
import { uploadToCloudinary } from '../lib/cloudinary';

import { IssueCategory, UrgencyLevel } from '../types';

const CATEGORIES: IssueCategory[] = [
  'Plastic Waste', 'Overflowing Dustbins', 'Water Leakage', 'Broken Street Lights',
  'Unsafe Electric Wires', 'Damaged Roads', 'Footpath Damage', 'Hostel Maintenance',
  'Classroom Maintenance', 'Toilet Maintenance', 'Parking Issues', 'Garden Maintenance',
  'Overcrowding Areas', 'Other Campus Issues'
];

export function ReportIssue() {
  const { user } = useAuthStore();
  const navigate = useNavigate();
  
  useEffect(() => {
    if (user?.role === 'maintenance' || user?.role === 'administration') {
      navigate('/track');
    }
  }, [user, navigate]);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<IssueCategory>('Other Campus Issues');
  const [urgency, setUrgency] = useState<UrgencyLevel>('medium');
  
  const [image, setImage] = useState<string | null>(null);
  const [imageUploading, setImageUploading] = useState(false);
  const [isCameraActive, setIsCameraActive] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  const [location, setLocation] = useState<{lat: number, lng: number, landmark?: string} | null>(null);
  const [coordsInput, setCoordsInput] = useState('');
  const [locationLoading, setLocationLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!user) {
      navigate('/login');
    }
  }, [user, navigate]);

  const startCamera = async () => {
    setIsCameraActive(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      console.error("Error accessing camera", err);
      alert("Could not access camera.");
      setIsCameraActive(false);
    }
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
    }
    setIsCameraActive(false);
  };

  const captureImage = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        canvas.toBlob(async (blob) => {
          stopCamera();
          if (blob) {
            try {
              setImageUploading(true);
              const url = await uploadToCloudinary(blob);
              setImage(url);
            } catch (err: any) {
              alert(err.message || 'Failed to upload image to Cloudinary.');
            } finally {
              setImageUploading(false);
            }
          }
        }, 'image/jpeg', 0.8);
      }
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        return alert('Only image files are accepted.');
      }
      if (file.size > 10 * 1024 * 1024) {
        return alert('File size exceeds the 10MB limit.');
      }
      
      try {
        setImageUploading(true);
        const url = await uploadToCloudinary(file);
        setImage(url);
      } catch (err: any) {
        alert(err.message || 'Failed to upload image to Cloudinary.');
      } finally {
        setImageUploading(false);
      }
    }
  };

  const getLocation = () => {
    setLocationLoading(true);
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(async (position) => {
        const lat = position.coords.latitude;
        const lng = position.coords.longitude;
        
        try {
          const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;
          let landmark = 'Unknown Location';

          const fetchNominatim = async () => {
            try {
              const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`);
              const data = await res.json();
              if (data && data.display_name) {
                return data.display_name;
              }
            } catch (e) {
              console.error("Nominatim fetch error", e);
            }
            return 'Unknown Location';
          };

          if (apiKey && apiKey.trim() !== '' && apiKey !== 'your_api_key_here') {
            const res = await fetch(`https://maps.googleapis.com/maps/api/geocode/json?latlng=${lat},${lng}&key=${apiKey}`);
            const data = await res.json();
            if (data.results && data.results.length > 0) {
              landmark = data.results[0].formatted_address;
            } else {
              console.warn("Google Maps Geocoding failed, falling back to Nominatim", data);
              landmark = await fetchNominatim();
            }
          } else {
            // Fallback to OpenStreetMap Nominatim if no Google Maps API key is provided
            landmark = await fetchNominatim();
          }
          
          if (landmark === 'Unknown Location') {
            landmark = `Location Found (${lat.toFixed(4)}, ${lng.toFixed(4)})`;
          }
          
          setCoordsInput(`${lat.toFixed(6)}, ${lng.toFixed(6)}`);
          setLocation({ lat, lng, landmark });
        } catch (err) {
          console.error("Geocoding error", err);
          setCoordsInput(`${lat.toFixed(6)}, ${lng.toFixed(6)}`);
          setLocation({ lat, lng, landmark: `Location Found (${lat.toFixed(4)}, ${lng.toFixed(4)})` });
        } finally {
          setLocationLoading(false);
        }
      }, (err) => {
        console.error(err);
        alert("Could not get location. Please enable location services.");
        setLocationLoading(false);
      }, { timeout: 10000, maximumAge: 0 });
    } else {
      alert("Geolocation is not supported by this browser.");
      setLocationLoading(false);
    }
  };

  const parseCoordinates = (text: string) => {
    if (!text || !text.trim()) return null;

    // Match lat, lng numbers from text or Google Maps URLs (e.g. 26.2678, 73.0326 or @26.26788,73.03263)
    const regex = /(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)/;
    const match = text.match(regex);
    if (match) {
      const lat = parseFloat(match[1]);
      const lng = parseFloat(match[2]);
      if (!isNaN(lat) && !isNaN(lng) && lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180) {
        return {
          lat,
          lng,
          landmark: `Pasted Location (${lat.toFixed(4)}, ${lng.toFixed(4)})`
        };
      }
    }

    // Fallback: If text is provided (e.g., landmark or place name), default to MBM University campus coords with landmark text
    return {
      lat: 26.26788,
      lng: 73.03263,
      landmark: text.trim()
    };
  };

  const handleCoordsChange = (val: string) => {
    setCoordsInput(val);
    const parsed = parseCoordinates(val);
    setLocation(parsed);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!image) return alert("Please provide an image of the issue.");

    let finalLocation = location;
    if (!finalLocation && coordsInput.trim()) {
      finalLocation = parseCoordinates(coordsInput);
    }

    if (!finalLocation || (finalLocation.lat === 0 && finalLocation.lng === 0)) {
      return alert("Please fetch your current location or paste coordinates/landmark.");
    }
    if (!user) return alert("You must be logged in.");

    setSubmitting(true);
    try {
      const complaintData = {
        title,
        description,
        category,
        urgency,
        location: finalLocation,
        imageUrl: image,
        reporterId: user.uid,
        reporterName: user.name,
        status: 'submitted',
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };

      await addDoc(collection(db, 'complaints'), complaintData);
      alert("Complaint submitted successfully!");
      navigate('/track');
    } catch (err) {
      console.error(err);
      alert("Failed to submit complaint.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-8 w-full">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Report an Issue</h1>
        <p className="text-slate-600 dark:text-slate-400">Help us maintain the campus by reporting problems you encounter.</p>
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 p-6 md:p-8"
      >
        <form onSubmit={handleSubmit} className="space-y-8">
          
          {/* Image Section */}
          <div>
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">1. Photo Evidence</h3>
            
            {!image && !isCameraActive && !imageUploading && (
              <div className="grid grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={startCamera}
                  className="flex flex-col items-center justify-center p-8 border-2 border-dashed border-emerald-300 rounded-xl bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-100 transition-colors"
                >
                  <Camera className="w-8 h-8 mb-2" />
                  <span className="font-medium">Take Photo</span>
                </button>
                
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="flex flex-col items-center justify-center p-8 border-2 border-dashed border-blue-300 rounded-xl bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400 hover:bg-blue-100 transition-colors"
                >
                  <Upload className="w-8 h-8 mb-2" />
                  <span className="font-medium">Upload File</span>
                </button>
                <input 
                  type="file" 
                  accept="image/*" 
                  className="hidden" 
                  ref={fileInputRef}
                  onChange={handleFileUpload}
                  disabled={imageUploading}
                />
              </div>
            )}

            {imageUploading && (
              <div className="flex flex-col items-center justify-center p-8 border-2 border-dashed border-slate-300 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-500 dark:text-slate-400">
                <Loader2 className="w-8 h-8 mb-4 animate-spin text-emerald-500" />
                <span className="font-medium">Uploading image to Cloudinary...</span>
              </div>
            )}

            {isCameraActive && !imageUploading && (
              <div className="relative rounded-xl overflow-hidden bg-black aspect-video flex flex-col">
                <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover" />
                <div className="absolute bottom-4 left-0 right-0 flex justify-center space-x-4">
                  <button type="button" onClick={captureImage} className="bg-emerald-600 text-white px-6 py-2 rounded-full font-medium shadow-lg hover:bg-emerald-700">Capture</button>
                  <button type="button" onClick={stopCamera} className="bg-slate-800/80 text-white px-6 py-2 rounded-full font-medium shadow-lg hover:bg-slate-900/80">Cancel</button>
                </div>
              </div>
            )}

            {image && (
              <div className="relative rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 inline-block">
                <img src={image} alt="Preview" className="max-h-64 object-contain" />
                <button 
                  type="button" 
                  onClick={() => setImage(null)}
                  className="absolute top-2 right-2 bg-slate-900/60 text-white p-1.5 rounded-full hover:bg-red-600 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}
            <canvas ref={canvasRef} className="hidden" />
          </div>

          <hr className="border-slate-100 dark:border-slate-800" />

          {/* Details Section */}
          <div>
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">2. Issue Details</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1 uppercase tracking-wider">Category</label>
                <select 
                  value={category}
                  onChange={(e) => setCategory(e.target.value as IssueCategory)}
                  className="w-full px-4 py-2.5 rounded-xl text-sm border border-slate-200 dark:border-slate-700 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 bg-slate-50 dark:bg-slate-800/50 transition-colors"
                >
                  {CATEGORIES.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>
              
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1 uppercase tracking-wider">Title</label>
                <input 
                  type="text" 
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="E.g., Broken street light near Library"
                  className="w-full px-4 py-2.5 rounded-xl text-sm border border-slate-200 dark:border-slate-700 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 bg-slate-50 dark:bg-slate-800/50 transition-colors"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1 uppercase tracking-wider">Description</label>
                <textarea 
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={4}
                  placeholder="Provide any additional details that might help..."
                  className="w-full px-4 py-2.5 rounded-xl text-sm border border-slate-200 dark:border-slate-700 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 resize-none bg-slate-50 dark:bg-slate-800/50 transition-colors"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-2 uppercase tracking-wider">Urgency Level</label>
                <div className="flex gap-4">
                  {(['low', 'medium', 'high'] as UrgencyLevel[]).map(level => (
                    <label key={level} className="flex items-center gap-2 cursor-pointer bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 px-4 py-2 rounded-xl hover:bg-slate-100 dark:bg-slate-800 transition-colors">
                      <input 
                        type="radio" 
                        name="urgency" 
                        value={level}
                        checked={urgency === level}
                        onChange={() => setUrgency(level)}
                        className="text-emerald-600 dark:text-emerald-400 focus:ring-emerald-500 w-4 h-4" 
                      />
                      <span className="capitalize text-sm font-medium text-slate-700 dark:text-slate-300">{level}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <hr className="border-slate-100 dark:border-slate-800" />

          {/* Location Section */}
          <div>
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">3. Location</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1 uppercase tracking-wider">Nearby Location / Landmark</label>
                <input 
                  type="text" 
                  value={location?.landmark || ''}
                  onChange={(e) => setLocation(prev => prev ? { ...prev, landmark: e.target.value } : { lat: 0, lng: 0, landmark: e.target.value })}
                  placeholder="E.g., Near Main Gate, Next to Library..."
                  className="w-full px-4 py-2.5 rounded-xl text-sm border border-slate-200 dark:border-slate-700 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 bg-slate-50 dark:bg-slate-800/50 transition-colors"
                />
              </div>
              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">GPS Coordinates</label>
                  <span className="text-xs text-slate-500">Auto-fetch or paste `lat, lng`</span>
                </div>
                <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                  <button 
                    type="button"
                    onClick={getLocation}
                    disabled={locationLoading}
                    className="flex items-center justify-center gap-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-800 dark:text-slate-200 px-4 py-2.5 rounded-xl font-medium transition-colors disabled:opacity-50 shrink-0"
                  >
                    {locationLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <MapPin className="w-5 h-5" />}
                    <span>Fetch My Location</span>
                  </button>

                  <input
                    type="text"
                    value={coordsInput}
                    onChange={(e) => handleCoordsChange(e.target.value)}
                    placeholder="Or paste coordinates / Google Maps link (e.g. 26.2678, 73.0326)"
                    className="flex-1 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 px-4 py-2.5 rounded-xl text-sm text-slate-900 dark:text-white font-mono focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-colors"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="pt-6">
            <button
              type="submit"
              disabled={submitting || !image || (!location && !coordsInput.trim())}
              className="w-full flex justify-center items-center space-x-2 py-3 px-4 rounded-lg shadow-sm text-lg font-bold text-white bg-emerald-600 hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>Submitting...</span>
                </>
              ) : (
                <span>Submit Complaint</span>
              )}
            </button>
          </div>

        </form>
      </motion.div>
    </div>
  );
}
