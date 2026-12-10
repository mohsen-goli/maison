import React from 'react';
import { cn } from '../../lib/utils';

interface GlassPanelProps extends React.HTMLAttributes<HTMLDivElement> {
  tone?: 'light' | 'dark';
  children: React.ReactNode;
}

export const GlassPanel: React.FC<GlassPanelProps> = ({
  tone = 'light',
  className,
  children,
  ...props
}) => {
  return (
    <div
      className={cn(
        tone === 'light' ? 'maison-glass' : 'maison-glass-dark',
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
};
