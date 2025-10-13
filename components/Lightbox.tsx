import React from 'react';

interface LightboxProps {
  isOpen: boolean;
  onClose: () => void;
  url: string | null;
  type: 'image' | 'video' | null;
}

const Lightbox: React.FC<LightboxProps> = ({ isOpen, onClose, url, type }) => {
  if (!isOpen || !url || !type) return null;

  return (
    <div
      className="fixed inset-0 bg-black/90 flex justify-center items-center z-[100] p-4 animate-fade-in"
      onClick={onClose}
      aria-modal="true"
      role="dialog"
    >
      <div
        className="relative w-full max-w-4xl max-h-full"
        onClick={(e) => e.stopPropagation()}
      >
        {type === 'image' && (
          <img src={url} alt="Enlarged view" className="max-w-full max-h-[90vh] object-contain rounded-lg shadow-2xl" />
        )}
        {type === 'video' && (
          <video
            src={url}
            controls
            autoPlay
            loop
            className="w-full h-auto max-h-[90vh] rounded-lg shadow-2xl"
          >
            Your browser does not support the video tag.
          </video>
        )}
      </div>
      <button
        onClick={onClose}
        className="absolute top-4 right-4 p-2 rounded-full text-white bg-black/50 hover:bg-black/80 transition-colors"
        aria-label="Close lightbox"
      >
        <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
       <style>{`
        @keyframes fade-in {
            from { opacity: 0; }
            to { opacity: 1; }
        }
        .animate-fade-in {
            animation: fade-in 0.3s ease-out forwards;
        }
      `}</style>
    </div>
  );
};

export default Lightbox;
