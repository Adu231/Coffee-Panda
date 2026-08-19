import React from 'react';
import { ChevronRight, ShoppingBag } from 'lucide-react';
import { useCafe } from '../../context/CafeContext';

interface OrderHistoryViewProps {
  onSelectOrder: (orderId: string) => void;
  onGoToMenu: () => void;
}

export const OrderHistoryView: React.FC<OrderHistoryViewProps> = ({
  onSelectOrder,
  onGoToMenu,
}) => {
  const { orders } = useCafe();

  return (
    <div className="flex flex-col min-h-full pb-32 px-4 pt-3 bg-[#F7F5F2]">
      {/* Header */}
      <div className="py-3 border-b border-gray-200/60 mb-4">
        <h1 className="text-base font-bold text-[#2D2424] leading-tight">Order History</h1>
        <p className="text-xs text-gray-400">Track and review all your Coffee Panda orders</p>
      </div>

      {orders.length === 0 ? (
        <div className="flex flex-col items-center justify-center min-h-[60vh] p-6 text-center">
          <div className="w-16 h-16 rounded-full bg-gray-100 text-gray-400 flex items-center justify-center mb-3">
            <ShoppingBag className="w-8 h-8" />
          </div>
          <h3 className="text-sm font-bold text-[#2D2424]">No Orders Yet</h3>
          <p className="text-xs text-gray-400 max-w-xs mt-1 mb-4">
            You haven't placed any orders with Coffee Panda. Browse our menu to start!
          </p>
          <button
            onClick={onGoToMenu}
            className="px-5 py-2.5 bg-[#2D2424] hover:bg-[#3D3232] text-white rounded-xl text-xs font-bold shadow-xs transition-all"
          >
            Explore Menu
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {orders.map((order) => {
            const statusBadge: Record<string, string> = {
              Pending: 'bg-[#FFF9E5] text-[#856404] border-[#FAD02C]/40',
              Accepted: 'bg-blue-50 text-blue-800 border-blue-200',
              Preparing: 'bg-[#FDF2E9] text-[#E67E22] border-[#D2B48C]/40',
              Ready: 'bg-[#10B981]/15 text-[#10B981] border-[#10B981]/30',
              Completed: 'bg-[#10B981]/15 text-[#10B981] border-[#10B981]/30',
              Rejected: 'bg-red-50 text-red-700 border-red-200',
            };

            const itemCount = order.items.reduce((s, i) => s + i.quantity, 0);

            return (
              <div
                key={order.id}
                onClick={() => onSelectOrder(order.id)}
                className="bg-white rounded-2xl border border-gray-100 p-4 shadow-xs hover:border-gray-200 transition-all cursor-pointer group"
              >
                <div className="flex items-center justify-between pb-2 border-b border-gray-50">
                  <div>
                    <span className="text-xs font-bold text-[#2D2424] group-hover:text-[#D2B48C] transition-colors">
                      Order #{order.id}
                    </span>
                    <span className="text-[10px] text-gray-400 block">
                      {new Date(order.createdAt).toLocaleDateString([], {
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </div>

                  <span
                    className={`text-[9px] font-bold uppercase px-2.5 py-0.5 rounded-full border ${
                      statusBadge[order.orderStatus] || 'bg-gray-100 text-gray-700'
                    }`}
                  >
                    {order.orderStatus}
                  </span>
                </div>

                {/* Items preview */}
                <div className="py-2 text-xs text-gray-600 line-clamp-2 leading-relaxed">
                  {order.items.map((i) => `${i.quantity}x ${i.name}`).join(', ')}
                </div>

                <div className="pt-2 border-t border-gray-50 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-[#2D2424]">₹{order.total}</span>
                    <span className="text-[10px] text-gray-400">({itemCount} items • COD)</span>
                  </div>

                  <div className="flex items-center gap-1 text-xs font-bold text-[#2D2424] group-hover:translate-x-1 transition-transform">
                    <span>Track Status</span>
                    <ChevronRight className="w-3.5 h-3.5 text-[#D2B48C]" />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
