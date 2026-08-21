import React, { useState, useEffect } from 'react';
import { Wifi, Battery, Signal, Coffee, Utensils, Shield, ChevronDown } from 'lucide-react';
import { useCafe } from '../../context/CafeContext';
import { UserRole } from '../../types';

interface MobileHeaderBarProps {
  onOpenRoleSelector: () => void;
}

export const MobileHeaderBar: React.FC<MobileHeaderBarProps> = ({ onOpenRoleSelector }) => {
  const { currentRole } = useCafe();
  const [currentTime, setCurrentTime] = useState('9:41');

  useEffect(() => {
    const update = () => {
      const now = new Date();
      setCurrentTime(now.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }));
    };
    update();
    const interval = setInterval(update, 30000);
    return () => clearInterval(interval);
  }, []);

  const roleConfigs: Record<UserRole, { label: string; bg: string; text: string; icon: React.ComponentType<{ className?: string }> }> = {
    CUSTOMER: {
      label: 'Customer App',
      bg: 'bg-[#FDF2E9] text-[#2D2424] border-[#D2B48C]/60 hover:bg-[#FDF2E9]/90',
      text: 'text-[#2D2424]',
      icon: Coffee,
    },
    KITCHEN_STAFF: {
      label: 'Kitchen KDS',
      bg: 'bg-[#10B981]/20 text-[#10B981] border-[#10B981]/40 hover:bg-[#10B981]/30',
      text: 'text-[#10B981]',
      icon: Utensils,
    },
    ADMIN: {
      label: 'Admin Portal',
      bg: 'bg-[#2D2424] text-[#D2B48C] border-[#3D3232] hover:bg-[#3D3232]',
      text: 'text-[#D2B48C]',
      icon: Shield,
    },
    DELIVERY_PARTNER: {
      label: 'Delivery Partner',
      bg: 'bg-blue-600 text-white border-blue-500 hover:bg-blue-700',
      text: 'text-blue-600',
      icon: Utensils,
    },
  };

  const currentRoleCfg = roleConfigs[currentRole];
  const Icon = currentRoleCfg.icon;

  const isDark = currentRole === 'KITCHEN_STAFF';

  return (
    <div
      className={`w-full px-4 pt-2.5 pb-2 flex items-center justify-between transition-colors z-40 shrink-0 ${
        isDark ? 'bg-[#211A1A] text-[#F7F5F2]' : 'bg-[#F7F5F2] text-[#2D2424]'
      }`}
    >
      {/* Clock Time */}
      <span className="text-xs font-black tracking-tight">{currentTime}</span>

      {/* Dynamic Role Switcher Pill */}
      <button
        onClick={onOpenRoleSelector}
        className={`flex items-center gap-1.5 px-3 py-1 rounded-full border text-[11px] font-bold shadow-xs active:scale-95 transition-all ${currentRoleCfg.bg}`}
        id="top-role-selector-pill"
        title="Click to Switch Demo Persona / Role"
      >
        <Icon className="w-3 h-3" />
        <span>{currentRoleCfg.label}</span>
        <ChevronDown className="w-3 h-3 opacity-60" />
      </button>

      {/* Mobile Status Icons */}
      <div className="flex items-center gap-1.5 opacity-80">
        <Signal className="w-3 h-3" />
        <Wifi className="w-3 h-3" />
        <Battery className="w-4 h-4" />
      </div>
    </div>
  );
};
