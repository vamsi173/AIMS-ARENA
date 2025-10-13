import React, { useState, useMemo } from 'react';
import { ChevronLeftIcon, ChevronRightIcon } from './IconComponents';

interface CalendarProps {
  selectedDate: Date;
  onDateChange: (date: Date) => void;
  onClose: () => void;
}

const Calendar: React.FC<CalendarProps> = ({ selectedDate, onDateChange, onClose }) => {
  const [displayDate, setDisplayDate] = useState(new Date(selectedDate));

  const daysInMonth = useMemo(() => {
    const date = new Date(displayDate.getFullYear(), displayDate.getMonth(), 1);
    const days = [];
    while (date.getMonth() === displayDate.getMonth()) {
      days.push(new Date(date));
      date.setDate(date.getDate() + 1);
    }
    return days;
  }, [displayDate]);

  const firstDayOfMonth = useMemo(() => {
    return new Date(displayDate.getFullYear(), displayDate.getMonth(), 1).getDay();
  }, [displayDate]);
  
  const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  const changeMonth = (amount: number) => {
    setDisplayDate(prev => {
      const newDate = new Date(prev);
      newDate.setMonth(newDate.getMonth() + amount);
      return newDate;
    });
  };
  
  const handleDateClick = (day: Date) => {
    onDateChange(day);
    onClose();
  }
  
  const isSameDay = (d1: Date, d2: Date) => {
      return d1.getFullYear() === d2.getFullYear() &&
             d1.getMonth() === d2.getMonth() &&
             d1.getDate() === d2.getDate();
  }

  return (
    <div 
        className="absolute top-full mt-2 left-1/2 -translate-x-1/2 bg-blue-900 border border-blue-800 rounded-lg shadow-2xl p-4 z-20 w-80 animate-fade-in-scale"
        onClick={e => e.stopPropagation()}
    >
      {/* Header */}
      <div className="flex justify-between items-center mb-4">
        <button onClick={() => changeMonth(-1)} className="p-2 rounded-full hover:bg-blue-800 transition-colors">
          <ChevronLeftIcon className="w-5 h-5" />
        </button>
        <div className="font-bold text-lg">
          {displayDate.toLocaleString('default', { month: 'long', year: 'numeric' })}
        </div>
        <button onClick={() => changeMonth(1)} className="p-2 rounded-full hover:bg-blue-800 transition-colors">
          <ChevronRightIcon className="w-5 h-5" />
        </button>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-7 gap-1 text-center text-sm">
        {weekDays.map(day => (
          <div key={day} className="font-medium text-blue-300">{day}</div>
        ))}
        {Array(firstDayOfMonth).fill(null).map((_, index) => (
          <div key={`empty-${index}`}></div>
        ))}
        {daysInMonth.map(day => {
          const isSelected = isSameDay(day, selectedDate);
          const isToday = isSameDay(day, new Date());
          
          return (
            <button
              key={day.toString()}
              onClick={() => handleDateClick(day)}
              className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors ${
                isSelected 
                  ? 'bg-cyan-500 text-white font-bold' 
                  : `hover:bg-blue-800 ${isToday ? 'text-cyan-400' : 'text-blue-200'}`
              }`}
            >
              {day.getDate()}
            </button>
          )
        })}
      </div>
    </div>
  );
};

export default Calendar;