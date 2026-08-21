import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  MapPin,
  Navigation,
  CheckCircle2,
  AlertTriangle,
  X,
  Building,
  Compass,
  FileText,
  Search,
  Check,
  ChevronLeft,
} from 'lucide-react';
import { DeliveryLocation } from '../../types';
import { useCafe } from '../../context/CafeContext';
import { calculateDistanceKm } from '../../utils/distance';

interface LocationPickerModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentLocation: DeliveryLocation;
  onConfirm: (location: DeliveryLocation) => void;
}

export const LocationPickerModal: React.FC<LocationPickerModalProps> = ({
  isOpen,
  onClose,
  currentLocation,
  onConfirm,
}) => {
  const { cafeSettings } = useCafe();

  // Step state: 'SELECT' | 'PREVIEW'
  const [step, setStep] = useState<'SELECT' | 'PREVIEW'>('SELECT');
  const [activeTab, setActiveTab] = useState<'GPS' | 'MANUAL'>('GPS');

  // GPS state
  const [isLocating, setIsLocating] = useState(false);
  const [gpsError, setGpsError] = useState<string | null>(null);

  // Manual Form Fields
  const [manualForm, setManualForm] = useState({
    building: '',
    street: '',
    area: '',
    landmark: '',
    pinCode: '413501',
    deliveryInstructions: '',
  });
  const [isGeocoding, setIsGeocoding] = useState(false);

  // Draft Selected Location for Preview
  const [draftLocation, setDraftLocation] = useState<DeliveryLocation>(currentLocation);
  const [distanceKm, setDistanceKm] = useState<number>(0);

  useEffect(() => {
    if (isOpen) {
      setDraftLocation(currentLocation);
      setStep('SELECT');
      setGpsError(null);
    }
  }, [isOpen, currentLocation]);

  // Recalculate distance whenever draftLocation or cafeSettings change
  useEffect(() => {
    if (draftLocation && cafeSettings) {
      const dist = calculateDistanceKm(
        cafeSettings.latitude || 18.1861,
        cafeSettings.longitude || 76.0416,
        draftLocation.latitude,
        draftLocation.longitude
      );
      setDistanceKm(dist);
    }
  }, [draftLocation, cafeSettings]);

  // -------------------------------------------------------------
  // 1. USE CURRENT LOCATION (Real Device GPS + Reverse Geocode)
  // -------------------------------------------------------------
  const handleUseCurrentLocation = () => {
    setIsLocating(true);
    setGpsError(null);

    if (!navigator.geolocation) {
      setGpsError('Geolocation is not supported by your browser.');
      setIsLocating(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const lat = Number(position.coords.latitude.toFixed(5));
        const lng = Number(position.coords.longitude.toFixed(5));

        let formattedAddress = `GPS Location: ${lat}°N, ${lng}°E, Dharashiv`;

        // Reverse geocode via OpenStreetMap Nominatim API
        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1`
          );
          if (res.ok) {
            const data = await res.json();
            if (data && data.display_name) {
              formattedAddress = data.display_name;
            }
          }
        } catch {
          // Fallback if network issue
        }

        const newLoc: DeliveryLocation = {
          address: formattedAddress,
          landmark: '',
          city: 'Dharashiv',
          latitude: lat,
          longitude: lng,
          deliveryInstructions: '',
          type: 'Home',
        };

        setDraftLocation(newLoc);
        setIsLocating(false);
        setStep('PREVIEW');
      },
      (error) => {
        setIsLocating(false);
        if (error.code === error.PERMISSION_DENIED) {
          setGpsError('Location permission denied. Please allow location access or use manual address entry.');
        } else {
          setGpsError('Unable to fetch location. Please enter address manually.');
        }
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  // -------------------------------------------------------------
  // 2. MANUAL ADDRESS FORM SUBMIT & GEOCODING
  // -------------------------------------------------------------
  const handleManualAddressSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualForm.building || !manualForm.area) return;

    setIsGeocoding(true);

    const fullAddress = `${manualForm.building}, ${manualForm.street ? manualForm.street + ', ' : ''}${
      manualForm.area
    }, Dharashiv, Maharashtra - ${manualForm.pinCode}`;

    let lat = 18.1861;
    let lng = 76.0416;

    // Search coordinates using Nominatim OpenStreetMap Geocoding API
    try {
      const query = `${manualForm.area}, Dharashiv, Maharashtra ${manualForm.pinCode}`;
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=1`
      );
      if (res.ok) {
        const data = await res.json();
        if (data && data.length > 0) {
          lat = Number(parseFloat(data[0].lat).toFixed(5));
          lng = Number(parseFloat(data[0].lon).toFixed(5));
        }
      }
    } catch {
      // Fallback to Dharashiv base coordinates
    }

    const newLoc: DeliveryLocation = {
      address: fullAddress,
      landmark: manualForm.landmark,
      city: 'Dharashiv',
      latitude: lat,
      longitude: lng,
      deliveryInstructions: manualForm.deliveryInstructions,
      type: 'Home',
    };

    setDraftLocation(newLoc);
    setIsGeocoding(false);
    setStep('PREVIEW');
  };

  const isOutsideRadius = distanceKm > (cafeSettings?.deliveryRadiusKm || 10);

  const handleConfirmFinal = () => {
    if (isOutsideRadius) return;
    onConfirm(draftLocation);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-black/60 backdrop-blur-xs">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 10 }}
          className="bg-white w-full max-w-lg rounded-3xl overflow-hidden shadow-2xl border border-gray-100 flex flex-col max-h-[90vh]"
        >
          {/* Header */}
          <div className="bg-[#2D2424] text-white p-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              {step === 'PREVIEW' ? (
                <button
                  type="button"
                  onClick={() => setStep('SELECT')}
                  className="p-1 rounded-full hover:bg-white/10 text-white cursor-pointer"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
              ) : (
                <MapPin className="w-5 h-5 text-[#D2B48C]" />
              )}
              <div>
                <h3 className="text-sm font-bold text-white">
                  {step === 'SELECT' ? 'Select Delivery Location' : 'Confirm Delivery Location'}
                </h3>
                <p className="text-[10px] text-gray-300">Coffee Panda Dharashiv Delivery Zone</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded-full hover:bg-white/10 text-gray-300 hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="p-4 overflow-y-auto space-y-4 flex-1 text-[#2D2424]">
            {step === 'SELECT' && (
              <>
                {/* Mode Selector Tabs */}
                <div className="grid grid-cols-2 gap-2 p-1 bg-gray-100 rounded-2xl border border-gray-200">
                  <button
                    type="button"
                    onClick={() => setActiveTab('GPS')}
                    className={`py-2.5 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
                      activeTab === 'GPS'
                        ? 'bg-[#2D2424] text-white shadow-xs'
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    <Navigation className="w-3.5 h-3.5" />
                    <span>Use Current GPS</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('MANUAL')}
                    className={`py-2.5 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
                      activeTab === 'MANUAL'
                        ? 'bg-[#2D2424] text-white shadow-xs'
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    <Building className="w-3.5 h-3.5" />
                    <span>Manual Address</span>
                  </button>
                </div>

                {/* TAB 1: USE CURRENT LOCATION */}
                {activeTab === 'GPS' && (
                  <div className="space-y-4 pt-2">
                    <div className="bg-[#FDF9F4] border border-[#D2B48C]/40 rounded-2xl p-4 text-center space-y-3">
                      <div className="w-12 h-12 rounded-full bg-[#2D2424] text-[#D2B48C] flex items-center justify-center mx-auto shadow-md">
                        <Compass className="w-6 h-6 animate-pulse" />
                      </div>
                      <div>
                        <h4 className="text-xs font-bold text-[#2D2424]">Auto-Detect Device GPS</h4>
                        <p className="text-[11px] text-gray-500 mt-1 max-w-xs mx-auto">
                          We will capture your real-time coordinates to ensure accurate home delivery in Dharashiv.
                        </p>
                      </div>

                      {gpsError && (
                        <div className="p-2.5 bg-red-50 border border-red-200 text-red-700 text-xs font-semibold rounded-xl text-left flex items-start gap-2">
                          <AlertTriangle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                          <span>{gpsError}</span>
                        </div>
                      )}

                      <button
                        type="button"
                        onClick={handleUseCurrentLocation}
                        disabled={isLocating}
                        className="w-full py-3 bg-[#2D2424] hover:bg-[#3D3232] disabled:bg-gray-400 text-white text-xs font-bold rounded-xl transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer"
                      >
                        {isLocating ? (
                          <>
                            <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                            <span>Acquiring Device GPS...</span>
                          </>
                        ) : (
                          <>
                            <Navigation className="w-4 h-4 text-[#D2B48C]" />
                            <span>Use Current Location</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                )}

                {/* TAB 2: MANUAL ADDRESS FORM */}
                {activeTab === 'MANUAL' && (
                  <form onSubmit={handleManualAddressSubmit} className="space-y-3 text-xs pt-1">
                    <div>
                      <label className="font-bold text-gray-700 block mb-1">
                        Building / House / Shop Name <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={manualForm.building}
                        onChange={(e) => setManualForm({ ...manualForm, building: e.target.value })}
                        placeholder="e.g. Sai Apartment, Flat 302"
                        className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-hidden focus:border-[#2D2424]"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="font-bold text-gray-700 block mb-1">Street / Road</label>
                        <input
                          type="text"
                          value={manualForm.street}
                          onChange={(e) => setManualForm({ ...manualForm, street: e.target.value })}
                          placeholder="e.g. Main Road"
                          className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-xl"
                        />
                      </div>
                      <div>
                        <label className="font-bold text-gray-700 block mb-1">
                          Area / Locality <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          required
                          value={manualForm.area}
                          onChange={(e) => setManualForm({ ...manualForm, area: e.target.value })}
                          placeholder="e.g. Shantiniketan Colony"
                          className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-xl"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="font-bold text-gray-700 block mb-1">Landmark</label>
                        <input
                          type="text"
                          value={manualForm.landmark}
                          onChange={(e) => setManualForm({ ...manualForm, landmark: e.target.value })}
                          placeholder="e.g. Near XYZ Water Tank"
                          className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-xl"
                        />
                      </div>
                      <div>
                        <label className="font-bold text-gray-700 block mb-1">PIN Code</label>
                        <input
                          type="text"
                          required
                          value={manualForm.pinCode}
                          onChange={(e) => setManualForm({ ...manualForm, pinCode: e.target.value })}
                          placeholder="413501"
                          className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-xl"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="font-bold text-gray-700 block mb-1">Delivery Instructions (Optional)</label>
                      <input
                        type="text"
                        value={manualForm.deliveryInstructions}
                        onChange={(e) => setManualForm({ ...manualForm, deliveryInstructions: e.target.value })}
                        placeholder="e.g. Ring doorbell twice / Leave with security"
                        className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-xl"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={isGeocoding}
                      className="w-full py-3 bg-[#2D2424] hover:bg-[#3D3232] disabled:bg-gray-400 text-white font-bold rounded-xl transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer mt-2"
                    >
                      {isGeocoding ? (
                        <>
                          <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                          <span>Converting Address to GPS...</span>
                        </>
                      ) : (
                        <>
                          <Check className="w-4 h-4 text-[#D2B48C]" />
                          <span>Submit & Preview Address</span>
                        </>
                      )}
                    </button>
                  </form>
                )}
              </>
            )}

            {/* STEP 2: LOCATION CONFIRMATION PREVIEW */}
            {step === 'PREVIEW' && (
              <div className="space-y-4 pt-1">
                <div className="bg-[#FDF9F4] p-4 rounded-2xl border border-[#D2B48C]/50 space-y-3">
                  <div className="flex items-start justify-between">
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#D2B48C] bg-[#2D2424] px-2.5 py-0.5 rounded-full">
                      Delivery Location Preview
                    </span>
                    <span className="text-xs font-bold text-gray-500">
                      Distance: <strong className="text-[#2D2424]">{distanceKm} km</strong>
                    </span>
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-tighter block">
                      Full Address
                    </label>
                    <p className="text-xs font-bold text-[#2D2424] mt-0.5">{draftLocation.address}</p>
                  </div>

                  {draftLocation.landmark && (
                    <div>
                      <label className="text-[10px] font-bold text-gray-400 uppercase tracking-tighter block">
                        Landmark
                      </label>
                      <p className="text-xs text-gray-700 font-semibold">{draftLocation.landmark}</p>
                    </div>
                  )}

                  {draftLocation.deliveryInstructions && (
                    <div>
                      <label className="text-[10px] font-bold text-gray-400 uppercase tracking-tighter block">
                        Instructions
                      </label>
                      <p className="text-xs text-gray-700 italic">{draftLocation.deliveryInstructions}</p>
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-2 pt-1 border-t border-gray-200/60 text-[11px]">
                    <div>
                      <span className="text-gray-400 block font-semibold">Latitude</span>
                      <span className="font-mono font-bold text-[#2D2424]">{draftLocation.latitude}</span>
                    </div>
                    <div>
                      <span className="text-gray-400 block font-semibold">Longitude</span>
                      <span className="font-mono font-bold text-[#2D2424]">{draftLocation.longitude}</span>
                    </div>
                  </div>
                </div>

                {/* Delivery Radius Validation Banner */}
                {isOutsideRadius ? (
                  <div className="p-3 bg-red-50 border border-red-200 text-red-800 rounded-2xl text-xs font-bold flex items-start gap-2">
                    <AlertTriangle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
                    <div>
                      <p>Sorry, this location is currently outside our delivery area.</p>
                      <p className="text-[10px] font-normal text-red-600 mt-0.5">
                        Coffee Panda serves within a {cafeSettings?.deliveryRadiusKm || 10} km radius from our Dharashiv cafe.
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-2xl text-xs font-bold flex items-center gap-2">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                    <span>Location is within Coffee Panda delivery zone ({distanceKm} km away)!</span>
                  </div>
                )}

                {/* Optional Landmark & Instructions field for GPS mode */}
                {activeTab === 'GPS' && (
                  <div className="space-y-2 text-xs bg-gray-50 p-3 rounded-2xl border border-gray-200">
                    <div>
                      <label className="font-bold text-gray-700 block mb-1">Add Landmark (Optional)</label>
                      <input
                        type="text"
                        value={draftLocation.landmark || ''}
                        onChange={(e) => setDraftLocation({ ...draftLocation, landmark: e.target.value })}
                        placeholder="e.g. Opposite Water Tank"
                        className="w-full p-2 bg-white border border-gray-200 rounded-xl"
                      />
                    </div>
                    <div>
                      <label className="font-bold text-gray-700 block mb-1">Delivery Instructions (Optional)</label>
                      <input
                        type="text"
                        value={draftLocation.deliveryInstructions || ''}
                        onChange={(e) =>
                          setDraftLocation({ ...draftLocation, deliveryInstructions: e.target.value })
                        }
                        placeholder="e.g. Ring doorbell twice"
                        className="w-full p-2 bg-white border border-gray-200 rounded-xl"
                      />
                    </div>
                  </div>
                )}

                {/* Actions */}
                <div className="flex gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setStep('SELECT')}
                    className="flex-1 py-3 bg-gray-100 hover:bg-gray-200 text-[#2D2424] text-xs font-bold rounded-xl transition-all cursor-pointer"
                  >
                    Change Location
                  </button>
                  <button
                    type="button"
                    onClick={handleConfirmFinal}
                    disabled={isOutsideRadius}
                    className="flex-1 py-3 bg-[#2D2424] hover:bg-[#3D3232] disabled:bg-gray-300 text-white text-xs font-bold rounded-xl transition-all shadow-md cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <Check className="w-4 h-4 text-[#D2B48C]" />
                    <span>Confirm Location</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
