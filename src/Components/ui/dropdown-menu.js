// components/ui/dropdown-menu.tsx
import React, { useState, useRef, useEffect, createContext, useContext } from 'react';

const DropdownContext = createContext();

export function DropdownMenu({ children }) {
  const [open, setOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  return (
    <DropdownContext.Provider value={{ open, setOpen }}>
      <div ref={menuRef} className="relative inline-block text-left">
        {children}
      </div>
    </DropdownContext.Provider>
  );
}

export function DropdownMenuTrigger({ children, asChild = false }) {
  const { open, setOpen } = useContext(DropdownContext);
  const trigger = React.Children.only(children);

  const triggerProps = {
    onClick: () => setOpen(!open),
  };

  return asChild
    ? React.cloneElement(trigger, triggerProps)
    : <div onClick={() => setOpen(!open)}>{children}</div>;
}

export function DropdownMenuContent({ children, align = "end", className = "" }) {
  const { open } = useContext(DropdownContext);
  if (!open) return null;

  const alignment = align === "end" ? "right-0" : align === "start" ? "left-0" : "left-1/2 -translate-x-1/2";

  return (
    <div
      className={`absolute z-50 mt-2 min-w-[8rem] overflow-hidden rounded-md border bg-white p-1 shadow-lg dark:border-slate-800 dark:bg-slate-950 ${alignment} ${className}`}
    >
      {children}
    </div>
  );
}

export function DropdownMenuItem({ children, className = "", ...props }) {
  return (
    <div
      className={`relative flex cursor-pointer select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none transition-colors hover:bg-slate-100 focus:bg-slate-100 dark:hover:bg-slate-800 dark:focus:bg-slate-800 ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
