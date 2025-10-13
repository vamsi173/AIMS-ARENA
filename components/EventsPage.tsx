import React, { useState } from 'react';
import { SportEvent, Sport, User } from '../types';
import { ArrowLeftStartOnRectangleIcon, PlusCircleIcon, CalendarIcon, ClockIcon, PencilSquareIcon, TrashIcon } from './IconComponents';
import AddEventModal from './AddEventModal';

interface EventsPageProps {
  user: User;
  events: SportEvent[];
  sports: Sport[];
  onBack: () => void;
  onSaveEvent: (eventData: Omit<SportEvent, 'id'>, idToEdit?: string) => void;
  onDeleteEvent: (eventId: string) => void;
}

const EventsPage: React.FC<EventsPageProps> = ({ user, events, sports, onBack, onSaveEvent, onDeleteEvent }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<SportEvent | null>(null);

  const today = new Date();
  today.setHours(0, 0, 0, 0); // Normalize today's date

  const upcomingEvents = events
    .filter(event => new Date(event.date) >= today)
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  const pastEvents = events
    .filter(event => new Date(event.date) < today)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const getSportImage = (sportName: string) => {
    return sports.find(s => s.name === sportName)?.imageUrl || 'https://picsum.photos/200';
  };
  
  const handleSave = (eventData: Omit<SportEvent, 'id'>, idToEdit?: string) => {
      onSaveEvent(eventData, idToEdit);
      setIsModalOpen(false);
  };

  const handleOpenAddModal = () => {
    setEditingEvent(null);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (event: SportEvent) => {
    setEditingEvent(event);
    setIsModalOpen(true);
  };

  const handleDelete = (eventId: string) => {
    if (window.confirm('Are you sure you want to delete this event? This action cannot be undone.')) {
        onDeleteEvent(eventId);
    }
  };

  const EventCard: React.FC<{ event: SportEvent }> = ({ event }) => {
    const eventDate = new Date(event.date);
    const displayDate = eventDate.toLocaleDateString('en-IN', {
        weekday: 'long', month: 'long', day: 'numeric', year: 'numeric',
        timeZone: 'Asia/Kolkata' 
    });
    
    // Convert HH:mm to hh:mm A/PM
    const timeString = event.time;
    const [hours, minutes] = timeString.split(':');
    const hoursNum = parseInt(hours, 10);
    const ampm = hoursNum >= 12 ? 'PM' : 'AM';
    const formattedHours = hoursNum % 12 || 12;
    const displayTime = `${formattedHours}:${minutes} ${ampm}`;

    return (
        <div className="relative bg-blue-800/50 p-4 rounded-lg flex flex-col md:flex-row items-start md:items-center space-y-4 md:space-y-0 md:space-x-4">
            <img src={getSportImage(event.sport)} alt={event.sport} className="w-full md:w-32 h-48 md:h-32 rounded-md object-cover flex-shrink-0" />
            <div className="flex-grow">
                <p className="text-sm font-bold text-cyan-400">{event.sport}</p>
                <p className="text-xl font-bold text-white">{event.name}</p>
                <div className="flex items-center text-sm text-blue-200 mt-1 space-x-4">
                    <span className="flex items-center"><CalendarIcon className="w-4 h-4 mr-1.5" /> {displayDate}</span>
                    <span className="flex items-center"><ClockIcon className="w-4 h-4 mr-1.5" /> {displayTime}</span>
                </div>
                <p className="text-blue-300 mt-2 text-sm">{event.description}</p>
            </div>
            {user.role === 'admin' && (
                <div className="absolute top-2 right-2 flex items-center space-x-1">
                    <button
                        onClick={() => handleOpenEditModal(event)}
                        className="p-2 rounded-full text-blue-300 hover:text-cyan-400 hover:bg-cyan-500/20 transition-colors"
                        aria-label={`Edit ${event.name}`}
                    >
                        <PencilSquareIcon className="w-5 h-5" />
                    </button>
                    <button
                        onClick={() => handleDelete(event.id)}
                        className="p-2 rounded-full text-blue-300 hover:text-red-400 hover:bg-red-500/20 transition-colors"
                        aria-label={`Delete ${event.name}`}
                    >
                        <TrashIcon className="w-5 h-5" />
                    </button>
                </div>
            )}
        </div>
    );
  };

  return (
    <div className="animate-fade-in-scale">
        <div className="relative mb-8 text-center">
            <h1 className="text-4xl md:text-5xl font-extrabold text-white tracking-tight">
                Sports Events
            </h1>
            <p className="text-lg text-blue-300 mt-2">Discover past and upcoming events at AIMS</p>
            <button
                onClick={onBack}
                className="absolute top-0 left-0 flex items-center space-x-2 px-4 py-2 bg-blue-800/50 hover:bg-cyan-500/50 text-white rounded-md transition-colors duration-200"
                aria-label="Back to Booking"
            >
                <ArrowLeftStartOnRectangleIcon className="w-5 h-5" />
                <span className="hidden sm:block">Back</span>
            </button>
        </div>
        
        <div className="space-y-12">
            <div>
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-3xl font-bold text-white">Upcoming Events</h2>
                    {user.role === 'admin' && (
                        <button 
                            onClick={handleOpenAddModal}
                            className="flex items-center space-x-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white font-bold rounded-md transition-colors"
                        >
                            <PlusCircleIcon className="w-6 h-6" />
                            <span className="hidden sm:inline">Add New Event</span>
                        </button>
                    )}
                </div>
                <div className="space-y-4">
                    {upcomingEvents.length > 0 ? (
                        upcomingEvents.map(event => <EventCard key={event.id} event={event} />)
                    ) : (
                        <p className="text-blue-300 text-center py-4">No upcoming events scheduled yet. Check back soon!</p>
                    )}
                </div>
            </div>

            <div>
                <h2 className="text-3xl font-bold text-white mb-6">Past Events</h2>
                <div className="space-y-4">
                    {pastEvents.length > 0 ? (
                        pastEvents.map(event => <EventCard key={event.id} event={event} />)
                    ) : (
                        <p className="text-blue-300 text-center py-4">No past event information available.</p>
                    )}
                </div>
            </div>
        </div>

        {user.role === 'admin' && (
            <AddEventModal 
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSave={handleSave}
                sports={sports}
                editingEvent={editingEvent}
            />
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

export default EventsPage;