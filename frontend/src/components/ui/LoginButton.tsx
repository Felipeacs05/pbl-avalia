'use client';

import React from "react";

interface LoginButtonProps {
    text: string;
    onClick?: () => void;
    type?: 'button' | 'submit';
    disabled?: boolean;
}

export function LoginButton({ text, onClick, type = 'submit', disabled }: LoginButtonProps) {
    return (
        <button
            type={type}
            onClick={onClick}
            disabled={disabled}
            className="w-full min-h-11 min-w-11 bg-primary hover:brightness-110 text-on-primary py-3 rounded-2xl font-semibold text-sm shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-70 disabled:cursor-not-allowed"
        >
            {text}
        </button>
    );
}
