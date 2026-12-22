'use client';

import { InputHTMLAttributes, forwardRef } from 'react';
import { cn } from '@/lib/utils';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  icon?: React.ReactNode;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, error, icon, ...props }, ref) => {
    return (
      <div className="w-full">
        {label && (
          <label className="block text-sm font-medium text-pf-text-secondary mb-1.5">
            {label}
          </label>
        )}
        <div className="relative">
          {icon && (
            <div className="absolute left-3 top-1/2 -translate-y-1/2 text-pf-text-muted">
              {icon}
            </div>
          )}
          <input
            ref={ref}
            className={cn(
              'steam-input',
              icon && 'pl-10',
              error && 'border-pf-negative focus:border-pf-negative focus:ring-pf-negative/50',
              className,
            )}
            {...props}
          />
        </div>
        {error && (
          <p className="mt-1 text-sm text-pf-negative">{error}</p>
        )}
      </div>
    );
  },
);

Input.displayName = 'Input';