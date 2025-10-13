import React, { useMemo } from 'react';
import { Booking, User } from '../types';
import { TrophyIcon } from './IconComponents';

interface GamificationTrackerProps {
  allBookings: Booking[];
  user: User;
}

const WEEKLY_GOAL = 5;

const GamificationTracker: React.FC<GamificationTrackerProps> = ({ allBookings, user }) => {

  const weeklyBookingCount = useMemo(() => {
    const now = new Date();
    // Set to the beginning of the week (Sunday)
    const startOfWeek = new Date(now);
    startOfWeek.setDate(now.getDate() - now.getDay());
    startOfWeek.setHours(0, 0, 0, 0);

    // Set to the end of the week (Saturday)
    const endOfWeek = new Date(startOfWeek);
    endOfWeek.setDate(startOfWeek.getDate() + 6);
    endOfWeek.setHours(23, 59, 59, 999);

    return allBookings.filter(b => {
        if (b.bookedBy !== user.name) {
            return false;
        }
        const bookingDate = new Date(b.date);
        return bookingDate >= startOfWeek && bookingDate <= endOfWeek;
    }).length;
  }, [allBookings, user]);

  const progressPercentage = Math.min((weeklyBookingCount / WEEKLY_GOAL) * 100, 100);

  const getEncouragementMessage = () => {
    if (weeklyBookingCount >= WEEKLY_GOAL * 2) return "Incredible! You've doubled your weekly goal!";
    if (weeklyBookingCount >= WEEKLY_GOAL) return "Goal smashed! You're on fire! 🔥";
    if (weeklyBookingCount >= WEEKLY_GOAL - 2 && weeklyBookingCount > 0) return "Almost there! Just a couple more bookings.";
    if (weeklyBookingCount > 0) return "You're on your way! Keep up the momentum.";
    return "Let's get started! Book your first slot of the week.";
  };

  const goalReached = weeklyBookingCount >= WEEKLY_GOAL;

  return (
    <div className="bg-slate-900/70 p-6 rounded-2xl shadow-lg border border-white/10 animate-fade-in-scale">
        <div className="flex items-center gap-2">
            <h3 className="text-xl font-bold text-white">Weekly Goal</h3>
            {goalReached && (
                // FIX: Wrapped icon in a span with a title to fix prop error.
                <span title="Weekly Goal Reached!">
                    <TrophyIcon className="w-6 h-6 text-yellow-400 animate-trophy-shine" />
                </span>
            )}
        </div>
        <p className="text-sm text-blue-300 mb-4 h-5">{getEncouragementMessage()}</p>
        
        <div className="w-full bg-slate-800/50 rounded-full h-4 relative overflow-hidden">
            <div 
                className={`h-4 rounded-full transition-all duration-500 ease-out ${goalReached ? 'bg-gradient-to-r from-yellow-400 to-orange-500' : 'bg-gradient-to-r from-green-400 to-cyan-500'}`}
                style={{ width: `${progressPercentage}%` }}
            ></div>
        </div>

        <div className="flex justify-between items-center mt-2 text-sm font-medium">
            <span className="text-white">{weeklyBookingCount} / {WEEKLY_GOAL} Bookings</span>
            {goalReached && <span className="text-yellow-400 font-bold">Goal Complete!</span>}
        </div>

        <style>{`
            @keyframes trophy-shine {
                0%, 100% {
                    filter: drop-shadow(0 0 2px #fde047);
                    transform: scale(1) rotate(0deg);
                }
                50% {
                    filter: drop-shadow(0 0 8px #fde047);
                    transform: scale(1.1) rotate(-5deg);
                }
            }
            .animate-trophy-shine {
                animation: trophy-shine 2.5s ease-in-out infinite;
            }
        `}</style>
    </div>
  );
};

export default GamificationTracker;