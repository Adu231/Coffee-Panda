import React from 'react';
import {
  CheckCircle2,
  Clock,
  Utensils,
  Sparkles,
  Truck,
  AlertCircle,
  MapPin,
  Phone,
  ArrowLeft,
  ChevronRight,
} from 'lucide-react';
import { OrderStatus } from '../../types';
import { useCafe } from '../../context/CafeContext';

interface OrderTrackingViewProps {
  orderId?: string | null;
  onBack: () => void;
  onSwitchToKitchenDemo?: () => void;
}

const STEPS: { status: OrderStatus; label: string; description: string; icon: React.ComponentType<{ className?: string }> }[] = [
  {
    status: 'Pending',
    label: 'Order Placed',
    description: 'Received by Coffee Panda & awaiting kitchen confirmation',
    icon: Clock,
  },
  {
    status: 'Accepted',
    label: 'Order Accepted',
    description: 'Kitchen has accepted your ticket and allocated baristas',
    icon: CheckCircle2,
  },
  {
    status: 'Preparing',
    label: 'Brewing & Cooking',
    description: 'Your beverages & fresh food items are being prepared with care',
    icon: Utensils,
  },
  {
    status: 'Ready',
    label: 'Packed & Ready',
    description: 'Order packed in tamper-proof bag & ready for delivery',
    icon: Sparkles,
  },
  {
    status: 'Completed',
    label: 'Order Delivered',
    description: 'Enjoy your Coffee Panda treats! COD payment collected.',
    icon: Truck,
  },
];

export const OrderTrackingView: React.FC<OrderTrackingViewProps> = ({
  orderId,
  onBack,
  onSwitchToKitchenDemo,
}) => {
  const { orders } = useCafe();

  // Find target order or latest customer order
  const order = (orderId ? orders.find((o) => o.id === orderId) : orders[0]) || orders[0];

  if (!order) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[70vh] p-6 text-center bg-[#F7F5F2]">
        <AlertCircle className="w-12 h-12 text-gray-400 mb-3" />
        <h2 className="text-base font-bold text-[#2D2424]">No Active Orders to Track</h2>
        <p className="text-xs text-gray-500 mt-1 mb-4">Place a new order from our menu.</p>
        <button
          onClick={onBack}
          className="px-5 py-2.5 bg-[#2D2424] text-white rounded-xl text-xs font-bold"
        >
          Go to Menu
        </button>
      </div>
    );
  }

  const currentStepIndex = STEPS.findIndex((s) => s.status === order.orderStatus);
  const isRejected = order.orderStatus === 'Rejected';

  return (
    <div className="flex flex-col min-h-full pb-32 px-4 pt-3 bg-[#F7F5F2]">
      {/* Top Header */}
      <div className="flex items-center justify-between py-3 border-b border-gray-200/60">
        <div className="flex items-center gap-2.5">
          <button
            onClick={onBack}
            className="w-8 h-8 rounded-full bg-white text-[#2D2424] flex items-center justify-center border border-gray-200 hover:bg-gray-100"
            id="tracking-back-btn"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <h1 className="text-base font-bold text-[#2D2424] leading-tight">
              Tracking Order #{order.id}
            </h1>
            <span className="text-[11px] text-gray-400">
              Placed at {new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <span className="text-xs font-bold text-[#2D2424] bg-[#FDF2E9] px-2.5 py-1 rounded-full border border-[#D2B48C]/50">
            {order.orderStatus}
          </span>
        </div>
      </div>

      {/* Live Status Header Banner */}
      <div className="mt-4 bg-[#2D2424] text-white rounded-2xl p-5 shadow-lg relative overflow-hidden">
        <div className="relative z-10">
          <span className="text-[10px] font-bold text-[#D2B48C] uppercase tracking-wider block mb-1">
            Live Order Status
          </span>
          <h2 className="text-lg font-bold text-white leading-tight">
            {isRejected
              ? 'Order Could Not Be Fulfilled'
              : order.orderStatus === 'Pending'
              ? 'Transmitting to Kitchen...'
              : order.orderStatus === 'Accepted'
              ? 'Barista Accepted Your Order!'
              : order.orderStatus === 'Preparing'
              ? 'Brewing Espresso & Toasting...'
              : order.orderStatus === 'Ready'
              ? 'Packed Fresh & Dispatching!'
              : 'Delivered • Enjoy Your Coffee!'}
          </h2>

          <p className="text-xs text-gray-300 mt-1 leading-relaxed max-w-xs">
            {isRejected
              ? `Reason: ${order.rejectionReason || 'Kitchen capacity full'}`
              : 'Our kitchen team updates status in real-time.'}
          </p>

          {/* Switch to Kitchen Demo hint */}
          {onSwitchToKitchenDemo && (
            <button
              onClick={onSwitchToKitchenDemo}
              className="mt-3.5 inline-flex items-center gap-1.5 text-[11px] font-bold bg-[#D2B48C]/20 hover:bg-[#D2B48C]/30 text-[#D2B48C] border border-[#D2B48C]/40 px-3 py-1.5 rounded-xl transition-all"
              id="switch-kitchen-hint-btn"
            >
              <span>Switch to Kitchen Staff Panel to Process Ticket</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Interactive Status Timeline Stepper */}
      <div className="mt-4 bg-white rounded-2xl border border-gray-100 p-4 shadow-xs">
        <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-4">
          Preparation Journey
        </h3>

        {isRejected ? (
          <div className="p-4 bg-red-50 border border-red-200 rounded-xl flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
            <div>
              <h4 className="text-xs font-bold text-red-900">Order Rejected</h4>
              <p className="text-xs text-red-700 mt-0.5">
                {order.rejectionReason || 'The kitchen was unable to accept this order at the moment.'}
              </p>
            </div>
          </div>
        ) : (
          <div className="relative pl-6 space-y-5">
            {/* Vertical Connecting Line */}
            <div className="absolute left-[11px] top-3 bottom-3 w-0.5 bg-gray-200"></div>

            {STEPS.map((step, idx) => {
              const isPast = currentStepIndex > idx;
              const isCurrent = currentStepIndex === idx;
              const StepIcon = step.icon;

              return (
                <div key={step.status} className="relative flex items-start gap-3">
                  {/* Step Circle Indicator */}
                  <div
                    className={`w-6 h-6 rounded-full flex items-center justify-center -ml-6 z-10 transition-all ${
                      isPast
                        ? 'bg-[#10B981] text-white shadow-xs'
                        : isCurrent
                        ? 'bg-[#2D2424] text-white shadow-md ring-4 ring-[#D2B48C]/30 animate-pulse'
                        : 'bg-gray-100 text-gray-400 border border-gray-200'
                    }`}
                  >
                    {isPast ? (
                      <CheckCircle2 className="w-3.5 h-3.5" />
                    ) : (
                      <StepIcon className="w-3 h-3" />
                    )}
                  </div>

                  {/* Step Description */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <h4
                        className={`text-xs font-bold ${
                          isCurrent
                            ? 'text-[#2D2424]'
                            : isPast
                            ? 'text-gray-900'
                            : 'text-gray-400'
                        }`}
                      >
                        {step.label}
                      </h4>
                      {isCurrent && (
                        <span className="text-[9px] font-bold uppercase text-[#D2B48C] bg-[#FDF9F4] border border-[#D2B48C]/40 px-2 py-0.2 rounded-full">
                          In Progress
                        </span>
                      )}
                    </div>
                    <p
                      className={`text-[10px] mt-0.5 leading-relaxed ${
                        isCurrent
                          ? 'text-gray-600 font-medium'
                          : isPast
                          ? 'text-gray-500'
                          : 'text-gray-400'
                      }`}
                    >
                      {step.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Delivery Destination & Contact Details */}
      <div className="mt-4 bg-white rounded-2xl border border-gray-100 p-4 shadow-xs space-y-3">
        <div className="flex items-start gap-3">
          <div className="w-8 h-8 rounded-xl bg-[#FDF2E9] text-[#2D2424] flex items-center justify-center flex-shrink-0 mt-0.5">
            <MapPin className="w-4 h-4 text-[#D2B48C]" />
          </div>
          <div>
            <span className="text-[10px] uppercase font-bold text-gray-400">Destination</span>
            <p className="text-xs font-bold text-[#2D2424] mt-0.5">{order.deliveryAddress.address}</p>
          </div>
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-gray-100 text-xs">
          <div className="flex items-center gap-1.5 text-gray-600">
            <Phone className="w-3.5 h-3.5 text-[#D2B48C]" />
            <span>Need Help? Call Cafe</span>
          </div>
          <span className="font-bold text-[#2D2424]">+91 98765 43210</span>
        </div>
      </div>
    </div>
  );
};
