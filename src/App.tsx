import React, { useState } from 'react';
import { CafeProvider, useCafe } from './context/CafeContext';
import { CustomerApp } from './components/customer/CustomerApp';
import { KitchenApp } from './components/kitchen/KitchenApp';
import { AdminApp } from './components/admin/AdminApp';
import { MobileHeaderBar } from './components/common/MobileHeaderBar';
import { NotificationToast } from './components/common/NotificationToast';
import { RoleSelectorModal } from './components/common/RoleSelectorModal';
import { DemoGuideModal } from './components/common/DemoGuideModal';
import { LoginView } from './components/common/LoginView';
import {
  Smartphone,
  Maximize2,
  HelpCircle,
  RotateCcw,
  Coffee,
  Utensils,
  Shield,
  Sparkles,
} from 'lucide-react';
import { CoffeePandaLogo } from './components/common/CoffeePandaLogo';

const MainShell: React.FC = () => {
  const { currentRole, switchRole, resetToInitialDemoState, isLoggedIn } = useCafe();
  const [isRoleModalOpen, setIsRoleModalOpen] = useState(false);
  const [isGuideOpen, setIsGuideOpen] = useState(false);
  const [deviceFrameEnabled, setDeviceFrameEnabled] = useState(true);

  return (
    <div className="min-h-screen w-full bg-[#F7F5F2] flex flex-col font-sans select-none antialiased overflow-x-hidden">
      {/* Sleek Theme Top Header */}
      <header className="h-16 bg-[#2D2424] px-4 sm:px-8 flex items-center justify-between shadow-md shrink-0 z-30">
        <div className="flex items-center gap-3">
          <CoffeePandaLogo size="sm" />
          <div className="flex flex-col">
            <span className="text-white font-black text-lg sm:text-xl tracking-tight uppercase">
              Coffee Panda
            </span>
            <span className="text-[10px] text-[#D2B48C] font-semibold -mt-1 hidden sm:block">
              Artisanal Coffee & Kitchen Ordering
            </span>
          </div>
        </div>

        {/* Desktop Role Quick Switcher Pills */}
        <div className="hidden md:flex items-center gap-2 bg-[#211A1A] p-1.5 rounded-2xl border border-[#3D3232]">
          <button
            onClick={() => switchRole('CUSTOMER')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
              currentRole === 'CUSTOMER'
                ? 'bg-[#D2B48C] text-[#2D2424] shadow-sm'
                : 'text-white/70 hover:text-white hover:bg-white/5'
            }`}
            id="desktop-switch-customer-btn"
          >
            <Coffee className="w-3.5 h-3.5" />
            <span>Customer View</span>
          </button>

          <button
            onClick={() => switchRole('KITCHEN_STAFF')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
              currentRole === 'KITCHEN_STAFF'
                ? 'bg-[#10B981] text-white shadow-sm'
                : 'text-white/70 hover:text-white hover:bg-white/5'
            }`}
            id="desktop-switch-kitchen-btn"
          >
            <Utensils className="w-3.5 h-3.5" />
            <span>Kitchen KDS</span>
          </button>

          <button
            onClick={() => switchRole('ADMIN')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
              currentRole === 'ADMIN'
                ? 'bg-white text-[#2D2424] shadow-sm'
                : 'text-white/70 hover:text-white hover:bg-white/5'
            }`}
            id="desktop-switch-admin-btn"
          >
            <Shield className="w-3.5 h-3.5" />
            <span>Admin Panel</span>
          </button>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsGuideOpen(true)}
            className="flex items-center gap-1.5 text-xs font-bold bg-[#D2B48C]/20 hover:bg-[#D2B48C]/30 text-[#D2B48C] border border-[#D2B48C]/40 px-3 py-1.5 rounded-xl transition-all"
            id="open-guide-btn"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#D2B48C]" />
            <span className="hidden sm:inline">Demo Tour</span>
          </button>

          <button
            onClick={resetToInitialDemoState}
            className="p-2 bg-[#211A1A] hover:bg-[#3D3232] text-white/80 rounded-xl transition-colors border border-[#3D3232]"
            title="Reset to Initial Sample Data"
            id="desktop-reset-data-btn"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={() => setDeviceFrameEnabled(!deviceFrameEnabled)}
            className="hidden sm:flex p-2 bg-[#211A1A] hover:bg-[#3D3232] text-white/80 rounded-xl transition-colors border border-[#3D3232]"
            title={deviceFrameEnabled ? 'Switch to Fullscreen' : 'Enable Mobile Bezel Frame'}
          >
            {deviceFrameEnabled ? <Maximize2 className="w-3.5 h-3.5" /> : <Smartphone className="w-3.5 h-3.5" />}
          </button>
        </div>
      </header>

      {/* Main Showcase Stage */}
      <main className="flex-1 w-full flex items-center justify-center p-0 sm:p-6 overflow-hidden">
        {/* Sleek Mobile Device Container */}
        <div
          className={`w-full transition-all duration-300 relative flex flex-col ${
            deviceFrameEnabled
              ? 'sm:max-w-[420px] sm:h-[844px] sm:max-h-[88vh] sm:bg-[#2D2424] sm:rounded-[40px] sm:p-2.5 sm:shadow-2xl sm:border-[6px] sm:border-[#3D3232]'
              : 'w-full h-full max-w-2xl bg-white sm:rounded-3xl overflow-hidden shadow-xl border border-neutral-200'
          }`}
        >
          {/* Top Speaker Notch on Mobile Frame */}
          {deviceFrameEnabled && (
            <div className="hidden sm:flex w-32 h-5 bg-[#3D3232] absolute top-0 left-1/2 -translate-x-1/2 rounded-b-2xl z-50 items-center justify-center">
              <div className="w-10 h-1 bg-[#2D2424] rounded-full"></div>
            </div>
          )}

          {/* Inner Phone Screen */}
          <div
            className={`w-full h-full flex flex-col overflow-hidden relative ${
              deviceFrameEnabled ? 'sm:rounded-[32px] sm:bg-[#F7F5F2]' : 'bg-[#F7F5F2]'
            }`}
          >
            {/* Native Status Bar with Sleek Theme Role Selector */}
            <MobileHeaderBar onOpenRoleSelector={() => setIsRoleModalOpen(true)} />

            {/* Active Mobile Application View */}
            <div className="flex-1 w-full relative overflow-hidden flex flex-col">
              {!isLoggedIn ? (
                <LoginView />
              ) : (
                <>
                  {currentRole === 'CUSTOMER' && <CustomerApp />}
                  {currentRole === 'KITCHEN_STAFF' && <KitchenApp />}
                  {currentRole === 'ADMIN' && <AdminApp />}
                </>
              )}
            </div>

            {/* Push Notification Toast */}
            <NotificationToast />
          </div>
        </div>
      </main>

      {/* Interactive Demo Modals */}
      <RoleSelectorModal isOpen={isRoleModalOpen} onClose={() => setIsRoleModalOpen(false)} />
      <DemoGuideModal isOpen={isGuideOpen} onClose={() => setIsGuideOpen(false)} />
    </div>
  );
};

export default function App() {
  return (
    <CafeProvider>
      <MainShell />
    </CafeProvider>
  );
}
