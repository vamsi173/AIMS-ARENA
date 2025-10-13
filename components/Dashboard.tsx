import React, { useState, useMemo } from 'react';
import { Booking, Sport } from '../types';
import { ArrowLeftStartOnRectangleIcon, CalendarIcon } from './IconComponents';
import Calendar from './Calendar';

interface DashboardProps {
  sports: Sport[];
  bookings: Booking[];
  onBack: () => void;
}

const Dashboard: React.FC<DashboardProps> = ({ sports, bookings, onBack }) => {
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);

  const formatDate = (date: Date): string => {
    const year = date.getFullYear();
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const day = date.getDate().toString().padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const bookingsForSelectedDate = useMemo(() => {
    const formattedDate = formatDate(selectedDate);
    return bookings.filter(b => b.date === formattedDate);
  }, [bookings, selectedDate]);

  const bookingCounts = useMemo(() => {
    const counts = new Map<string, number>();
    sports.forEach(sport => counts.set(sport.name, 0));
    bookingsForSelectedDate.forEach(booking => {
      counts.set(booking.sport, (counts.get(booking.sport) || 0) + 1);
    });
    return counts;
  }, [bookingsForSelectedDate, sports]);

  const totalBookings = bookingsForSelectedDate.length;

  const mostPopularSport = useMemo(() => {
    let max = -1;
    let popularSport = 'N/A';
    if (totalBookings > 0) {
      for (const [sport, count] of bookingCounts.entries()) {
        if (count > max) {
          max = count;
          popularSport = sport;
        }
      }
    }
    return popularSport;
  }, [bookingCounts, totalBookings]);

  const cardColors = [
    'from-cyan-500 to-blue-500',
    'from-green-400 to-teal-500',
    'from-purple-500 to-indigo-500',
    'from-yellow-400 to-orange-500',
    'from-pink-500 to-rose-500',
    'from-sky-400 to-cyan-400',
  ];

  const handleDateChange = (date: Date) => {
    setSelectedDate(date);
    setIsCalendarOpen(false);
  };
  
  const formattedSelectedDate = selectedDate.toLocaleDateString('en-IN', {
      weekday: 'long', month: 'long', day: 'numeric', timeZone: 'Asia/Kolkata'
  });

  return (
    <div className="animate-fade-in-scale">
        <div className="relative mb-8 text-center">
            <h1 className="text-4xl md:text-5xl font-extrabold text-white tracking-tight">
                Sports Dashboard
            </h1>
            <div className="flex items-center justify-center gap-4 mt-2 relative">
                <p className="text-lg text-blue-300">
                    Showing stats for: <span className="font-bold text-white">{formattedSelectedDate}</span>
                </p>
                <button 
                    onClick={() => setIsCalendarOpen(prev => !prev)}
                    className="p-2 rounded-full hover:bg-white/10 transition-colors"
                    aria-label="Open calendar"
                >
                    <CalendarIcon className="w-6 h-6 text-cyan-400" />
                </button>
                {isCalendarOpen && (
                    <Calendar 
                        selectedDate={selectedDate}
                        onDateChange={handleDateChange}
                        onClose={() => setIsCalendarOpen(false)}
                    />
                )}
            </div>
            <button
                onClick={onBack}
                className="absolute top-0 left-0 flex items-center space-x-2 px-4 py-2 bg-slate-800/50 hover:bg-cyan-500/50 text-white rounded-md transition-colors duration-200"
                aria-label="Back to Booking"
            >
                <ArrowLeftStartOnRectangleIcon className="w-5 h-5" />
                <span className="hidden sm:block">Back</span>
            </button>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            <div className="bg-slate-900/70 p-6 rounded-2xl shadow-lg border border-white/10 flex items-center justify-between">
                <div>
                    <p className="text-blue-300 text-sm font-medium">Total Bookings</p>
                    <p className="text-3xl sm:text-4xl font-bold text-white">{totalBookings}</p>
                </div>
                <div className="bg-green-500/20 p-3 rounded-full">
                    <CalendarIcon className="w-8 h-8 text-green-400" />
                </div>
            </div>
            <div className="bg-slate-900/70 p-6 rounded-2xl shadow-lg border border-white/10 flex items-center justify-between">
                <div>
                    <p className="text-blue-300 text-sm font-medium">Most Popular</p>
                    <p className="text-3xl sm:text-4xl font-bold text-white">{mostPopularSport}</p>
                </div>
                 <div className="bg-yellow-500/20 p-3 rounded-full">
                    <img src="https://em-content.zobj.net/source/microsoft-teams/363/trophy_1f3c6.png" alt="Trophy" className="w-8 h-8" />
                </div>
            </div>
        </div>

        {/* Sport-specific cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {sports.map((sport, index) => (
                <div 
                    key={sport.id}
                    className={`relative p-6 rounded-2xl overflow-hidden bg-gradient-to-br ${cardColors[index % cardColors.length]} shadow-lg hover:shadow-xl transition-shadow duration-300 transform hover:-translate-y-1`}
                >
                    <div className="flex justify-between items-start">
                        <div>
                            <h3 className="text-xl md:text-2xl font-bold text-white">{sport.name}</h3>
                            <p className="text-white/80">Total Bookings</p>
                        </div>
                        <img src={sport.imageUrl} alt={sport.name} className="w-16 h-16 rounded-full object-cover border-2 border-white/50" />
                    </div>
                    <p className="text-5xl md:text-6xl font-extrabold text-white mt-4 text-right">
                        {bookingCounts.get(sport.name) || 0}
                    </p>
                </div>
            ))}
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

export default Dashboard;