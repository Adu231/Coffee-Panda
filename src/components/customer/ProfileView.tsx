import React, { useState } from 'react';
import {
  MapPin,
  Phone,
  Mail,
  Clock,
  LogOut,
  RotateCcw,
  Plus,
  Home,
  Briefcase,
  Coffee,
  Key,
} from 'lucide-react';
import { useCafe } from '../../context/CafeContext';
import { LocationPickerModal } from './LocationPickerModal';

export const ProfileView: React.FC = () => {
  const {
    currentUser,
    cafeSettings,
    logout,
    resetToInitialDemoState,
    savedAddresses,
    addSavedAddress,
    switchRole,
  } = useCafe();

  const [isAddLocationOpen, setIsAddLocationOpen] = useState(false);

  // Password update state
  const [custPasswordForm, setCustPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [custPasswordStatusMsg, setCustPasswordStatusMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const handleUpdateCustomerPassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (!custPasswordForm.currentPassword) {
      setCustPasswordStatusMsg({ type: 'error', text: 'Please enter your current password.' });
      return;
    }
    if (custPasswordForm.newPassword.length < 6) {
      setCustPasswordStatusMsg({ type: 'error', text: 'New password must be at least 6 characters.' });
      return;
    }
    if (custPasswordForm.newPassword !== custPasswordForm.confirmPassword) {
      setCustPasswordStatusMsg({ type: 'error', text: 'Passwords do not match.' });
      return;
    }

    setCustPasswordStatusMsg({ type: 'success', text: 'Password updated successfully!' });
    setCustPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
  };

  return (
    <div className="flex flex-col min-h-full pb-32 px-4 pt-3 space-y-4 bg-[#F7F5F2]">
      {/* Profile Header */}
      <div className="bg-white rounded-2xl border border-gray-100 p-4 shadow-xs flex items-center gap-3.5">
        <div className="relative">
          <img
            src={currentUser?.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80'}
            alt={currentUser?.name}
            className="w-14 h-14 rounded-full object-cover border-2 border-[#D2B48C] shadow-xs"
          />
          <div className="absolute -bottom-1 -right-1 bg-[#2D2424] text-white p-1 rounded-full">
            <Coffee className="w-2.5 h-2.5 text-[#D2B48C]" />
          </div>
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-bold text-[#2D2424] truncate">
              {currentUser?.name || 'Customer'}
            </h2>
            <span className="text-[10px] font-bold bg-[#D2B48C]/20 text-[#2D2424] px-2 py-0.2 rounded-full">
              Customer
            </span>
          </div>
          <p className="text-xs text-gray-500 flex items-center gap-1 mt-0.5 truncate">
            <Phone className="w-3 h-3 text-gray-400" />
            {currentUser?.phone || '+91 98765 43210'}
          </p>
          <p className="text-xs text-gray-500 flex items-center gap-1 mt-0.5 truncate">
            <Mail className="w-3 h-3 text-gray-400" />
            {currentUser?.email || 'customer@example.com'}
          </p>
        </div>
      </div>

      {/* Saved Delivery Addresses */}
      <div className="bg-white rounded-2xl border border-gray-100 p-4 shadow-xs space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400">
            Saved Delivery Addresses
          </h3>
          <button
            onClick={() => setIsAddLocationOpen(true)}
            className="text-xs font-bold text-[#2D2424] hover:text-[#D2B48C] flex items-center gap-1"
          >
            <Plus className="w-3.5 h-3.5" />
            Add New
          </button>
        </div>

        <div className="space-y-2">
          {savedAddresses.map((addr, idx) => (
            <div
              key={idx}
              className="p-3 rounded-xl bg-gray-50 border border-gray-100 flex items-start gap-2.5"
            >
              <div className="w-7 h-7 rounded-lg bg-white text-[#2D2424] flex items-center justify-center flex-shrink-0 shadow-xs mt-0.5">
                {addr.type === 'Home' ? (
                  <Home className="w-3.5 h-3.5 text-[#D2B48C]" />
                ) : (
                  <Briefcase className="w-3.5 h-3.5 text-gray-600" />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <span className="text-xs font-bold text-[#2D2424] block">
                  {addr.type || 'Address'}
                </span>
                <p className="text-xs text-gray-600 leading-snug line-clamp-2">
                  {addr.address}
                </p>
                {addr.landmark && (
                  <span className="text-[10px] text-gray-400 block mt-0.5">
                    Landmark: {addr.landmark}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Coffee Panda Cafe Info */}
      <div className="bg-[#2D2424] text-white rounded-2xl p-4 shadow-md space-y-2.5">
        <div>
          <h3 className="text-sm font-bold text-white">{cafeSettings.name}</h3>
          <p className="text-xs text-[#D2B48C]">{cafeSettings.tagline}</p>
        </div>

        <div className="pt-2 border-t border-white/10 text-xs space-y-1 text-gray-300">
          <p className="flex items-start gap-2">
            <MapPin className="w-3.5 h-3.5 text-[#D2B48C] flex-shrink-0 mt-0.5" />
            <span>{cafeSettings.address}</span>
          </p>
          <p className="flex items-center gap-2">
            <Clock className="w-3.5 h-3.5 text-[#D2B48C] flex-shrink-0" />
            <span>Open: {cafeSettings.openingTime} - {cafeSettings.closingTime}</span>
          </p>
          <p className="flex items-center gap-2">
            <Phone className="w-3.5 h-3.5 text-[#D2B48C] flex-shrink-0" />
            <span>Helpline: {cafeSettings.phone}</span>
          </p>
        </div>
      </div>

      {/* Switch Demo Role Quick Access */}
      <div className="bg-white rounded-2xl border border-gray-100 p-4 shadow-xs space-y-2">
        <span className="text-xs font-bold uppercase tracking-wider text-gray-400 block">
          Role Switching
        </span>
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={() => switchRole('KITCHEN_STAFF')}
            className="p-3 rounded-xl bg-gray-50 hover:bg-[#FDF2E9] border border-gray-200 text-left transition-all group"
          >
            <span className="text-xs font-bold text-[#2D2424] block">
              🍳 Kitchen Staff
            </span>
            <span className="text-[10px] text-gray-400 block">Process tickets</span>
          </button>
          <button
            onClick={() => switchRole('ADMIN')}
            className="p-3 rounded-xl bg-gray-50 hover:bg-[#FDF2E9] border border-gray-200 text-left transition-all group"
          >
            <span className="text-xs font-bold text-[#2D2424] block">
              📊 Cafe Admin
            </span>
            <span className="text-[10px] text-gray-400 block">Menu & settings</span>
          </button>
        </div>
      </div>
      {/* Account Security / Change Password */}
      <div className="bg-white rounded-2xl border border-gray-100 p-4 shadow-xs space-y-3">
        <div className="flex items-center gap-2 border-b border-gray-100 pb-2">
          <Key className="w-4 h-4 text-[#D2B48C]" />
          <h3 className="text-xs font-bold text-[#2D2424] uppercase tracking-wider">
            Security & Change Password
          </h3>
        </div>

        {custPasswordStatusMsg && (
          <div
            className={`p-2.5 rounded-xl text-xs font-bold flex items-center gap-2 ${
              custPasswordStatusMsg.type === 'success'
                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                : 'bg-red-50 text-red-700 border border-red-200'
            }`}
          >
            {custPasswordStatusMsg.text}
          </div>
        )}

        <form onSubmit={handleUpdateCustomerPassword} className="space-y-3 text-xs">
          <div>
            <label className="font-bold text-gray-700 block mb-1">Current Password</label>
            <input
              type="password"
              required
              value={custPasswordForm.currentPassword}
              onChange={(e) => setCustPasswordForm({ ...custPasswordForm, currentPassword: e.target.value })}
              placeholder="Enter current password"
              className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-xl"
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="font-bold text-gray-700 block mb-1">New Password</label>
              <input
                type="password"
                required
                value={custPasswordForm.newPassword}
                onChange={(e) => setCustPasswordForm({ ...custPasswordForm, newPassword: e.target.value })}
                placeholder="Min 6 chars"
                className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-xl"
              />
            </div>
            <div>
              <label className="font-bold text-gray-700 block mb-1">Confirm Password</label>
              <input
                type="password"
                required
                value={custPasswordForm.confirmPassword}
                onChange={(e) => setCustPasswordForm({ ...custPasswordForm, confirmPassword: e.target.value })}
                placeholder="Re-enter password"
                className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-xl"
              />
            </div>
          </div>
          <button
            type="submit"
            className="w-full py-2.5 bg-[#2D2424] hover:bg-[#3D3232] text-white font-bold rounded-xl transition-all shadow-xs cursor-pointer"
          >
            Update Account Password
          </button>
        </form>
      </div>

      {/* Reset State & Logout */}
      <div className="space-y-2 pt-1">
        <button
          onClick={resetToInitialDemoState}
          className="w-full py-2.5 px-4 bg-gray-100 hover:bg-gray-200 text-[#2D2424] text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-2"
          id="reset-demo-state-btn"
        >
          <RotateCcw className="w-3.5 h-3.5 text-gray-600" />
          <span>Reset Demo Data</span>
        </button>

        <button
          onClick={logout}
          className="w-full py-2.5 px-4 bg-red-50 hover:bg-red-100 text-red-700 text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-2"
          id="logout-btn"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Log Out</span>
        </button>
      </div>

      {/* Add Location Modal */}
      <LocationPickerModal
        isOpen={isAddLocationOpen}
        onClose={() => setIsAddLocationOpen(false)}
        currentLocation={{
          address: 'Plot 12, Shantiniketan Colony, Main Road, Dharashiv, Maharashtra 413501',
          landmark: 'Near Civil Hospital',
          city: 'Dharashiv',
          latitude: 18.1885,
          longitude: 76.0430,
          type: 'Home',
        }}
        onConfirm={(newLoc) => {
          addSavedAddress(newLoc);
          setIsAddLocationOpen(false);
        }}
      />
    </div>
  );
};
