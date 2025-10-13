import React, { useState } from 'react';
import { Sport, Booking } from '../types';
import { ArrowLeftStartOnRectangleIcon, PlusCircleIcon, PencilSquareIcon, TrashIcon, ClipboardDocumentListIcon, UsersIcon } from './IconComponents';
import AddSportModal from './AddSportModal';
import ActivityLog from './ActivityLog';

interface AdminPageProps {
  sports: Sport[];
  bookings: Booking[];
  onBack: () => void;
  onSaveSport: (sportData: { name: string; imageUrl: string }, idToEdit?: string) => void;
  onDeleteSport: (sportId: string) => void;
}

const AdminPage: React.FC<AdminPageProps> = ({ sports, bookings, onBack, onSaveSport, onDeleteSport }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSport, setEditingSport] = useState<Sport | null>(null);
  const [adminView, setAdminView] = useState<'sports' | 'logs'>('sports');

  const handleAddClick = () => {
    setEditingSport(null);
    setIsModalOpen(true);
  };

  const handleEditClick = (sport: Sport) => {
    setEditingSport(sport);
    setIsModalOpen(true);
  };

  const handleSave = (sportData: { name: string; imageUrl: string }, idToEdit?: string) => {
    onSaveSport(sportData, idToEdit);
    setIsModalOpen(false);
  };

  const handleDelete = (sportId: string) => {
    const hasBookings = bookings.some(b => sports.find(s => s.id === sportId)?.name === b.sport);
    if (hasBookings) {
        alert("Cannot delete this sport as it has existing bookings. Please cancel the bookings first.");
    } else if (window.confirm("Are you sure you want to delete this sport? This action cannot be undone.")) {
        onDeleteSport(sportId);
    }
  }
  
  const renderContent = () => {
    if (adminView === 'logs') {
        return <ActivityLog />;
    }
    
    // Default to sports management
    return (
        <div className="bg-slate-900/70 p-6 rounded-2xl shadow-lg border border-white/10">
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-white">Sports List</h2>
                <button 
                    onClick={handleAddClick}
                    className="flex items-center space-x-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white font-bold rounded-md transition-colors"
                >
                    <PlusCircleIcon className="w-6 h-6" />
                    <span className="hidden sm:inline">Add New Sport</span>
                </button>
            </div>
            <div className="space-y-3 max-h-[60vh] overflow-y-auto pr-2">
                {sports.map(sport => (
                    <div key={sport.id} className="bg-slate-800/50 p-4 rounded-lg flex items-center space-x-4">
                        <img src={sport.imageUrl} alt={sport.name} className="w-16 h-16 rounded-md object-cover flex-shrink-0" />
                        <div className="flex-grow">
                            <p className="text-xl font-bold text-white">{sport.name}</p>
                            <p className="text-xs text-blue-300">ID: {sport.id}</p>
                        </div>
                        <div className="flex items-center space-x-2">
                            <button
                                onClick={() => handleEditClick(sport)}
                                className="p-2 rounded-full text-blue-300 hover:text-cyan-400 hover:bg-cyan-500/20 transition-colors"
                                aria-label={`Edit ${sport.name}`}
                            >
                                <PencilSquareIcon className="w-6 h-6" />
                            </button>
                            <button
                                onClick={() => handleDelete(sport.id)}
                                className="p-2 rounded-full text-blue-300 hover:text-red-400 hover:bg-red-500/20 transition-colors"
                                aria-label={`Delete ${sport.name}`}
                            >
                                <TrashIcon className="w-6 h-6" />
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
  };

  return (
    <div className="animate-fade-in-scale">
        <div className="relative mb-8 text-center">
            <h1 className="text-4xl md:text-5xl font-extrabold text-white tracking-tight">
                Admin Control Panel
            </h1>
            <p className="text-lg text-blue-300 mt-2">Manage Sports & View Activity</p>
            <button
                onClick={onBack}
                className="absolute top-0 left-0 flex items-center space-x-2 px-4 py-2 bg-slate-800/50 hover:bg-cyan-500/50 text-white rounded-md transition-colors duration-200"
                aria-label="Back to Booking"
            >
                <ArrowLeftStartOnRectangleIcon className="w-5 h-5" />
                <span className="hidden sm:block">Back</span>
            </button>
        </div>
        
        {/* View Toggles */}
        <div className="flex justify-center mb-6 bg-slate-800/50 p-1 rounded-full max-w-sm mx-auto">
            <button
                onClick={() => setAdminView('sports')}
                className={`w-full flex justify-center items-center gap-2 py-2 rounded-full text-sm font-semibold transition-colors ${adminView === 'sports' ? 'bg-cyan-500 text-white' : 'text-blue-200 hover:bg-slate-700/50'}`}
            >
                <UsersIcon className="w-5 h-5"/>
                Manage Sports
            </button>
            <button
                onClick={() => setAdminView('logs')}
                className={`w-full flex justify-center items-center gap-2 py-2 rounded-full text-sm font-semibold transition-colors ${adminView === 'logs' ? 'bg-cyan-500 text-white' : 'text-blue-200 hover:bg-slate-700/50'}`}
            >
                <ClipboardDocumentListIcon className="w-5 h-5" />
                Activity Log
            </button>
        </div>

        {renderContent()}

        <AddSportModal 
            isOpen={isModalOpen}
            onClose={() => setIsModalOpen(false)}
            onSave={handleSave}
            editingSport={editingSport}
        />
        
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

export default AdminPage;