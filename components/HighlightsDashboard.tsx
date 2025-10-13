import React, { useMemo } from 'react';
import { Booking, Sport } from '../types';
import { CalendarIcon, TrophyIcon } from './IconComponents';

interface HighlightsDashboardProps {
  bookingsForSelectedDate: Booking[];
  sports: Sport[];
}

const HighlightsDashboard: React.FC<HighlightsDashboardProps> = ({ bookingsForSelectedDate, sports }) => {

  const totalBookings = bookingsForSelectedDate.length;

  const mostPopularSport = useMemo(() => {
    if (totalBookings === 0) return 'N/A';
    
    const counts = new Map<string, number>();
    bookingsForSelectedDate.forEach(booking => {
      counts.set(booking.sport, (counts.get(booking.sport) || 0) + 1);
    });

    let max = -1;
    let popularSport = 'N/A';
    for (const [sport, count] of counts.entries()) {
      if (count > max) {
        max = count;
        popularSport = sport;
      }
    }
    return popularSport;
  }, [bookingsForSelectedDate]);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8 animate-fade-in-scale">
        <div className="bg-blue-900/70 backdrop-blur-sm p-6 rounded-2xl shadow-lg border border-blue-800 flex items-center justify-between">
            <div>
                <p className="text-blue-300 text-sm font-medium">Total Bookings Today</p>
                <p className="text-4xl font-bold text-white">{totalBookings}</p>
            </div>
            <div className="bg-green-500/20 p-3 rounded-full">
                <CalendarIcon className="w-8 h-8 text-green-400" />
            </div>
        </div>
        <div className="bg-blue-900/70 backdrop-blur-sm p-6 rounded-2xl shadow-lg border border-blue-800 flex items-center justify-between">
            <div>
                <p className="text-blue-300 text-sm font-medium">Most Popular Today</p>
                <p className="text-4xl font-bold text-white">{mostPopularSport}</p>
            </div>
            <div className="bg-yellow-500/20 p-3 rounded-full">
                <TrophyIcon className="w-8 h-8 text-yellow-400" />
            </div>
        </div>
    </div>
  );
};

export default HighlightsDashboard;
