import React from "react";

type InputProps = React.InputHTMLAttributes<HTMLInputElement>;

export function Input(props: InputProps) {
    return (
    <input
        {...props}
        className={`w-full min-h-11 px-4 py-3 rounded-xl border border-outline-strong bg-surface-high placeholder:text-on-surface-variant text-on-surface text-sm focus:outline-none focus:ring-2 focus:ring-accent transition-all ${props.className || ""}`}
    />
    );
}