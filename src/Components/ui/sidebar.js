import React from 'react';

export function Sidebar({ children, className = "", ...props }) {
  return (
    <div className={`flex h-screen w-64 flex-col border-r bg-white dark:border-slate-800 dark:bg-slate-950 ${className}`} {...props}>
      {children}
    </div>
  );
}

export function SidebarHeader({ children, className = "", ...props }) {
  return (
    <div className={`flex h-16 items-center border-b px-6 ${className}`} {...props}>
      {children}
    </div>
  );
}

export function SidebarContent({ children, className = "", ...props }) {
  return (
    <div className={`flex-1 overflow-auto ${className}`} {...props}>
      {children}
    </div>
  );
}

export function SidebarFooter({ children, className = "", ...props }) {
  return (
    <div className={`border-t p-6 ${className}`} {...props}>
      {children}
    </div>
  );
}

export function SidebarGroup({ children, className = "", ...props }) {
  return (
    <div className={`px-3 py-2 ${className}`} {...props}>
      {children}
    </div>
  );
}

export function SidebarGroupLabel({ children, className = "", ...props }) {
  return (
    <h3 className={`mb-2 px-4 text-xs font-semibold tracking-tight ${className}`} {...props}>
      {children}
    </h3>
  );
}

export function SidebarGroupContent({ children, className = "", ...props }) {
  return (
    <div className={`space-y-1 ${className}`} {...props}>
      {children}
    </div>
  );
}

export function SidebarMenu({ children, className = "", ...props }) {
  return (
    <div className={`space-y-1 ${className}`} {...props}>
      {children}
    </div>
  );
}

export function SidebarMenuItem({ children, className = "", ...props }) {
  return (
    <div className={`${className}`} {...props}>
      {children}
    </div>
  );
}

export function SidebarMenuButton({ children, asChild = false, isActive = false, className = "", ...props }) {
  const activeClasses = isActive ? "bg-slate-100 text-slate-900 dark:bg-slate-800 dark:text-slate-50" : "";
  
  return (
    <div className={`group relative flex w-full cursor-pointer select-none items-center rounded-sm px-3 py-2 text-sm outline-none transition-colors hover:bg-slate-100 hover:text-slate-900 focus:bg-slate-100 focus:text-slate-900 dark:hover:bg-slate-800 dark:hover:text-slate-50 dark:focus:bg-slate-800 dark:focus:text-slate-50 ${activeClasses} ${className}`} {...props}>
      {children}
    </div>
  );
}

export function SidebarInset({ children, className = "", ...props }) {
  return (
    <div className={`flex-1 ${className}`} {...props}>
      {children}
    </div>
  );
}

export function SidebarTrigger({ children, className = "", ...props }) {
  return (
    <button className={`inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-slate-800 dark:hover:text-slate-50 h-10 w-10 ${className}`} {...props}>
      {children}
    </button>
  );
} 