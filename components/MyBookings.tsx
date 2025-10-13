

import React from 'react';
import { Booking, Sport } from '../types';
import { TrashIcon, CalendarIcon, ClockIcon } from './IconComponents';

interface MyBookingsProps {
  bookings: Booking[];
  onCancel: (bookingId: string) => void;
  sports: Sport[];
}

const MyBookings: React.FC<MyBookingsProps> = ({ bookings, onCancel, sports }) => {
  const getSportImage = (sportName: string) => {
    return sports.find(s => s.name === sportName)?.imageUrl || 'https://picsum.photos/200';
  };

  const formatDisplayDate = (dateString: string) => {
    // The dateString is 'YYYY-MM-DD'. We parse it into a local Date object.
    // Splitting and using new Date(y, m-1, d) is safer than new Date('YYYY-MM-DD').
    const parts = dateString.split('-').map(Number);
    const date = new Date(parts[0], parts[1] - 1, parts[2]);

    // Display it in a user-friendly format for the target locale.
    return date.toLocaleDateString('en-IN', {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      timeZone: 'Asia/Kolkata' // Explicitly set timezone for consistency
    });
  };

  return (
    <div className="bg-slate-900/70 p-6 rounded-2xl shadow-lg border border-white/10">
      <h2 className="text-2xl font-bold mb-1 text-white">My Upcoming Bookings</h2>
      <p className="text-sm text-blue-300 mb-6">Showing your next confirmed bookings. Go to the 'My Bookings' page for a full history.</p>
      {bookings.length === 0 ? (
        <p className="text-blue-300 text-center py-4">You have no upcoming bookings. Choose a sport above to make one!</p>
      ) : (
        <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-2">
          {bookings.map(booking => (
            <div key={booking.id} className="bg-slate-800/50 p-4 rounded-lg flex items-center space-x-4 transition-all hover:bg-slate-800/80 animate-fade-in-scale">
              <img src={getSportImage(booking.sport)} alt={booking.sport} className="w-16 h-16 rounded-md object-cover flex-shrink-0" />
              <div className="flex-grow">
                <p className="text-xl font-bold text-white">{booking.sport}</p>
                <div className="flex flex-wrap items-center text-sm text-blue-200 mt-1 gap-x-4 gap-y-1">
                  <span className="flex items-center"><CalendarIcon className="w-4 h-4 mr-1.5 text-cyan-400" /> {formatDisplayDate(booking.date)}</span>
                  <span className="flex items-center"><ClockIcon className="w-4 h-4 mr-1.5 text-cyan-400" /> {booking.timeSlot}</span>
                  <span className="text-xs font-bold text-green-400 bg-green-500/20 px-2 py-0.5 rounded-full">+10 Points</span>
                </div>
              </div>
              <button
                onClick={() => onCancel(booking.id)}
                className="p-2 rounded-full text-blue-300 hover:text-red-400 hover:bg-red-500/20 transition-colors"
                aria-label={`Cancel booking for ${booking.sport} at ${booking.timeSlot}`}
              >
                <TrashIcon className="w-6 h-6" />
              </button>
            </div>
          ))}
        </div>
      )}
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

export default MyBookings;