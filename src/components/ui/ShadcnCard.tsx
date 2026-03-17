"use client";

import { ReactNode } from "react";

interface ShadcnCardProps {
  children: ReactNode;
  className?: string;
}

export function ShadcnCard({ children, className = "" }: ShadcnCardProps) {
  return (
    <div className={`rounded-lg border bg-card text-card-foreground shadow-sm ${className}`}>
      {children}
    </div>
  );
}

export function ShadcnCardHeader({ children, className = "" }: ShadcnCardProps) {
  return (
    <div className={`flex flex-col space-y-1.5 p-6 ${className}`}>
      {children}
    </div>
  );
}

export function ShadcnCardTitle({ children, className = "" }: ShadcnCardProps) {
  return (
    <h3 className={`text-2xl font-semibold leading-none tracking-tight ${className}`}>
      {children}
    </h3>
  );
}

export function ShadcnCardDescription({ children, className = "" }: ShadcnCardProps) {
  return (
    <p className={`text-sm text-muted-foreground ${className}`}>
      {children}
    </p>
  );
}

export function ShadcnCardContent({ children, className = "" }: ShadcnCardProps) {
  return (
    <div className={`p-6 pt-0 ${className}`}>
      {children}
    </div>
  );
}

export function ShadcnCardFooter({ children, className = "" }: ShadcnCardProps) {
  return (
    <div className={`flex items-center p-6 pt-0 ${className}`}>
      {children}
    </div>
  );
}