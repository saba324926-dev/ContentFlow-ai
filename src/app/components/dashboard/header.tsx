// src/app/components/dashboard/header.tsx
import * as React from "react";

interface HeaderProps {
  title: string;
  description?: string;
  children?: React.ReactNode;
}

export function Header({ title, description, children }: HeaderProps) {
  return (
    <div className="border-b bg-white">
      <div className="flex h-16 items-center px-8">
        <div className="flex-1">
          <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
          {description && (
            <p className="text-sm text-muted-foreground">{description}</p>
          )}
        </div>
        {children && <div className="ml-auto flex items-center space-x-4">{children}</div>}
      </div>
    </div>
  );
}
