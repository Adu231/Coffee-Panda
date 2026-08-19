import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Coffee, Utensils, Shield, Check, X, ArrowRight, Sparkles, RefreshCw } from 'lucide-react';
import { useCafe } from '../../context/CafeContext';
import { UserRole } from '../../types';
import { CoffeePandaLogo } from './CoffeePandaLogo';

interface RoleSelectorModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const RoleSelectorModal: React.FC<RoleSelectorModalProps> = ({ isOpen, onClose }) => {
  const { currentRole, switchRole, resetToInitialDemoState } = useCafe();

  if (!isOpen) return null;

  const roles: {
    role: UserRole;
    title: string;
    persona: string;
    description: string;
    icon: React.ComponentType<{ className?: string }>;
    accentColor: string;
    features: string[];
  }[] = [
    {
      role: 'CUSTOMER',
      title: 'Customer Mobile App',
      persona: 'Aarav Sharma (Customer)',
      description: 'Experience ordering coffee, customizing beverage, GPS map pin, and live order tracking.',
      icon: Coffee,
      accentColor: 'border-amber-500 bg-amber-50 text-amber-900',
      features: ['Browse cafe catalog', 'Interactive Map Pin Location', 'Cash on Delivery checkout', 'Real-time order progress timeline'],
    },
    {
      role: 'KITCHEN_STAFF',
      title: 'Kitchen Display System (KDS)',
      persona: 'Chef Vikram (Head Barista)',
      description: 'Dedicated high-contrast interface for baristas to accept, prepare, pack and dispatch orders.',
      icon: Utensils,
      accentColor: 'border-orange-500 bg-orange-950 text-white',
      features: ['Real-time ticket queue', 'Cooking instructions & customizations', 'Accept/Reject workflow', 'Mark Preparing → Ready → Delivered'],
    },
    {
      role: 'ADMIN',
      title: 'Cafe Owner & Admin Portal',
      persona: 'Priya Mehta (Cafe Owner & Manager)',
      description: 'Manage menu items, live prices, discounts, category taxonomy, and staff accounts.',
      icon: Shield,
      accentColor: 'border-neutral-700 bg-neutral-900 text-white',
      features: ['Live price updates (Instant Sync)', 'Category & Menu Manager', '20% OFF Deal Creation', 'Sales overview & order monitoring'],
    },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-xs p-4 select-none">
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        className="w-full max-w-md bg-white rounded-3xl p-5 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto"
      >
        <div className="flex items-center justify-between border-b border-neutral-100 pb-3">
          <div className="flex items-center gap-2">
            <CoffeePandaLogo size="xs" />
            <div>
              <h3 className="text-sm font-black text-neutral-900">Switch Demo Role</h3>
              <p className="text-[11px] text-neutral-500">Test cross-role real-time workflows</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-full text-neutral-400 hover:text-neutral-700 hover:bg-neutral-100"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-3">
          {roles.map((item) => {
            const isSelected = currentRole === item.role;
            const Icon = item.icon;

            return (
              <div
                key={item.role}
                onClick={() => {
                  switchRole(item.role);
                  onClose();
                }}
                className={`p-4 rounded-2xl border-2 transition-all cursor-pointer relative ${
                  isSelected
                    ? `${item.accentColor} shadow-md`
                    : 'border-neutral-200 bg-white hover:border-amber-300 hover:bg-amber-50/30'
                }`}
                id={`select-role-${item.role.toLowerCase()}`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2.5">
                    <div
                      className={`p-2 rounded-xl ${
                        isSelected ? 'bg-white/20' : 'bg-neutral-100 text-neutral-800'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="text-xs font-black">{item.title}</h4>
                      <span className="text-[11px] opacity-80 block font-semibold">
                        {item.persona}
                      </span>
                    </div>
                  </div>

                  {isSelected && (
                    <span className="w-5 h-5 rounded-full bg-emerald-500 text-white flex items-center justify-center">
                      <Check className="w-3 h-3 stroke-[3]" />
                    </span>
                  )}
                </div>

                <p className="text-[11px] mt-2 opacity-90 leading-relaxed">{item.description}</p>

                <div className="mt-2.5 pt-2 border-t border-black/10 flex flex-wrap gap-1">
                  {item.features.map((f, i) => (
                    <span
                      key={i}
                      className="text-[10px] px-1.5 py-0.2 rounded-md bg-black/5 font-medium"
                    >
                      • {f}
                    </span>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        <div className="pt-2 border-t border-neutral-100 flex items-center justify-between">
          <button
            onClick={() => {
              resetToInitialDemoState();
              onClose();
            }}
            className="text-xs text-neutral-500 hover:text-neutral-900 font-semibold flex items-center gap-1"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Reset Demo Data</span>
          </button>

          <button
            onClick={onClose}
            className="px-4 py-2 bg-neutral-900 hover:bg-neutral-800 text-white text-xs font-bold rounded-xl"
          >
            Done
          </button>
        </div>
      </motion.div>
    </div>
  );
};
