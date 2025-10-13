import React, { useState, useEffect } from 'react';
import { Sport } from '../types';
import { LoadingSpinnerIcon, PlusCircleIcon, PencilSquareIcon } from './IconComponents';

interface AddSportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (sportData: { name: string; imageUrl: string }, idToEdit?: string) => void;
  editingSport: Sport | null;
}

const AddSportModal: React.FC<AddSportModalProps> = ({ isOpen, onClose, onSave, editingSport }) => {
  const [name, setName] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  
  const isEditing = !!editingSport;

  useEffect(() => {
    if (isOpen) {
        if (isEditing) {
            setName(editingSport.name);
            setImageUrl(editingSport.imageUrl);
        } else {
            // Reset for 'Add' mode
            setName('');
            setImageUrl('');
        }
        setError('');
    }
  }, [isOpen, editingSport, isEditing]);


  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!name.trim() || !imageUrl.trim()) {
      setError('Both fields are required.');
      return;
    }
    // Basic URL validation
    try {
        new URL(imageUrl);
    } catch (_) {
        setError('Please enter a valid image URL.');
        return;
    }

    onSave({ name, imageUrl }, isEditing ? editingSport.id : undefined);
  };

  return (
    <div 
      className="fixed inset-0 bg-black/70 backdrop-blur-sm flex justify-center items-center z-50 p-4 transition-opacity duration-300"
      onClick={onClose}
    >
      <div 
        className="bg-blue-900 rounded-2xl shadow-2xl w-full max-w-md border border-blue-800 transform transition-all duration-300 scale-95 opacity-0 animate-fade-in-scale"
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
                <h2 className="text-2xl font-bold text-white">{isEditing ? 'Edit Sport' : 'Add a New Sport'}</h2>
                <p className="text-blue-300">{isEditing ? 'Update the details for this sport.' : 'Expand the list of available activities.'}</p>
            </div>
             <button onClick={onClose} className="ml-auto p-2 rounded-full text-blue-300 hover:bg-blue-800 transition-colors">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
             </button>
        </div>
        
        <form onSubmit={handleSubmit}>
            <div className="p-6 space-y-4">
                {error && <div className="bg-red-500/20 border border-red-500 text-red-300 text-sm p-3 rounded-md text-center">{error}</div>}
                <div>
                    <label htmlFor="sportName" className="block text-sm font-medium text-blue-200 mb-1">Sport Name</label>
                    <input
                        type="text"
                        id="sportName"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="w-full bg-blue-800/50 border border-blue-700 text-white rounded-md p-3 focus:ring-2 focus:ring-green-500 focus:border-green-500 transition"
                        placeholder="e.g., Chess"
                        required
                    />
                </div>
                <div>
                    <label htmlFor="imageUrl" className="block text-sm font-medium text-blue-200 mb-1">Image URL</label>
                    <input
                        type="text"
                        id="imageUrl"
                        value={imageUrl}
                        onChange={(e) => setImageUrl(e.target.value)}
                        className="w-full bg-blue-800/50 border border-blue-700 text-white rounded-md p-3 focus:ring-2 focus:ring-green-500 focus:border-green-500 transition"
                        placeholder="https://example.com/image.jpg"
                        required
                    />
                </div>
            </div>
            
            <div className="p-6 border-t border-blue-800 flex justify-end space-x-4">
                <button
                    type="button"
                    onClick={onClose}
                    className="px-4 py-2 bg-blue-700/50 text-white font-bold rounded-md hover:bg-blue-700/80 transition-colors"
                >
                    Cancel
                </button>
                <button
                    type="submit"
                    disabled={isLoading}
                    className="flex justify-center items-center bg-green-600 text-white font-bold py-2 px-6 rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-blue-900 focus:ring-green-500 transition-colors disabled:bg-blue-800 disabled:cursor-not-allowed"
                >
                    {isLoading ? <LoadingSpinnerIcon className="w-5 h-5" /> : (isEditing ? 'Save Changes' : 'Add Sport')}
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

export default AddSportModal;
