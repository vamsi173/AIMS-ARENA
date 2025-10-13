import React, { useState, useEffect } from 'react';
import { Sport, TimeSlot, Booking } from '../types';
import { TIME_SLOTS } from '../constants';
import { LoadingSpinnerIcon, CheckCircleIcon, UserGroupIcon, PlayIcon } from './IconComponents';
import Lightbox from './Lightbox';

interface BookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  sport: Sport | null;
  bookings: Booking[];
  onBook: (sport: Sport, timeSlot: TimeSlot) => Promise<boolean>;
  isLoading: boolean;
  selectedDate: Date;
}

// Helper function to get the current date and time in IST.
const getISTNow = (): Date => {
  return new Date(new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" }));
};

// Helper function to compare if two dates are the same day, ignoring time.
const isSameDate = (d1: Date, d2: Date): boolean => {
  return d1.getFullYear() === d2.getFullYear() &&
         d1.getMonth() === d2.getMonth() &&
         d1.getDate() === d2.getDate();
};

// Helper function to parse a time slot string
const parseSlotStartHour = (slot: TimeSlot): number => {
    const timePart = slot.split(' ')[0];
    const ampmPart = slot.split(' ')[1];
    let [hours] = timePart.split(':').map(Number);

    if (ampmPart.toUpperCase() === 'PM' && hours < 12) {
        hours += 12;
    }
    if (ampmPart.toUpperCase() === 'AM' && hours === 12) { // Handle 12 AM (midnight)
        hours = 0;
    }
    return hours;
};


const BookingModal: React.FC<BookingModalProps> = ({ isOpen, onClose, sport, bookings, onBook, isLoading, selectedDate }) => {
  const [selectedSlot, setSelectedSlot] = useState<TimeSlot | null>(null);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const [lightboxContent, setLightboxContent] = useState<{ url: string; type: 'image' | 'video' } | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setSelectedSlot(null);
      setIsSuccess(false);
    }
  }, [isOpen]);

  if (!isOpen || !sport) return null;

  const handleOpenLightbox = () => {
    if (sport.videoUrl) {
      setLightboxContent({ url: sport.videoUrl, type: 'video' });
    } else {
      setLightboxContent({ url: sport.imageUrl, type: 'image' });
    }
    setIsLightboxOpen(true);
  };

  const handleCloseLightbox = () => {
    setIsLightboxOpen(false);
    setLightboxContent(null);
  };

  const istNow = getISTNow();
  const isToday = isSameDate(selectedDate, istNow);
  const currentISTHour = istNow.getHours();


  const getBookingForSlot = (slot: TimeSlot) => {
    return bookings.find(b => b.timeSlot === slot && b.sport === sport.name);
  };

  const handleBookClick = async () => {
    if (selectedSlot && sport) {
      // Show success state immediately for better UX
      setIsSuccess(true);
      
      try {
        const success = await onBook(sport, selectedSlot);
        if (!success) {
          // If booking failed, revert success state
          setIsSuccess(false);
        } else {
          // Auto-close after 1.5 seconds (faster feedback)
          setTimeout(() => {
            onClose();
          }, 1500);
        }
      } catch (error) {
        // Handle any errors
        setIsSuccess(false);
        console.error('Booking error:', error);
      }
    }
  };
  
  const handleClose = () => {
      setSelectedSlot(null);
      onClose();
  }
  
  const formattedSelectedDate = selectedDate.toLocaleDateString('en-IN', {
      weekday: 'long', month: 'long', day: 'numeric', timeZone: 'Asia/Kolkata'
  });

  return (
    <>
      <div 
        className="fixed inset-0 bg-black/80 flex justify-center items-center z-50 p-4 transition-opacity duration-300"
        onClick={handleClose}
      >
        <div 
          className="bg-slate-900/90 rounded-2xl shadow-2xl w-full max-w-4xl border border-white/10 transform transition-all duration-300 scale-95 opacity-0 animate-fade-in-scale"
          onClick={(e) => e.stopPropagation()}
          style={{ animationName: 'fade-in-scale', animationDuration: '0.3s', animationFillMode: 'forwards' }}
        >
          <div className="grid grid-cols-1 md:grid-cols-2 max-h-[90vh]">
            {/* Left Column: Media */}
            <div
              className="relative group cursor-pointer overflow-hidden rounded-t-2xl md:rounded-l-2xl md:rounded-tr-none"
              onClick={handleOpenLightbox}
            >
              <img src={sport.imageUrl} alt={sport.name} className="w-full h-64 md:h-full object-cover transition-transform duration-300 group-hover:scale-110" />
              <div className="absolute inset-0 bg-black/30 group-hover:bg-black/50 transition-colors"></div>
              {sport.videoUrl && (
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="bg-white/30 backdrop-blur-sm rounded-full w-20 h-20 flex items-center justify-center transform transition-transform group-hover:scale-110">
                    <PlayIcon className="w-12 h-12 text-white" />
                  </div>
                </div>
              )}
            </div>

            {/* Right Column: Booking */}
            <div className="flex flex-col">
              {isSuccess ? (
                <div className="flex flex-col items-center justify-center p-8 text-center h-full min-h-[300px] md:min-h-full">
                    <div className="animate-scale-up">
                        <CheckCircleIcon className="w-24 h-24 text-green-400" />
                    </div>
                    <h2 className="text-3xl font-bold text-white mt-4">Booking Confirmed!</h2>
                    <p className="text-blue-200 mt-2 max-w-sm">
                        You've successfully booked <span className="font-semibold text-white">{sport.name}</span> for the <span className="font-semibold text-white">{selectedSlot}</span> slot on <span className="font-semibold text-white">{formattedSelectedDate}</span>.
                    </p>
                    <p className="text-sm text-blue-300 mt-6">This window will close automatically.</p>
                </div>
              ) : (
                <>
                  <div className="p-6 border-b border-white/10 flex justify-between items-start flex-shrink-0">
                      <div>
                          <h2 className="text-2xl font-bold text-white">Book {sport.name}</h2>
                          <p className="text-blue-300">Date: <span className="font-semibold text-blue-200">{formattedSelectedDate}</span></p>
                      </div>
                       <button onClick={handleClose} className="p-2 rounded-full text-blue-300 hover:bg-white/10 transition-colors">
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                          </svg>
                       </button>
                  </div>
                  
                  <div className="p-6 space-y-3 flex-grow overflow-y-auto">
                     {TIME_SLOTS.map(slot => {
                         const booking = getBookingForSlot(slot);
                         const isSelected = selectedSlot === slot;
                         const slotStartHour = parseSlotStartHour(slot);
                         const isPast = isToday && slotStartHour <= currentISTHour;
                         
                         return (
                             <div
                              key={slot}
                              onClick={() => !booking && !isPast && setSelectedSlot(slot)}
                              className={`p-4 rounded-lg transition-all duration-300 flex justify-between items-center ${
                                booking 
                                  ? 'bg-slate-800/60 border-l-4 border-red-500 cursor-not-allowed' 
                                  : isPast 
                                  ? 'bg-slate-800/40 border-l-4 border-gray-500 cursor-not-allowed opacity-70'
                                  : `bg-slate-800/30 border-l-4 border-cyan-500 hover:bg-slate-800/50 cursor-pointer ${isSelected ? '!bg-cyan-600/50 ring-2 ring-cyan-400' : ''}`
                              }`}
                             >
                               <p className={`font-semibold text-lg ${isSelected ? 'text-white' : (isPast ? 'text-gray-400' : 'text-blue-100')}`}>{slot}</p>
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
                               ) : isPast ? (
                                  <p className="font-semibold text-gray-400">Past</p>
                               ) : (
                                  <p className={`font-semibold ${isSelected ? 'text-white' : 'text-green-400'}`}>Available</p>
                               )}
                             </div>
                         )
                     })}
                  </div>
                  
                  <div className="p-6 border-t border-white/10 flex-shrink-0">
                      <button
                          onClick={handleBookClick}
                          disabled={!selectedSlot || isLoading}
                          className="w-full flex justify-center items-center bg-cyan-600 text-white font-bold py-3 px-4 rounded-md hover:bg-cyan-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-900 focus:ring-cyan-500 transition-colors disabled:bg-slate-800 disabled:cursor-not-allowed"
                      >
                          {isLoading ? (
                              <>
                                  <LoadingSpinnerIcon className="w-5 h-5 mr-2" />
                                  Booking...
                              </>
                          ) : `Book Slot for ${selectedSlot || '...'}`}
                      </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
      <Lightbox 
        isOpen={isLightboxOpen}
        onClose={handleCloseLightbox}
        url={lightboxContent?.url || null}
        type={lightboxContent?.type || null}
      />
      <style>{`
        @keyframes fade-in-scale {
            from { opacity: 0; transform: scale(0.95); }
            to { opacity: 1; transform: scale(1); }
        }
        @keyframes scale-up {
            from { transform: scale(0.5); opacity: 0; }
            to { transform: scale(1); opacity: 1; }
        }
        .animate-fade-in-scale {
            animation: fade-in-scale 0.3s ease-out forwards;
        }
        .animate-scale-up {
            animation: scale-up 0.4s cubic-bezier(0.34, 1.56, 0.64, 1) forwards;
        }
      `}</style>
    </>
  );
};

export default BookingModal;