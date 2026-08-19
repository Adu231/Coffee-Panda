import React from 'react';
import { motion } from 'motion/react';
import { Sparkles, CheckCircle2, ArrowRight, X, Coffee, Utensils, Shield, RotateCcw } from 'lucide-react';
import { CoffeePandaLogo } from './CoffeePandaLogo';
import { useCafe } from '../../context/CafeContext';

interface DemoGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const DemoGuideModal: React.FC<DemoGuideModalProps> = ({ isOpen, onClose }) => {
  const { switchRole, resetToInitialDemoState } = useCafe();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-xs p-4 select-none">
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        className="w-full max-w-lg bg-white rounded-3xl p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto"
      >
        <div className="flex items-center justify-between border-b border-neutral-100 pb-3">
          <div className="flex items-center gap-2.5">
            <CoffeePandaLogo size="sm" />
            <div>
              <h3 className="text-sm font-black text-neutral-900">Coffee Panda Prototype Tour</h3>
              <p className="text-[11px] text-neutral-500">End-to-End Client Demo Scenarios</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full text-neutral-400 hover:text-neutral-700 hover:bg-neutral-100"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-3.5 text-xs text-neutral-700">
          {/* Step 1 */}
          <div className="p-3.5 rounded-2xl bg-amber-50/70 border border-amber-200/80 space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="font-extrabold text-amber-900 flex items-center gap-1.5">
                <Coffee className="w-4 h-4 text-amber-700" />
                Scenario 1: Customer Ordering Flow
              </span>
              <button
                onClick={() => {
                  switchRole('CUSTOMER');
                  onClose();
                }}
                className="text-[10px] font-bold bg-amber-600 text-white px-2 py-0.5 rounded-md hover:bg-amber-700"
              >
                Go to Customer
              </button>
            </div>
            <p className="text-[11px] text-neutral-600 leading-relaxed">
              1. Browse menu categories, search drinks, and click any coffee to customize milk/sugar/temp.
              <br />
              2. Click "Deliver to" to test the interactive delivery location picker.
              <br />
              3. View Bag and place order via <strong>Cash on Delivery (COD)</strong> to generate a ticket (e.g., <strong>CP-1001</strong>).
            </p>
          </div>

          {/* Step 2 */}
          <div className="p-3.5 rounded-2xl bg-orange-50/70 border border-orange-200/80 space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="font-extrabold text-orange-950 flex items-center gap-1.5">
                <Utensils className="w-4 h-4 text-orange-700" />
                Scenario 2: Kitchen Staff Processing
              </span>
              <button
                onClick={() => {
                  switchRole('KITCHEN_STAFF');
                  onClose();
                }}
                className="text-[10px] font-bold bg-orange-600 text-white px-2 py-0.5 rounded-md hover:bg-orange-700"
              >
                Go to Kitchen
              </button>
            </div>
            <p className="text-[11px] text-neutral-600 leading-relaxed">
              1. Switch to <strong>Kitchen Staff KDS</strong> to see the incoming customer order ticket.
              <br />
              2. Click <strong>Accept Order</strong> &rarr; <strong>Start Preparing</strong> &rarr; <strong>Mark Ready</strong> &rarr; <strong>Delivered</strong>.
              <br />
              3. Switch back to Customer App to witness live status stepper synchronization in real-time!
            </p>
          </div>

          {/* Step 3 */}
          <div className="p-3.5 rounded-2xl bg-neutral-100 border border-neutral-300 space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="font-extrabold text-neutral-900 flex items-center gap-1.5">
                <Shield className="w-4 h-4 text-neutral-700" />
                Scenario 3: Admin Real-time Catalog & Offer Edits
              </span>
              <button
                onClick={() => {
                  switchRole('ADMIN');
                  onClose();
                }}
                className="text-[10px] font-bold bg-neutral-900 text-white px-2 py-0.5 rounded-md hover:bg-neutral-800"
              >
                Go to Admin
              </button>
            </div>
            <p className="text-[11px] text-neutral-600 leading-relaxed">
              1. Switch to <strong>Admin Portal</strong> &rarr; Click <strong>Menu</strong> or <strong>Offers</strong>.
              <br />
              2. Increase any coffee price (e.g. +₹10) or toggle "Out of Stock" or create a 20% discount offer.
              <br />
              3. Switch back to Customer: the updated price, out-of-stock badge, and discount discount auto-calculate immediately!
            </p>
          </div>
        </div>

        <div className="pt-2 border-t border-neutral-100 flex items-center justify-between">
          <button
            onClick={() => {
              resetToInitialDemoState();
              onClose();
            }}
            className="text-xs text-neutral-500 hover:text-neutral-900 font-semibold flex items-center gap-1"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Demo Data</span>
          </button>

          <button
            onClick={onClose}
            className="px-5 py-2.5 bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold rounded-xl shadow-md"
          >
            Start Interactive Demo
          </button>
        </div>
      </motion.div>
    </div>
  );
};
