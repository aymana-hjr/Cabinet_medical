import React from 'react';

export function Progress({ value = 0, className = "", ...props }) {
  return (
    <div className={`relative h-4 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800 ${className}`} {...props}>
      <div
        className="h-full w-full flex-1 bg-slate-900 transition-all dark:bg-slate-50"
        style={{ width: `${value}%` }}
      />
    </div>
  );
} 