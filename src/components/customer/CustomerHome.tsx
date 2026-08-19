import React, { useState, useMemo } from 'react';
import { motion } from 'motion/react';
import {
  Search,
  Sparkles,
  Clock,
  Plus,
  ShoppingBag,
  MapPin,
  ChevronRight,
  Filter,
  X,
  AlertTriangle,
  Flame,
} from 'lucide-react';
import { Product, Category } from '../../types';
import { useCafe } from '../../context/CafeContext';
import { CoffeePandaLogo } from '../common/CoffeePandaLogo';
import { ProductDetailModal } from './ProductDetailModal';

interface CustomerHomeProps {
  onOpenCart: () => void;
  onOpenLocationModal: () => void;
  onSelectCategoryTab: (catId: string) => void;
}

export const CustomerHome: React.FC<CustomerHomeProps> = ({
  onOpenCart,
  onOpenLocationModal,
}) => {
  const {
    currentUser,
    categories,
    products,
    offers,
    cart,
    cartTotal,
    deliveryLocation,
    addToCart,
    getProductEffectivePrice,
  } = useCafe();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [activeVegFilter, setActiveVegFilter] = useState<'all' | 'veg' | 'non-veg'>('all');
  const [selectedProductForModal, setSelectedProductForModal] = useState<Product | null>(null);

  // Active offers
  const activeOffers = useMemo(() => offers.filter(o => o.isActive), [offers]);
  const activeCategories = useMemo(() => categories.filter(c => c.isActive), [categories]);

  // Filtered Products
  const filteredProducts = useMemo(() => {
    return products.filter((item) => {
      // Category filter
      if (selectedCategory !== 'all' && item.categoryId !== selectedCategory) {
        return false;
      }
      // Veg/Non-veg filter
      if (activeVegFilter === 'veg' && !item.isVegetarian) return false;
      if (activeVegFilter === 'non-veg' && item.isVegetarian) return false;

      // Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesName = item.name.toLowerCase().includes(q);
        const matchesDesc = item.description.toLowerCase().includes(q);
        const matchesTags = item.tags?.some((t) => t.toLowerCase().includes(q));
        if (!matchesName && !matchesDesc && !matchesTags) return false;
      }

      return true;
    });
  }, [products, selectedCategory, activeVegFilter, searchQuery]);

  const featuredProducts = useMemo(() => {
    return products.filter(p => p.isFeatured && p.isAvailable).slice(0, 4);
  }, [products]);

  const totalCartCount = useMemo(() => {
    return cart.reduce((sum, item) => sum + item.quantity, 0);
  }, [cart]);

  return (
    <div className="flex flex-col min-h-full pb-28 bg-[#F7F5F2]">
      {/* Sleek Theme Top App Header with Location & Brand */}
      <div className="bg-[#2D2424] text-white px-5 pt-3 pb-6 rounded-b-[32px] shadow-lg relative overflow-hidden shrink-0">
        {/* Subtle decorative glow */}
        <div className="absolute -right-8 -top-8 w-44 h-44 rounded-full bg-[#D2B48C]/10 blur-2xl pointer-events-none"></div>

        {/* Location selector & Bag Button */}
        <div className="flex items-center justify-between gap-3 mb-4 relative z-10">
          <button
            onClick={onOpenLocationModal}
            className="flex items-center gap-2 text-left bg-[#211A1A] hover:bg-[#3D3232] px-3.5 py-1.5 rounded-full border border-[#3D3232] transition-all max-w-[80%]"
            id="header-location-btn"
          >
            <div className="w-5 h-5 rounded-full bg-[#D2B48C]/20 flex items-center justify-center text-[#D2B48C]">
              <MapPin className="w-3 h-3" />
            </div>
            <div className="truncate">
              <span className="text-xs font-bold text-white truncate flex items-center gap-1">
                {deliveryLocation.type || 'Deliver to'} • {deliveryLocation.address.split(',')[0]}
                <ChevronRight className="w-3 h-3 text-[#D2B48C]" />
              </span>
            </div>
          </button>

          {/* Cart Icon shortcut in header */}
          <button
            onClick={onOpenCart}
            className="relative p-2.5 rounded-full bg-[#211A1A] hover:bg-[#3D3232] text-white border border-[#3D3232] transition-transform active:scale-95 shadow-sm"
            id="header-cart-icon-btn"
          >
            <ShoppingBag className="w-4 h-4 text-[#D2B48C]" />
            {totalCartCount > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-[#E67E22] text-white text-[10px] font-black rounded-full flex items-center justify-center">
                {totalCartCount}
              </span>
            )}
          </button>
        </div>

        {/* Sleek Theme Greeting Headline */}
        <div className="relative z-10">
          <span className="text-xs text-[#D2B48C] font-semibold tracking-wide">
            Welcome back, {currentUser?.name.split(' ')[0] || 'Aarav'}
          </span>
          <h1 className="text-2xl font-bold text-white leading-tight mt-0.5">
            Get your morning<br />brew ready.
          </h1>
        </div>

        {/* Search Input */}
        <div className="mt-4 relative z-10">
          <div className="relative flex items-center">
            <Search className="absolute left-3.5 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search your favorite coffee..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-9 py-2.5 bg-[#211A1A] text-white placeholder-gray-400 text-xs font-medium rounded-xl border border-[#3D3232] focus:outline-hidden focus:ring-1 focus:ring-[#D2B48C] transition-all shadow-inner"
              id="customer-search-input"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 p-1 text-gray-400 hover:text-white"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Main Body Content */}
      <div className="px-4 pt-4 space-y-5">
        {/* Active Promotional Offers Banner Carousel */}
        {activeOffers.length > 0 && !searchQuery && (
          <div className="space-y-2">
            <div className="flex items-center justify-between px-1">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#2D2424]/60 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-[#E67E22]" />
                Featured Cafe Offers
              </span>
              <span className="text-[10px] font-bold text-[#E67E22] uppercase tracking-wide">
                Auto-Applied
              </span>
            </div>

            <div className="flex gap-3 overflow-x-auto pb-1 no-scrollbar snap-x">
              {activeOffers.map((offer) => (
                <div
                  key={offer.id}
                  onClick={() => {
                    if (offer.targetCategoryId) {
                      setSelectedCategory(offer.targetCategoryId);
                    }
                  }}
                  className="flex-shrink-0 w-[88%] sm:w-80 p-4 rounded-2xl bg-[#FDF2E9] border border-[#D2B48C]/40 text-[#2D2424] shadow-xs cursor-pointer hover:shadow-sm transition-all snap-start flex flex-col justify-between"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[10px] font-bold text-[#E67E22] uppercase tracking-wide bg-white/80 px-2 py-0.5 rounded-md border border-[#E67E22]/20">
                        {offer.discountPercent}% DISCOUNT
                      </span>
                      <h3 className="font-bold text-sm text-[#2D2424] mt-1.5 leading-tight">{offer.title}</h3>
                      <p className="text-xs text-[#2D2424]/70 line-clamp-1 mt-0.5">{offer.description}</p>
                    </div>
                    <div className="bg-[#D2B48C]/30 px-2 py-1 rounded-lg text-center flex-shrink-0 border border-[#D2B48C]/50">
                      <span className="text-[8px] font-bold block uppercase text-[#2D2424]/60">Code</span>
                      <span className="text-xs font-black tracking-wider text-[#2D2424]">{offer.code}</span>
                    </div>
                  </div>
                  <div className="mt-3 pt-2 border-t border-[#D2B48C]/20 flex items-center justify-between text-[11px]">
                    <span className="text-[#2D2424]/60 text-[10px]">Valid till {offer.validUntil}</span>
                    <span className="font-bold text-[#2D2424] text-[10px] flex items-center gap-0.5">
                      Explore Deals <ChevronRight className="w-3 h-3 text-[#D2B48C]" />
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Categories Horizontal Selector (Sleek Theme Rounded-Full Pills) */}
        <div>
          <div className="flex items-center justify-between mb-2 px-1">
            <h2 className="text-[11px] font-bold uppercase tracking-wider text-[#2D2424]/60">Categories</h2>
            {selectedCategory !== 'all' && (
              <button
                onClick={() => setSelectedCategory('all')}
                className="text-[11px] font-bold text-[#2D2424] hover:underline"
              >
                Reset to All ({products.length})
              </button>
            )}
          </div>

          <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
            <button
              onClick={() => setSelectedCategory('all')}
              className={`flex-shrink-0 px-4 py-2 rounded-full text-[10px] font-bold transition-all flex items-center gap-1.5 ${
                selectedCategory === 'all'
                  ? 'bg-[#2D2424] text-white shadow-sm'
                  : 'bg-white text-gray-600 border border-gray-200/80 hover:bg-gray-50'
              }`}
            >
              <span>All</span>
              <span className={`text-[9px] px-1.5 py-0.2 rounded-full ${selectedCategory === 'all' ? 'bg-[#3D3232] text-white' : 'bg-gray-100 text-gray-500'}`}>
                {products.length}
              </span>
            </button>

            {activeCategories.map((cat) => {
              const count = products.filter((p) => p.categoryId === cat.id).length;
              return (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`flex-shrink-0 px-4 py-2 rounded-full text-[10px] font-bold transition-all flex items-center gap-1.5 ${
                    selectedCategory === cat.id
                      ? 'bg-[#2D2424] text-white shadow-sm'
                      : 'bg-white text-gray-600 border border-gray-200/80 hover:bg-gray-50'
                  }`}
                >
                  <span>{cat.name}</span>
                  <span
                    className={`text-[9px] px-1.5 py-0.2 rounded-full ${
                      selectedCategory === cat.id ? 'bg-[#3D3232] text-white' : 'bg-gray-100 text-gray-500'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Dietary Filter Pills */}
        <div className="flex items-center gap-2 px-1">
          <span className="text-[11px] font-semibold text-gray-400 flex items-center gap-1">
            <Filter className="w-3 h-3" />
          </span>
          <div className="flex gap-1.5">
            {[
              { key: 'all', label: 'All Items' },
              { key: 'veg', label: '🌱 100% Veg' },
              { key: 'non-veg', label: '🍗 Non-Veg' },
            ].map((f) => (
              <button
                key={f.key}
                onClick={() => setActiveVegFilter(f.key as 'all' | 'veg' | 'non-veg')}
                className={`text-[10px] font-bold px-3 py-1 rounded-full border transition-all ${
                  activeVegFilter === f.key
                    ? 'bg-[#2D2424] text-white border-[#2D2424]'
                    : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {/* Featured Panda Specials Section (Sleek Theme Card Aesthetics) */}
        {selectedCategory === 'all' && !searchQuery && featuredProducts.length > 0 && (
          <div className="space-y-2.5">
            <div className="flex items-center justify-between px-1">
              <h2 className="text-xs font-bold uppercase tracking-wider text-[#2D2424] flex items-center gap-1.5">
                <span className="text-[#E67E22]">★</span> Chef Specials
              </h2>
              <span className="text-[10px] font-bold text-gray-400 uppercase">Popular</span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {featuredProducts.map((product) => {
                const { originalPrice, finalPrice, discountPercent } = getProductEffectivePrice(product);
                return (
                  <div
                    key={product.id}
                    onClick={() => setSelectedProductForModal(product)}
                    className="bg-white rounded-2xl border border-gray-100 p-3 shadow-xs hover:shadow-md transition-all cursor-pointer flex flex-col group"
                  >
                    <div className="relative w-full aspect-square bg-[#F5F5F5] rounded-xl mb-2 overflow-hidden flex items-center justify-center">
                      <img
                        src={product.imageUrl}
                        alt={product.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      {discountPercent > 0 && (
                        <span className="absolute top-1.5 left-1.5 text-[9px] font-bold px-1.5 py-0.2 rounded-md bg-[#E67E22] text-white shadow-xs">
                          {discountPercent}% OFF
                        </span>
                      )}
                      <span
                        className={`absolute top-1.5 right-1.5 w-3 h-3 rounded-full border-2 border-white shadow-xs ${
                          product.isVegetarian ? 'bg-[#10B981]' : 'bg-red-500'
                        }`}
                        title={product.isVegetarian ? 'Vegetarian' : 'Non-Vegetarian'}
                      ></span>
                    </div>

                    <div className="flex flex-col justify-between flex-1">
                      <div>
                        <h4 className="text-[11px] font-bold text-[#2D2424] line-clamp-1 leading-snug">
                          {product.name}
                        </h4>
                        <p className="text-[10px] text-gray-500 line-clamp-1 mt-0.5">
                          {product.description}
                        </p>
                      </div>

                      <div className="mt-2 pt-1.5 border-t border-gray-50 flex items-center justify-between">
                        <div>
                          <span className="text-xs font-bold text-[#2D2424]">₹{finalPrice}</span>
                          {discountPercent > 0 && (
                            <span className="text-[9px] text-gray-400 line-through ml-1">
                              ₹{originalPrice}
                            </span>
                          )}
                        </div>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            addToCart(product);
                          }}
                          className="w-6 h-6 bg-[#2D2424] hover:bg-[#3D3232] text-white rounded-lg flex items-center justify-center shadow-xs active:scale-95 transition-transform"
                          title="Add to Bag"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Full Products Menu List */}
        <div className="space-y-3">
          <div className="flex items-center justify-between px-1">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#2D2424]">
              {selectedCategory === 'all'
                ? 'Full Cafe Menu'
                : categories.find((c) => c.id === selectedCategory)?.name || 'Menu'}
            </h2>
            <span className="text-[10px] font-semibold text-gray-400">
              {filteredProducts.length} {filteredProducts.length === 1 ? 'item' : 'items'}
            </span>
          </div>

          {filteredProducts.length === 0 ? (
            <div className="text-center py-10 bg-white rounded-2xl border border-dashed border-gray-200 p-6 space-y-2">
              <div className="w-12 h-12 rounded-full bg-[#FDF2E9] text-[#E67E22] flex items-center justify-center mx-auto">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <h3 className="text-xs font-bold text-[#2D2424]">No matching items found</h3>
              <p className="text-[11px] text-gray-500 max-w-xs mx-auto">
                Try searching for another brew or clear your search query.
              </p>
              <button
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCategory('all');
                  setActiveVegFilter('all');
                }}
                className="mt-2 text-xs font-bold text-[#2D2424] bg-gray-100 hover:bg-gray-200 px-4 py-2 rounded-xl"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="space-y-2.5">
              {filteredProducts.map((product) => {
                const { originalPrice, finalPrice, discountPercent } =
                  getProductEffectivePrice(product);

                return (
                  <div
                    key={product.id}
                    onClick={() => setSelectedProductForModal(product)}
                    className={`bg-white rounded-2xl border p-3 shadow-xs hover:shadow-md transition-all cursor-pointer flex gap-3 ${
                      !product.isAvailable ? 'opacity-60 border-gray-100 bg-gray-50' : 'border-gray-100'
                    }`}
                  >
                    {/* Food thumbnail */}
                    <div className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-xl overflow-hidden flex-shrink-0 bg-gray-100">
                      <img
                        src={product.imageUrl}
                        alt={product.name}
                        className={`w-full h-full object-cover ${!product.isAvailable ? 'grayscale' : ''}`}
                      />
                      {!product.isAvailable && (
                        <div className="absolute inset-0 bg-black/60 flex items-center justify-center p-1 text-center">
                          <span className="text-[9px] font-bold text-white uppercase tracking-wider">
                            Unavailable
                          </span>
                        </div>
                      )}
                      {discountPercent > 0 && product.isAvailable && (
                        <span className="absolute top-1 left-1 text-[8px] font-bold px-1.5 py-0.2 rounded-md bg-[#E67E22] text-white shadow-xs">
                          {discountPercent}% OFF
                        </span>
                      )}
                    </div>

                    {/* Product information */}
                    <div className="flex-1 min-w-0 flex flex-col justify-between">
                      <div>
                        <div className="flex items-start justify-between gap-1">
                          <div className="flex items-center gap-1.5">
                            <span
                              className={`w-2.5 h-2.5 rounded-xs border flex items-center justify-center p-0.5 ${
                                product.isVegetarian ? 'border-[#10B981]' : 'border-red-500'
                              }`}
                            >
                              <span
                                className={`w-1 h-1 rounded-full ${
                                  product.isVegetarian ? 'bg-[#10B981]' : 'bg-red-500'
                                }`}
                              ></span>
                            </span>
                            <h3 className="text-xs font-bold text-[#2D2424] leading-snug line-clamp-1">
                              {product.name}
                            </h3>
                          </div>
                        </div>

                        <p className="text-[10px] text-gray-500 line-clamp-2 mt-0.5 leading-relaxed">
                          {product.description}
                        </p>
                      </div>

                      {/* Price & Add to Cart button */}
                      <div className="mt-2 pt-1.5 border-t border-gray-50 flex items-center justify-between">
                        <div className="flex items-baseline gap-1">
                          <span className="text-xs font-bold text-[#2D2424]">₹{finalPrice}</span>
                          {discountPercent > 0 && (
                            <span className="text-[10px] text-gray-400 line-through">
                              ₹{originalPrice}
                            </span>
                          )}
                          <span className="text-[9px] text-gray-400 flex items-center gap-0.5 ml-1">
                            <Clock className="w-2.5 h-2.5" />
                            {product.prepTimeMinutes}m
                          </span>
                        </div>

                        {/* Add button / Unavailable pill */}
                        {product.isAvailable ? (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              addToCart(product);
                            }}
                            className="py-1 px-3 rounded-lg bg-[#2D2424] hover:bg-[#3D3232] text-white text-[10px] font-bold shadow-xs active:scale-95 transition-all flex items-center gap-1"
                            id={`add-btn-${product.id}`}
                          >
                            <Plus className="w-3 h-3" />
                            Add
                          </button>
                        ) : (
                          <span className="text-[9px] font-bold text-gray-400 bg-gray-100 px-2 py-0.5 rounded-md">
                            Sold Out
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Sticky Bottom Cart Floating Bar */}
      {cart.length > 0 && (
        <motion.div
          initial={{ y: 50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="fixed bottom-16 left-3 right-3 max-w-sm mx-auto z-40"
        >
          <button
            onClick={onOpenCart}
            className="w-full bg-[#2D2424] text-white p-3 rounded-2xl shadow-xl border border-[#3D3232] flex items-center justify-between hover:bg-[#3D3232] active:scale-98 transition-all group"
            id="floating-cart-bar"
          >
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-lg bg-[#D2B48C] text-[#2D2424] font-black text-xs flex items-center justify-center shadow-xs">
                {totalCartCount}
              </div>
              <div className="text-left">
                <span className="text-xs font-bold text-white block">
                  ₹{cartTotal} <span className="text-[9px] text-gray-400 font-normal">COD</span>
                </span>
                <span className="text-[10px] text-[#D2B48C]">
                  {cart.length} item{cart.length > 1 ? 's' : ''} in your bag
                </span>
              </div>
            </div>

            <div className="flex items-center gap-1 text-xs font-bold text-[#D2B48C] group-hover:translate-x-1 transition-transform">
              <span>Checkout</span>
              <ChevronRight className="w-4 h-4" />
            </div>
          </button>
        </motion.div>
      )}

      {/* Product Customization / Details Modal */}
      <ProductDetailModal
        product={selectedProductForModal}
        isOpen={Boolean(selectedProductForModal)}
        onClose={() => setSelectedProductForModal(null)}
      />
    </div>
  );
};
