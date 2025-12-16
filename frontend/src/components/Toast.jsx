import React, { useEffect, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCheckCircle, faExclamationCircle, faInfoCircle, faTimes } from '@fortawesome/free-solid-svg-icons';

const Toast = ({ message, type = 'info', onClose, duration = 3000 }) => {
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsVisible(false);
      setTimeout(() => onClose(), 300);
    }, duration);

    return () => clearTimeout(timer);
  }, [duration, onClose]);

  const handleClose = () => {
    setIsVisible(false);
    setTimeout(() => onClose(), 300);
  };

  const icons = {
    success: faCheckCircle,
    error: faExclamationCircle,
    info: faInfoCircle,
    warning: faExclamationCircle
  };

  const typeStyles = {
    success: 'border-l-green-500 bg-green-50',
    error: 'border-l-red-500 bg-red-50',
    info: 'border-l-indigo-500 bg-indigo-50',
    warning: 'border-l-amber-500 bg-amber-50'
  };

  const iconColors = {
    success: 'text-green-600',
    error: 'text-red-600',
    info: 'text-indigo-600',
    warning: 'text-amber-600'
  };

  if (!isVisible) return null;

  return (
    <div 
      className={`min-w-[320px] bg-white backdrop-blur-xl rounded-2xl p-5 shadow-2xl border-l-4 ${typeStyles[type]} transition-all duration-300 border border-gray-200 ${
        isVisible ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-full'
      }`}
    >
      <div className="flex items-center">
        <FontAwesomeIcon 
          icon={icons[type]} 
          className={`${iconColors[type]} mr-3 text-xl`}
        />
        <div className="flex-1">
          <strong className="text-gray-900 text-sm font-semibold">{message}</strong>
        </div>
        <button
          onClick={handleClose}
          className="ml-2 p-1 text-gray-400 hover:text-gray-600 transition-colors"
        >
          <FontAwesomeIcon icon={faTimes} />
        </button>
      </div>
    </div>
  );
};

export default Toast;
