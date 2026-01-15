import React from 'react';

export const StatCard = ({
  title,
  value,
  sub,
  icon: Icon,
  colorClass,
  bgClass,
  progress,
}) => (
  <div
    className={`p-5 rounded-3xl ${bgClass} flex flex-col justify-between shadow-sm border border-slate-100 min-h-[120px] relative overflow-hidden group hover:shadow-md transition-all`}
  >
    <div className="flex justify-between items-start z-10">
      <div className={`p-2.5 rounded-2xl ${colorClass} bg-opacity-20`}>
        <Icon size={20} className={colorClass.replace('bg-', 'text-')} />
      </div>
      {sub && (
        <span
          className={`text-[10px] font-bold px-2 py-1 rounded-full bg-white/50 ${colorClass.replace(
            'bg-',
            'text-'
          )}`}
        >
          {sub}
        </span>
      )}
    </div>
    <div className="z-10 mt-4">
      <p className="text-[10px] font-bold opacity-60 uppercase tracking-widest mb-1">
        {title}
      </p>
      <p className="text-2xl font-black tracking-tighter text-slate-800">
        {value}
      </p>
    </div>
    {progress !== undefined && (
      <div className="absolute bottom-0 left-0 w-full h-1.5 bg-slate-100">
        <div
          className={`h-full ${colorClass.replace('bg-', 'bg-')}`}
          style={{ width: `${Math.min(100, progress)}%` }}
        />
      </div>
    )}
  </div>
);
