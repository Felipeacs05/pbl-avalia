import React from "react";

interface IconButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  icon: React.ReactNode;
  desktopTonal?: boolean;
}

export function IconButton({ icon, desktopTonal = false, className = "", ...props }: IconButtonProps) {
  return (
    <button
      {...props}
      type={props.type ?? "button"}
      title={props.title ?? props["aria-label"]}
      className={`min-w-11 min-h-11 w-11 h-11 rounded-full bg-surface-high/80 text-on-surface border border-outline/60 flex items-center justify-center hover:bg-primary-container hover:text-on-primary-container transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
        desktopTonal
          ? "lg:bg-primary-container lg:text-on-primary-container lg:border-transparent lg:hover:brightness-110"
          : ""
      } ${className}`}
    >
      {icon}
    </button>
  );
}
