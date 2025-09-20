import React from 'react';
import { cn } from '../../utils';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'default' | 'primary' | 'secondary' | 'success' | 'warning' | 'error' | 'info';
  size?: 'sm' | 'md' | 'lg';
  rounded?: boolean;
  removable?: boolean;
  onRemove?: () => void;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

const Badge = React.forwardRef<HTMLSpanElement, BadgeProps>(
  (
    {
      className,
      variant = 'default',
      size = 'md',
      rounded = false,
      removable = false,
      onRemove,
      leftIcon,
      rightIcon,
      children,
      ...props
    },
    ref
  ) => {
    const baseClasses = [
      'inline-flex',
      'items-center',
      'font-medium',
      'transition-colors',
      'duration-200',
    ];

    const variantClasses = {
      default: [
        'bg-gray-100',
        'text-gray-800',
        'border',
        'border-gray-200',
      ],
      primary: [
        'bg-primary-100',
        'text-primary-800',
        'border',
        'border-primary-200',
      ],
      secondary: [
        'bg-secondary-100',
        'text-secondary-800',
        'border',
        'border-secondary-200',
      ],
      success: [
        'bg-success-100',
        'text-success-800',
        'border',
        'border-success-200',
      ],
      warning: [
        'bg-warning-100',
        'text-warning-800',
        'border',
        'border-warning-200',
      ],
      error: [
        'bg-error-100',
        'text-error-800',
        'border',
        'border-error-200',
      ],
      info: [
        'bg-blue-100',
        'text-blue-800',
        'border',
        'border-blue-200',
      ],
    };

    const sizeClasses = {
      sm: ['px-2', 'py-0.5', 'text-xs', 'gap-1'],
      md: ['px-2.5', 'py-1', 'text-sm', 'gap-1.5'],
      lg: ['px-3', 'py-1.5', 'text-base', 'gap-2'],
    };

    const shapeClasses = rounded
      ? ['rounded-full']
      : ['rounded-md'];

    const allClasses = [
      ...baseClasses,
      ...(variantClasses[variant] || variantClasses.default),
      ...sizeClasses[size],
      ...shapeClasses,
    ];

    return (
      <span
        ref={ref}
        className={cn(...allClasses, className)}
        {...props}
      >
        {leftIcon && (
          <span className="flex-shrink-0">
            {leftIcon}
          </span>
        )}
        
        {children}
        
        {rightIcon && !removable && (
          <span className="flex-shrink-0">
            {rightIcon}
          </span>
        )}
        
        {removable && onRemove && (
          <button
            onClick={onRemove}
            className={cn(
              'flex-shrink-0 ml-1 rounded-full p-0.5',
              'hover:bg-black hover:bg-opacity-10',
              'focus:outline-none focus:ring-1 focus:ring-offset-1',
              'transition-colors duration-200'
            )}
            aria-label="Remove"
          >
            <svg
              className="w-3 h-3"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        )}
      </span>
    );
  }
);

Badge.displayName = 'Badge';

export default Badge;