import React from 'react';

export function Badge({ children, className = "", variant = "default", ...props }) {
  const baseClasses = "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium";
  
  const variantClasses = {
    default: "bg-slate-100 text-slate-800 dark:bg-slate-700 dark:text-slate-300",
    secondary: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300",
    destructive: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300",
  };

  return (
    <span className={`${baseClasses} ${variantClasses[variant]} ${className}`} {...props}>
      {children}
    </span>
  );
} 