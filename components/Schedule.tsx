
import React from 'react';
import { Booking } from '../types';
import { TIME_SLOTS } from '../constants';
import { ClockIcon, UserGroupIcon, CheckCircleIcon } from './IconComponents';

interface ScheduleProps {
  bookings: Booking[];
}

const Schedule: React.FC<ScheduleProps> = ({ bookings }) => {
  const getBookingForSlot = (slot: string) => {
    return bookings.find(b => b.timeSlot === slot);
  };

  return (
    <div className="bg-blue-900 p-6 rounded-2xl shadow-lg border border-blue-800">
      <h2 className="text-2xl font-bold mb-6 text-white flex items-center">
        <ClockIcon className="w-7 h-7 mr-3 text-cyan-400" />
        Today's Schedule
      </h2>
      <div className="space-y-3 max-h-[60vh] overflow-y-auto pr-2">
        {TIME_SLOTS.map(slot => {
          const booking = getBookingForSlot(slot);
          return (
            <div
              key={slot}
              className={`p-4 rounded-lg transition-all duration-300 ${
                booking
                  ? 'bg-blue-800/60 border-l-4 border-red-500'
                  : 'bg-blue-800/30 border-l-4 border-green-500 hover:bg-blue-800/50'
              }`}
            >
              <div className="flex justify-between items-center">
                <p className="font-semibold text-lg text-blue-100">{slot}</p>
                {booking ? (
                  <div className="text-right">
                    <p className="font-bold text-red-400 flex items-center justify-end">
                      <CheckCircleIcon className="w-5 h-5 mr-2" />
                      BOOKED
                    </p>
                    <p className="text-sm text-blue-300 flex items-center justify-end mt-1">
                      <UserGroupIcon className="w-4 h-4 mr-1.5"/>
                      {booking.department} - {booking.bookedBy}
                    </p>
                  </div>
                ) : (
                  <p className="font-semibold text-green-400">Available</p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default Schedule;