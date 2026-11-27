import React from "react";

interface IconButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  icon: React.ReactNode;
}

export function IconButton({ icon, ...props }: IconButtonProps) {
  return (
    <button
      {...props}
      type={props.type ?? "button"}
      className="min-w-11 min-h-11 w-11 h-11 rounded-full bg-surface-high/80 text-on-surface border border-outline/60 flex items-center justify-center hover:bg-primary-container hover:text-on-primary-container transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
    >
      {icon}
    </button>
  );
}