import React, { useEffect } from 'react';
import { motion } from 'motion/react';
import confetti from 'canvas-confetti';
import { CheckCircle2, Clock, MapPin, ArrowRight, Home } from 'lucide-react';
import { useCafe } from '../../context/CafeContext';

interface OrderConfirmationViewProps {
  orderId: string;
  onTrackOrder: (orderId: string) => void;
  onBackToHome: () => void;
}

export const OrderConfirmationView: React.FC<OrderConfirmationViewProps> = ({
  orderId,
  onTrackOrder,
  onBackToHome,
}) => {
  const { getOrderById } = useCafe();
  const order = getOrderById(orderId);

  useEffect(() => {
    confetti({
      particleCount: 100,
      spread: 80,
      origin: { y: 0.5 },
      colors: ['#D2B48C', '#2D2424', '#10B981', '#E67E22'],
    });
  }, []);

  if (!order) {
    return (
      <div className="p-6 text-center bg-[#F7F5F2]">
        <p className="text-[#2D2424]">Order not found</p>
        <button onClick={onBackToHome} className="mt-4 text-[#2D2424] font-bold">Go Home</button>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-full pb-28 px-4 pt-6 text-center bg-[#F7F5F2]">
      {/* Celebration Icon */}
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: 'spring', damping: 15 }}
        className="w-20 h-20 bg-[#FDF9F4] border-2 border-[#D2B48C] rounded-full flex items-center justify-center mx-auto mb-3 shadow-sm relative"
      >
        <CheckCircle2 className="w-10 h-10 text-[#10B981] stroke-[2]" />
      </motion.div>

      <span className="text-[10px] font-bold text-[#E67E22] uppercase tracking-wider">
        Order Received
      </span>
      <h1 className="text-xl font-bold text-[#2D2424] mt-0.5">Thank You, {order.customerName.split(' ')[0]}!</h1>
      <p className="text-xs text-gray-500 max-w-xs mx-auto mt-1 leading-relaxed">
        Your order has been transmitted directly to the Coffee Panda kitchen.
      </p>

      {/* Order Badge Card */}
      <div className="mt-5 bg-white rounded-2xl border border-gray-100 p-4 shadow-xs text-left space-y-4">
        {/* Order ID & Estimated Time */}
        <div className="flex items-center justify-between pb-3 border-b border-gray-100">
          <div>
            <span className="text-[10px] uppercase font-bold text-gray-400">Order ID</span>
            <h3 className="text-base font-bold text-[#2D2424] tracking-tight">{order.id}</h3>
          </div>
          <div className="text-right">
            <span className="text-[10px] uppercase font-bold text-gray-400">Est. Arrival</span>
            <div className="flex items-center gap-1 text-[#2D2424] font-bold text-xs">
              <Clock className="w-3.5 h-3.5 text-[#D2B48C]" />
              <span>25-35 Mins</span>
            </div>
          </div>
        </div>

        {/* Delivery Details */}
        <div className="flex items-start gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-[#FDF2E9] text-[#2D2424] flex items-center justify-center flex-shrink-0 mt-0.5">
            <MapPin className="w-3.5 h-3.5 text-[#D2B48C]" />
          </div>
          <div>
            <span className="text-[10px] uppercase font-bold text-gray-400">Delivery Address</span>
            <p className="text-xs font-bold text-[#2D2424] mt-0.5">{order.deliveryAddress.address}</p>
          </div>
        </div>

        {/* Payment Summary */}
        <div className="flex items-center justify-between pt-2.5 border-t border-gray-50 bg-[#FDF9F4] p-2.5 rounded-xl border border-[#D2B48C]/20">
          <div>
            <span className="text-[9px] uppercase font-bold text-gray-400">Payment</span>
            <p className="text-xs font-bold text-[#2D2424]">Cash on Delivery (COD)</p>
          </div>
          <div className="text-right">
            <span className="text-[9px] uppercase font-bold text-gray-400">Total</span>
            <p className="text-sm font-bold text-[#2D2424]">₹{order.total}</p>
          </div>
        </div>

        {/* Items preview */}
        <div>
          <span className="text-[10px] uppercase font-bold text-gray-400 block mb-1">
            Ordered Items ({order.items.reduce((s, i) => s + i.quantity, 0)})
          </span>
          <div className="space-y-1">
            {order.items.map((item, idx) => (
              <div key={idx} className="flex justify-between text-xs text-gray-600">
                <span>
                  {item.quantity}x {item.name}
                </span>
                <span className="font-bold text-[#2D2424]">₹{item.price * item.quantity}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Navigation Actions */}
      <div className="mt-5 space-y-2">
        <button
          onClick={() => onTrackOrder(order.id)}
          className="w-full py-3 bg-[#2D2424] hover:bg-[#3D3232] text-white text-xs font-bold rounded-xl shadow-md active:scale-98 transition-all flex items-center justify-center gap-2"
          id="track-order-live-btn"
        >
          <span>Track Order Status Live</span>
          <ArrowRight className="w-4 h-4 text-[#D2B48C]" />
        </button>

        <button
          onClick={onBackToHome}
          className="w-full py-2.5 bg-white hover:bg-gray-100 border border-gray-200 text-[#2D2424] text-xs font-bold rounded-xl transition-colors flex items-center justify-center gap-2"
          id="confirmation-back-home-btn"
        >
          <Home className="w-4 h-4" />
          <span>Back to Menu</span>
        </button>
      </div>
    </div>
  );
};
