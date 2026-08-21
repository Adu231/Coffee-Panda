import React, { useState } from 'react';
import { CoffeePandaLogo } from './CoffeePandaLogo';
import { useCafe } from '../../context/CafeContext';
import { UserRole } from '../../types';
import { Coffee, Utensils, Shield, Lock, Mail, User as UserIcon, Phone, ArrowRight, CheckCircle2, UserPlus } from 'lucide-react';

export const LoginView: React.FC = () => {
  const { loginAs, loginWithCredentials, registerCustomer } = useCafe();
  const [viewMode, setViewMode] = useState<'LOGIN' | 'REGISTER'>('LOGIN');

  // Login State
  const [selectedRole, setSelectedRole] = useState<UserRole>('CUSTOMER');
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Customer Register Form State
  const [registerForm, setRegisterForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
  });

  // Pre-fill email address when selectedRole changes
  React.useEffect(() => {
    setLoginEmail(roleInfos[selectedRole].defaultEmail);
  }, [selectedRole]);

  // Handle Login Submit
  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!loginEmail.trim() || !loginPassword.trim()) {
      setErrorMsg('Please enter both email and password.');
      return;
    }
    try {
      await loginWithCredentials(loginEmail.trim(), loginPassword.trim(), selectedRole);
    } catch (err: any) {
      setErrorMsg(err.message || 'Invalid email address or password. Please try again.');
    }
  };

  // Handle Customer Register Submit
  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!registerForm.name.trim() || !registerForm.email.trim() || !registerForm.phone.trim() || !registerForm.password) {
      setErrorMsg('Please fill in all required registration fields.');
      return;
    }
    if (registerForm.phone.trim().length < 10) {
      setErrorMsg('Please enter a valid 10-digit phone number.');
      return;
    }
    if (registerForm.password.length < 6) {
      setErrorMsg('Password must be at least 6 characters long.');
      return;
    }
    if (registerForm.password !== registerForm.confirmPassword) {
      setErrorMsg('Passwords do not match. Please check and re-enter.');
      return;
    }

    try {
      await registerCustomer(
        registerForm.name.trim(),
        registerForm.email.trim(),
        registerForm.phone.trim(),
        registerForm.password
      );
    } catch (err: any) {
      setErrorMsg(err.message || 'Registration failed. User with this email may already exist.');
    }
  };

  const roleInfos: Record<
    UserRole,
    { title: string; defaultEmail: string; icon: React.ComponentType<{ className?: string }>; badgeBg: string }
  > = {
    CUSTOMER: {
      title: 'Customer Account',
      defaultEmail: 'aarav.sharma@example.com',
      icon: Coffee,
      badgeBg: 'bg-[#FDF2E9] text-[#2D2424] border-[#D2B48C]',
    },
    KITCHEN_STAFF: {
      title: 'Kitchen Staff KDS',
      defaultEmail: 'chef.vikram@coffeepanda.com',
      icon: Utensils,
      badgeBg: 'bg-[#10B981]/15 text-[#10B981] border-[#10B981]/30',
    },
    ADMIN: {
      title: 'Admin & Store Manager',
      defaultEmail: 'admin@coffeepanda.com',
      icon: Shield,
      badgeBg: 'bg-[#2D2424] text-[#D2B48C] border-[#3D3232]',
    },
    DELIVERY_PARTNER: {
      title: 'Delivery Partner',
      defaultEmail: 'delivery@coffeepanda.com',
      icon: Utensils,
      badgeBg: 'bg-blue-50 text-blue-700 border-blue-200',
    },
  };

  return (
    <div className="flex-1 w-full flex flex-col items-center justify-center p-4 bg-[#F7F5F2] font-sans select-none text-[#2D2424] overflow-y-auto">
      <div className="w-full max-w-sm bg-white rounded-3xl p-6 shadow-xl border border-gray-100 space-y-4 my-auto">
        {/* Header */}
        <div className="flex flex-col items-center text-center space-y-1.5">
          <CoffeePandaLogo size="lg" />
          <h2 className="text-lg font-black tracking-tight text-[#2D2424] mt-1">
            {viewMode === 'LOGIN' ? 'Welcome to Coffee Panda' : 'Create Customer Account'}
          </h2>
          <p className="text-xs text-gray-500">
            {viewMode === 'LOGIN' ? 'Sign in to order handcrafted cafe treats' : 'Register to enjoy fresh coffee delivery in Dharashiv'}
          </p>
        </div>

        {/* View Mode Switcher (Sign In vs Register Customer) */}
        <div className="grid grid-cols-2 gap-1 p-1 bg-gray-100 rounded-2xl border border-gray-200/80">
          <button
            type="button"
            onClick={() => {
              setViewMode('LOGIN');
              setErrorMsg(null);
            }}
            className={`py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              viewMode === 'LOGIN'
                ? 'bg-[#2D2424] text-white shadow-xs'
                : 'text-gray-500 hover:text-gray-900'
            }`}
          >
            <span>Sign In</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setViewMode('REGISTER');
              setErrorMsg(null);
            }}
            className={`py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              viewMode === 'REGISTER'
                ? 'bg-[#2D2424] text-white shadow-xs'
                : 'text-gray-500 hover:text-gray-900'
            }`}
          >
            <UserPlus className="w-3.5 h-3.5 text-[#D2B48C]" />
            <span>Create Account</span>
          </button>
        </div>

        {/* Error message */}
        {errorMsg && (
          <div className="p-2.5 bg-red-50 text-red-700 text-xs font-bold rounded-xl border border-red-200 text-center">
            {errorMsg}
          </div>
        )}

        {/* MODE 1: LOGIN FORM */}
        {viewMode === 'LOGIN' && (
          <div className="space-y-4">
            {/* Role Selector Tabs */}
            <div className="grid grid-cols-3 gap-1 p-1 bg-gray-50 rounded-xl border border-gray-200/60">
              {(['CUSTOMER', 'KITCHEN_STAFF', 'ADMIN'] as UserRole[]).map((r) => {
                const isSelected = selectedRole === r;
                return (
                  <button
                    key={r}
                    type="button"
                    onClick={() => {
                      setSelectedRole(r);
                      setLoginEmail(roleInfos[r].defaultEmail);
                      setErrorMsg(null);
                    }}
                    className={`py-1.5 px-1 rounded-lg text-[10px] font-bold transition-all text-center cursor-pointer ${
                      isSelected
                        ? 'bg-[#2D2424] text-white shadow-xs'
                        : 'text-gray-500 hover:text-gray-800'
                    }`}
                  >
                    <span>{r === 'CUSTOMER' ? 'Customer' : r === 'KITCHEN_STAFF' ? 'Kitchen' : 'Admin'}</span>
                  </button>
                );
              })}
            </div>

            <form onSubmit={handleLoginSubmit} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-gray-700 block mb-1">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                  <input
                    type="email"
                    required
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full pl-9 pr-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-hidden focus:border-[#2D2424]"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-gray-700 block mb-1">Password</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                  <input
                    type="password"
                    required
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-9 pr-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-hidden focus:border-[#2D2424]"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-[#2D2424] hover:bg-[#3D3232] text-white text-xs font-bold rounded-xl shadow-md transition-all flex items-center justify-center gap-1.5 cursor-pointer mt-1"
              >
                <span>Sign In ({selectedRole})</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </form>

            {/* Quick Demo Access */}
            <div className="pt-2 border-t border-gray-100 text-center">
              <button
                type="button"
                onClick={() => loginAs(selectedRole)}
                className="w-full py-2 bg-gray-100 hover:bg-gray-200 text-[#2D2424] text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <CheckCircle2 className="w-3.5 h-3.5 text-[#10B981]" />
                <span>Instant Demo Login ({selectedRole})</span>
              </button>
            </div>
          </div>
        )}

        {/* MODE 2: CUSTOMER REGISTER FORM */}
        {viewMode === 'REGISTER' && (
          <form onSubmit={handleRegisterSubmit} className="space-y-3 text-xs">
            <div className="bg-[#FDF9F4] p-2.5 rounded-xl border border-[#D2B48C]/40 flex items-center gap-2">
              <span className="text-base">🛍️</span>
              <p className="text-[11px] font-bold text-[#2D2424]">
                Registering new <strong className="text-[#2D2424] underline decoration-[#D2B48C]">Customer Account</strong>
              </p>
            </div>

            <div>
              <label className="font-bold text-gray-700 block mb-1">
                Full Name <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <UserIcon className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  required
                  value={registerForm.name}
                  onChange={(e) => setRegisterForm({ ...registerForm, name: e.target.value })}
                  placeholder="e.g. Aarav Sharma"
                  className="w-full pl-9 pr-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-hidden focus:border-[#2D2424]"
                />
              </div>
            </div>

            <div>
              <label className="font-bold text-gray-700 block mb-1">
                Email Address <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                <input
                  type="email"
                  required
                  value={registerForm.email}
                  onChange={(e) => setRegisterForm({ ...registerForm, email: e.target.value })}
                  placeholder="name@example.com"
                  className="w-full pl-9 pr-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-hidden focus:border-[#2D2424]"
                />
              </div>
            </div>

            <div>
              <label className="font-bold text-gray-700 block mb-1">
                Phone Number <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <Phone className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                <input
                  type="tel"
                  required
                  value={registerForm.phone}
                  onChange={(e) => setRegisterForm({ ...registerForm, phone: e.target.value })}
                  placeholder="+91 98765 43210"
                  className="w-full pl-9 pr-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-hidden focus:border-[#2D2424]"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="font-bold text-gray-700 block mb-1">
                  Password <span className="text-red-500">*</span>
                </label>
                <input
                  type="password"
                  required
                  value={registerForm.password}
                  onChange={(e) => setRegisterForm({ ...registerForm, password: e.target.value })}
                  placeholder="Min 6 chars"
                  className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-hidden focus:border-[#2D2424]"
                />
              </div>
              <div>
                <label className="font-bold text-gray-700 block mb-1">
                  Confirm Password <span className="text-red-500">*</span>
                </label>
                <input
                  type="password"
                  required
                  value={registerForm.confirmPassword}
                  onChange={(e) => setRegisterForm({ ...registerForm, confirmPassword: e.target.value })}
                  placeholder="Re-enter"
                  className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-hidden focus:border-[#2D2424]"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3 bg-[#2D2424] hover:bg-[#3D3232] text-white text-xs font-bold rounded-xl shadow-md transition-all flex items-center justify-center gap-1.5 cursor-pointer mt-1"
            >
              <UserPlus className="w-4 h-4 text-[#D2B48C]" />
              <span>Create Customer Account</span>
            </button>
          </form>
        )}

        {/* Footer Toggle Link */}
        <div className="pt-2 text-center text-xs">
          {viewMode === 'LOGIN' ? (
            <p className="text-gray-500">
              New to Coffee Panda?{' '}
              <button
                type="button"
                onClick={() => {
                  setViewMode('REGISTER');
                  setErrorMsg(null);
                }}
                className="font-bold text-[#2D2424] underline hover:text-[#3D3232] cursor-pointer"
              >
                Create a Customer Account
              </button>
            </p>
          ) : (
            <p className="text-gray-500">
              Already registered?{' '}
              <button
                type="button"
                onClick={() => {
                  setViewMode('LOGIN');
                  setErrorMsg(null);
                }}
                className="font-bold text-[#2D2424] underline hover:text-[#3D3232] cursor-pointer"
              >
                Sign In to your Account
              </button>
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
