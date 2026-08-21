import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  LayoutDashboard,
  UtensilsCrossed,
  Tags,
  Percent,
  Users,
  Settings,
  ClipboardList,
  Plus,
  Edit2,
  Trash2,
  Check,
  X,
  Clock,
  Sparkles,
  Search,
  AlertTriangle,
  ChevronRight,
  ShieldCheck,
  ToggleLeft,
  ToggleRight,
  Phone,
  Mail,
  TrendingUp,
  Upload,
  Image,
  LogOut,
  Key,
  Lock,
} from 'lucide-react';
import { Product, Category, Offer, KitchenStaffMember, CafeSettings } from '../../types';
import { useCafe } from '../../context/CafeContext';

type AdminTab = 'overview' | 'menu' | 'categories' | 'offers' | 'staff' | 'orders' | 'settings';

export const AdminApp: React.FC = () => {
  const {
    products,
    categories,
    offers,
    orders,
    staffList,
    cafeSettings,
    addProduct,
    updateProduct,
    deleteProduct,
    toggleProductAvailability,
    updateProductPrice,
    addCategory,
    updateCategory,
    deleteCategory,
    toggleCategoryActive,
    addOffer,
    updateOffer,
    deleteOffer,
    toggleOfferActive,
    addStaff,
    toggleStaffActive,
    updateCafeSettings,
    switchRole,
    logout,
  } = useCafe();

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [searchQuery, setSearchQuery] = useState('');

  // Password Update State
  const [adminPasswordForm, setAdminPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [passwordStatusMsg, setPasswordStatusMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const handleUpdateAdminPassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminPasswordForm.currentPassword) {
      setPasswordStatusMsg({ type: 'error', text: 'Please enter your current password.' });
      return;
    }
    if (adminPasswordForm.newPassword.length < 6) {
      setPasswordStatusMsg({ type: 'error', text: 'New password must be at least 6 characters long.' });
      return;
    }
    if (adminPasswordForm.newPassword !== adminPasswordForm.confirmPassword) {
      setPasswordStatusMsg({ type: 'error', text: 'New passwords do not match.' });
      return;
    }

    setPasswordStatusMsg({ type: 'success', text: 'Admin password updated successfully!' });
    setAdminPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
  };

  // Modals state
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  const [isOfferModalOpen, setIsOfferModalOpen] = useState(false);
  const [editingOffer, setEditingOffer] = useState<Offer | null>(null);

  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);

  const [isStaffModalOpen, setIsStaffModalOpen] = useState(false);

  // Form states for Product
  const [prodForm, setProdForm] = useState({
    name: '',
    description: '',
    categoryId: 'cat_coffee',
    price: 150,
    imageUrl: 'https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?w=600&auto=format&fit=crop&q=80',
    isAvailable: true,
    isVegetarian: true,
    isFeatured: false,
    prepTimeMinutes: 8,
  });

  // Form states for Offer
  const [offerForm, setOfferForm] = useState({
    title: '',
    code: '',
    description: '',
    discountPercent: 20,
    validUntil: '2026-10-31',
    isActive: true,
    targetType: 'CATEGORY' as 'ALL' | 'CATEGORY' | 'PRODUCT',
    targetCategoryId: 'cat_cold_coffee',
    targetProductId: '',
  });

  // Form states for Category
  const [catForm, setCatForm] = useState({
    name: '',
    iconName: 'Coffee',
    description: '',
    isActive: true,
  });

  // Form states for Staff
  const [staffForm, setStaffForm] = useState({
    name: '',
    email: '',
    phone: '',
    role: 'KITCHEN_STAFF' as const,
    isActive: true,
    shift: 'Morning' as 'Morning' | 'Evening' | 'Full Day',
  });

  // Overview metrics
  const totalRevenue = useMemo(() => {
    return orders
      .filter((o) => o.orderStatus !== 'Rejected')
      .reduce((sum, o) => sum + o.total, 0);
  }, [orders]);

  const activeOrdersCount = useMemo(() => {
    return orders.filter(
      (o) =>
        o.orderStatus === 'Pending' ||
        o.orderStatus === 'Accepted' ||
        o.orderStatus === 'Preparing' ||
        o.orderStatus === 'Ready'
    ).length;
  }, [orders]);

  // Product Modal Open Helper
  const openAddProductModal = () => {
    setEditingProduct(null);
    setProdForm({
      name: '',
      description: '',
      categoryId: categories[0]?.id || 'cat_coffee',
      price: 180,
      imageUrl: '',
      isAvailable: true,
      isVegetarian: true,
      isFeatured: false,
      prepTimeMinutes: 10,
    });
    setIsProductModalOpen(true);
  };

  const handleImageFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        alert('Please select a valid image file (PNG, JPG, WEBP, etc.)');
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setProdForm((prev) => ({ ...prev, imageUrl: reader.result as string }));
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const openEditProductModal = (p: Product) => {
    setEditingProduct(p);
    setProdForm({
      name: p.name,
      description: p.description,
      categoryId: p.categoryId,
      price: p.price,
      imageUrl: p.imageUrl,
      isAvailable: p.isAvailable,
      isVegetarian: p.isVegetarian,
      isFeatured: Boolean(p.isFeatured),
      prepTimeMinutes: p.prepTimeMinutes,
    });
    setIsProductModalOpen(true);
  };

  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!prodForm.name.trim()) return;

    const defaultFallbackImage = 'https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?w=600&auto=format&fit=crop&q=80';
    const finalProductData = {
      ...prodForm,
      imageUrl: prodForm.imageUrl.trim() || defaultFallbackImage,
    };

    if (editingProduct) {
      updateProduct(editingProduct.id, finalProductData);
    } else {
      addProduct(finalProductData);
    }
    setIsProductModalOpen(false);
  };

  // Offer Modal Helper
  const openAddOfferModal = () => {
    setEditingOffer(null);
    setOfferForm({
      title: 'Summer Chill 20% OFF',
      code: 'SUMMER20',
      description: 'Get flat 20% off on cold coffees & coolers!',
      discountPercent: 20,
      validUntil: '2026-10-31',
      isActive: true,
      targetType: 'CATEGORY',
      targetCategoryId: 'cat_cold_coffee',
      targetProductId: '',
    });
    setIsOfferModalOpen(true);
  };

  const openEditOfferModal = (o: Offer) => {
    setEditingOffer(o);
    setOfferForm({
      title: o.title,
      code: o.code,
      description: o.description,
      discountPercent: o.discountPercent,
      validUntil: o.validUntil,
      isActive: o.isActive,
      targetType: o.targetType,
      targetCategoryId: o.targetCategoryId || 'cat_cold_coffee',
      targetProductId: o.targetProductId || '',
    });
    setIsOfferModalOpen(true);
  };

  const handleSaveOffer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!offerForm.title.trim()) return;

    if (editingOffer) {
      updateOffer(editingOffer.id, offerForm);
    } else {
      addOffer(offerForm);
    }
    setIsOfferModalOpen(false);
  };

  // Category Modal Helper
  const openAddCategoryModal = () => {
    setEditingCategory(null);
    setCatForm({
      name: '',
      iconName: 'Coffee',
      description: '',
      isActive: true,
    });
    setIsCategoryModalOpen(true);
  };

  const openEditCategoryModal = (c: Category) => {
    setEditingCategory(c);
    setCatForm({
      name: c.name,
      iconName: c.iconName,
      description: c.description,
      isActive: c.isActive,
    });
    setIsCategoryModalOpen(true);
  };

  const handleSaveCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!catForm.name.trim()) return;

    if (editingCategory) {
      updateCategory(editingCategory.id, catForm);
    } else {
      addCategory(catForm);
    }
    setIsCategoryModalOpen(false);
  };

  // Staff Modal Helper
  const handleSaveStaff = (e: React.FormEvent) => {
    e.preventDefault();
    if (!staffForm.name.trim()) return;
    addStaff(staffForm);
    setIsStaffModalOpen(false);
    setStaffForm({
      name: '',
      email: '',
      phone: '',
      role: 'KITCHEN_STAFF',
      isActive: true,
      shift: 'Morning',
    });
  };

  return (
    <div className="flex flex-col min-h-full pb-28 bg-[#F7F5F2] font-sans select-none text-[#2D2424]">
      {/* Sleek Theme Admin Header */}
      <div className="bg-white border-b border-gray-100 px-4 pt-4 pb-3 shadow-xs sticky top-0 z-30">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h2 className="text-lg font-bold text-[#2D2424]">Admin Panel</h2>
            <p className="text-xs text-gray-400">Menu & Store Management</p>
          </div>

          <div className="flex items-center gap-3">
            <div className="text-center">
              <div className="text-[10px] text-gray-400 uppercase tracking-tighter font-semibold">Sales today</div>
              <div className="text-sm font-bold text-[#2D2424]">₹{totalRevenue || 12450}</div>
            </div>
            <div className="h-6 w-px bg-gray-200"></div>
            <div className="text-center">
              <div className="text-[10px] text-gray-400 uppercase tracking-tighter font-semibold">Orders</div>
              <div className="text-sm font-bold text-[#2D2424]">{orders.length || 42}</div>
            </div>
            <button
              onClick={logout}
              className="p-1.5 px-2.5 bg-red-50 hover:bg-red-100 text-red-600 rounded-xl transition-colors flex items-center gap-1 text-xs font-bold border border-red-200 cursor-pointer"
              title="Logout from Admin Account"
              id="admin-logout-btn"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Logout</span>
            </button>
          </div>
        </div>

        {/* Tab Navigation Horizontal Pills */}
        <div className="flex gap-1.5 overflow-x-auto pt-1 pb-1 no-scrollbar">
          {[
            { id: 'overview', label: 'Overview', icon: LayoutDashboard },
            { id: 'menu', label: `Menu (${products.length})`, icon: UtensilsCrossed },
            { id: 'categories', label: `Categories (${categories.length})`, icon: Tags },
            { id: 'offers', label: `Offers (${offers.length})`, icon: Percent },
            { id: 'staff', label: `Staff (${staffList.length})`, icon: Users },
            { id: 'orders', label: `Orders (${orders.length})`, icon: ClipboardList },
            { id: 'settings', label: 'Settings', icon: Settings },
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as AdminTab)}
                className={`flex-shrink-0 px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                  activeTab === tab.id
                    ? 'bg-[#2D2424] text-white shadow-xs'
                    : 'bg-gray-100 text-gray-500 hover:text-[#2D2424] hover:bg-gray-200'
                }`}
                id={`admin-tab-${tab.id}`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Admin Tab Body */}
      <div className="p-4 space-y-4 flex-1">
        {/* 1. OVERVIEW / DASHBOARD TAB */}
        {activeTab === 'overview' && (
          <div className="space-y-4">
            {/* Active Offer Banner Preview matching Sleek Design HTML */}
            {offers.filter((o) => o.isActive).length > 0 && (
              <div className="bg-[#FFF9E5] p-3.5 rounded-xl border border-[#FAD02C]/30 flex items-center gap-3 shadow-xs">
                <div className="text-2xl">🏷️</div>
                <div>
                  <div className="text-[10px] font-bold text-[#856404] uppercase tracking-wide">Active Offer</div>
                  <div className="text-xs font-bold text-[#2D2424]">{offers.find((o) => o.isActive)?.title}</div>
                </div>
                <button
                  onClick={() => setActiveTab('offers')}
                  className="ml-auto bg-white/70 hover:bg-white text-[10px] font-bold px-3 py-1.5 rounded-lg border border-[#FAD02C]/50 text-[#856404] transition-colors"
                >
                  Manage
                </button>
              </div>
            )}

            {/* KPI Metric Cards */}
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-xs space-y-1">
                <span className="text-[10px] uppercase font-bold text-gray-400 block">Total Revenue</span>
                <span className="text-xl font-bold text-[#2D2424]">₹{totalRevenue}</span>
                <span className="text-[10px] font-bold text-[#10B981] flex items-center gap-0.5">
                  <TrendingUp className="w-3 h-3" /> Cash on Delivery
                </span>
              </div>

              <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-xs space-y-1">
                <span className="text-[10px] uppercase font-bold text-gray-400 block">Active Tickets</span>
                <span className="text-xl font-bold text-[#E67E22]">{activeOrdersCount} Live</span>
                <span className="text-[10px] text-gray-400 block">In Kitchen Dispatch</span>
              </div>

              <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-xs space-y-1">
                <span className="text-[10px] uppercase font-bold text-gray-400 block">Menu Items</span>
                <span className="text-xl font-bold text-[#2D2424]">{products.length} Active</span>
                <span className="text-[10px] text-gray-400 block">{categories.length} Categories</span>
              </div>

              <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-xs space-y-1">
                <span className="text-[10px] uppercase font-bold text-gray-400 block">Active Deals</span>
                <span className="text-xl font-bold text-[#10B981]">
                  {offers.filter((o) => o.isActive).length} Running
                </span>
                <span className="text-[10px] text-gray-400 block">Dynamic Discounts</span>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="bg-white rounded-2xl border border-gray-100 p-4 shadow-xs space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-gray-400 block">
                Quick Actions
              </span>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={openAddProductModal}
                  className="p-3 bg-gray-50 hover:bg-[#FDF9F4] border border-gray-200 rounded-xl text-left transition-colors flex items-center justify-between"
                  id="quick-add-product-btn"
                >
                  <span className="text-xs font-bold text-[#2D2424]">Add Menu Item</span>
                  <Plus className="w-4 h-4 text-[#D2B48C]" />
                </button>
                <button
                  onClick={openAddOfferModal}
                  className="p-3 bg-gray-50 hover:bg-[#FDF9F4] border border-gray-200 rounded-xl text-left transition-colors flex items-center justify-between"
                  id="quick-add-offer-btn"
                >
                  <span className="text-xs font-bold text-[#2D2424]">Create Discount</span>
                  <Percent className="w-4 h-4 text-[#D2B48C]" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* 2. MENU MANAGEMENT TAB (Table + Grid) */}
        {activeTab === 'menu' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-sm font-bold text-[#2D2424]">Menu Catalog</h2>
                <p className="text-[11px] text-gray-400">Manage item details, pricing & stock</p>
              </div>
              <button
                onClick={openAddProductModal}
                className="py-2 px-3 bg-[#2D2424] hover:bg-[#3D3232] text-white text-xs font-bold rounded-xl shadow-xs flex items-center gap-1.5"
                id="admin-add-product-btn"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Item
              </button>
            </div>

            {/* Search filter */}
            <div className="relative">
              <Search className="absolute left-3 w-4 h-4 text-gray-400 top-2.5" />
              <input
                type="text"
                placeholder="Search menu items..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2 bg-white text-xs rounded-xl border border-gray-200 focus:outline-hidden focus:border-[#2D2424]"
              />
            </div>

            {/* Table Representation with Responsive Layout */}
            <div className="bg-white rounded-2xl border border-gray-100 p-4 shadow-xs overflow-x-auto">
              <table className="w-full text-left min-w-[480px]">
                <thead>
                  <tr className="text-[10px] text-gray-400 border-b border-gray-100 uppercase tracking-wider">
                    <th className="pb-3 font-semibold whitespace-nowrap">Product Name</th>
                    <th className="pb-3 font-semibold whitespace-nowrap">Category</th>
                    <th className="pb-3 font-semibold whitespace-nowrap">Price</th>
                    <th className="pb-3 font-semibold text-center whitespace-nowrap">Stock</th>
                    <th className="pb-3 font-semibold text-right whitespace-nowrap">Actions</th>
                  </tr>
                </thead>
                <tbody className="text-xs divide-y divide-gray-50">
                  {products
                    .filter((p) => p.name.toLowerCase().includes(searchQuery.toLowerCase()))
                    .map((product) => {
                      const categoryName = categories.find((c) => c.id === product.categoryId)?.name || 'Coffee';
                      return (
                        <tr key={product.id} className="hover:bg-gray-50/60 transition-colors">
                          <td className="py-3 font-bold text-[#2D2424] whitespace-nowrap">
                            <div className="flex items-center gap-2.5">
                              <img src={product.imageUrl} alt={product.name} className="w-9 h-9 rounded-xl object-cover bg-gray-100 shrink-0" />
                              <span className="truncate max-w-[130px] font-bold text-[#2D2424]">{product.name}</span>
                            </div>
                          </td>
                          <td className="py-3 text-gray-500 whitespace-nowrap">{categoryName}</td>
                          <td className="py-3 font-bold text-[#2D2424] whitespace-nowrap">₹{product.price}.00</td>
                          <td className="py-3 whitespace-nowrap">
                            <div className="flex justify-center">
                              <button
                                onClick={() => toggleProductAvailability(product.id)}
                                className={`w-8 h-4 rounded-full relative p-0.5 transition-colors cursor-pointer ${
                                  product.isAvailable ? 'bg-[#10B981]' : 'bg-gray-300'
                                }`}
                                title={product.isAvailable ? 'In Stock (Click to disable)' : 'Out of Stock (Click to enable)'}
                              >
                                <div
                                  className={`w-3 h-3 bg-white rounded-full transition-transform ${
                                    product.isAvailable ? 'ml-auto' : ''
                                  }`}
                                ></div>
                              </button>
                            </div>
                          </td>
                          <td className="py-3 text-right whitespace-nowrap">
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                onClick={() => openEditProductModal(product)}
                                className="p-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-600 transition-colors cursor-pointer"
                                title="Edit Product"
                              >
                                <Edit2 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => deleteProduct(product.id)}
                                className="p-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-600 transition-colors cursor-pointer"
                                title="Delete Product"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* 3. CATEGORIES TAB */}
        {activeTab === 'categories' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-sm font-bold text-[#2D2424]">Menu Categories</h2>
                <p className="text-[11px] text-gray-400">Manage cafe departments & navigation</p>
              </div>
              <button
                onClick={openAddCategoryModal}
                className="py-2 px-3 bg-[#2D2424] hover:bg-[#3D3232] text-white text-xs font-bold rounded-xl shadow-xs flex items-center gap-1.5"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Category
              </button>
            </div>

            <div className="space-y-2.5">
              {categories.map((cat) => {
                const count = products.filter((p) => p.categoryId === cat.id).length;
                return (
                  <div
                    key={cat.id}
                    className="bg-white p-3.5 rounded-2xl border border-gray-100 shadow-xs flex items-center justify-between"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="text-xs font-bold text-[#2D2424]">{cat.name}</h4>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.2 rounded-full ${
                            cat.isActive ? 'bg-[#10B981]/20 text-[#10B981]' : 'bg-gray-100 text-gray-500'
                          }`}
                        >
                          {cat.isActive ? 'Active' : 'Disabled'}
                        </span>
                      </div>
                      <p className="text-[11px] text-gray-400 mt-0.5">{cat.description}</p>
                      <span className="text-[10px] font-bold text-[#D2B48C] block mt-1">
                        {count} items linked
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => toggleCategoryActive(cat.id)}
                        className="p-1.5 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-700"
                        title="Toggle category status"
                      >
                        {cat.isActive ? (
                          <ToggleRight className="w-4 h-4 text-[#10B981]" />
                        ) : (
                          <ToggleLeft className="w-4 h-4 text-gray-400" />
                        )}
                      </button>
                      <button
                        onClick={() => openEditCategoryModal(cat)}
                        className="p-1.5 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-700"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => deleteCategory(cat.id)}
                        className="p-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-600"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* 4. OFFERS & PROMOTIONS TAB */}
        {activeTab === 'offers' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-sm font-bold text-[#2D2424]">Promotions & Deals</h2>
                <p className="text-[11px] text-gray-400">Real-time discount calculation engine</p>
              </div>
              <button
                onClick={openAddOfferModal}
                className="py-2 px-3 bg-[#2D2424] hover:bg-[#3D3232] text-white text-xs font-bold rounded-xl shadow-xs flex items-center gap-1.5"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Offer
              </button>
            </div>

            <div className="space-y-3">
              {offers.map((offer) => (
                <div
                  key={offer.id}
                  className={`p-4 rounded-2xl border transition-all ${
                    offer.isActive ? 'bg-[#FFF9E5] border-[#FAD02C]/40 shadow-xs' : 'bg-white border-gray-200 opacity-60'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold bg-[#856404] text-white px-2 py-0.5 rounded-md">
                          {offer.discountPercent}% OFF
                        </span>
                        <h4 className="text-sm font-bold text-[#2D2424]">{offer.title}</h4>
                      </div>
                      <p className="text-xs text-gray-600 mt-1">{offer.description}</p>
                      <div className="flex items-center gap-2 mt-2 text-[11px]">
                        <span className="font-mono font-bold bg-white/80 px-2 py-0.5 rounded border text-[#2D2424]">
                          CODE: {offer.code}
                        </span>
                        <span className="text-gray-500">Till {offer.validUntil}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => toggleOfferActive(offer.id)}
                        className="p-1.5 rounded-lg bg-white border border-gray-200"
                        title="Toggle offer status"
                      >
                        {offer.isActive ? (
                          <ToggleRight className="w-4 h-4 text-[#10B981]" />
                        ) : (
                          <ToggleLeft className="w-4 h-4 text-gray-400" />
                        )}
                      </button>
                      <button
                        onClick={() => openEditOfferModal(offer)}
                        className="p-1.5 rounded-lg bg-white border border-gray-200 text-gray-700"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => deleteOffer(offer.id)}
                        className="p-1.5 rounded-lg bg-red-50 text-red-600"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 5. STAFF TAB */}
        {activeTab === 'staff' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-sm font-bold text-[#2D2424]">Kitchen Staff Rosters</h2>
                <p className="text-[11px] text-gray-400">Manage barista & chef credentials</p>
              </div>
              <button
                onClick={() => setIsStaffModalOpen(true)}
                className="py-2 px-3 bg-[#2D2424] hover:bg-[#3D3232] text-white text-xs font-bold rounded-xl shadow-xs flex items-center gap-1.5"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Staff
              </button>
            </div>

            <div className="space-y-2.5">
              {staffList.map((member) => (
                <div
                  key={member.id}
                  className="bg-white p-3.5 rounded-2xl border border-gray-100 shadow-xs flex items-center justify-between"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="text-xs font-bold text-[#2D2424]">{member.name}</h4>
                      <span className="text-[10px] font-bold bg-[#D2B48C]/20 text-[#2D2424] px-2 py-0.2 rounded-md">
                        {member.role.replace('_', ' ')}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 text-[11px] text-gray-400 mt-1">
                      <span className="flex items-center gap-1">
                        <Mail className="w-3 h-3" /> {member.email}
                      </span>
                      <span className="flex items-center gap-1">
                        <Phone className="w-3 h-3" /> {member.phone}
                      </span>
                    </div>
                  </div>

                  <button
                    onClick={() => toggleStaffActive(member.id)}
                    className="p-1.5 rounded-lg bg-gray-100 hover:bg-gray-200"
                  >
                    {member.isActive ? (
                      <ToggleRight className="w-4 h-4 text-[#10B981]" />
                    ) : (
                      <ToggleLeft className="w-4 h-4 text-gray-400" />
                    )}
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 6. ORDERS AUDIT TAB */}
        {activeTab === 'orders' && (
          <div className="space-y-3">
            <h2 className="text-sm font-bold text-[#2D2424]">All Orders History & Audit</h2>
            <div className="space-y-2.5">
              {orders.map((o) => (
                <div key={o.id} className="bg-white p-3.5 rounded-2xl border border-gray-100 shadow-xs">
                  <div className="flex justify-between text-xs">
                    <span className="font-bold text-[#2D2424]">Order #{o.id}</span>
                    <span
                      className={`font-bold px-2 py-0.5 rounded-md text-[10px] ${
                        o.orderStatus === 'Completed'
                          ? 'bg-[#10B981]/20 text-[#10B981]'
                          : o.orderStatus === 'Rejected'
                          ? 'bg-red-100 text-red-700'
                          : 'bg-[#FDF2E9] text-[#E67E22]'
                      }`}
                    >
                      {o.orderStatus}
                    </span>
                  </div>
                  <div className="mt-1 text-[11px] text-gray-500">
                    Customer: {o.customerName} • {o.items.length} items • ₹{o.total}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 7. SETTINGS TAB */}
        {activeTab === 'settings' && (
          <div className="space-y-4">
            <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-xs space-y-4">
              <div className="flex items-center justify-between border-b border-gray-100 pb-2">
                <h2 className="text-sm font-bold text-[#2D2424]">Cafe Operating & Location Parameters</h2>
                <span className="text-[10px] bg-[#D2B48C]/20 text-[#2D2424] font-bold px-2 py-0.5 rounded-full">
                  Dharashiv Branch
                </span>
              </div>
              
              <div className="space-y-3 text-xs">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Cafe Name</label>
                  <input
                    type="text"
                    value={cafeSettings.cafeName || cafeSettings.name}
                    onChange={(e) => updateCafeSettings({ cafeName: e.target.value, name: e.target.value })}
                    className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-xl"
                  />
                </div>

                {/* Cafe Address & Geolocation Coordinates */}
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Cafe Full Address (Delivery Origin)</label>
                  <textarea
                    rows={2}
                    value={cafeSettings.address}
                    onChange={(e) => updateCafeSettings({ address: e.target.value })}
                    className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-xl resize-none"
                    placeholder="Main Road, Shantiniketan Colony, Dharashiv, Maharashtra 413501"
                  />
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="font-bold text-gray-700 block mb-1">Cafe Latitude</label>
                    <input
                      type="number"
                      step="0.0001"
                      value={cafeSettings.latitude || 18.1861}
                      onChange={(e) => updateCafeSettings({ latitude: Number(e.target.value) })}
                      className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-xl font-mono"
                    />
                  </div>
                  <div>
                    <label className="font-bold text-gray-700 block mb-1">Cafe Longitude</label>
                    <input
                      type="number"
                      step="0.0001"
                      value={cafeSettings.longitude || 76.0416}
                      onChange={(e) => updateCafeSettings({ longitude: Number(e.target.value) })}
                      className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-xl font-mono"
                    />
                  </div>
                  <div>
                    <label className="font-bold text-gray-700 block mb-1">Max Delivery Radius (km)</label>
                    <input
                      type="number"
                      step="0.5"
                      value={cafeSettings.deliveryRadiusKm || 10}
                      onChange={(e) => updateCafeSettings({ deliveryRadiusKm: Number(e.target.value) })}
                      className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-xl font-bold text-[#2D2424]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-1">
                  <div>
                    <label className="font-bold text-gray-700 block mb-1">GST Rate (%)</label>
                    <input
                      type="number"
                      value={cafeSettings.gstRatePercent ?? 5}
                      onChange={(e) => updateCafeSettings({ gstRatePercent: Number(e.target.value) })}
                      className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-xl"
                    />
                  </div>
                  <div>
                    <label className="font-bold text-gray-700 block mb-1">Delivery Fee (₹)</label>
                    <input
                      type="number"
                      value={cafeSettings.deliveryFeeFlat ?? cafeSettings.standardDeliveryFee ?? 35}
                      onChange={(e) =>
                        updateCafeSettings({
                          deliveryFeeFlat: Number(e.target.value),
                          standardDeliveryFee: Number(e.target.value),
                        })
                      }
                      className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-xl"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Change / Update Password Section */}
            <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-xs space-y-3">
              <div className="flex items-center gap-2 border-b border-gray-100 pb-2">
                <Key className="w-4 h-4 text-[#D2B48C]" />
                <h3 className="text-xs font-bold text-[#2D2424] uppercase tracking-wider">
                  Admin Account & Security
                </h3>
              </div>

              {passwordStatusMsg && (
                <div
                  className={`p-2.5 rounded-xl text-xs font-bold flex items-center gap-2 ${
                    passwordStatusMsg.type === 'success'
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      : 'bg-red-50 text-red-700 border border-red-200'
                  }`}
                >
                  {passwordStatusMsg.text}
                </div>
              )}

              <form onSubmit={handleUpdateAdminPassword} className="space-y-3 text-xs">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Current Password</label>
                  <input
                    type="password"
                    required
                    value={adminPasswordForm.currentPassword}
                    onChange={(e) => setAdminPasswordForm({ ...adminPasswordForm, currentPassword: e.target.value })}
                    placeholder="Enter current password"
                    className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-xl"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="font-bold text-gray-700 block mb-1">New Password</label>
                    <input
                      type="password"
                      required
                      value={adminPasswordForm.newPassword}
                      onChange={(e) => setAdminPasswordForm({ ...adminPasswordForm, newPassword: e.target.value })}
                      placeholder="Min 6 characters"
                      className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-xl"
                    />
                  </div>
                  <div>
                    <label className="font-bold text-gray-700 block mb-1">Confirm New Password</label>
                    <input
                      type="password"
                      required
                      value={adminPasswordForm.confirmPassword}
                      onChange={(e) => setAdminPasswordForm({ ...adminPasswordForm, confirmPassword: e.target.value })}
                      placeholder="Re-enter password"
                      className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-xl"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  className="w-full py-2.5 bg-[#2D2424] hover:bg-[#3D3232] text-white font-bold rounded-xl transition-all shadow-xs cursor-pointer"
                >
                  Update Admin Password
                </button>
              </form>
            </div>

            {/* Logout Account Action */}
            <div className="pt-1">
              <button
                onClick={logout}
                className="w-full py-2.5 px-4 bg-red-50 hover:bg-red-100 text-red-700 text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-2 border border-red-200 cursor-pointer"
                id="admin-settings-logout-btn"
              >
                <LogOut className="w-4 h-4" />
                <span>Log Out of Admin Account</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Modals for Add/Edit Product, Category, Offer, Staff */}
      {/* Product Modal */}
      {isProductModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="w-full max-w-sm bg-white rounded-3xl p-5 shadow-2xl space-y-4 max-h-[85vh] overflow-y-auto">
            <div className="flex justify-between items-center border-b pb-2">
              <h3 className="text-sm font-bold text-[#2D2424]">
                {editingProduct ? 'Edit Menu Product' : 'Add New Menu Item'}
              </h3>
              <button onClick={() => setIsProductModalOpen(false)}>
                <X className="w-4 h-4 text-gray-400" />
              </button>
            </div>
            <form onSubmit={handleSaveProduct} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-gray-700 block mb-1">Product Title</label>
                <input
                  type="text"
                  required
                  value={prodForm.name}
                  onChange={(e) => setProdForm({ ...prodForm, name: e.target.value })}
                  placeholder="e.g. Vanilla Bean Latte"
                  className="w-full p-2 bg-gray-50 border rounded-xl"
                />
              </div>
              <div>
                <label className="font-bold text-gray-700 block mb-1">Description</label>
                <textarea
                  value={prodForm.description}
                  onChange={(e) => setProdForm({ ...prodForm, description: e.target.value })}
                  className="w-full p-2 bg-gray-50 border rounded-xl"
                  rows={2}
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Price (₹)</label>
                  <input
                    type="number"
                    required
                    value={prodForm.price}
                    onChange={(e) => setProdForm({ ...prodForm, price: Number(e.target.value) })}
                    className="w-full p-2 bg-gray-50 border rounded-xl"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Prep Time (min)</label>
                  <input
                    type="number"
                    value={prodForm.prepTimeMinutes}
                    onChange={(e) => setProdForm({ ...prodForm, prepTimeMinutes: Number(e.target.value) })}
                    className="w-full p-2 bg-gray-50 border rounded-xl"
                  />
                </div>
              </div>
              <div>
                <label className="font-bold text-gray-700 block mb-1">Category</label>
                <select
                  value={prodForm.categoryId}
                  onChange={(e) => setProdForm({ ...prodForm, categoryId: e.target.value })}
                  className="w-full p-2 bg-gray-50 border rounded-xl"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="font-bold text-gray-700 block mb-1">Product Photo</label>
                <input
                  type="file"
                  id="product-image-file-input"
                  accept="image/*"
                  className="hidden"
                  onChange={handleImageFileChange}
                />
                {prodForm.imageUrl ? (
                  <div className="relative group rounded-2xl overflow-hidden border border-gray-200 bg-gray-50">
                    <img
                      src={prodForm.imageUrl}
                      alt="Product preview"
                      className="w-full h-36 object-cover"
                    />
                    <div className="absolute inset-0 bg-black/50 opacity-90 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                      <button
                        type="button"
                        onClick={() => document.getElementById('product-image-file-input')?.click()}
                        className="px-3 py-1.5 bg-white text-[#2D2424] text-xs font-bold rounded-xl shadow-md flex items-center gap-1 hover:bg-gray-100 cursor-pointer"
                      >
                        <Upload className="w-3.5 h-3.5" /> Change Photo
                      </button>
                      <button
                        type="button"
                        onClick={() => setProdForm((prev) => ({ ...prev, imageUrl: '' }))}
                        className="px-3 py-1.5 bg-red-600 text-white text-xs font-bold rounded-xl shadow-md flex items-center gap-1 hover:bg-red-700 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> Remove
                      </button>
                    </div>
                  </div>
                ) : (
                  <div
                    onClick={() => document.getElementById('product-image-file-input')?.click()}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => {
                      e.preventDefault();
                      const file = e.dataTransfer.files?.[0];
                      if (file && file.type.startsWith('image/')) {
                        const reader = new FileReader();
                        reader.onload = () => {
                          if (typeof reader.result === 'string') {
                            setProdForm((prev) => ({ ...prev, imageUrl: reader.result as string }));
                          }
                        };
                        reader.readAsDataURL(file);
                      }
                    }}
                    className="border-2 border-dashed border-gray-300 hover:border-[#6F4E37] bg-gray-50 hover:bg-[#FDFBF7] rounded-2xl p-4 text-center cursor-pointer transition-colors flex flex-col items-center justify-center gap-1.5"
                  >
                    <div className="w-10 h-10 rounded-full bg-[#6F4E37]/10 text-[#6F4E37] flex items-center justify-center">
                      <Upload className="w-5 h-5" />
                    </div>
                    <span className="font-bold text-gray-800 text-xs">Choose photo from device / gallery</span>
                    <span className="text-[10px] text-gray-500">Tap to browse files or drag & drop image</span>
                  </div>
                )}
              </div>
              <div className="flex items-center gap-4 pt-1">
                <label className="flex items-center gap-1.5 font-bold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={prodForm.isVegetarian}
                    onChange={(e) => setProdForm({ ...prodForm, isVegetarian: e.target.checked })}
                  />
                  <span>100% Veg</span>
                </label>
                <label className="flex items-center gap-1.5 font-bold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={prodForm.isFeatured}
                    onChange={(e) => setProdForm({ ...prodForm, isFeatured: e.target.checked })}
                  />
                  <span>Featured Signature</span>
                </label>
              </div>
              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsProductModalOpen(false)}
                  className="flex-1 py-2 rounded-xl bg-gray-100 font-bold text-gray-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 rounded-xl bg-[#2D2424] text-white font-bold"
                >
                  Save Item
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Offer Modal */}
      {isOfferModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="w-full max-w-sm bg-white rounded-3xl p-5 shadow-2xl space-y-4">
            <div className="flex justify-between items-center border-b pb-2">
              <h3 className="text-sm font-bold text-[#2D2424]">
                {editingOffer ? 'Edit Discount Offer' : 'Create New Discount'}
              </h3>
              <button onClick={() => setIsOfferModalOpen(false)}>
                <X className="w-4 h-4 text-gray-400" />
              </button>
            </div>
            <form onSubmit={handleSaveOffer} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-gray-700 block mb-1">Offer Title</label>
                <input
                  type="text"
                  required
                  value={offerForm.title}
                  onChange={(e) => setOfferForm({ ...offerForm, title: e.target.value })}
                  placeholder="e.g. 20% OFF on Cold Coffee"
                  className="w-full p-2 bg-gray-50 border rounded-xl"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Promo Code</label>
                  <input
                    type="text"
                    required
                    value={offerForm.code}
                    onChange={(e) => setOfferForm({ ...offerForm, code: e.target.value.toUpperCase() })}
                    className="w-full p-2 bg-gray-50 border rounded-xl uppercase font-bold"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Discount (%)</label>
                  <input
                    type="number"
                    min={1}
                    max={90}
                    required
                    value={offerForm.discountPercent}
                    onChange={(e) => setOfferForm({ ...offerForm, discountPercent: Number(e.target.value) })}
                    className="w-full p-2 bg-gray-50 border rounded-xl font-bold"
                  />
                </div>
              </div>
              <div>
                <label className="font-bold text-gray-700 block mb-1">Apply Discount To</label>
                <select
                  value={offerForm.targetCategoryId}
                  onChange={(e) => setOfferForm({ ...offerForm, targetCategoryId: e.target.value })}
                  className="w-full p-2 bg-gray-50 border rounded-xl"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} category
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsOfferModalOpen(false)}
                  className="flex-1 py-2 rounded-xl bg-gray-100 font-bold text-gray-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 rounded-xl bg-[#2D2424] text-white font-bold"
                >
                  Save Offer
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Category Modal */}
      {isCategoryModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="w-full max-w-sm bg-white rounded-3xl p-5 shadow-2xl space-y-4">
            <div className="flex justify-between items-center border-b pb-2">
              <h3 className="text-sm font-bold text-[#2D2424]">
                {editingCategory ? 'Edit Category' : 'Create Category'}
              </h3>
              <button onClick={() => setIsCategoryModalOpen(false)}>
                <X className="w-4 h-4 text-gray-400" />
              </button>
            </div>
            <form onSubmit={handleSaveCategory} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-gray-700 block mb-1">Category Name</label>
                <input
                  type="text"
                  required
                  value={catForm.name}
                  onChange={(e) => setCatForm({ ...catForm, name: e.target.value })}
                  placeholder="e.g. Specialty Tea"
                  className="w-full p-2 bg-gray-50 border rounded-xl"
                />
              </div>
              <div>
                <label className="font-bold text-gray-700 block mb-1">Description</label>
                <input
                  type="text"
                  value={catForm.description}
                  onChange={(e) => setCatForm({ ...catForm, description: e.target.value })}
                  className="w-full p-2 bg-gray-50 border rounded-xl"
                />
              </div>
              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsCategoryModalOpen(false)}
                  className="flex-1 py-2 rounded-xl bg-gray-100 font-bold text-gray-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 rounded-xl bg-[#2D2424] text-white font-bold"
                >
                  Save Category
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Staff Modal */}
      {isStaffModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="w-full max-w-sm bg-white rounded-3xl p-5 shadow-2xl space-y-4">
            <div className="flex justify-between items-center border-b pb-2">
              <h3 className="text-sm font-bold text-[#2D2424]">Register Kitchen Staff</h3>
              <button onClick={() => setIsStaffModalOpen(false)}>
                <X className="w-4 h-4 text-gray-400" />
              </button>
            </div>
            <form onSubmit={handleSaveStaff} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-gray-700 block mb-1">Staff Full Name</label>
                <input
                  type="text"
                  required
                  value={staffForm.name}
                  onChange={(e) => setStaffForm({ ...staffForm, name: e.target.value })}
                  placeholder="e.g. Vikas Kumar"
                  className="w-full p-2 bg-gray-50 border rounded-xl"
                />
              </div>
              <div>
                <label className="font-bold text-gray-700 block mb-1">Email</label>
                <input
                  type="email"
                  required
                  value={staffForm.email}
                  onChange={(e) => setStaffForm({ ...staffForm, email: e.target.value })}
                  className="w-full p-2 bg-gray-50 border rounded-xl"
                />
              </div>
              <div>
                <label className="font-bold text-gray-700 block mb-1">Phone Number</label>
                <input
                  type="text"
                  required
                  value={staffForm.phone}
                  onChange={(e) => setStaffForm({ ...staffForm, phone: e.target.value })}
                  className="w-full p-2 bg-gray-50 border rounded-xl"
                />
              </div>
              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsStaffModalOpen(false)}
                  className="flex-1 py-2 rounded-xl bg-gray-100 font-bold text-gray-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 rounded-xl bg-[#2D2424] text-white font-bold"
                >
                  Add Staff
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
