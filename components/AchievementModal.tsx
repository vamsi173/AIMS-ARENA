import React from 'react';
import { BadgeType } from '../types';
import { BronzeBadgeIcon, SilverBadgeIcon, GoldBadgeIcon } from './IconComponents';

interface AchievementModalProps {
  isOpen: boolean;
  onClose: () => void;
  badge: BadgeType | null;
}

const AchievementModal: React.FC<AchievementModalProps> = ({ isOpen, onClose, badge }) => {
  if (!isOpen || !badge) return null;

  const badgeDetails = {
    [BadgeType.Bronze]: {
      Icon: BronzeBadgeIcon,
      title: 'Bronze Badge Unlocked!',
      message: "You've made 5 bookings! That's awesome!",
      gradient: 'from-amber-700/50 to-slate-900',
      glow: 'shadow-amber-500/40',
    },
    [BadgeType.Silver]: {
      Icon: SilverBadgeIcon,
      title: 'Silver Badge Unlocked!',
      message: "10 bookings! You're becoming a regular!",
      gradient: 'from-slate-500/50 to-slate-900',
      glow: 'shadow-slate-400/40',
    },
    [BadgeType.Gold]: {
      Icon: GoldBadgeIcon,
      title: 'Gold Badge Unlocked!',
      message: "20 bookings! You're a sports legend at AIMS!",
      gradient: 'from-yellow-500/50 to-slate-900',
      glow: 'shadow-yellow-400/40',
    },
  };

  const { Icon, title, message, gradient, glow } = badgeDetails[badge];

  return (
    <div
      className="fixed inset-0 bg-black/80 flex justify-center items-center z-[60] p-4 transition-opacity duration-300"
      onClick={onClose}
    >
      <div
        className={`bg-slate-900 rounded-2xl shadow-2xl w-full max-w-md border border-white/10 transform transition-all duration-300 scale-95 opacity-0 animate-fade-in-scale relative overflow-hidden ${glow}`}
        onClick={(e) => e.stopPropagation()}
        style={{ animationName: 'fade-in-scale', animationDuration: '0.3s', animationFillMode: 'forwards' }}
      >
        <div className={`absolute inset-0 opacity-20 bg-gradient-to-br ${gradient}`}></div>
        <div className="relative text-center p-8 space-y-4">
            <div className="flex justify-center animate-pulse-badge">
                <Icon className="w-32 h-32" />
            </div>
            <h2 className="text-3xl font-extrabold text-white">{title}</h2>
            <p className="text-blue-200">{message}</p>
            <button
                onClick={onClose}
                className="w-full bg-cyan-600 text-white font-bold py-3 px-4 rounded-md hover:bg-cyan-700 transition-transform transform hover:scale-105"
            >
                Awesome!
            </button>
        </div>
      </div>
      <style>{`
        @keyframes fade-in-scale {
            from { opacity: 0; transform: scale(0.95); }
            to { opacity: 1; transform: scale(1); }
        }
        @keyframes pulse-badge {
            0%, 100% { transform: scale(1); }
            50% { transform: scale(1.05); }
        }
        .animate-pulse-badge {
            animation: pulse-badge 2s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
};

export default AchievementModal;
