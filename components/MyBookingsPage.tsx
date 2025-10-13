import React, { useState, useMemo } from 'react';
import { User, Booking, Sport, BadgeType } from '../types';
import { CalendarIcon, ClockIcon, TrashIcon, StarIcon, BronzeBadgeIcon, SilverBadgeIcon, GoldBadgeIcon } from './IconComponents';

interface MyBookingsPageProps {
  user: User;
  allUserBookings: Booking[];
  sports: Sport[];
  onCancelBooking: (bookingId: string) => void;
}

type StatusFilter = 'All' | 'Confirmed' | 'Completed' | 'Cancelled';

const MyBookingsPage: React.FC<MyBookingsPageProps> = ({ user, allUserBookings, sports, onCancelBooking }) => {
  // Debug log
  console.log('MyBookingsPage received props:', { user, allUserBookings, sports });
  
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('All');

  const getSportDetails = (sportName: string) => {
    return sports.find(s => s.name === sportName) || { imageUrl: '', venue: 'N/A' };
  };

  const parseSlotStartHour = (slot: string): number => {
    const timePart = slot.split(' ')[0];
    const ampmPart = slot.split(' ')[1];
    let [hours] = timePart.split(':').map(Number);
    if (ampmPart.toUpperCase() === 'PM' && hours < 12) hours += 12;
    if (ampmPart.toUpperCase() === 'AM' && hours === 12) hours = 0;
    return hours;
  };

  const bookingsWithDerivedStatus = useMemo(() => {
    console.log('Processing bookings with derived status, input:', allUserBookings);
    const result = allUserBookings.map(booking => {
      let derivedStatus: StatusFilter = 'Cancelled';
      if (booking.status === 'Confirmed') {
        const bookingDate = new Date(booking.date);
        bookingDate.setHours(parseSlotStartHour(booking.timeSlot));
        derivedStatus = bookingDate < new Date() ? 'Completed' : 'Confirmed';
      }
      return { ...booking, derivedStatus };
    }).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime() || b.timeSlot.localeCompare(a.timeSlot));
    console.log('Processed bookings with derived status:', result);
    return result;
  }, [allUserBookings]);

  const filteredBookings = useMemo(() => {
    console.log('Filtering bookings:', bookingsWithDerivedStatus);
    const result = bookingsWithDerivedStatus.filter(booking => {
      const matchesSearch = booking.sport.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = statusFilter === 'All' || booking.derivedStatus === statusFilter;
      console.log('Booking filter check:', { booking, searchTerm, statusFilter, matchesSearch, matchesStatus });
      return matchesSearch && matchesStatus;
    });
    console.log('Filtered bookings result:', result);
    return result;
  }, [bookingsWithDerivedStatus, searchTerm, statusFilter]);

  const StatusBadge: React.FC<{ status: StatusFilter }> = ({ status }) => {
    const styles = {
      Confirmed: 'bg-green-500/20 text-green-400',
      Completed: 'bg-slate-500/20 text-slate-400',
      Cancelled: 'bg-red-500/20 text-red-400',
      All: '',
    };
    return <span className={`px-2.5 py-1 text-xs font-semibold rounded-full ${styles[status]}`}>{status}</span>;
  };

  const BadgeDisplay: React.FC<{ badge: BadgeType }> = ({ badge }) => {
    const icons: { [key in BadgeType]: React.ReactNode } = {
        // FIX: Wrapped icons in a span with a title attribute to fix prop errors.
        [BadgeType.Bronze]: <span title="Bronze Badge"><BronzeBadgeIcon className="w-8 h-8"/></span>,
        [BadgeType.Silver]: <span title="Silver Badge"><SilverBadgeIcon className="w-8 h-8" /></span>,
        [BadgeType.Gold]: <span title="Gold Badge"><GoldBadgeIcon className="w-8 h-8"/></span>,
    };
    return <>{icons[badge]}</>;
  };

  return (
    <div className="animate-fade-in-scale max-w-5xl mx-auto">
      <div className="text-center mb-8">
        <h1 className="text-4xl md:text-5xl font-extrabold text-white tracking-tight">My Bookings</h1>
        <p className="text-lg text-blue-300 mt-2">Your complete booking history.</p>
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
              user.badges.map(badge => <BadgeDisplay key={badge} badge={badge} />)
            ) : (
              <span className="text-blue-300 text-sm">No badges yet</span>
            )}
          </div>
      </div>
      
      {/* Filters */}
      <div className="bg-slate-800/50 p-4 rounded-xl mb-6 flex flex-col sm:flex-row gap-4">
        <input
          type="text"
          placeholder="Search by sport..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full sm:w-1/3 bg-slate-700/50 border border-slate-600 text-white rounded-md p-2 focus:ring-2 focus:ring-cyan-500 transition"
        />
        <div className="flex-grow grid grid-cols-2 sm:grid-cols-4 gap-2">
          {(['All', 'Confirmed', 'Completed', 'Cancelled'] as StatusFilter[]).map(status => (
            <button key={status} onClick={() => setStatusFilter(status)} className={`px-4 py-2 rounded-md text-sm font-semibold transition-colors ${statusFilter === status ? 'bg-cyan-600 text-white' : 'bg-slate-700 hover:bg-slate-600 text-blue-200'}`}>
              {status}
            </button>
          ))}
        </div>
      </div>

      {/* Booking List */}
      <div className="space-y-4">
        {filteredBookings && filteredBookings.length > 0 ? (
          filteredBookings.map(booking => {
            const { imageUrl, venue } = getSportDetails(booking.sport);
            return (
              <div key={booking.id} className="bg-slate-800/50 p-4 rounded-lg flex flex-col sm:flex-row items-center sm:space-x-4">
                <img src={imageUrl} alt={booking.sport} className="w-full sm:w-24 h-24 rounded-md object-cover flex-shrink-0 mb-4 sm:mb-0" />
                <div className="flex-grow text-center sm:text-left">
                  <div className="flex items-center justify-center sm:justify-start gap-3">
                    <p className="text-xl font-bold text-white">{booking.sport}</p>
                    <StatusBadge status={booking.derivedStatus} />
                  </div>
                  <div className="flex flex-wrap items-center justify-center sm:justify-start text-sm text-blue-200 mt-1 gap-x-4 gap-y-1">
                    <span className="flex items-center"><CalendarIcon className="w-4 h-4 mr-1.5 text-cyan-400" /> {new Date(booking.date).toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                    <span className="flex items-center"><ClockIcon className="w-4 h-4 mr-1.5 text-cyan-400" /> {booking.timeSlot}</span>
                  </div>
                  <p className="text-sm text-blue-300 mt-1">Venue: {venue}</p>
                  <p className="text-xs text-gray-400 mt-1">Booked by: {booking.bookedBy}</p>
                </div>
                {booking.derivedStatus === 'Confirmed' && (
                  <button onClick={() => onCancelBooking(booking.id)} className="mt-4 sm:mt-0 p-2 rounded-full text-blue-300 hover:text-red-400 hover:bg-red-500/20 transition-colors">
                    <TrashIcon className="w-6 h-6" />
                  </button>
                )}
              </div>
            )
          })
        ) : (
          <div className="text-center py-12 bg-slate-800/30 rounded-lg">
            <h3 className="text-xl font-semibold text-white">No Bookings Found</h3>
            <p className="text-blue-300 mt-1">Try adjusting your filters or make a new booking!</p>
            <p className="text-sm text-gray-400 mt-2">New users start with no bookings. Book your first slot to get started!</p>
            {/* Debug information */}
            <div className="mt-4 text-sm text-gray-400">
              <p>Total user bookings: {allUserBookings ? allUserBookings.length : 0}</p>
              <p>Total bookings in system: {bookingsWithDerivedStatus ? bookingsWithDerivedStatus.length : 0}</p>
            </div>
          </div>
        )}
      </div>

      <style>{`
        @keyframes fade-in-scale { from { opacity: 0; transform: scale(0.98); } to { opacity: 1; transform: scale(1); } }
        .animate-fade-in-scale { animation: fade-in-scale 0.5s ease-out forwards; }
      `}</style>
    </div>
  );
};

export default MyBookingsPage;