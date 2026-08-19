import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Clock, Flame, Star, Plus, Minus, ShoppingBag, Check } from 'lucide-react';
import { Product, ProductCustomization } from '../../types';
import { useCafe } from '../../context/CafeContext';

interface ProductDetailModalProps {
  product: Product | null;
  isOpen: boolean;
  onClose: () => void;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  product,
  isOpen,
  onClose,
}) => {
  const { addToCart, getProductEffectivePrice } = useCafe();
  const [quantity, setQuantity] = useState(1);
  const [temperature, setTemperature] = useState<'Hot' | 'Iced'>('Hot');
  const [sugar, setSugar] = useState<'Standard' | 'Less Sugar' | 'No Sugar' | 'Extra Sweet'>('Standard');
  const [milk, setMilk] = useState<'Regular Milk' | 'Oat Milk' | 'Almond Milk' | 'Soy Milk'>('Regular Milk');
  const [specialNotes, setSpecialNotes] = useState('');
  const [isAddedAnimation, setIsAddedAnimation] = useState(false);

  if (!isOpen || !product) return null;

  const { originalPrice, finalPrice, discountPercent, activeOffer } = getProductEffectivePrice(product);
  const isBeverage = product.categoryId === 'cat_coffee' || product.categoryId === 'cat_cold_coffee' || product.categoryId === 'cat_tea';

  const handleAddToCart = () => {
    if (!product.isAvailable) return;

    const customization: ProductCustomization = isBeverage
      ? {
          temperature: product.categoryId === 'cat_cold_coffee' ? 'Iced' : temperature,
          sugar,
          milk,
          extraNotes: specialNotes,
        }
      : {
          extraNotes: specialNotes,
        };

    addToCart(product, quantity, customization);
    setIsAddedAnimation(true);
    setTimeout(() => {
      setIsAddedAnimation(false);
      onClose();
    }, 600);
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-xs p-0 sm:p-4 font-sans">
        <motion.div
          initial={{ opacity: 0, y: 100 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 100 }}
          transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          className="w-full max-w-md bg-[#F7F5F2] rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col"
          id="product-detail-modal"
        >
          {/* Product Image Header with Badges */}
          <div className="relative h-56 w-full bg-[#2D2424] overflow-hidden flex-shrink-0">
            <img
              src={product.imageUrl}
              alt={product.name}
              className={`w-full h-full object-cover transition-opacity ${!product.isAvailable ? 'opacity-40 grayscale' : 'opacity-95'}`}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#2D2424]/90 via-black/30 to-transparent"></div>

            {/* Close Button */}
            <button
              onClick={onClose}
              className="absolute top-4 right-4 w-8 h-8 rounded-full bg-black/50 text-white backdrop-blur-md flex items-center justify-center hover:bg-black/70 transition-colors"
              id="close-product-modal-btn"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Top Badges */}
            <div className="absolute top-4 left-4 flex flex-wrap gap-1.5">
              <span
                className={`text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 ${
                  product.isVegetarian
                    ? 'bg-[#10B981] text-white'
                    : 'bg-red-600 text-white'
                }`}
              >
                <span className="w-1.5 h-1.5 rounded-full bg-white"></span>
                {product.isVegetarian ? '100% Veg' : 'Non-Veg'}
              </span>

              {discountPercent > 0 && (
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#D2B48C] text-[#2D2424] shadow-md">
                  {discountPercent}% OFF
                </span>
              )}

              {!product.isAvailable && (
                <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-red-600 text-white shadow-lg">
                  Out of Stock
                </span>
              )}
            </div>

            {/* Title & Price on Image Overlay */}
            <div className="absolute bottom-3 left-4 right-4 text-white">
              <h2 className="text-lg font-bold leading-snug">{product.name}</h2>
              <div className="flex items-center justify-between mt-1">
                <div className="flex items-baseline gap-2">
                  <span className="text-xl font-bold text-[#D2B48C]">₹{finalPrice}</span>
                  {discountPercent > 0 && (
                    <span className="text-xs text-gray-300 line-through">₹{originalPrice}</span>
                  )}
                </div>
                <div className="flex items-center gap-2 text-xs text-gray-300">
                  <span className="flex items-center gap-1">
                    <Clock className="w-3 h-3 text-[#D2B48C]" />
                    {product.prepTimeMinutes}m
                  </span>
                  {product.rating && (
                    <span className="flex items-center gap-1 bg-white/20 text-white px-2 py-0.5 rounded-full">
                      <Star className="w-3 h-3 fill-[#D2B48C] text-[#D2B48C]" />
                      {product.rating}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Body Scrollable Details */}
          <div className="p-4 overflow-y-auto space-y-3.5 flex-1 text-[#2D2424]">
            {/* Offer banner if applicable */}
            {activeOffer && (
              <div className="p-2.5 rounded-xl bg-[#FFF9E5] border border-[#FAD02C]/40 text-xs flex items-center justify-between">
                <div>
                  <span className="font-bold text-[#856404]">Applied: {activeOffer.title}</span>
                  <p className="text-[#856404]/80 text-[10px]">{activeOffer.description}</p>
                </div>
                <span className="font-bold text-[#856404] bg-[#FAD02C]/30 px-2 py-0.5 rounded-md text-[10px]">
                  {activeOffer.code}
                </span>
              </div>
            )}

            {/* Description */}
            <div>
              <h4 className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">About</h4>
              <p className="text-xs text-gray-600 leading-relaxed">{product.description}</p>
            </div>

            {/* Beverage Customizations */}
            {isBeverage && (
              <div className="space-y-3 pt-2 border-t border-gray-200">
                {product.categoryId !== 'cat_cold_coffee' && (
                  <div>
                    <label className="block text-xs font-bold text-[#2D2424] mb-1.5">Temperature</label>
                    <div className="grid grid-cols-2 gap-2">
                      {(['Hot', 'Iced'] as const).map((temp) => (
                        <button
                          key={temp}
                          type="button"
                          onClick={() => setTemperature(temp)}
                          className={`py-2 rounded-xl text-xs font-bold border transition-all ${
                            temperature === temp
                              ? 'bg-[#2D2424] text-white border-[#2D2424] shadow-xs'
                              : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-100'
                          }`}
                        >
                          {temp === 'Hot' ? '☕ Hot' : '🧊 Iced'}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-bold text-[#2D2424] mb-1.5">Milk Preference</label>
                  <div className="grid grid-cols-2 gap-2">
                    {(['Regular Milk', 'Oat Milk', 'Almond Milk', 'Soy Milk'] as const).map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setMilk(m)}
                        className={`py-2 px-3 rounded-xl text-xs font-medium border text-left flex items-center justify-between transition-all ${
                          milk === m
                            ? 'bg-[#FDF2E9] text-[#2D2424] border-[#D2B48C] font-bold'
                            : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-100'
                        }`}
                      >
                        <span>{m}</span>
                        {milk === m && <Check className="w-3.5 h-3.5 text-[#D2B48C]" />}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#2D2424] mb-1.5">Sweetness</label>
                  <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
                    {(['Standard', 'Less Sugar', 'No Sugar', 'Extra Sweet'] as const).map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => setSugar(s)}
                        className={`flex-shrink-0 py-1.5 px-3 rounded-full text-xs font-medium border transition-all ${
                          sugar === s
                            ? 'bg-[#2D2424] text-white border-[#2D2424] font-bold shadow-xs'
                            : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-100'
                        }`}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Special Instructions */}
            <div className="pt-2 border-t border-gray-200">
              <label className="block text-xs font-bold text-[#2D2424] mb-1">
                Kitchen Instructions (Optional)
              </label>
              <input
                type="text"
                value={specialNotes}
                onChange={(e) => setSpecialNotes(e.target.value)}
                placeholder="e.g. Extra hot, separate straw"
                className="w-full p-2.5 text-xs bg-white rounded-xl border border-gray-200 focus:outline-hidden focus:border-[#2D2424]"
              />
            </div>
          </div>

          {/* Footer Action Bar */}
          <div className="p-4 bg-white border-t border-gray-100 flex items-center justify-between gap-3">
            {/* Quantity Selector */}
            <div className="flex items-center border border-gray-200 rounded-xl bg-gray-50 p-1">
              <button
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                disabled={quantity <= 1 || !product.isAvailable}
                className="w-7 h-7 rounded-lg bg-white text-[#2D2424] shadow-xs flex items-center justify-center font-bold disabled:opacity-40 hover:bg-gray-100 transition-colors"
                id="modal-decrease-qty-btn"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="w-7 text-center text-xs font-bold text-[#2D2424]" id="modal-qty-display">
                {quantity}
              </span>
              <button
                onClick={() => setQuantity(quantity + 1)}
                disabled={!product.isAvailable}
                className="w-7 h-7 rounded-lg bg-white text-[#2D2424] shadow-xs flex items-center justify-center font-bold disabled:opacity-40 hover:bg-gray-100 transition-colors"
                id="modal-increase-qty-btn"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Add to Cart Button */}
            <button
              onClick={handleAddToCart}
              disabled={!product.isAvailable}
              className={`flex-1 py-3 px-4 rounded-xl font-bold text-xs flex items-center justify-center gap-2 shadow-md transition-all active:scale-98 ${
                !product.isAvailable
                  ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  : isAddedAnimation
                  ? 'bg-[#10B981] text-white'
                  : 'bg-[#2D2424] hover:bg-[#3D3232] text-white'
              }`}
              id="modal-add-to-cart-btn"
            >
              {isAddedAnimation ? (
                <>
                  <Check className="w-4 h-4" /> Added to Bag!
                </>
              ) : !product.isAvailable ? (
                'Currently Unavailable'
              ) : (
                <>
                  <ShoppingBag className="w-4 h-4 text-[#D2B48C]" />
                  <span>Add to Bag • ₹{finalPrice * quantity}</span>
                </>
              )}
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
