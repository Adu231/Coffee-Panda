import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  MapPin,
  Navigation,
  Crosshair,
  Search,
  Check,
  Building,
  Home,
  Briefcase,
  AlertCircle,
  X,
  Compass,
} from 'lucide-react';
import { DeliveryLocation } from '../../types';

interface LocationPickerModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentLocation: DeliveryLocation;
  onConfirm: (location: DeliveryLocation) => void;
}

interface PresetLandmark {
  name: string;
  address: string;
  landmark: string;
  city: string;
  lat: number;
  lng: number;
  x: number; // percentage on map canvas
  y: number;
}

const PRESET_LANDMARKS: PresetLandmark[] = [
  {
    name: 'Koramangala 4th Block (Near Cafe)',
    address: 'Flat 402, Green Meadows, 5th Main Road, 4th Block',
    landmark: 'Near Wipro Park & BDA Complex',
    city: 'Bengaluru',
    lat: 12.9352,
    lng: 77.6245,
    x: 45,
    y: 50,
  },
  {
    name: 'Indiranagar 100ft Road',
    address: 'Desk 12B, WeWork Salarpuria Tower, 100 Feet Rd',
    landmark: 'Opposite Metro Pillar 84',
    city: 'Bengaluru',
    lat: 12.9784,
    lng: 77.6408,
    x: 75,
    y: 25,
  },
  {
    name: 'HSR Layout Sector 1',
    address: 'Villa 18, 27th Main, Sector 1, HSR Layout',
    landmark: 'Behind Agara Lake Walkway',
    city: 'Bengaluru',
    lat: 12.9121,
    lng: 77.6446,
    x: 65,
    y: 80,
  },
  {
    name: 'MG Road Metro Boulevard',
    address: 'Suite 304, Prestige Meridian, MG Road',
    landmark: 'Near Trinity Metro Station',
    city: 'Bengaluru',
    lat: 12.9738,
    lng: 77.6119,
    x: 25,
    y: 35,
  },
];

export const LocationPickerModal: React.FC<LocationPickerModalProps> = ({
  isOpen,
  onClose,
  currentLocation,
  onConfirm,
}) => {
  const [pinPos, setPinPos] = useState({ x: 45, y: 50 });
  const [isGpsLocating, setIsGpsLocating] = useState(false);
  const [addressText, setAddressText] = useState(currentLocation.address);
  const [landmarkText, setLandmarkText] = useState(currentLocation.landmark || '');
  const [addressType, setAddressType] = useState<'Home' | 'Work' | 'Other'>(currentLocation.type || 'Home');
  const [coords, setCoords] = useState({ lat: currentLocation.latitude, lng: currentLocation.longitude });
  const [searchQuery, setSearchQuery] = useState('');
  const [showNotification, setShowNotification] = useState<string | null>(null);

  const mapContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      setAddressText(currentLocation.address);
      setLandmarkText(currentLocation.landmark || '');
      setCoords({ lat: currentLocation.latitude, lng: currentLocation.longitude });
    }
  }, [isOpen, currentLocation]);

  const handleMapClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!mapContainerRef.current) return;
    const rect = mapContainerRef.current.getBoundingClientRect();
    const x = Math.max(10, Math.min(90, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.max(10, Math.min(90, ((e.clientY - rect.top) / rect.height) * 100));

    setPinPos({ x, y });

    // Derive approximate lat/lng from map position
    const approxLat = Number((12.92 + (100 - y) * 0.0008).toFixed(4));
    const approxLng = Number((77.60 + x * 0.0007).toFixed(4));
    setCoords({ lat: approxLat, lng: approxLng });

    // Update address with pin position info
    setAddressText(`Street Block ${Math.round(x)}, 80ft Road, Sector ${Math.round(y / 10)}`);
    setLandmarkText(`Adjusted Pin Location (Lat: ${approxLat}, Lng: ${approxLng})`);
  };

  const handleUseCurrentGps = () => {
    setIsGpsLocating(true);
    setShowNotification('Acquiring high-accuracy GPS fix...');

    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const lat = Number(pos.coords.latitude.toFixed(4));
          const lng = Number(pos.coords.longitude.toFixed(4));
          setCoords({ lat, lng });
          setPinPos({ x: 50, y: 48 });
          setAddressText(`Current GPS Location: ${lat}°N, ${lng}°E`);
          setLandmarkText('Verified via Device Sensor (±10m)');
          setIsGpsLocating(false);
          setShowNotification('GPS Location acquired successfully!');
          setTimeout(() => setShowNotification(null), 3000);
        },
        () => {
          // Fallback simulation if denied or in iframe
          setTimeout(() => {
            setCoords({ lat: 12.9352, lng: 77.6245 });
            setPinPos({ x: 45, y: 50 });
            setAddressText('Flat 402, Green Meadows, 5th Main Road, 4th Block, Koramangala');
            setLandmarkText('Near Wipro Park & BDA Complex (Simulated)');
            setIsGpsLocating(false);
            setShowNotification('Current location simulated (Koramangala Cafe Zone)');
            setTimeout(() => setShowNotification(null), 3000);
          }, 800);
        },
        { timeout: 4000 }
      );
    } else {
      setTimeout(() => {
        setCoords({ lat: 12.9352, lng: 77.6245 });
        setPinPos({ x: 45, y: 50 });
        setIsGpsLocating(false);
        setShowNotification('Current location set to Koramangala');
        setTimeout(() => setShowNotification(null), 3000);
      }, 600);
    }
  };

  const selectLandmark = (item: PresetLandmark) => {
    setPinPos({ x: item.x, y: item.y });
    setCoords({ lat: item.lat, lng: item.lng });
    setAddressText(item.address);
    setLandmarkText(item.landmark);
    setShowNotification(`Pinned to ${item.name}`);
    setTimeout(() => setShowNotification(null), 2500);
  };

  const handleSave = () => {
    if (!addressText.trim()) return;
    onConfirm({
      address: addressText,
      landmark: landmarkText,
      city: 'Bengaluru',
      latitude: coords.lat,
      longitude: coords.lng,
      type: addressType,
    });
    onClose();
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-xs p-0 sm:p-4">
        <motion.div
          initial={{ opacity: 0, y: 100 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 100 }}
          transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          className="w-full max-w-md bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl flex flex-col max-h-[92vh] overflow-hidden"
          id="location-picker-modal"
        >
          {/* Header */}
          <div className="flex items-center justify-between px-5 py-4 border-b border-neutral-100">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-amber-50 flex items-center justify-center text-amber-700">
                <MapPin className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-base font-bold text-neutral-900 leading-tight">Delivery Location</h3>
                <p className="text-xs text-neutral-500">Tap on map or drag pin to your doorstep</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-neutral-100 text-neutral-600 flex items-center justify-center hover:bg-neutral-200"
              id="close-location-modal-btn"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Quick Search */}
          <div className="px-5 py-2.5 bg-neutral-50 border-b border-neutral-100">
            <div className="relative flex items-center">
              <Search className="absolute left-3 w-4 h-4 text-neutral-400" />
              <input
                type="text"
                placeholder="Search area, landmark or street..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2 text-xs bg-white rounded-xl border border-neutral-200 focus:outline-hidden focus:border-amber-600"
                id="search-landmark-input"
              />
            </div>

            {/* Landmark Quick Chips */}
            <div className="flex items-center gap-1.5 overflow-x-auto py-2 scrollbar-none">
              {PRESET_LANDMARKS.filter((l) =>
                l.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                l.address.toLowerCase().includes(searchQuery.toLowerCase())
              ).map((landmark, idx) => (
                <button
                  key={idx}
                  onClick={() => selectLandmark(landmark)}
                  className="flex-shrink-0 text-[11px] font-medium px-2.5 py-1 bg-white border border-neutral-200 rounded-full text-neutral-700 hover:border-amber-600 hover:text-amber-700 transition-colors flex items-center gap-1"
                >
                  <Building className="w-3 h-3 text-neutral-400" />
                  {landmark.name.split('(')[0]}
                </button>
              ))}
            </div>
          </div>

          {/* Realistic Map Canvas Simulation */}
          <div className="relative h-64 w-full bg-stone-100 overflow-hidden cursor-crosshair select-none" ref={mapContainerRef} onClick={handleMapClick}>
            {/* Map vector grid styling */}
            <svg className="absolute inset-0 w-full h-full opacity-70 pointer-events-none" xmlns="http://www.w3.org/2000/svg">
              <defs>
                <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                  <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#E5E7EB" strokeWidth="1" />
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill="url(#grid)" />
              {/* Map roads */}
              <path d="M 0 80 Q 150 120 400 90" stroke="#CBD5E1" strokeWidth="14" fill="none" />
              <path d="M 120 0 L 140 300" stroke="#CBD5E1" strokeWidth="10" fill="none" />
              <path d="M 0 200 L 400 180" stroke="#FDE68A" strokeWidth="8" fill="none" />
              <path d="M 280 0 L 260 300" stroke="#CBD5E1" strokeWidth="12" fill="none" />
              {/* Green parks */}
              <rect x="30" y="20" width="70" height="45" rx="10" fill="#DCFCE7" opacity="0.8" />
              <text x="40" y="45" fontSize="9" fill="#166534" fontWeight="bold">Wipro Park</text>
              <rect x="290" y="190" width="80" height="55" rx="10" fill="#DCFCE7" opacity="0.8" />
              <text x="305" y="220" fontSize="9" fill="#166534" fontWeight="bold">BDA Park</text>
              {/* Cafe Location Indicator */}
              <circle cx="140" cy="110" r="16" fill="#FEF3C7" stroke="#D97706" strokeWidth="2" />
              <text x="140" y="114" fontSize="8" fill="#92400E" fontWeight="bold" textAnchor="middle">☕ PANDA</text>
            </svg>

            {/* Interactive Draggable Pin */}
            <motion.div
              style={{ left: `${pinPos.x}%`, top: `${pinPos.y}%` }}
              className="absolute -translate-x-1/2 -translate-y-full pointer-events-none z-20 flex flex-col items-center"
              animate={{ scale: [1, 1.1, 1], y: [0, -3, 0] }}
              transition={{ repeat: Infinity, duration: 2.5 }}
            >
              <div className="bg-neutral-900 text-white text-[10px] font-semibold px-2 py-0.5 rounded-md shadow-md mb-1 whitespace-nowrap flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                Delivery Point
              </div>
              <div className="relative">
                <MapPin className="w-9 h-9 text-amber-600 fill-amber-600 filter drop-shadow-md" />
                <div className="w-2.5 h-2.5 bg-white rounded-full absolute top-2 left-[13px]"></div>
              </div>
              {/* Pin shadow circle */}
              <div className="w-3 h-1.5 bg-neutral-900/30 rounded-full blur-[1px] -mt-1"></div>
            </motion.div>

            {/* Radar / Accuracy Circle under pin */}
            <div
              style={{ left: `${pinPos.x}%`, top: `${pinPos.y}%` }}
              className="absolute -translate-x-1/2 -translate-y-1/2 w-20 h-20 rounded-full bg-amber-500/15 border border-amber-500/30 pointer-events-none animate-pulse"
            ></div>

            {/* Floating Controls on Map */}
            <div className="absolute top-3 right-3 flex flex-col gap-2 z-10">
              <button
                onClick={handleUseCurrentGps}
                disabled={isGpsLocating}
                className="bg-white text-neutral-800 p-2.5 rounded-full shadow-lg border border-neutral-200 hover:bg-neutral-50 active:scale-95 transition-all flex items-center justify-center text-xs font-semibold"
                id="use-current-gps-btn"
                title="Use Current Location"
              >
                {isGpsLocating ? (
                  <div className="w-5 h-5 border-2 border-amber-600 border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  <Crosshair className="w-5 h-5 text-amber-600" />
                )}
              </button>
            </div>

            {/* Map Instruction Pill */}
            <div className="absolute bottom-2 left-3 right-3 bg-white/90 backdrop-blur-xs px-3 py-1.5 rounded-xl text-[11px] text-neutral-600 shadow-sm border border-neutral-200 flex items-center justify-between pointer-events-none">
              <span className="flex items-center gap-1 font-medium text-neutral-800">
                <Compass className="w-3.5 h-3.5 text-amber-600" />
                {coords.lat.toFixed(4)}°N, {coords.lng.toFixed(4)}°E
              </span>
              <span className="text-amber-700 font-semibold">Tap anywhere to relocate</span>
            </div>

            {/* Toast notification overlay */}
            <AnimatePresence>
              {showNotification && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="absolute top-3 left-3 bg-neutral-900/90 text-white text-xs px-3 py-1.5 rounded-lg shadow-lg"
                >
                  {showNotification}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Address Details Form */}
          <div className="p-5 overflow-y-auto space-y-3.5 flex-1">
            {/* Address Tag Selector */}
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-neutral-600">Save Address As:</span>
              <div className="flex gap-2">
                {[
                  { type: 'Home', icon: Home },
                  { type: 'Work', icon: Briefcase },
                  { type: 'Other', icon: Building },
                ].map(({ type, icon: Icon }) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setAddressType(type as 'Home' | 'Work' | 'Other')}
                    className={`flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold border transition-all ${
                      addressType === type
                        ? 'bg-amber-600 text-white border-amber-600 shadow-xs'
                        : 'bg-neutral-50 text-neutral-600 border-neutral-200 hover:bg-neutral-100'
                    }`}
                  >
                    <Icon className="w-3 h-3" />
                    {type}
                  </button>
                ))}
              </div>
            </div>

            {/* Complete Address Input */}
            <div>
              <label className="block text-xs font-semibold text-neutral-700 mb-1">
                Complete House / Flat / Street Address *
              </label>
              <textarea
                rows={2}
                value={addressText}
                onChange={(e) => setAddressText(e.target.value)}
                placeholder="e.g. Flat 402, Green Meadows, 5th Main Road, 4th Block"
                className="w-full p-2.5 text-xs bg-neutral-50 rounded-xl border border-neutral-200 focus:outline-hidden focus:border-amber-600 focus:bg-white resize-none"
                id="address-textarea-input"
              />
            </div>

            {/* Landmark Input */}
            <div>
              <label className="block text-xs font-semibold text-neutral-700 mb-1">
                Nearby Landmark (Optional)
              </label>
              <input
                type="text"
                value={landmarkText}
                onChange={(e) => setLandmarkText(e.target.value)}
                placeholder="e.g. Near Wipro Park or opposite Metro pillar"
                className="w-full p-2.5 text-xs bg-neutral-50 rounded-xl border border-neutral-200 focus:outline-hidden focus:border-amber-600 focus:bg-white"
                id="landmark-input"
              />
            </div>

            {/* City & Delivery Radius Note */}
            <div className="flex items-center justify-between text-[11px] text-neutral-500 bg-amber-50/70 p-2.5 rounded-xl border border-amber-100">
              <span className="flex items-center gap-1 font-medium text-amber-900">
                <Navigation className="w-3.5 h-3.5 text-amber-600" />
                Bengaluru • 2.4 km from Coffee Panda Kitchen
              </span>
              <span className="text-emerald-700 font-semibold">Standard Delivery (30-35 mins)</span>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="p-4 bg-white border-t border-neutral-100 flex items-center gap-3">
            <button
              onClick={onClose}
              className="flex-1 py-3 border border-neutral-300 text-neutral-700 text-sm font-semibold rounded-xl hover:bg-neutral-50 transition-colors"
              id="cancel-location-btn"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              disabled={!addressText.trim()}
              className="flex-2 py-3 bg-amber-600 hover:bg-amber-700 disabled:opacity-50 text-white text-sm font-bold rounded-xl shadow-md transition-all flex items-center justify-center gap-2 active:scale-98"
              id="confirm-location-btn"
            >
              <Check className="w-4 h-4" />
              Confirm Delivery Location
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
