import React from "react";

interface PrimaryButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
  icon?: React.ReactNode;
}

export function PrimaryButton({ children, icon, className = "", ...props }: PrimaryButtonProps) {
  return (
    <button
      {...props}
      type={props.type ?? "button"}
      className={`w-full min-h-11 bg-primary hover:brightness-110 active:scale-[0.99] text-on-primary py-3 px-5 rounded-full font-semibold text-sm shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-60 disabled:cursor-not-allowed ${className}`}
    >
      {icon && <span className="text-lg font-bold">{icon}</span>}
      {children}
    </button>
  );
}
