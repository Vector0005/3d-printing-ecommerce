import React, { useState, useRef, useCallback } from 'react';
import { cn } from '../../utils';

export interface SliderProps {
  min?: number;
  max?: number;
  step?: number;
  value?: number | [number, number];
  defaultValue?: number | [number, number];
  onChange?: (value: number | [number, number]) => void;
  onChangeEnd?: (value: number | [number, number]) => void;
  disabled?: boolean;
  range?: boolean;
  marks?: { value: number; label?: string }[];
  tooltip?: boolean;
  formatTooltip?: (value: number) => string;
  className?: string;
  trackClassName?: string;
  thumbClassName?: string;
  label?: string;
  size?: 'sm' | 'md' | 'lg';
}

const Slider: React.FC<SliderProps> = ({
  min = 0,
  max = 100,
  step = 1,
  value: controlledValue,
  defaultValue,
  onChange,
  onChangeEnd,
  disabled = false,
  range = false,
  marks = [],
  tooltip = false,
  formatTooltip = (value) => value.toString(),
  className,
  trackClassName,
  thumbClassName,
  label,
  size = 'md',
}) => {
  const [internalValue, setInternalValue] = useState<number | [number, number]>(() => {
    if (controlledValue !== undefined) return controlledValue;
    if (defaultValue !== undefined) return defaultValue;
    return range ? [min, max] : min;
  });

  const [isDragging, setIsDragging] = useState(false);
  const [activeThumb, setActiveThumb] = useState<number | null>(null);
  const sliderRef = useRef<HTMLDivElement>(null);

  const isControlled = controlledValue !== undefined;
  const currentValue = isControlled ? controlledValue : internalValue;

  const updateValue = useCallback((newValue: number | [number, number]) => {
    if (!isControlled) {
      setInternalValue(newValue);
    }
    onChange?.(newValue);
  }, [isControlled, onChange]);

  const getValueFromPosition = useCallback((clientX: number) => {
    if (!sliderRef.current) return min;

    const rect = sliderRef.current.getBoundingClientRect();
    const percentage = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    const rawValue = min + percentage * (max - min);
    return Math.round(rawValue / step) * step;
  }, [min, max, step]);

  const handleMouseDown = useCallback((event: React.MouseEvent, thumbIndex?: number) => {
    if (disabled) return;

    event.preventDefault();
    setIsDragging(true);
    setActiveThumb(thumbIndex ?? 0);

    const newValue = getValueFromPosition(event.clientX);

    if (range && Array.isArray(currentValue)) {
      const [low, high] = currentValue;
      if (thumbIndex === 0) {
        updateValue([Math.min(newValue, high), high]);
      } else if (thumbIndex === 1) {
        updateValue([low, Math.max(newValue, low)]);
      } else {
        // Clicked on track, determine which thumb to move
        const distanceToLow = Math.abs(newValue - low);
        const distanceToHigh = Math.abs(newValue - high);
        if (distanceToLow < distanceToHigh) {
          updateValue([newValue, high]);
          setActiveThumb(0);
        } else {
          updateValue([low, newValue]);
          setActiveThumb(1);
        }
      }
    } else {
      updateValue(newValue);
    }
  }, [disabled, range, currentValue, getValueFromPosition, updateValue]);

  const handleMouseMove = useCallback((event: MouseEvent) => {
    if (!isDragging || disabled || activeThumb === null) return;

    const newValue = getValueFromPosition(event.clientX);

    if (range && Array.isArray(currentValue)) {
      const [low, high] = currentValue;
      if (activeThumb === 0) {
        updateValue([Math.min(newValue, high), high]);
      } else {
        updateValue([low, Math.max(newValue, low)]);
      }
    } else {
      updateValue(newValue);
    }
  }, [isDragging, disabled, activeThumb, range, currentValue, getValueFromPosition, updateValue]);

  const handleMouseUp = useCallback(() => {
    if (isDragging) {
      setIsDragging(false);
      setActiveThumb(null);
      onChangeEnd?.(currentValue);
    }
  }, [isDragging, currentValue, onChangeEnd]);

  React.useEffect(() => {
    if (isDragging) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
      return () => {
        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [isDragging, handleMouseMove, handleMouseUp]);

  const getThumbPosition = (value: number) => {
    return ((value - min) / (max - min)) * 100;
  };

  const sizeClasses = {
    sm: {
      track: 'h-1',
      thumb: 'w-3 h-3',
    },
    md: {
      track: 'h-2',
      thumb: 'w-4 h-4',
    },
    lg: {
      track: 'h-3',
      thumb: 'w-5 h-5',
    },
  };

  const renderThumb = (value: number, index: number = 0) => {
    const position = getThumbPosition(value);
    const isActive = activeThumb === index;

    return (
      <div
        key={index}
        className={cn(
          'absolute top-1/2 transform -translate-y-1/2 -translate-x-1/2',
          'bg-white border-2 border-primary-500 rounded-full cursor-pointer',
          'transition-all duration-150',
          'hover:scale-110 focus:scale-110 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2',
          sizeClasses[size].thumb,
          isActive && 'scale-110 ring-2 ring-primary-500 ring-offset-2',
          disabled && 'cursor-not-allowed opacity-50',
          thumbClassName
        )}
        style={{ left: `${position}%` }}
        onMouseDown={(e) => handleMouseDown(e, index)}
        tabIndex={disabled ? -1 : 0}
        role="slider"
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={value}
        aria-disabled={disabled}
      >
        {tooltip && (
          <div className="absolute bottom-full mb-2 left-1/2 transform -translate-x-1/2">
            <div className="bg-gray-900 text-white text-xs rounded px-2 py-1 whitespace-nowrap">
              {formatTooltip(value)}
            </div>
          </div>
        )}
      </div>
    );
  };

  const renderTrack = () => {
    if (range && Array.isArray(currentValue)) {
      const [low, high] = currentValue;
      const lowPosition = getThumbPosition(low);
      const highPosition = getThumbPosition(high);

      return (
        <>
          <div
            className={cn(
              'absolute bg-primary-500 rounded-full',
              sizeClasses[size].track
            )}
            style={{
              left: `${lowPosition}%`,
              width: `${highPosition - lowPosition}%`,
            }}
          />
        </>
      );
    } else {
      const position = getThumbPosition(currentValue as number);
      return (
        <div
          className={cn(
            'absolute bg-primary-500 rounded-full',
            sizeClasses[size].track
          )}
          style={{ width: `${position}%` }}
        />
      );
    }
  };

  return (
    <div className={cn('w-full', className)}>
      {label && (
        <label className="block text-sm font-medium text-gray-700 mb-2">
          {label}
        </label>
      )}
      
      <div className="relative">
        {/* Track */}
        <div
          ref={sliderRef}
          className={cn(
            'relative w-full bg-gray-200 rounded-full cursor-pointer',
            sizeClasses[size].track,
            disabled && 'cursor-not-allowed',
            trackClassName
          )}
          onMouseDown={handleMouseDown}
        >
          {/* Active track */}
          {renderTrack()}
          
          {/* Thumbs */}
          {range && Array.isArray(currentValue) ? (
            <>
              {renderThumb(currentValue[0], 0)}
              {renderThumb(currentValue[1], 1)}
            </>
          ) : (
            renderThumb(currentValue as number, 0)
          )}
        </div>
        
        {/* Marks */}
        {marks.length > 0 && (
          <div className="relative mt-2">
            {marks.map((mark) => {
              const position = getThumbPosition(mark.value);
              return (
                <div
                  key={mark.value}
                  className="absolute transform -translate-x-1/2"
                  style={{ left: `${position}%` }}
                >
                  <div className="w-1 h-1 bg-gray-400 rounded-full" />
                  {mark.label && (
                    <div className="text-xs text-gray-500 mt-1 text-center">
                      {mark.label}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
      
      {/* Value display */}
      <div className="flex justify-between text-sm text-gray-500 mt-1">
        <span>{min}</span>
        <span>
          {range && Array.isArray(currentValue)
            ? `${currentValue[0]} - ${currentValue[1]}`
            : currentValue}
        </span>
        <span>{max}</span>
      </div>
    </div>
  );
};

Slider.displayName = 'Slider';

export default Slider;