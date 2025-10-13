import React, { useMemo } from 'react';
import { Booking, User } from '../types';
import { TrophyIcon, UserCircleIcon } from './IconComponents';
import * as db from '../services/dbService';

interface LeaderboardProps {
  allBookings: Booking[];
  allUsers: User[]; // Add allUsers prop to get user data with profile pictures
}

const Leaderboard: React.FC<LeaderboardProps> = ({ allBookings, allUsers }) => {

  const leaderboardData = useMemo(() => {
    if (allBookings.length === 0) return [];

    const counts = allBookings.reduce((acc, booking) => {
      acc[booking.bookedBy] = (acc[booking.bookedBy] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    // Get user data with profile pictures
    const usersWithProfilePics = allUsers.reduce((acc, user) => {
      acc[user.name.toLowerCase()] = user;
      return acc;
    }, {} as Record<string, User>);

    return Object.entries(counts)
      .map(([name, count]) => {
        const userData = usersWithProfilePics[name.toLowerCase()];
        return { 
          name, 
          count, 
          profilePic: userData?.profilePic 
        };
      })
      // FIX: Cast count properties to Number to ensure the arithmetic operation is valid.
      .sort((a, b) => Number(b.count) - Number(a.count))
      .slice(0, 5); // Top 5
  }, [allBookings, allUsers]);
  
  const rankColors = ['text-yellow-400', 'text-slate-300', 'text-amber-600'];

  return (
    <div className="bg-slate-900/70 p-6 rounded-2xl shadow-lg border border-white/10 animate-fade-in-scale">
        <h3 className="text-xl font-bold text-white flex items-center mb-4">
            <TrophyIcon className="w-6 h-6 mr-2 text-yellow-400" />
            Top Players
        </h3>
        {leaderboardData.length === 0 ? (
            <p className="text-center text-blue-300 py-4">No bookings yet. Be the first on the board!</p>
        ) : (
            <ul className="space-y-3">
                {leaderboardData.map((player, index) => (
                    <li key={player.name} className="flex items-center justify-between bg-slate-800/50 p-3 rounded-lg">
                        <div className="flex items-center">
                            <span className={`font-bold w-6 text-lg ${rankColors[index] || 'text-blue-200'}`}>{index + 1}</span>
                            {player.profilePic ? (
                              <img 
                                src={player.profilePic} 
                                alt={player.name} 
                                className="w-8 h-8 rounded-full object-cover mx-2 border-2 border-blue-300"
                              />
                            ) : (
                              <UserCircleIcon className="w-8 h-8 mx-2 text-blue-300"/>
                            )}
                            <span className="font-medium text-white">{player.name}</span>
                        </div>
                        <span className="font-bold text-cyan-400">{player.count} bookings</span>
                    </li>
                ))}
            </ul>
        )}
    </div>
  );
};

export default Leaderboard;