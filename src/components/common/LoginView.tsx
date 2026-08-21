import React, { useState } from 'react';
import { CoffeePandaLogo } from './CoffeePandaLogo';
import { useCafe } from '../../context/CafeContext';
import { UserRole } from '../../types';
import { Coffee, Utensils, Shield, Lock, Mail, ArrowRight, CheckCircle2 } from 'lucide-react';

export const LoginView: React.FC = () => {
  const { loginAs, loginWithCredentials } = useCafe();
  const [selectedRole, setSelectedRole] = useState<UserRole>('CUSTOMER');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      setErrorMsg('Please enter both email and password.');
      return;
    }
    const success = loginWithCredentials(email, selectedRole);
    if (!success) {
      // Fallback: login directly as selected role persona
      loginAs(selectedRole);
    }
  };

  const handleQuickDemoLogin = (role: UserRole) => {
    loginAs(role);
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
    <div className="flex-1 w-full flex flex-col items-center justify-center p-5 bg-[#F7F5F2] font-sans select-none text-[#2D2424]">
      <div className="w-full max-w-sm bg-white rounded-3xl p-6 shadow-xl border border-gray-100 space-y-5">
        {/* Header */}
        <div className="flex flex-col items-center text-center space-y-2">
          <CoffeePandaLogo size="lg" />
          <h2 className="text-xl font-black tracking-tight text-[#2D2424] mt-1">Sign In to Coffee Panda</h2>
          <p className="text-xs text-gray-500">Access your account or test role personas</p>
        </div>

        {/* Role Selector Tabs */}
        <div className="grid grid-cols-3 gap-1.5 p-1 bg-gray-100 rounded-2xl border border-gray-200/60">
          {(['CUSTOMER', 'KITCHEN_STAFF', 'ADMIN'] as UserRole[]).map((r) => {
            const isSelected = selectedRole === r;
            return (
              <button
                key={r}
                type="button"
                onClick={() => {
                  setSelectedRole(r);
                  setEmail(roleInfos[r].defaultEmail);
                  setErrorMsg(null);
                }}
                className={`py-2 px-1 rounded-xl text-[10px] font-bold transition-all flex flex-col items-center gap-1 cursor-pointer ${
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

        {/* Error message */}
        {errorMsg && (
          <div className="p-2.5 bg-red-50 text-red-700 text-xs font-bold rounded-xl border border-red-200 text-center">
            {errorMsg}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-3 text-xs">
          <div>
            <label className="font-bold text-gray-700 block mb-1">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
              <input
                type="email"
                required
                value={email || roleInfos[selectedRole].defaultEmail}
                onChange={(e) => setEmail(e.target.value)}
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
                value={password}
                onChange={(e) => setPassword(e.target.value)}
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

        {/* Quick Demo Login Option */}
        <div className="pt-2 border-t border-gray-100 text-center">
          <span className="text-[10px] text-gray-400 uppercase tracking-wider font-semibold block mb-2">
            Instant Demo Access
          </span>
          <button
            type="button"
            onClick={() => handleQuickDemoLogin(selectedRole)}
            className="w-full py-2 bg-gray-100 hover:bg-gray-200 text-[#2D2424] text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <CheckCircle2 className="w-3.5 h-3.5 text-[#10B981]" />
            <span>Login as Demo {selectedRole}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
