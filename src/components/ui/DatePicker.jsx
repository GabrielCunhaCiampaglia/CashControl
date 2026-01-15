import React, { useState, useRef, useEffect } from 'react';
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

export const DatePicker = ({ value, onChange }) => {
  const [isOpen, setIsOpen] = useState(false);
  // Converte a string YYYY-MM-DD para data visual
  const dateValue = value ? new Date(value + 'T12:00:00') : new Date();
  const [viewDate, setViewDate] = useState(dateValue);
  const containerRef = useRef(null);

  // Fecha ao clicar fora
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target)
      ) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const monthNames = [
    'Jan',
    'Fev',
    'Mar',
    'Abr',
    'Mai',
    'Jun',
    'Jul',
    'Ago',
    'Set',
    'Out',
    'Nov',
    'Dez',
  ];

  const getDaysInMonth = (year, month) =>
    new Date(year, month + 1, 0).getDate();
  const getFirstDayOfMonth = (year, month) => new Date(year, month, 1).getDay();

  const handleDayClick = (day) => {
    const newDate = new Date(viewDate.getFullYear(), viewDate.getMonth(), day);
    // Ajusta para fuso horário local para evitar bugs de dia anterior
    const year = newDate.getFullYear();
    const month = String(newDate.getMonth() + 1).padStart(2, '0');
    const d = String(day).padStart(2, '0');
    onChange(`${year}-${month}-${d}`);
    setIsOpen(false);
  };

  const changeMonth = (offset) => {
    setViewDate(
      new Date(viewDate.getFullYear(), viewDate.getMonth() + offset, 1)
    );
  };

  const days = [];
  const daysInMonth = getDaysInMonth(
    viewDate.getFullYear(),
    viewDate.getMonth()
  );
  const firstDay = getFirstDayOfMonth(
    viewDate.getFullYear(),
    viewDate.getMonth()
  );

  for (let i = 0; i < firstDay; i++) days.push(null);
  for (let i = 1; i <= daysInMonth; i++) days.push(i);

  return (
    <div className="relative" ref={containerRef}>
      {/* O BOTÃO QUE PARECE INPUT */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 bg-slate-900 border border-slate-700 hover:border-indigo-500 text-white px-3 py-2 rounded-xl text-xs font-bold transition-all w-32 justify-between"
      >
        <span>
          {value
            ? new Date(value + 'T12:00:00').toLocaleDateString('pt-BR')
            : 'Selecione'}
        </span>
        <CalendarIcon size={14} className="text-indigo-400" />
      </button>

      {/* O POPUP DO CALENDÁRIO */}
      {isOpen && (
        <div className="absolute top-full mt-2 left-0 z-50 bg-slate-800 border border-slate-700 p-4 rounded-[1.5rem] shadow-2xl w-64 animate-in zoom-in-95">
          {/* Header do Calendário */}
          <div className="flex justify-between items-center mb-4">
            <button
              onClick={() => changeMonth(-1)}
              className="p-1 hover:bg-slate-700 rounded-lg text-slate-400"
            >
              <ChevronLeft size={16} />
            </button>
            <span className="text-sm font-black text-white uppercase">
              {monthNames[viewDate.getMonth()]} {viewDate.getFullYear()}
            </span>
            <button
              onClick={() => changeMonth(1)}
              className="p-1 hover:bg-slate-700 rounded-lg text-slate-400"
            >
              <ChevronRight size={16} />
            </button>
          </div>

          {/* Grid de Dias */}
          <div className="grid grid-cols-7 gap-1 mb-2">
            {['D', 'S', 'T', 'Q', 'Q', 'S', 'S'].map((d) => (
              <span
                key={d}
                className="text-center text-[10px] text-slate-500 font-bold"
              >
                {d}
              </span>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-1">
            {days.map((d, i) => {
              if (!d) return <div key={i} className="h-8"></div>;
              const isSelected =
                value ===
                `${viewDate.getFullYear()}-${String(
                  viewDate.getMonth() + 1
                ).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
              return (
                <button
                  key={i}
                  onClick={() => handleDayClick(d)}
                  className={`h-8 w-8 rounded-lg text-xs font-bold flex items-center justify-center transition-colors
                    ${
                      isSelected
                        ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/50'
                        : 'text-slate-300 hover:bg-slate-700'
                    }
                  `}
                >
                  {d}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
