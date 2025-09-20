import React from 'react';
import { cn } from '../../utils';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  variant?: 'default' | 'filled' | 'outlined';
  inputSize?: 'sm' | 'md' | 'lg';
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  (
    {
      className,
      type = 'text',
      label,
      error,
      helperText,
      leftIcon,
      rightIcon,
      variant = 'default',
      inputSize = 'md',
      disabled,
      required,
      id,
      ...props
    },
    ref
  ) => {
    const inputId = id || `input-${Math.random().toString(36).substr(2, 9)}`;

    const baseClasses = [
      'w-full',
      'rounded-md',
      'border',
      'transition-all',
      'duration-200',
      'focus:outline-none',
      'focus:ring-2',
      'focus:ring-offset-1',
      'disabled:opacity-50',
      'disabled:cursor-not-allowed',
      'disabled:bg-gray-50',
    ];

    const variantClasses = {
      default: [
        'border-gray-300',
        'bg-white',
        'text-gray-900',
        'placeholder-gray-500',
        'focus:border-primary-500',
        'focus:ring-primary-500',
      ],
      filled: [
        'border-transparent',
        'bg-gray-100',
        'text-gray-900',
        'placeholder-gray-500',
        'focus:bg-white',
        'focus:border-primary-500',
        'focus:ring-primary-500',
      ],
      outlined: [
        'border-gray-400',
        'bg-transparent',
        'text-gray-900',
        'placeholder-gray-500',
        'focus:border-primary-500',
        'focus:ring-primary-500',
      ],
    };

    const sizeClasses = {
      sm: ['h-8', 'px-3', 'text-sm'],
      md: ['h-10', 'px-4', 'text-sm'],
      lg: ['h-12', 'px-4', 'text-base'],
    };

    const errorClasses = error
      ? [
          'border-error-500',
          'focus:border-error-500',
          'focus:ring-error-500',
        ]
      : [];

    const paddingClasses = {
      left: leftIcon ? 'pl-10' : '',
      right: rightIcon ? 'pr-10' : '',
    };

    const inputClasses = [
      ...baseClasses,
      ...variantClasses[variant],
      ...sizeClasses[inputSize],
      ...errorClasses,
      paddingClasses.left,
      paddingClasses.right,
    ];

    return (
      <div className="w-full">
        {label && (
          <label
            htmlFor={inputId}
            className={cn(
              'block text-sm font-medium text-gray-700 mb-1',
              disabled && 'text-gray-400'
            )}
          >
            {label}
            {required && <span className="text-error-500 ml-1">*</span>}
          </label>
        )}
        
        <div className="relative">
          {leftIcon && (
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <span className={cn('text-gray-400', error && 'text-error-500')}>
                {leftIcon}
              </span>
            </div>
          )}
          
          <input
            ref={ref}
            type={type}
            id={inputId}
            className={cn(...inputClasses, className)}
            disabled={disabled}
            required={required}
            aria-invalid={error ? 'true' : 'false'}
            aria-describedby={
              error
                ? `${inputId}-error`
                : helperText
                ? `${inputId}-helper`
                : undefined
            }
            {...props}
          />
          
          {rightIcon && (
            <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
              <span className={cn('text-gray-400', error && 'text-error-500')}>
                {rightIcon}
              </span>
            </div>
          )}
        </div>
        
        {error && (
          <p
            id={`${inputId}-error`}
            className="mt-1 text-sm text-error-600"
            role="alert"
          >
            {error}
          </p>
        )}
        
        {!error && helperText && (
          <p
            id={`${inputId}-helper`}
            className="mt-1 text-sm text-gray-500"
          >
            {helperText}
          </p>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';

export default Input;