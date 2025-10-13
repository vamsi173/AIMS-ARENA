import React, { useMemo } from 'react';
import { User, BadgeType, Booking } from '../types';
import { BronzeBadgeIcon, SilverBadgeIcon, GoldBadgeIcon, StarIcon } from './IconComponents';
import { getAchievements, Achievement } from '../services/achievementsService';

interface AchievementsPageProps {
  user: User;
  allUserBookings: Booking[];
}

const AchievementsPage: React.FC<AchievementsPageProps> = ({ user, allUserBookings }) => {
  // Debug log
  console.log('AchievementsPage received props:', { user, allUserBookings });
  
  const achievements = useMemo(() => {
    console.log('Calculating achievements for user:', user, 'with bookings:', allUserBookings);
    const result = getAchievements(user, allUserBookings);
    console.log('Achievements result:', result);
    return result;
  }, [user, allUserBookings]);

  const BadgeDisplay: React.FC<{ badge: BadgeType, size?: 'small' | 'large' }> = ({ badge, size = 'large' }) => {
    const sizeClasses = size === 'large' ? 'w-16 h-16' : 'w-8 h-8';
    const icons: { [key in BadgeType]: React.ReactNode } = {
        [BadgeType.Bronze]: <BronzeBadgeIcon className={sizeClasses} />,
        [BadgeType.Silver]: <SilverBadgeIcon className={sizeClasses} />,
        [BadgeType.Gold]: <GoldBadgeIcon className={sizeClasses} />,
    };
    const colors: { [key in BadgeType]: string } = {
        [BadgeType.Bronze]: 'text-amber-600',
        [BadgeType.Silver]: 'text-slate-400',
        [BadgeType.Gold]: 'text-yellow-400',
    };
    if (size === 'large') {
        return (
            <div className="flex flex-col items-center">
                {icons[badge]}
                <p className={`text-sm font-bold mt-1 ${colors[badge]}`}>{badge}</p>
            </div>
        );
    }
    return <span title={badge}>{icons[badge]}</span>
  };
  
  const AchievementCard: React.FC<{ achievement: Achievement }> = ({ achievement }) => {
    const progressPercentage = achievement.unlocksAt ? Math.min((achievement.progress || 0) / achievement.unlocksAt * 100, 100) : 100;
    
    let tooltipText = '';
    if (!achievement.isUnlocked && achievement.unlocksAt && achievement.progress !== undefined) {
      const remaining = achievement.unlocksAt - achievement.progress;
      if (remaining > 0) {
        // Handle singular vs plural for the unit
        const unit = remaining === 1 
            ? achievement.id.includes('booking') ? 'booking' : 'action' 
            : achievement.id.includes('booking') ? 'bookings' : 'actions';
        tooltipText = `${remaining} more ${unit} required`;
      }
    }

    return (
      <div 
        title={tooltipText}
        className={`p-4 rounded-xl flex items-center space-x-4 transition-all ${achievement.isUnlocked ? 'bg-slate-800/50 border-l-4 border-cyan-400' : 'bg-slate-800/30'}`}>
        <div className={`text-4xl transition-transform ${achievement.isUnlocked ? 'grayscale-0' : 'grayscale'}`}>
            {achievement.icon}
        </div>
        <div className="flex-grow">
          <h4 className={`font-bold ${achievement.isUnlocked ? 'text-white' : 'text-slate-400'}`}>{achievement.name}</h4>
          <p className="text-sm text-blue-300">{achievement.description}</p>
          {!achievement.isUnlocked && achievement.unlocksAt && (
            <div className="mt-2">
              <div className="w-full bg-slate-700 rounded-full h-2.5">
                <div className="bg-cyan-600 h-2.5 rounded-full" style={{ width: `${progressPercentage}%` }}></div>
              </div>
              <p className="text-xs text-gray-400 mt-1">
                {achievement.progress || 0} / {achievement.unlocksAt}
              </p>
            </div>
          )}
        </div>
      </div>
    )
  }

  return (
    <div className="animate-fade-in-scale max-w-4xl mx-auto">
        <div className="text-center mb-8">
            <h1 className="text-4xl md:text-5xl font-extrabold text-white tracking-tight">
                My Achievements
            </h1>
            <p className="text-lg text-blue-300 mt-2">Track your progress and rewards.</p>
        </div>
        
        {/* Stats Bar */}
        <div className="bg-slate-900/70 p-4 rounded-2xl shadow-lg border border-white/10 mb-8 flex flex-col sm:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-4">
                <StarIcon className="w-8 h-8 text-yellow-400"/>
                <div>
                    <div className="text-2xl font-bold text-white">{user.points || 0}</div>
                    <div className="text-sm text-blue-300 -mt-1">Total Points</div>
                </div>
            </div>
            <div className="flex items-center gap-3">
              {user.badges && user.badges.length > 0 ? (
                user.badges.map(badge => <BadgeDisplay key={badge} badge={badge} size="small" />)
              ) : (
                <span className="text-blue-300 text-sm">No badges yet</span>
              )}
            </div>
        </div>

        <div className="bg-slate-900/70 p-6 sm:p-8 rounded-2xl shadow-2xl border border-white/10 space-y-10">
            <div>
              <h3 className="text-2xl font-bold text-white mb-6 border-b border-white/10 pb-3">Badges & Achievements</h3>
              
                {/* Badges */}
                <div className="bg-slate-800/50 p-6 rounded-xl mb-6">
                    <h4 className="text-lg font-semibold text-white mb-3 text-center">My Badges</h4>
                    {user.badges && user.badges.length > 0 ? (
                        <div className="flex items-center justify-center space-x-6">
                            {user.badges.map(badge => <BadgeDisplay key={badge} badge={badge} />)}
                        </div>
                    ) : (
                        <div className="text-center py-4">
                          <p className="text-blue-300">Make 5 confirmed bookings to earn your first badge!</p>
                          <p className="text-sm text-gray-400 mt-2">New users start with no badges. Book slots to earn achievements!</p>
                        </div>
                    )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {achievements && achievements.length > 0 ? (
                        achievements.map(ach => <AchievementCard key={ach.id} achievement={ach} />)
                    ) : (
                        <div className="col-span-2 text-center py-8">
                            <p className="text-blue-300">No achievements data available.</p>
                            <p className="text-sm text-gray-400 mt-2">Total bookings: {allUserBookings ? allUserBookings.length : 0}</p>
                            <p className="text-sm text-gray-400 mt-2">New users start with no achievements. Book slots to earn achievements!</p>
                        </div>
                    )}
                </div>
            </div>
        </div>

         <style>{`
            @keyframes fade-in-scale {
                from { opacity: 0; transform: scale(0.98); }
                to { opacity: 1; transform: scale(1); }
            }
            .animate-fade-in-scale {
                animation: fade-in-scale 0.5s ease-out forwards;
            }
        `}</style>
    </div>
  );
};

export default AchievementsPage;