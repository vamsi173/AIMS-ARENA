import React, { useState, useEffect } from 'react';
import { Department, Booking, User } from '../types';
import { DEPARTMENTS, TIME_SLOTS } from '../constants';
import { CalendarIcon, LoadingSpinnerIcon } from './IconComponents';

interface BookingFormProps {
  onBook: (department: Department, bookedBy: string, timeSlot: string) => void;
  isLoading: boolean;
  bookings: Booking[];
  currentUser: User;
}

const BookingForm: React.FC<BookingFormProps> = ({ onBook, isLoading, bookings, currentUser }) => {
  const [department, setDepartment] = useState<Department>(currentUser.department);
  const [bookedBy, setBookedBy] = useState(currentUser.name);
  const [timeSlot, setTimeSlot] = useState('');
  
  useEffect(() => {
    setBookedBy(currentUser.name);
    setDepartment(currentUser.department);
  }, [currentUser]);


  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onBook(department, bookedBy, timeSlot);
  };
  
  const availableSlots = TIME_SLOTS.filter(slot => !bookings.some(b => b.timeSlot === slot));

  return (
    <div className="bg-blue-900 p-6 rounded-2xl shadow-lg border border-blue-800 sticky top-8">
      <h2 className="text-2xl font-bold mb-6 text-white flex items-center">
        <CalendarIcon className="w-7 h-7 mr-3 text-cyan-400" />
        Book a Slot
      </h2>
      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label htmlFor="name" className="block text-sm font-medium text-blue-200 mb-1">Your Name</label>
          <input
            type="text"
            id="name"
            value={bookedBy}
            onChange={(e) => setBookedBy(e.target.value)}
            className="w-full bg-blue-800/50 border border-blue-700 text-white rounded-md p-3 focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition"
            placeholder="e.g., Anjali P."
            required
          />
        </div>
        <div>
          <label htmlFor="department" className="block text-sm font-medium text-blue-200 mb-1">Department</label>
          <select
            id="department"
            value={department}
            onChange={(e) => setDepartment(e.target.value as Department)}
            className="w-full bg-blue-800/50 border border-blue-700 text-white rounded-md p-3 focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition disabled:bg-blue-700/70 disabled:cursor-not-allowed"
            required
            disabled
          >
            {DEPARTMENTS.map(dep => <option key={dep} value={dep}>{dep}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="timeSlot" className="block text-sm font-medium text-blue-200 mb-1">Time Slot</label>
          <select
            id="timeSlot"
            value={timeSlot}
            onChange={(e) => setTimeSlot(e.target.value)}
            className="w-full bg-blue-800/50 border border-blue-700 text-white rounded-md p-3 focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition"
            required
          >
            <option value="" disabled>Select an available slot</option>
            {availableSlots.map(slot => <option key={slot} value={slot}>{slot}</option>)}
          </select>
        </div>
        <button
          type="submit"
          disabled={isLoading || availableSlots.length === 0}
          className="w-full flex justify-center items-center bg-cyan-600 text-white font-bold py-3 px-4 rounded-md hover:bg-cyan-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-blue-950 focus:ring-cyan-500 transition-colors disabled:bg-blue-800 disabled:cursor-not-allowed"
        >
          {isLoading ? (
            <>
              <LoadingSpinnerIcon className="w-5 h-5 mr-2" />
              Booking...
            </>
          ) : availableSlots.length === 0 ? 'All Slots Booked' : 'Book Your Slot'}
        </button>
      </form>
    </div>
  );
};

export default BookingForm;