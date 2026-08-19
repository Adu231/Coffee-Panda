import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Home,
  Coffee,
  ShoppingBag,
  Clock,
  User,
} from 'lucide-react';
import { useCafe } from '../../context/CafeContext';
import { CustomerHome } from './CustomerHome';
import { CartView } from './CartView';
import { OrderConfirmationView } from './OrderConfirmationView';
import { OrderTrackingView } from './OrderTrackingView';
import { OrderHistoryView } from './OrderHistoryView';
import { ProfileView } from './ProfileView';
import { LocationPickerModal } from './LocationPickerModal';

type CustomerScreen = 'home' | 'menu' | 'cart' | 'confirmation' | 'tracking' | 'history' | 'profile';

export const CustomerApp: React.FC = () => {
  const { cart, activeTrackOrderId, deliveryLocation, setDeliveryLocation, switchRole } = useCafe();
  const [currentScreen, setCurrentScreen] = useState<CustomerScreen>('home');
  const [activeConfirmationOrderId, setActiveConfirmationOrderId] = useState<string | null>(null);
  const [isLocationModalOpen, setIsLocationModalOpen] = useState(false);

  const cartItemCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  // Nav item handler
  const handleNavClick = (screen: CustomerScreen) => {
    setCurrentScreen(screen);
  };

  return (
    <div className="relative w-full h-full flex flex-col bg-[#F7F5F2] overflow-hidden font-sans select-none">
      {/* Scrollable Screen Content */}
      <div className="flex-1 overflow-y-auto overflow-x-hidden scroll-smooth">
        <AnimatePresence mode="wait">
          {currentScreen === 'home' || currentScreen === 'menu' ? (
            <motion.div
              key="home"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
            >
              <CustomerHome
                onOpenCart={() => setCurrentScreen('cart')}
                onOpenLocationModal={() => setIsLocationModalOpen(true)}
                onSelectCategoryTab={() => setCurrentScreen('home')}
              />
            </motion.div>
          ) : currentScreen === 'cart' ? (
            <motion.div
              key="cart"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.15 }}
            >
              <CartView
                onBackToMenu={() => setCurrentScreen('home')}
                onOrderPlacedSuccess={(orderId) => {
                  setActiveConfirmationOrderId(orderId);
                  setCurrentScreen('confirmation');
                }}
              />
            </motion.div>
          ) : currentScreen === 'confirmation' ? (
            <motion.div
              key="confirmation"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              <OrderConfirmationView
                orderId={activeConfirmationOrderId || 'CP-1001'}
                onTrackOrder={(orderId) => {
                  setCurrentScreen('tracking');
                }}
                onBackToHome={() => setCurrentScreen('home')}
              />
            </motion.div>
          ) : currentScreen === 'tracking' ? (
            <motion.div
              key="tracking"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.15 }}
            >
              <OrderTrackingView
                orderId={activeTrackOrderId}
                onBack={() => setCurrentScreen('home')}
                onSwitchToKitchenDemo={() => switchRole('KITCHEN_STAFF')}
              />
            </motion.div>
          ) : currentScreen === 'history' ? (
            <motion.div
              key="history"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
            >
              <OrderHistoryView
                onSelectOrder={(orderId) => {
                  setCurrentScreen('tracking');
                }}
                onGoToMenu={() => setCurrentScreen('home')}
              />
            </motion.div>
          ) : currentScreen === 'profile' ? (
            <motion.div
              key="profile"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
            >
              <ProfileView />
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>

      {/* Sleek Theme Native Bottom Navigation Bar */}
      <div className="absolute bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-gray-100 px-3 h-14 flex items-center justify-around shadow-lg">
        <button
          onClick={() => handleNavClick('home')}
          className={`flex flex-col items-center justify-center py-1 px-3 transition-all ${
            currentScreen === 'home' || currentScreen === 'menu'
              ? 'text-[#2D2424] font-bold scale-105'
              : 'text-gray-400 opacity-60 hover:opacity-100 font-medium'
          }`}
          id="nav-home-btn"
        >
          <Home className="w-5 h-5 mb-0.5" />
          <span className="text-[9px]">Home</span>
        </button>

        <button
          onClick={() => handleNavClick('cart')}
          className={`relative flex flex-col items-center justify-center py-1 px-3 transition-all ${
            currentScreen === 'cart'
              ? 'text-[#2D2424] font-bold scale-105'
              : 'text-gray-400 opacity-60 hover:opacity-100 font-medium'
          }`}
          id="nav-cart-btn"
        >
          <div className="relative">
            <ShoppingBag className="w-5 h-5 mb-0.5" />
            {cartItemCount > 0 && (
              <span className="absolute -top-1 -right-2 bg-red-500 text-white text-[8px] px-1 font-bold rounded-full">
                {cartItemCount}
              </span>
            )}
          </div>
          <span className="text-[9px]">Bag</span>
        </button>

        <button
          onClick={() => handleNavClick('tracking')}
          className={`flex flex-col items-center justify-center py-1 px-3 transition-all ${
            currentScreen === 'tracking'
              ? 'text-[#2D2424] font-bold scale-105'
              : 'text-gray-400 opacity-60 hover:opacity-100 font-medium'
          }`}
          id="nav-tracking-btn"
        >
          <Coffee className="w-5 h-5 mb-0.5" />
          <span className="text-[9px]">Live Track</span>
        </button>

        <button
          onClick={() => handleNavClick('history')}
          className={`flex flex-col items-center justify-center py-1 px-3 transition-all ${
            currentScreen === 'history'
              ? 'text-[#2D2424] font-bold scale-105'
              : 'text-gray-400 opacity-60 hover:opacity-100 font-medium'
          }`}
          id="nav-orders-btn"
        >
          <Clock className="w-5 h-5 mb-0.5" />
          <span className="text-[9px]">Orders</span>
        </button>

        <button
          onClick={() => handleNavClick('profile')}
          className={`flex flex-col items-center justify-center py-1 px-3 transition-all ${
            currentScreen === 'profile'
              ? 'text-[#2D2424] font-bold scale-105'
              : 'text-gray-400 opacity-60 hover:opacity-100 font-medium'
          }`}
          id="nav-profile-btn"
        >
          <User className="w-5 h-5 mb-0.5" />
          <span className="text-[9px]">Profile</span>
        </button>
      </div>

      {/* Global Location Picker Modal */}
      <LocationPickerModal
        isOpen={isLocationModalOpen}
        onClose={() => setIsLocationModalOpen(false)}
        currentLocation={deliveryLocation}
        onConfirm={(loc) => setDeliveryLocation(loc)}
      />
    </div>
  );
};
