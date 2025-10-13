
import React from 'react';
import { Booking, Sport } from '../types';
import { UserGroupIcon, ClockIcon } from './IconComponents';

interface AlreadyBookedProps {
  bookings: Booking[];
  sports: Sport[];
}

const AlreadyBooked: React.FC<AlreadyBookedProps> = ({ bookings, sports }) => {
  const getSportImage = (sportName: string) => {
    return sports.find(s => s.name === sportName)?.imageUrl || 'https://picsum.photos/200';
  };

  return (
    <div className="bg-blue-900 p-6 rounded-2xl shadow-lg border border-blue-800">
      <h2 className="text-2xl font-bold mb-6 text-white">Today's Other Bookings</h2>
      {bookings.length === 0 ? (
        <p className="text-blue-300 text-center py-4">No other bookings have been made for this date yet.</p>
      ) : (
        <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-2">
          {bookings.map(booking => (
            <div key={booking.id} className="bg-blue-800/50 p-4 rounded-lg flex items-center space-x-4 transition-all hover:bg-blue-800/80 animate-fade-in-scale">
              <img src={getSportImage(booking.sport)} alt={booking.sport} className="w-16 h-16 rounded-md object-cover flex-shrink-0" />
              <div className="flex-grow">
                <p className="text-xl font-bold text-white">{booking.sport}</p>
                <div className="flex flex-col sm:flex-row sm:items-center text-sm text-blue-200 mt-1 sm:space-x-4">
                  <span className="flex items-center mt-1 sm:mt-0"><ClockIcon className="w-4 h-4 mr-1.5 text-cyan-400" /> {booking.timeSlot}</span>
                  <span className="flex items-center mt-1 sm:mt-0"><UserGroupIcon className="w-4 h-4 mr-1.5 text-cyan-400" /> {booking.bookedBy} ({booking.department})</span>
                </div>
              </div>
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

export default AlreadyBooked;