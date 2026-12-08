'use client';

import React from "react";

interface LoginButtonProps {
    text: string;
    onClick?: () => void;
    type?: 'button' | 'submit';
    disabled?: boolean;
    className?: string;
}

export function LoginButton({ text, onClick, type = 'submit', disabled, className = "" }: LoginButtonProps) {
    return (
        <button
            type={type}
            onClick={onClick}
            disabled={disabled}
            className={`w-full min-h-11 min-w-11 bg-primary hover:brightness-110 text-on-primary py-3 rounded-full font-semibold text-sm shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-70 disabled:cursor-not-allowed ${className}`}
        >
            {text}
        </button>
    );
}
