
import React, { useEffect, useState } from 'react';
import { SuccessIcon, ErrorIcon, InfoIcon } from './IconComponents';
import { NotificationType } from '../types';

interface NotificationProps {
  message: string;
  type: NotificationType;
  onClose: () => void;
}

const Notification: React.FC<NotificationProps> = ({ message, type, onClose }) => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    setVisible(true);
    const timer = setTimeout(() => {
      setVisible(false);
      // Allow time for fade-out animation before calling onClose
      setTimeout(onClose, 300);
    }, 5000);

    return () => clearTimeout(timer);
  }, [message, type, onClose]);

  const baseClasses = "fixed top-5 right-5 w-auto max-w-sm p-4 rounded-lg shadow-2xl flex items-center space-x-4 z-50 transition-all duration-300 ease-in-out";
  const typeClasses = {
    success: 'bg-green-600/90 backdrop-blur-sm border border-green-500 text-white',
    error: 'bg-red-600/90 backdrop-blur-sm border border-red-500 text-white',
    info: 'bg-blue-600/90 backdrop-blur-sm border border-blue-500 text-white'
  };
  const visibilityClasses = visible ? 'translate-x-0 opacity-100' : 'translate-x-full opacity-0';

  const icons = {
    success: <SuccessIcon className="h-6 w-6" />,
    error: <ErrorIcon className="h-6 w-6" />,
    info: <InfoIcon className="h-6 w-6" />
  };

  return (
    <div className={`${baseClasses} ${typeClasses[type]} ${visibilityClasses}`}>
      <div>
        {icons[type]}
      </div>
      <p className="flex-1 text-sm font-medium">{message}</p>
      <button onClick={onClose} className="p-1 rounded-full hover:bg-white/20 transition-colors">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
    </div>
  );
};

export default Notification;