const API_BASE_URL = ((import.meta as any).env?.VITE_API_BASE_URL as string) || 'https://coffee-panda-backend.onrender.com/api';

// Helper to store/get auth token
export const getAuthToken = (): string | null => {
  return localStorage.getItem('coffee_panda_token');
};

export const setAuthToken = (token: string | null): void => {
  if (token) {
    localStorage.setItem('coffee_panda_token', token);
  } else {
    localStorage.removeItem('coffee_panda_token');
  }
};

// Generic fetch wrapper with auto Authorization headers & timeout
async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const token = getAuthToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 8000); // 8 sec timeout

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers,
      signal: controller.signal,
    });
    clearTimeout(timeoutId);

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.message || `API Error: ${response.status}`);
    }
    return data as T;
  } catch (error: any) {
    clearTimeout(timeoutId);
    throw error;
  }
}

// ==========================================
// 1. AUTHENTICATION & USER APIS
// ==========================================
export const registerCustomerApi = async (name: string, email: string, phone: string, password?: string) => {
  return request<{ success: boolean; token: string; user: any }>('/auth/register', {
    method: 'POST',
    body: JSON.stringify({ name, email, phone, password: password || 'password123' }),
  });
};

export const loginApi = async (email: string, password?: string) => {
  return request<{ success: boolean; token: string; user: any }>('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password: password || 'password123' }),
  });
};

export const getProfileApi = async () => {
  return request<{ success: boolean; user: any }>('/auth/profile', {
    method: 'GET',
  });
};

export const createStaffApi = async (staffData: any) => {
  return request<{ success: boolean; staff: any }>('/auth/staff', {
    method: 'POST',
    body: JSON.stringify(staffData),
  });
};

// ==========================================
// 2. CATEGORIES APIS
// ==========================================
export const getCategoriesApi = async () => {
  return request<{ success: boolean; count: number; categories: any[] }>('/categories', {
    method: 'GET',
  });
};

export const createCategoryApi = async (categoryData: any) => {
  return request<{ success: boolean; category: any }>('/categories', {
    method: 'POST',
    body: JSON.stringify(categoryData),
  });
};

export const updateCategoryApi = async (id: string, categoryData: any) => {
  return request<{ success: boolean; category: any }>(`/categories/${id}`, {
    method: 'PUT',
    body: JSON.stringify(categoryData),
  });
};

export const deleteCategoryApi = async (id: string) => {
  return request<{ success: boolean; message: string }>(`/categories/${id}`, {
    method: 'DELETE',
  });
};

// ==========================================
// 3. PRODUCTS APIS
// ==========================================
export const getProductsApi = async (category?: string) => {
  const query = category ? `?category=${encodeURIComponent(category)}` : '';
  return request<{ success: boolean; count: number; products: any[] }>(`/products${query}`, {
    method: 'GET',
  });
};

export const createProductApi = async (productData: any) => {
  return request<{ success: boolean; product: any }>('/products', {
    method: 'POST',
    body: JSON.stringify(productData),
  });
};

export const updateProductApi = async (id: string, productData: any) => {
  return request<{ success: boolean; product: any }>(`/products/${id}`, {
    method: 'PUT',
    body: JSON.stringify(productData),
  });
};

export const deleteProductApi = async (id: string) => {
  return request<{ success: boolean; message: string }>(`/products/${id}`, {
    method: 'DELETE',
  });
};

export const toggleProductAvailabilityApi = async (id: string) => {
  return request<{ success: boolean; isAvailable: boolean }>(`/products/${id}/toggle-availability`, {
    method: 'PATCH',
  });
};

// ==========================================
// 4. OFFERS APIS
// ==========================================
export const getOffersApi = async () => {
  return request<{ success: boolean; offers: any[] }>('/offers', {
    method: 'GET',
  });
};

export const createOfferApi = async (offerData: any) => {
  return request<{ success: boolean; offer: any }>('/offers', {
    method: 'POST',
    body: JSON.stringify(offerData),
  });
};

export const validateOfferApi = async (code: string) => {
  return request<{ success: boolean; offer: any }>('/offers/validate', {
    method: 'POST',
    body: JSON.stringify({ code }),
  });
};

// ==========================================
// 5. CAFE SETTINGS & GEOLOCATION APIS
// ==========================================
export const getSettingsApi = async () => {
  return request<{ success: boolean; settings: any }>('/settings', {
    method: 'GET',
  });
};

export const updateSettingsApi = async (settingsData: any) => {
  return request<{ success: boolean; settings: any }>('/settings', {
    method: 'PUT',
    body: JSON.stringify(settingsData),
  });
};

// ==========================================
// 6. ORDERS APIS
// ==========================================
export const createOrderApi = async (orderData: any) => {
  return request<{ success: boolean; order: any }>('/orders', {
    method: 'POST',
    body: JSON.stringify(orderData),
  });
};

export const getKitchenOrdersApi = async () => {
  return request<{ success: boolean; count: number; orders: any[] }>('/orders/kitchen', {
    method: 'GET',
  });
};

export const updateOrderStatusApi = async (orderId: string, status: string, rejectionReason?: string) => {
  return request<{ success: boolean; orderStatus: string }>(`/orders/${orderId}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status, rejectionReason }),
  });
};
