import React, { forwardRef, HTMLAttributes } from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/utils/cn';

const glassCardVariants = cva(
  "relative rounded-xl glass-effect transition-all duration-200 ease-out overflow-hidden group",
  {
    variants: {
      variant: {
        default: [
          "bg-white/10 border-white/20 shadow-lg",
          "hover:bg-white/15 hover:border-white/30 hover:shadow-xl",
          "dark:bg-black/20 dark:border-white/10",
          "dark:hover:bg-black/30 dark:hover:border-white/20"
        ],
        elevated: [
          "bg-white/20 border-white/30 shadow-xl",
          "hover:bg-white/25 hover:border-white/40 hover:shadow-2xl",
          "dark:bg-black/30 dark:border-white/25",
          "dark:hover:bg-black/40 dark:hover:border-white/35"
        ],
        interactive: [
          "bg-white/10 border-white/20 shadow-md cursor-pointer",
          "hover:bg-white/15 hover:border-white/30 hover:shadow-lg hover:scale-[1.02]",
          "active:scale-[0.98] active:bg-white/20",
          "dark:bg-black/20 dark:border-white/15",
          "dark:hover:bg-black/25 dark:hover:border-white/25",
          "dark:active:bg-black/30"
        ],
        minimal: [
          "bg-white/5 border-white/10 shadow-sm",
          "hover:bg-white/8 hover:border-white/15",
          "dark:bg-black/10 dark:border-white/5",
          "dark:hover:bg-black/15 dark:hover:border-white/10"
        ],
      },
      padding: {
        sm: "p-4",
        md: "p-5",
        lg: "p-6",
      },
    },
    defaultVariants: {
      variant: "default",
      padding: "md",
    },
  }
);

export interface GlassCardProps
  extends HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof glassCardVariants> {
  children?: React.ReactNode;
  hapticFeedback?: boolean; // Kept for API compatibility, ignored on web
}

export interface GlassCardHeaderProps extends HTMLAttributes<HTMLDivElement> {
  children?: React.ReactNode;
  separator?: boolean;
}

export interface GlassCardBodyProps extends HTMLAttributes<HTMLDivElement> {
  children?: React.ReactNode;
}

export interface GlassCardFooterProps extends HTMLAttributes<HTMLDivElement> {
  children?: React.ReactNode;
  separator?: boolean;
}

export interface GlassCardImageProps extends HTMLAttributes<HTMLDivElement> {
  src: string;
  alt: string;
  overlay?: boolean;
  overlayIntensity?: 'light' | 'medium' | 'heavy';
}

const GlassCard = forwardRef<HTMLDivElement, GlassCardProps>(
  ({ className, variant, padding, children, onClick, hapticFeedback, ...props }, ref) => {
    const isInteractive = variant === 'interactive' || onClick;

    const handleClick = (e: React.MouseEvent<HTMLDivElement>) => {
      if (onClick) {
        // Simulate haptic feedback with a subtle scale animation
        const element = e.currentTarget;
        element.style.transform = 'scale(0.98)';
        setTimeout(() => {
          element.style.transform = '';
        }, 150);

        onClick(e);
      }
    };

    return (
      <div
        className={cn(glassCardVariants({ variant, padding, className }))}
        ref={ref}
        onClick={isInteractive ? handleClick : undefined}
        {...props}
      >
        {/* Inner glow effect */}
        <div className="absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-white/10 to-transparent rounded-t-xl pointer-events-none" />

        {/* Inner highlight */}
        <div className="absolute top-0.5 left-0.5 right-0.5 h-2/5 bg-gradient-to-b from-white/5 to-transparent rounded-t-xl pointer-events-none" />

        {/* Content */}
        <div className="relative z-10">
          {children}
        </div>
      </div>
    );
  }
);

const GlassCardHeader = forwardRef<HTMLDivElement, GlassCardHeaderProps>(
  ({ className, children, separator = false, ...props }, ref) => {
    return (
      <div
        className={cn(
          "flex flex-col space-y-1.5",
          separator && "mb-4 pb-4 border-b border-white/20 dark:border-white/10",
          className
        )}
        ref={ref}
        {...props}
      >
        {children}
      </div>
    );
  }
);

const GlassCardBody = forwardRef<HTMLDivElement, GlassCardBodyProps>(
  ({ className, children, ...props }, ref) => {
    return (
      <div
        className={cn("flex-1", className)}
        ref={ref}
        {...props}
      >
        {children}
      </div>
    );
  }
);

const GlassCardFooter = forwardRef<HTMLDivElement, GlassCardFooterProps>(
  ({ className, children, separator = false, ...props }, ref) => {
    return (
      <div
        className={cn(
          "flex items-center",
          separator && "mt-4 pt-4 border-t border-white/20 dark:border-white/10",
          className
        )}
        ref={ref}
        {...props}
      >
        {children}
      </div>
    );
  }
);

const GlassCardImage = forwardRef<HTMLDivElement, GlassCardImageProps>(
  ({ className, src, alt, overlay = true, overlayIntensity = 'medium', ...props }, ref) => {
    const overlayClasses = {
      light: 'bg-gradient-to-t from-black/20 to-transparent',
      medium: 'bg-gradient-to-t from-black/40 to-transparent',
      heavy: 'bg-gradient-to-t from-black/60 to-transparent',
    };

    return (
      <div
        className={cn("relative rounded-xl overflow-hidden mb-4", className)}
        ref={ref}
        {...props}
      >
        <img
          src={src}
          alt={alt}
          className="w-full h-48 object-cover"
        />

        {overlay && (
          <div className={cn(
            "absolute inset-x-0 bottom-0 h-1/2 backdrop-blur-sm",
            overlayClasses[overlayIntensity]
          )} />
        )}
      </div>
    );
  }
);

// Attach display names
GlassCard.displayName = "GlassCard";
GlassCardHeader.displayName = "GlassCardHeader";
GlassCardBody.displayName = "GlassCardBody";
GlassCardFooter.displayName = "GlassCardFooter";
GlassCardImage.displayName = "GlassCardImage";

// Create compound component
const GlassCardCompound = Object.assign(GlassCard, {
  Header: GlassCardHeader,
  Body: GlassCardBody,
  Footer: GlassCardFooter,
  Image: GlassCardImage,
});

export { GlassCardCompound as GlassCard };

export default GlassCardCompound;