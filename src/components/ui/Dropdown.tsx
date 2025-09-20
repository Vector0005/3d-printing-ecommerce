import React, { useState, useRef, useEffect } from 'react';
import { cn } from '../../utils';

export interface DropdownItem {
  id: string;
  label: string;
  value: string;
  disabled?: boolean;
  icon?: React.ReactNode;
}

export interface DropdownProps {
  items: DropdownItem[];
  value?: string;
  placeholder?: string;
  disabled?: boolean;
  error?: string;
  className?: string;
  onChange?: (value: string) => void;
}

const Dropdown = React.forwardRef<HTMLDivElement, DropdownProps>(
  ({ items, value, placeholder = 'Select an option', disabled, error, className, onChange }, ref) => {
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);

    const selectedItem = items.find(item => item.value === value);

    useEffect(() => {
      const handleClickOutside = (event: MouseEvent) => {
        if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
          setIsOpen(false);
        }
      };

      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleSelect = (item: DropdownItem) => {
      if (!item.disabled && onChange) {
        onChange(item.value);
        setIsOpen(false);
      }
    };

    return (
      <div ref={ref} className={cn('relative w-full', className)}>
        <button
          ref={dropdownRef}
          type="button"
          className={cn(
            'relative w-full cursor-default rounded-md border bg-white py-2 pl-3 pr-10 text-left shadow-sm',
            'focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500',
            error ? 'border-error-300' : 'border-gray-300',
            disabled && 'bg-gray-50 text-gray-500 cursor-not-allowed'
          )}
          disabled={disabled}
          onClick={() => !disabled && setIsOpen(!isOpen)}
          aria-haspopup="listbox"
          aria-expanded={isOpen}
        >
          <span className="flex items-center">
            {selectedItem?.icon && (
              <span className="mr-2 flex-shrink-0">{selectedItem.icon}</span>
            )}
            <span className="block truncate">
              {selectedItem ? selectedItem.label : placeholder}
            </span>
          </span>
          <span className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-2">
            <svg
              className={cn('h-5 w-5 text-gray-400 transition-transform', isOpen && 'rotate-180')}
              viewBox="0 0 20 20"
              fill="currentColor"
            >
              <path
                fillRule="evenodd"
                d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"
                clipRule="evenodd"
              />
            </svg>
          </span>
        </button>

        {isOpen && (
          <div className="absolute z-10 mt-1 max-h-60 w-full overflow-auto rounded-md bg-white py-1 text-base shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none">
            {items.map((item) => (
              <div
                key={item.id}
                className={cn(
                  'relative cursor-default select-none py-2 pl-3 pr-9',
                  item.disabled
                    ? 'text-gray-400 cursor-not-allowed'
                    : 'text-gray-900 cursor-pointer hover:bg-primary-50'
                )}
                onClick={() => handleSelect(item)}
              >
                <div className="flex items-center">
                  {item.icon && (
                    <span className="mr-2 flex-shrink-0">{item.icon}</span>
                  )}
                  <span className={cn('block truncate', selectedItem?.value === item.value && 'font-medium')}>
                    {item.label}
                  </span>
                </div>
                {selectedItem?.value === item.value && (
                  <span className="absolute inset-y-0 right-0 flex items-center pr-4 text-primary-600">
                    <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                      <path
                        fillRule="evenodd"
                        d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                        clipRule="evenodd"
                      />
                    </svg>
                  </span>
                )}
              </div>
            ))}
          </div>
        )}

        {error && (
          <p className="mt-1 text-sm text-error-600" role="alert">
            {error}
          </p>
        )}
      </div>
    );
  }
);

Dropdown.displayName = 'Dropdown';

export default Dropdown;