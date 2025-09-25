import React, { useState, useRef, forwardRef } from 'react';
import { Eye, EyeOff, X } from 'lucide-react';
import { cn } from '@/utils/cn';

export interface GlassInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  success?: boolean;
  showClearButton?: boolean;
  showCharacterCount?: boolean;
  prefixIcon?: React.ReactNode;
  suffixIcon?: React.ReactNode;
  onSuffixPress?: () => void;
}

export const GlassInput = forwardRef<HTMLInputElement, GlassInputProps>(
  ({
    label,
    error,
    success,
    showClearButton = true,
    showCharacterCount,
    prefixIcon,
    suffixIcon,
    onSuffixPress,
    type,
    value = '',
    maxLength,
    className,
    onFocus,
    onBlur,
    onChange,
    ...props
  }, ref) => {
    const [isFocused, setIsFocused] = useState(false);
    const [isPasswordVisible, setIsPasswordVisible] = useState(false);
    const inputRef = useRef<HTMLInputElement>(null);

    React.useImperativeHandle(ref, () => inputRef.current!);

    const shouldFloatLabel = isFocused || (value && value.length > 0);
    const isPasswordField = type === 'password';
    const currentValue = value as string;

    const handleFocus = (e: React.FocusEvent<HTMLInputElement>) => {
      setIsFocused(true);
      onFocus?.(e);
    };

    const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
      setIsFocused(false);
      onBlur?.(e);
    };

    const handleClear = () => {
      if (inputRef.current) {
        const nativeInputValueSetter = Object.getOwnPropertyDescriptor(
          window.HTMLInputElement.prototype,
          'value'
        )?.set;
        nativeInputValueSetter?.call(inputRef.current, '');

        const event = new Event('input', { bubbles: true });
        inputRef.current.dispatchEvent(event);
        inputRef.current.focus();
      }
    };

    const togglePasswordVisibility = () => {
      setIsPasswordVisible(!isPasswordVisible);
      onSuffixPress?.();
    };

    const getInputType = () => {
      if (isPasswordField) {
        return isPasswordVisible ? 'text' : 'password';
      }
      return type;
    };

    const getBorderClasses = () => {
      if (error) return 'border-red-500/60 ring-red-500/20';
      if (success) return 'border-green-500/60 ring-green-500/20';
      if (isFocused) return 'border-blue-500/60 ring-blue-500/20';
      return 'border-white/20 ring-white/10';
    };

    const getLabelClasses = () => {
      const baseClasses = 'absolute left-4 pointer-events-none transition-all duration-200 ease-out';
      const colorClasses = error
        ? 'text-red-500'
        : isFocused
        ? 'text-blue-600'
        : 'text-gray-500';

      const positionClasses = shouldFloatLabel
        ? 'top-1 text-xs font-medium bg-gradient-to-b from-white/10 to-transparent px-1 rounded'
        : 'top-1/2 -translate-y-1/2 text-base';

      return cn(baseClasses, colorClasses, positionClasses);
    };

    return (
      <div className="relative">
        {/* Main Input Container */}
        <div className="relative">
          {/* Glass Container */}
          <div className={cn(
            "relative h-12 rounded-xl glass-input transition-all duration-200 ease-out",
            "focus-within:shadow-lg",
            getBorderClasses(),
            isFocused && "ring-2",
            error && "animate-shake",
            className
          )}>
            {/* Inner glow */}
            <div className="absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-white/10 to-transparent rounded-t-xl" />

            {/* Input Container */}
            <div className="relative flex items-center h-full px-4">
              {/* Prefix Icon */}
              {prefixIcon && (
                <div className={cn(
                  "mr-3 transition-colors duration-200",
                  isFocused ? "text-blue-600" : "text-gray-500"
                )}>
                  {prefixIcon}
                </div>
              )}

              {/* Input Field */}
              <div className="flex-1 relative">
                {/* Floating Label */}
                <label className={getLabelClasses()}>
                  {label}
                </label>

                <input
                  ref={inputRef}
                  type={getInputType()}
                  value={value}
                  maxLength={maxLength}
                  className={cn(
                    "w-full bg-transparent border-0 outline-none text-gray-900 placeholder-transparent",
                    "text-base leading-none",
                    shouldFloatLabel ? "pt-4 pb-1" : "py-3",
                    props.disabled && "text-gray-500 cursor-not-allowed"
                  )}
                  onFocus={handleFocus}
                  onBlur={handleBlur}
                  onChange={onChange}
                  {...props}
                />
              </div>

              {/* Clear Button */}
              {showClearButton && currentValue && currentValue.length > 0 && isFocused && (
                <button
                  type="button"
                  onClick={handleClear}
                  className="ml-2 w-5 h-5 rounded-full bg-gray-500/60 flex items-center justify-center hover:bg-gray-500/80 transition-colors"
                >
                  <X className="w-3 h-3 text-white" />
                </button>
              )}

              {/* Password Toggle / Suffix Icon */}
              {(isPasswordField || suffixIcon) && (
                <button
                  type="button"
                  onClick={isPasswordField ? togglePasswordVisibility : onSuffixPress}
                  className={cn(
                    "ml-3 transition-colors duration-200",
                    isFocused ? "text-blue-600" : "text-gray-500",
                    "hover:text-gray-700"
                  )}
                >
                  {isPasswordField ? (
                    isPasswordVisible ? (
                      <EyeOff className="w-5 h-5" />
                    ) : (
                      <Eye className="w-5 h-5" />
                    )
                  ) : (
                    suffixIcon
                  )}
                </button>
              )}

              {/* Success Checkmark */}
              {success && !error && (
                <div className="ml-3 text-green-500">
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                </div>
              )}
            </div>
          </div>

          {/* Character Count */}
          {showCharacterCount && maxLength && (
            <div className="absolute -top-2 right-2">
              <div className="px-2 py-1 bg-white/10 backdrop-blur-xl rounded-lg border border-white/20">
                <span className={cn(
                  "text-xs font-medium",
                  currentValue.length > maxLength * 0.8 ? "text-red-500" : "text-gray-500"
                )}>
                  {currentValue.length}/{maxLength}
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Error Message */}
        {error && (
          <div className="mt-2">
            <div className="px-3 py-2 bg-red-500/10 backdrop-blur-xl rounded-lg border border-red-500/20">
              <p className="text-sm text-red-600">{error}</p>
            </div>
          </div>
        )}
      </div>
    );
  }
);

GlassInput.displayName = "GlassInput";

export default GlassInput;