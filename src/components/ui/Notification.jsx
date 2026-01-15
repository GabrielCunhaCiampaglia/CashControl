import React, { useEffect } from 'react';
import { AlertTriangle, CheckCircle, X } from 'lucide-react';

export const Notification = ({ message, type, onClose }) => {
  useEffect(() => {
    const timer = setTimeout(onClose, 4000);
    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <div
      className={`fixed top-4 right-4 z-[60] p-4 rounded-2xl shadow-2xl flex items-center gap-3 animate-in slide-in-from-top-4 ${
        type === 'error' ? 'bg-red-500 text-white' : 'bg-slate-800 text-white'
      }`}
    >
      {type === 'error' ? (
        <AlertTriangle size={20} />
      ) : (
        <CheckCircle size={20} className="text-emerald-400" />
      )}
      <p className="text-sm font-bold">{message}</p>
      <button
        onClick={onClose}
        className="ml-2 bg-white/10 p-1 rounded-full hover:bg-white/20"
      >
        <X size={14} />
      </button>
    </div>
  );
};
