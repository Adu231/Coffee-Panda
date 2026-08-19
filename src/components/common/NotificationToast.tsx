import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Bell, CheckCircle2, Clock, Utensils, Sparkles, X, ChevronRight } from 'lucide-react';
import { useCafe } from '../../context/CafeContext';

export const NotificationToast: React.FC = () => {
  const { activeToast, dismissToast, setActiveTrackOrderId, switchRole } = useCafe();

  if (!activeToast) return null;

  const getIcon = () => {
    switch (activeToast.type) {
      case 'ORDER_PLACED':
        return <Bell className="w-5 h-5 text-amber-500" />;
      case 'ORDER_ACCEPTED':
        return <CheckCircle2 className="w-5 h-5 text-blue-500" />;
      case 'ORDER_PREPARING':
        return <Utensils className="w-5 h-5 text-orange-500" />;
      case 'ORDER_READY':
        return <Sparkles className="w-5 h-5 text-emerald-500" />;
      case 'ORDER_COMPLETED':
        return <CheckCircle2 className="w-5 h-5 text-emerald-500" />;
      case 'PROMO':
        return <Sparkles className="w-5 h-5 text-purple-500" />;
      default:
        return <Clock className="w-5 h-5 text-neutral-400" />;
    }
  };

  const handleToastClick = () => {
    if (activeToast.orderId) {
      setActiveTrackOrderId(activeToast.orderId);
      if (activeToast.recipientRole === 'KITCHEN_STAFF') {
        switchRole('KITCHEN_STAFF');
      } else if (activeToast.recipientRole === 'CUSTOMER') {
        switchRole('CUSTOMER');
      }
    }
    dismissToast();
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: -60, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: -40, scale: 0.95 }}
        transition={{ type: 'spring', damping: 20, stiffness: 300 }}
        className="fixed top-14 left-4 right-4 z-50 max-w-sm mx-auto"
        id="notification-toast"
      >
        <div
          onClick={handleToastClick}
          className="bg-neutral-900/95 backdrop-blur-md text-white p-3.5 rounded-2xl shadow-2xl border border-neutral-700/60 flex items-start gap-3 cursor-pointer hover:bg-neutral-900 transition-all group"
        >
          <div className="p-2 rounded-xl bg-neutral-800 flex-shrink-0 mt-0.5">
            {getIcon()}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-amber-400">
                Coffee Panda Live
              </span>
              <span className="text-[10px] text-neutral-400">Just now</span>
            </div>
            <h4 className="text-sm font-semibold text-white leading-tight truncate mt-0.5">
              {activeToast.title}
            </h4>
            <p className="text-xs text-neutral-300 line-clamp-2 mt-0.5">
              {activeToast.message}
            </p>
          </div>
          <button
            onClick={(e) => {
              e.stopPropagation();
              dismissToast();
            }}
            className="text-neutral-400 hover:text-white p-1"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </motion.div>
    </AnimatePresence>
  );
};
