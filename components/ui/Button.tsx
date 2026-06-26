"use client";

import { forwardRef } from "react";

type Variant = "primary" | "secondary" | "ghost" | "danger";
type Size = "sm" | "md" | "lg";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
}

const variantStyles: Record<Variant, string> = {
  primary: [
    "bg-indigo-600 text-white font-semibold",
    "shadow-cta",
    "hover:bg-indigo-700 active:bg-indigo-700",
    "disabled:bg-ink-100 disabled:text-[#a8adb8] disabled:shadow-none disabled:cursor-not-allowed",
  ].join(" "),
  secondary: [
    "bg-white text-ink-700 font-medium border border-border",
    "hover:bg-surface active:bg-ink-100",
    "disabled:opacity-50 disabled:cursor-not-allowed",
  ].join(" "),
  ghost: [
    "bg-transparent text-ink-700 font-medium",
    "hover:bg-ink-100 active:bg-ink-100",
    "disabled:opacity-50 disabled:cursor-not-allowed",
  ].join(" "),
  danger: [
    "bg-white text-damaged font-medium border border-[#f7dede]",
    "hover:bg-damaged-tint",
    "disabled:opacity-50 disabled:cursor-not-allowed",
  ].join(" "),
};

const sizeStyles: Record<Size, string> = {
  sm: "h-8 px-3 text-xs rounded-btn",
  md: "h-10 px-4 text-sm rounded-btn",
  lg: "h-[52px] px-6 text-[15px] rounded-btn",
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = "primary", size = "md", loading, children, className = "", disabled, ...props }, ref) => {
    return (
      <button
        ref={ref}
        disabled={disabled || loading}
        className={[
          "inline-flex items-center justify-center gap-2 transition-colors duration-150 select-none",
          variantStyles[variant],
          sizeStyles[size],
          className,
        ].join(" ")}
        {...props}
      >
        {loading ? (
          <span className="inline-block w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
        ) : null}
        {children}
      </button>
    );
  }
);
Button.displayName = "Button";
