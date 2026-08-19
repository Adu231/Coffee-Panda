import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Utensils,
  Clock,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Sparkles,
  MapPin,
  Flame,
  Volume2,
  VolumeX,
  ChevronRight,
  User,
} from 'lucide-react';
import { Order } from '../../types';
import { useCafe } from '../../context/CafeContext';

type KitchenFilterTab = 'new' | 'active' | 'ready' | 'completed' | 'all';

export const KitchenApp: React.FC = () => {
  const { orders, updateOrderStatus, rejectOrder, switchRole } = useCafe();

  const [activeTab, setActiveTab] = useState<KitchenFilterTab>('new');
  const [searchQuery, setSearchQuery] = useState('');
  const [rejectModalOrderId, setRejectModalOrderId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState('Kitchen peak capacity reached. Please try in 20 mins.');
  const [soundEnabled, setSoundEnabled] = useState(true);

  // Grouped order counts
  const newOrders = useMemo(() => orders.filter((o) => o.orderStatus === 'Pending'), [orders]);
  const activeOrders = useMemo(
    () => orders.filter((o) => o.orderStatus === 'Accepted' || o.orderStatus === 'Preparing'),
    [orders]
  );
  const readyOrders = useMemo(() => orders.filter((o) => o.orderStatus === 'Ready'), [orders]);
  const completedOrders = useMemo(
    () => orders.filter((o) => o.orderStatus === 'Completed' || o.orderStatus === 'Rejected'),
    [orders]
  );

  const displayedOrders = useMemo(() => {
    let list: Order[] = [];
    if (activeTab === 'new') list = newOrders;
    else if (activeTab === 'active') list = activeOrders;
    else if (activeTab === 'ready') list = readyOrders;
    else if (activeTab === 'completed') list = completedOrders;
    else list = orders;

    if (!searchQuery.trim()) return list;
    const q = searchQuery.toLowerCase();
    return list.filter(
      (o) =>
        o.id.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q) ||
        o.customerPhone.includes(q) ||
        o.items.some((i) => i.name.toLowerCase().includes(q))
    );
  }, [activeTab, newOrders, activeOrders, readyOrders, completedOrders, orders, searchQuery]);

  const handleConfirmReject = () => {
    if (!rejectModalOrderId) return;
    rejectOrder(rejectModalOrderId, rejectReason);
    setRejectModalOrderId(null);
  };

  return (
    <div className="flex flex-col min-h-full pb-24 bg-[#F7F5F2] text-[#2D2424] font-sans select-none">
      {/* Sleek Theme Kitchen KDS Header */}
      <div className="bg-white border-b border-gray-100 px-4 py-3.5 sticky top-0 z-30 shadow-xs">
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold text-[#2D2424]">Kitchen Staff Dashboard</h2>
              <span className="w-2 h-2 rounded-full bg-[#10B981] animate-ping"></span>
            </div>
            <p className="text-[11px] text-gray-400">Operational Order Management</p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setSoundEnabled(!soundEnabled)}
              className={`p-2 rounded-xl border text-xs transition-colors ${
                soundEnabled
                  ? 'bg-[#FDF9F4] text-[#D2B48C] border-[#D2B48C]'
                  : 'bg-gray-100 text-gray-400 border-gray-200'
              }`}
              title={soundEnabled ? 'Audio alerts active' : 'Audio muted'}
            >
              {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>

            <button
              onClick={() => switchRole('CUSTOMER')}
              className="text-[11px] font-bold bg-[#2D2424] hover:bg-[#3D3232] text-white px-3 py-1.5 rounded-lg shadow-xs transition-all flex items-center gap-1"
              id="kitchen-switch-to-cust-btn"
            >
              <span>Customer</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Sleek Tab Filter Buttons */}
        <div className="flex gap-2 overflow-x-auto pt-3 pb-1 no-scrollbar">
          {[
            { id: 'new', label: 'Pending', count: newOrders.length, alert: newOrders.length > 0 },
            { id: 'active', label: 'Active', count: activeOrders.length },
            { id: 'ready', label: 'Ready', count: readyOrders.length },
            { id: 'completed', label: 'Delivered', count: completedOrders.length },
            { id: 'all', label: 'History', count: orders.length },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as KitchenFilterTab)}
              className={`flex-shrink-0 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                activeTab === tab.id
                  ? 'bg-[#2D2424] text-white shadow-xs'
                  : 'bg-gray-100 text-gray-400 hover:text-gray-700'
              }`}
              id={`kitchen-tab-${tab.id}`}
            >
              <span>{tab.label}</span>
              <span
                className={`text-[9px] px-1.5 py-0.2 rounded-full font-bold ${
                  tab.alert
                    ? 'bg-[#E67E22] text-white'
                    : activeTab === tab.id
                    ? 'bg-[#3D3232] text-white'
                    : 'bg-gray-200 text-gray-500'
                }`}
              >
                {tab.count}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Main Order Queue Body */}
      <div className="p-4 space-y-4 flex-1">
        {displayedOrders.length === 0 ? (
          <div className="flex flex-col items-center justify-center min-h-[45vh] text-center p-6 bg-white rounded-2xl border border-gray-100">
            <div className="w-14 h-14 rounded-full bg-[#FDF9F4] text-[#D2B48C] flex items-center justify-center mb-2">
              <CheckCircle2 className="w-7 h-7 stroke-[1.5]" />
            </div>
            <h3 className="text-sm font-bold text-[#2D2424]">No Orders in Queue</h3>
            <p className="text-xs text-gray-400 max-w-xs mt-1">
              All tickets processed! Place a new customer order to test live kitchen dispatch.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {displayedOrders.map((order) => {
              const isNew = order.orderStatus === 'Pending';
              const isPreparing = order.orderStatus === 'Preparing';
              const isReady = order.orderStatus === 'Ready';
              const isCompleted = order.orderStatus === 'Completed';
              const isRejected = order.orderStatus === 'Rejected';

              return (
                <div
                  key={order.id}
                  className={`rounded-2xl p-4 shadow-sm transition-all relative overflow-hidden ${
                    isNew
                      ? 'border-2 border-[#D2B48C] bg-[#FDF9F4]'
                      : 'border border-gray-200 bg-white'
                  }`}
                  id={`kitchen-order-card-${order.id}`}
                >
                  {/* Top Right Corner Badge for New Orders */}
                  {isNew && (
                    <div className="absolute top-0 right-0 bg-[#D2B48C] text-white px-4 py-1 text-[10px] font-bold rounded-bl-xl tracking-wider">
                      NEW ORDER
                    </div>
                  )}

                  <div className="flex flex-col gap-3">
                    {/* Header Row */}
                    <div className="flex justify-between border-b border-gray-200/60 pb-2">
                      <div>
                        <span className="font-bold text-sm text-[#2D2424] block">
                          Order #{order.id}
                        </span>
                        <span className="text-[11px] text-gray-400 flex items-center gap-1 mt-0.5">
                          <User className="w-3 h-3" />
                          <strong className="text-[#2D2424]">{order.customerName}</strong> ({order.customerPhone})
                        </span>
                      </div>
                      <div className="text-right">
                        <span className="text-xs text-gray-500 font-mono">
                          {new Date(order.createdAt).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                        <span className="text-xs font-bold text-[#2D2424] block mt-0.5">
                          ₹{order.total} <span className="text-[9px] text-gray-400 font-normal">COD</span>
                        </span>
                      </div>
                    </div>

                    {/* Delivery Destination */}
                    <div className="flex items-start gap-1.5 text-xs text-gray-600 bg-white/70 p-2 rounded-xl border border-gray-100">
                      <MapPin className="w-3.5 h-3.5 text-[#D2B48C] flex-shrink-0 mt-0.5" />
                      <span className="truncate">{order.deliveryAddress.address}</span>
                    </div>

                    {/* Special Instructions Note */}
                    {order.specialInstructions && (
                      <div className="p-2 bg-[#FFF9E5] border border-[#FAD02C]/40 rounded-xl text-[11px] text-[#856404] flex items-center gap-1.5">
                        <AlertCircle className="w-3.5 h-3.5 text-[#856404] flex-shrink-0" />
                        <span>"{order.specialInstructions}"</span>
                      </div>
                    )}

                    {/* Itemized list */}
                    <div className="space-y-1.5 py-1">
                      {order.items.map((item, idx) => (
                        <div key={idx} className="flex justify-between items-center text-xs">
                          <div className="flex items-center gap-2">
                            <span className="w-5 h-5 rounded-md bg-[#2D2424]/5 text-[#2D2424] font-bold flex items-center justify-center text-[10px]">
                              {item.quantity}x
                            </span>
                            <div>
                              <span className="font-semibold text-[#2D2424]">{item.name}</span>
                              {item.customization && (
                                <span className="text-[10px] text-gray-500 ml-1.5">
                                  ({[item.customization.temperature, item.customization.milk, item.customization.sugar].filter(Boolean).join(', ')})
                                </span>
                              )}
                            </div>
                          </div>
                          <span className="font-bold text-[#2D2424]">₹{item.price * item.quantity}</span>
                        </div>
                      ))}
                    </div>

                    {/* Action Buttons styled to Sleek theme */}
                    <div className="mt-2 pt-2 border-t border-gray-100 flex gap-2">
                      {isNew && (
                        <>
                          <button
                            onClick={() => updateOrderStatus(order.id, 'Accepted')}
                            className="flex-1 bg-[#10B981] hover:bg-[#059669] text-white py-2.5 rounded-lg text-xs font-bold uppercase transition-all shadow-xs"
                            id={`accept-order-${order.id}`}
                          >
                            Accept Order
                          </button>
                          <button
                            onClick={() => setRejectModalOrderId(order.id)}
                            className="px-4 bg-gray-200 hover:bg-gray-300 text-gray-600 py-2.5 rounded-lg text-xs font-bold uppercase transition-all"
                            id={`reject-order-${order.id}`}
                          >
                            Reject
                          </button>
                        </>
                      )}

                      {order.orderStatus === 'Accepted' && (
                        <button
                          onClick={() => updateOrderStatus(order.id, 'Preparing')}
                          className="w-full bg-[#E67E22] hover:bg-[#d35400] text-white py-2.5 rounded-lg text-xs font-bold uppercase tracking-wide transition-all shadow-xs flex items-center justify-center gap-1.5"
                          id={`start-prep-order-${order.id}`}
                        >
                          <Flame className="w-4 h-4" />
                          <span>Start Brewing / Cooking</span>
                        </button>
                      )}

                      {isPreparing && (
                        <button
                          onClick={() => updateOrderStatus(order.id, 'Ready')}
                          className="w-full bg-[#D2B48C] hover:bg-[#c2a278] text-white py-2.5 rounded-lg text-xs font-bold uppercase tracking-wide transition-all shadow-xs flex items-center justify-center gap-1.5"
                          id={`mark-ready-order-${order.id}`}
                        >
                          <Sparkles className="w-4 h-4" />
                          <span>Mark as Ready</span>
                        </button>
                      )}

                      {isReady && (
                        <button
                          onClick={() => updateOrderStatus(order.id, 'Completed')}
                          className="w-full bg-[#2D2424] hover:bg-[#3D3232] text-white py-2.5 rounded-lg text-xs font-bold uppercase tracking-wide transition-all shadow-xs flex items-center justify-center gap-1.5"
                          id={`complete-order-${order.id}`}
                        >
                          <CheckCircle2 className="w-4 h-4" />
                          <span>Mark Delivered (COD Collected)</span>
                        </button>
                      )}

                      {isCompleted && (
                        <div className="w-full py-2 bg-gray-50 text-center rounded-lg text-xs text-gray-500 font-medium">
                          ✓ Completed & Dispatched
                        </div>
                      )}

                      {isRejected && (
                        <div className="w-full py-2 bg-red-50 text-center rounded-lg text-xs text-red-600 font-medium">
                          ✗ Rejected: {order.rejectionReason}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Reject Reason Modal */}
      <AnimatePresence>
        {rejectModalOrderId && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="w-full max-w-sm bg-white border border-gray-100 p-5 rounded-3xl text-[#2D2424] shadow-2xl space-y-4"
            >
              <div className="flex items-center gap-2 text-red-600">
                <AlertCircle className="w-5 h-5" />
                <h3 className="text-sm font-bold">Reject Order #{rejectModalOrderId}</h3>
              </div>

              <p className="text-xs text-gray-500">
                Select an operational reason to notify the customer:
              </p>

              <div className="space-y-2">
                {[
                  'Kitchen peak rush - temporarily out of stock',
                  'Item ingredients unavailable right now',
                  'Outside operational delivery radius',
                ].map((reason) => (
                  <button
                    key={reason}
                    type="button"
                    onClick={() => setRejectReason(reason)}
                    className={`w-full text-left text-xs p-2.5 rounded-xl border transition-colors ${
                      rejectReason === reason
                        ? 'bg-red-50 border-red-400 text-red-900 font-bold'
                        : 'bg-gray-50 border-gray-200 text-gray-600'
                    }`}
                  >
                    {reason}
                  </button>
                ))}
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  onClick={() => setRejectModalOrderId(null)}
                  className="flex-1 py-2.5 rounded-xl bg-gray-100 text-xs font-semibold hover:bg-gray-200"
                >
                  Cancel
                </button>
                <button
                  onClick={handleConfirmReject}
                  className="flex-1 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold shadow-xs"
                >
                  Confirm Reject
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
