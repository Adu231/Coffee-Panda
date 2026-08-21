import React, { useState } from 'react';
import { motion } from 'motion/react';
import confetti from 'canvas-confetti';
import {
  ShoppingBag,
  Plus,
  Minus,
  Trash2,
  MapPin,
  Clock,
  Sparkles,
  Banknote,
  ArrowLeft,
  CheckCircle2,
} from 'lucide-react';
import { useCafe } from '../../context/CafeContext';
import { LocationPickerModal } from './LocationPickerModal';

interface CartViewProps {
  onBackToMenu: () => void;
  onOrderPlacedSuccess: (orderId: string) => void;
}

export const CartView: React.FC<CartViewProps> = ({
  onBackToMenu,
  onOrderPlacedSuccess,
}) => {
  const {
    cart,
    updateCartQuantity,
    removeFromCart,
    clearCart,
    cartSubtotal,
    cartDiscount,
    cartDeliveryFee,
    cartTotal,
    deliveryLocation,
    setDeliveryLocation,
    placeOrder,
    getProductEffectivePrice,
    products,
  } = useCafe();

  const [isLocationModalOpen, setIsLocationModalOpen] = useState(false);
  const [specialInstructions, setSpecialInstructions] = useState('');
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);

  const handleCheckout = async () => {
    if (cart.length === 0 || isPlacingOrder) return;
    setIsPlacingOrder(true);

    try {
      // Trigger festive confetti
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#D2B48C', '#2D2424', '#10B981', '#E67E22'],
      });

      const newOrder = await placeOrder(specialInstructions);
      setIsPlacingOrder(false);
      onOrderPlacedSuccess(newOrder.id);
    } catch (err) {
      console.error(err);
      setIsPlacingOrder(false);
    }
  };

  if (cart.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[75vh] p-6 text-center bg-[#F7F5F2]">
        <div className="w-20 h-20 rounded-full bg-[#FDF2E9] text-[#2D2424] flex items-center justify-center mb-4 shadow-inner">
          <ShoppingBag className="w-10 h-10 stroke-[1.5]" />
        </div>
        <h2 className="text-lg font-bold text-[#2D2424] mb-1">Your Bag is Empty</h2>
        <p className="text-xs text-gray-500 max-w-xs mb-6 leading-relaxed">
          Looks like you haven't added your favorite coffee or snacks yet. Explore our freshly brewed menu!
        </p>
        <button
          onClick={onBackToMenu}
          className="px-6 py-3 bg-[#2D2424] hover:bg-[#3D3232] text-white text-xs font-bold rounded-2xl shadow-md active:scale-95 transition-all flex items-center gap-2"
          id="empty-cart-browse-btn"
        >
          <ArrowLeft className="w-4 h-4" />
          Explore Coffee Panda Menu
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-full pb-36 px-4 pt-3 bg-[#F7F5F2]">
      {/* Header */}
      <div className="flex items-center justify-between py-3 border-b border-gray-200/60">
        <div className="flex items-center gap-2">
          <button
            onClick={onBackToMenu}
            className="w-8 h-8 rounded-full bg-white text-[#2D2424] flex items-center justify-center border border-gray-200 hover:bg-gray-100"
            id="cart-back-btn"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <h1 className="text-base font-bold text-[#2D2424]">Your Order Bag</h1>
            <span className="text-[11px] text-gray-400">{cart.length} unique items</span>
          </div>
        </div>

        <button
          onClick={clearCart}
          className="text-xs font-bold text-red-600 hover:text-red-700 p-1 flex items-center gap-1"
          id="clear-cart-btn"
        >
          <Trash2 className="w-3.5 h-3.5" />
          Clear
        </button>
      </div>

      <div className="mt-4 space-y-4">
        {/* Delivery Address Card */}
        <div className="bg-white rounded-2xl border border-gray-100 p-3.5 shadow-xs">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-start gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-[#FDF2E9] text-[#2D2424] flex items-center justify-center flex-shrink-0 mt-0.5">
                <MapPin className="w-4 h-4 text-[#D2B48C]" />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-bold text-[#2D2424]">
                    Delivery Location
                  </span>
                  <span className="text-[10px] bg-[#10B981]/20 text-[#10B981] font-bold px-1.5 py-0.2 rounded-md">
                    Dharashiv Zone
                  </span>
                </div>
                <p className="text-xs font-bold text-[#2D2424] mt-0.5 leading-snug">
                  {deliveryLocation.address}
                </p>
                {deliveryLocation.landmark && (
                  <p className="text-[11px] text-gray-500 mt-0.5">
                    <strong>Landmark:</strong> {deliveryLocation.landmark}
                  </p>
                )}
                {deliveryLocation.deliveryInstructions && (
                  <p className="text-[11px] text-gray-500 italic mt-0.5">
                    <strong>Instructions:</strong> {deliveryLocation.deliveryInstructions}
                  </p>
                )}
                <p className="text-[10px] text-gray-400 font-mono mt-0.5">
                  Coordinates: {deliveryLocation.latitude}, {deliveryLocation.longitude}
                </p>
              </div>
            </div>

            <button
              onClick={() => setIsLocationModalOpen(true)}
              className="text-xs font-bold text-[#2D2424] bg-gray-50 hover:bg-gray-100 px-3 py-1.5 rounded-xl border border-gray-200 flex-shrink-0 transition-colors cursor-pointer"
              id="cart-change-address-btn"
            >
              Change
            </button>
          </div>

          <div className="mt-3 pt-2.5 border-t border-gray-50 flex items-center justify-between text-[11px] text-gray-400">
            <span className="flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-[#D2B48C]" />
              Est. Prep & Delivery: 25-35 mins
            </span>
            <span className="font-semibold text-[#2D2424]">Cash on Delivery</span>
          </div>
        </div>

        {/* Cart Item Cards */}
        <div className="space-y-2.5">
          <h2 className="text-xs font-bold uppercase tracking-wider text-gray-400">Order Items</h2>
          {cart.map((item) => {
            const liveProduct = products.find((p) => p.id === item.productId) || item.product;
            const { originalPrice, finalPrice, discountPercent } = getProductEffectivePrice(liveProduct);

            return (
              <div
                key={item.id}
                className="bg-white rounded-2xl border border-gray-100 p-3 shadow-xs flex items-center gap-3"
              >
                <img
                  src={liveProduct.imageUrl}
                  alt={liveProduct.name}
                  className="w-16 h-16 rounded-xl object-cover flex-shrink-0 bg-gray-100"
                />

                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-1">
                    <h4 className="text-xs font-bold text-[#2D2424] truncate">
                      {liveProduct.name}
                    </h4>
                    <button
                      onClick={() => removeFromCart(item.id)}
                      className="text-gray-400 hover:text-red-600 p-0.5"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Customizations tags */}
                  {item.customization && (
                    <div className="flex flex-wrap gap-1 mt-0.5 text-[10px] text-gray-500">
                      {item.customization.temperature && (
                        <span className="bg-gray-100 px-1.5 py-0.2 rounded-md">
                          {item.customization.temperature}
                        </span>
                      )}
                      {item.customization.milk && (
                        <span className="bg-gray-100 px-1.5 py-0.2 rounded-md">
                          {item.customization.milk}
                        </span>
                      )}
                      {item.customization.sugar && (
                        <span className="bg-gray-100 px-1.5 py-0.2 rounded-md">
                          {item.customization.sugar}
                        </span>
                      )}
                    </div>
                  )}

                  {/* Item Price and Quantity controls */}
                  <div className="flex items-center justify-between mt-2 pt-1 border-t border-gray-50">
                    <div className="flex items-baseline gap-1">
                      <span className="text-xs font-bold text-[#2D2424]">
                        ₹{finalPrice * item.quantity}
                      </span>
                      {discountPercent > 0 && (
                        <span className="text-[10px] text-gray-400 line-through">
                          ₹{originalPrice * item.quantity}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center border border-gray-200 rounded-lg bg-gray-50 p-0.5">
                      <button
                        onClick={() => updateCartQuantity(item.id, item.quantity - 1)}
                        className="w-5 h-5 rounded-md bg-white text-[#2D2424] flex items-center justify-center font-bold hover:bg-gray-100 shadow-xs"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="w-5 text-center text-xs font-bold text-[#2D2424]">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => updateCartQuantity(item.id, item.quantity + 1)}
                        className="w-5 h-5 rounded-md bg-white text-[#2D2424] flex items-center justify-center font-bold hover:bg-gray-100 shadow-xs"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Special Instructions Box */}
        <div>
          <label className="block text-xs font-bold text-[#2D2424] mb-1">
            Order Notes / Cooking Instructions
          </label>
          <input
            type="text"
            value={specialInstructions}
            onChange={(e) => setSpecialInstructions(e.target.value)}
            placeholder="e.g. Extra hot, less sugar, ring doorbell"
            className="w-full p-2.5 text-xs bg-white rounded-xl border border-gray-200 focus:outline-hidden focus:border-[#2D2424]"
            id="order-notes-input"
          />
        </div>

        {/* Payment Mode Selection (COD only per V1 SRS) */}
        <div className="bg-[#FDF2E9] border border-[#D2B48C]/40 rounded-2xl p-3.5 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase text-[#2D2424] flex items-center gap-1.5">
              <Banknote className="w-4 h-4 text-[#E67E22]" />
              Payment Mode
            </span>
            <span className="text-[10px] font-bold bg-[#D2B48C]/30 text-[#2D2424] px-2 py-0.5 rounded-full">
              Cash on Delivery (COD)
            </span>
          </div>
          <p className="text-xs text-[#2D2424]/70 leading-snug">
            Pay safely with Cash or scan dynamic UPI QR code with the delivery partner upon arrival.
          </p>
        </div>

        {/* Bill Summary Breakdown */}
        <div className="bg-white rounded-2xl border border-gray-100 p-4 space-y-2.5 shadow-xs">
          <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400">Bill Details</h3>

          <div className="flex items-center justify-between text-xs text-gray-600">
            <span>Item Total</span>
            <span className="font-semibold text-[#2D2424]">₹{cartSubtotal + cartDiscount}</span>
          </div>

          {cartDiscount > 0 && (
            <div className="flex items-center justify-between text-xs text-[#10B981] font-semibold">
              <span className="flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5" /> Discount Savings
              </span>
              <span>-₹{cartDiscount}</span>
            </div>
          )}

          <div className="flex items-center justify-between text-xs text-gray-600">
            <span>Delivery Fee</span>
            <span>
              {cartDeliveryFee === 0 ? (
                <span className="text-[#10B981] font-bold uppercase text-[11px]">Free</span>
              ) : (
                `₹${cartDeliveryFee}`
              )}
            </span>
          </div>

          <div className="pt-2.5 border-t border-gray-100 flex items-center justify-between">
            <div>
              <span className="text-sm font-bold text-[#2D2424] block">Grand Total</span>
              <span className="text-[10px] text-gray-400">Inclusive of all cafe taxes</span>
            </div>
            <span className="text-base font-bold text-[#2D2424]" id="cart-grand-total">
              ₹{cartTotal}
            </span>
          </div>
        </div>
      </div>

      {/* Sticky Bottom Action Bar */}
      <div className="fixed bottom-16 left-3 right-3 max-w-sm mx-auto z-40 bg-white/95 backdrop-blur-md p-3 rounded-2xl border border-gray-200 shadow-xl flex items-center justify-between gap-3">
        <div>
          <span className="text-[10px] uppercase font-bold text-gray-400 block">Total Payable</span>
          <span className="text-sm font-bold text-[#2D2424]">₹{cartTotal}</span>
        </div>

        <button
          onClick={handleCheckout}
          disabled={isPlacingOrder}
          className="flex-1 py-3 px-4 bg-[#2D2424] hover:bg-[#3D3232] text-white text-xs font-bold rounded-xl shadow-md active:scale-98 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
          id="place-order-cod-btn"
        >
          {isPlacingOrder ? (
            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
          ) : (
            <>
              <CheckCircle2 className="w-4 h-4" />
              <span>Confirm & Place Order (COD)</span>
            </>
          )}
        </button>
      </div>

      {/* Location Picker Modal */}
      <LocationPickerModal
        isOpen={isLocationModalOpen}
        onClose={() => setIsLocationModalOpen(false)}
        currentLocation={deliveryLocation}
        onConfirm={(loc) => setDeliveryLocation(loc)}
      />
    </div>
  );
};
