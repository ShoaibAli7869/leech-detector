"use client";

interface ShadcnSeparatorProps {
  className?: string;
  orientation?: "horizontal" | "vertical";
}

export function ShadcnSeparator({ 
  className = "", 
  orientation = "horizontal" 
}: ShadcnSeparatorProps) {
  return orientation === "horizontal" ? (
    <div className={`h-px w-full bg-border ${className}`} />
  ) : (
    <div className={`h-full w-px bg-border ${className}`} />
  );
}