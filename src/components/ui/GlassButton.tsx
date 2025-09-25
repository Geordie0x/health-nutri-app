import React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/utils/cn';

const glassButtonVariants = cva(
  // Base styles
  "relative inline-flex items-center justify-center whitespace-nowrap rounded-full font-medium transition-all duration-200 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 glass-button active:scale-[0.96] overflow-hidden group",
  {
    variants: {
      variant: {
        primary: [
          "bg-blue-500/20 border-blue-500/30 text-blue-600 shadow-blue-500/20",
          "hover:bg-blue-500/25 hover:border-blue-500/40 hover:shadow-blue-500/30",
          "focus-visible:ring-blue-500/50"
        ],
        secondary: [
          "bg-gray-500/10 border-white/20 text-gray-600 shadow-gray-500/20",
          "hover:bg-gray-500/15 hover:border-white/30 hover:shadow-gray-500/30",
          "focus-visible:ring-gray-500/50"
        ],
        tertiary: [
          "bg-white/5 border-white/10 text-white shadow-white/20",
          "hover:bg-white/10 hover:border-white/20 hover:shadow-white/30",
          "focus-visible:ring-white/50"
        ],
        destructive: [
          "bg-red-500/20 border-red-500/30 text-red-600 shadow-red-500/20",
          "hover:bg-red-500/25 hover:border-red-500/40 hover:shadow-red-500/30",
          "focus-visible:ring-red-500/50"
        ],
      },
      size: {
        sm: "h-9 px-4 text-sm",
        md: "h-11 px-5 text-base",
        lg: "h-14 px-6 text-lg",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  }
);

export interface GlassButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof glassButtonVariants> {
  loading?: boolean;
  children?: React.ReactNode;
}

export const GlassButton = React.forwardRef<HTMLButtonElement, GlassButtonProps>(
  ({ className, variant, size, loading, disabled, children, ...props }, ref) => {
    return (
      <button
        className={cn(glassButtonVariants({ variant, size, className }))}
        ref={ref}
        disabled={disabled || loading}
        {...props}
      >
        {/* Inner glow effect */}
        <div className="absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-white/10 to-transparent rounded-full" />

        {/* Shimmer loading animation */}
        {loading && (
          <div className="absolute inset-0 -skew-x-12 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-shimmer" />
        )}

        {/* Button content */}
        <div className="relative z-10 flex items-center gap-2">
          {loading ? (
            <div className="animate-spin rounded-full h-4 w-4 border-2 border-current border-t-transparent" />
          ) : (
            children
          )}
        </div>
      </button>
    );
  }
);

GlassButton.displayName = "GlassButton";

export default GlassButton;