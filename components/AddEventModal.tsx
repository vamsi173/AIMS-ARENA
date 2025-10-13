import React, { useState, useEffect } from 'react';
import { Sport, SportEvent } from '../types';
import { LoadingSpinnerIcon, PlusCircleIcon, PencilSquareIcon } from './IconComponents';

interface AddEventModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (eventData: Omit<SportEvent, 'id'>, idToEdit?: string) => void;
  sports: Sport[];
  editingEvent: SportEvent | null;
}

const AddEventModal: React.FC<AddEventModalProps> = ({ isOpen, onClose, onSave, sports, editingEvent }) => {
  const [name, setName] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [description, setDescription] = useState('');
  const [sport, setSport] = useState('');
  const [error, setError] = useState('');

  const isEditing = !!editingEvent;

  useEffect(() => {
    if (isOpen) {
        if (isEditing) {
            setName(editingEvent.name);
            setDate(editingEvent.date);
            setTime(editingEvent.time);
            setDescription(editingEvent.description);
            setSport(editingEvent.sport);
        } else {
            // Reset for 'Add' mode
            setName('');
            setDate('');
            setTime('');
            setDescription('');
            setSport(sports[0]?.name || '');
        }
        setError('');
    }
  }, [isOpen, editingEvent, isEditing, sports]);


  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!name.trim() || !date || !time || !description.trim() || !sport) {
      setError('All fields are required.');
      return;
    }

    onSave({ name, date, time, description, sport }, isEditing ? editingEvent.id : undefined);
  };

  return (
    <div 
      className="fixed inset-0 bg-black/70 backdrop-blur-sm flex justify-center items-center z-50 p-4 transition-opacity duration-300"
      onClick={onClose}
    >
      <div 
        className="bg-blue-900 rounded-2xl shadow-2xl w-full max-w-lg border border-blue-800 transform transition-all duration-300 scale-95 opacity-0 animate-fade-in-scale"
        onClick={(e) => e.stopPropagation()}
        style={{ animationName: 'fade-in-scale', animationDuration: '0.3s', animationFillMode: 'forwards' }}
      >
        <div className="p-6 border-b border-blue-800 flex items-center space-x-4">
            {isEditing ? (
                 <PencilSquareIcon className="w-8 h-8 text-cyan-400 flex-shrink-0" />
            ) : (
                 <PlusCircleIcon className="w-8 h-8 text-green-400 flex-shrink-0" />
            )}
            <div>
                <h2 className="text-2xl font-bold text-white">{isEditing ? 'Edit Sports Event' : 'Add New Sports Event'}</h2>
                <p className="text-blue-300">{isEditing ? 'Update the details for this event.' : 'Share details about an upcoming event.'}</p>
            </div>
             <button onClick={onClose} className="ml-auto p-2 rounded-full text-blue-300 hover:bg-blue-800 transition-colors">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
             </button>
        </div>
        
        <form onSubmit={handleSubmit}>
            <div className="p-6 space-y-4 max-h-[60vh] overflow-y-auto">
                {error && <div className="bg-red-500/20 border border-red-500 text-red-300 text-sm p-3 rounded-md text-center">{error}</div>}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label htmlFor="eventName" className="block text-sm font-medium text-blue-200 mb-1">Event Name</label>
                        <input type="text" id="eventName" value={name} onChange={(e) => setName(e.target.value)} className="w-full bg-blue-800/50 border border-blue-700 text-white rounded-md p-3 focus:ring-2 focus:ring-green-500" required />
                    </div>
                     <div>
                        <label htmlFor="sportType" className="block text-sm font-medium text-blue-200 mb-1">Sport</label>
                        <select id="sportType" value={sport} onChange={(e) => setSport(e.target.value)} className="w-full bg-blue-800/50 border border-blue-700 text-white rounded-md p-3 focus:ring-2 focus:ring-green-500" required>
                            {sports.map(s => <option key={s.id} value={s.name}>{s.name}</option>)}
                        </select>
                    </div>
                    <div>
                        <label htmlFor="eventDate" className="block text-sm font-medium text-blue-200 mb-1">Date</label>
                        <input type="date" id="eventDate" value={date} onChange={(e) => setDate(e.target.value)} className="w-full bg-blue-800/50 border border-blue-700 text-white rounded-md p-3 focus:ring-2 focus:ring-green-500" required />
                    </div>
                    <div>
                        <label htmlFor="eventTime" className="block text-sm font-medium text-blue-200 mb-1">Time</label>
                        <input type="time" id="eventTime" value={time} onChange={(e) => setTime(e.target.value)} className="w-full bg-blue-800/50 border border-blue-700 text-white rounded-md p-3 focus:ring-2 focus:ring-green-500" required />
                    </div>
                </div>
                <div>
                    <label htmlFor="eventDescription" className="block text-sm font-medium text-blue-200 mb-1">Description</label>
                    <textarea id="eventDescription" value={description} onChange={(e) => setDescription(e.target.value)} rows={4} className="w-full bg-blue-800/50 border border-blue-700 text-white rounded-md p-3 focus:ring-2 focus:ring-green-500" required />
                </div>
            </div>
            
            <div className="p-6 border-t border-blue-800 flex justify-end space-x-4">
                <button type="button" onClick={onClose} className="px-4 py-2 bg-blue-700/50 text-white font-bold rounded-md hover:bg-blue-700/80 transition-colors">
                    Cancel
                </button>
                <button type="submit" className="flex justify-center items-center bg-green-600 text-white font-bold py-2 px-6 rounded-md hover:bg-green-700">
                    {isEditing ? 'Save Changes' : 'Add Event'}
                </button>
            </div>
        </form>
      </div>
      <style>{`
        @keyframes fade-in-scale {
            from { opacity: 0; transform: scale(0.95); }
            to { opacity: 1; transform: scale(1); }
        }
        .animate-fade-in-scale {
            animation: fade-in-scale 0.3s ease-out forwards;
        }
      `}</style>
    </div>
  );
};

export default AddEventModal;
