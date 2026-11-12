"use client";

import { cva, type VariantProps } from "class-variance-authority";
import { Slot } from "@radix-ui/react-slot";
import * as React from "react";
import { cn } from "@/lib/utils";
import { motion } from "motion/react";

const actionVariants = cva(
  "group relative inline-flex items-center justify-center gap-3 rounded-xl font-medium transition-colors duration-300 ease-out-expo disabled:pointer-events-none disabled:opacity-50 disabled:cursor-not-allowed overflow-hidden touch-manipulation select-none",
  {
    variants: {
      variant: {
        signal:
          "bg-primary text-primary-foreground hover:bg-signal active:bg-signal-dim border-none",
        glass: "bg-white/5 border border-white/10 text-white hover:bg-white/10",
        ghost: "text-muted-foreground hover:text-foreground bg-transparent border-none",
      },
      size: {
        sm: "h-9 px-4 text-sm",
        md: "h-11 px-5 text-sm",
        lg: "h-14 px-7 text-base",
      },
    },
    defaultVariants: { variant: "signal", size: "md" },
  },
);

// Exclude HTML drag handlers that conflict with motion's drag API
type SafeButtonProps = Omit<
  React.ComponentProps<"button">,
  | "onDrag"
  | "onDragEnd"
  | "onDragEnter"
  | "onDragExit"
  | "onDragLeave"
  | "onDragOver"
  | "onDragStart"
  | "onDrop"
  | "onAnimationStart"
  | "onAnimationEnd"
  | "onAnimationIteration"
>;

type ActionProps = SafeButtonProps &
  VariantProps<typeof actionVariants> & {
    asChild?: boolean;
    /** Trailing status dot, used for primary calls to action. */
    dot?: boolean;
    loading?: boolean;
  };

const FILL_DURATION = 0.5;
const FILL_EASE = [0.16, 1, 0.3, 1] as const;

function getCoverDiameter(width: number, height: number, x: number, y: number) {
  return Math.ceil(
    2 *
      Math.max(
        Math.hypot(x, y),
        Math.hypot(width - x, y),
        Math.hypot(x, height - y),
        Math.hypot(width - x, height - y)
      )
  );
}

function assignRef<T>(ref: React.ForwardedRef<T>, value: T | null) {
  if (typeof ref === "function") {
    ref(value);
    return;
  }
  if (ref) {
    ref.current = value;
  }
}

const MotionButton = motion.create("button");
const MotionSlot = motion.create(Slot);

const Action = React.forwardRef<HTMLButtonElement, ActionProps>(
  (
    {
      className,
      variant,
      size,
      asChild,
      dot,
      children,
      disabled = false,
      loading = false,
      type = "button",
      onBlur,
      onClick,
      onFocus,
      onKeyDown,
      onKeyUp,
      onPointerCancel,
      onPointerDown,
      onPointerEnter,
      onPointerLeave,
      onPointerUp,
      ...props
    },
    ref
  ) => {
    const buttonRef = React.useRef<HTMLElement>(null);
    const isDisabled = Boolean(disabled || loading);
    const [hovered, setHovered] = React.useState(false);
    const [isPressed, setIsPressed] = React.useState(false);
    const [origin, setOrigin] = React.useState({ x: 0, y: 0 });
    const [coverSize, setCoverSize] = React.useState(0);

    const updateOrigin = React.useCallback((x: number, y: number) => {
      const node = buttonRef.current;
      if (!node) return;
      const rect = node.getBoundingClientRect();
      setOrigin({ x, y });
      setCoverSize(getCoverDiameter(rect.width, rect.height, x, y));
    }, []);

    const updateOriginFromPointer = React.useCallback(
      (event: React.PointerEvent<HTMLElement>) => {
        const rect = event.currentTarget.getBoundingClientRect();
        updateOrigin(event.clientX - rect.left, event.clientY - rect.top);
      },
      [updateOrigin]
    );

    const updateOriginFromCenter = React.useCallback(() => {
      const node = buttonRef.current;
      if (!node) return;
      const rect = node.getBoundingClientRect();
      updateOrigin(rect.width / 2, rect.height / 2);
    }, [updateOrigin]);

    const showFill = !isDisabled && (hovered || isPressed);

    React.useLayoutEffect(() => {
      const node = buttonRef.current;
      if (!(node && showFill)) return;

      const measure = () => {
        const rect = node.getBoundingClientRect();
        setCoverSize(getCoverDiameter(rect.width, rect.height, origin.x, origin.y));
      };

      measure();
      const observer = new ResizeObserver(measure);
      observer.observe(node);

      if (document.fonts?.ready) {
        document.fonts.ready.then(measure).catch(() => undefined);
      }

      return () => observer.disconnect();
    }, [showFill, origin.x, origin.y]);

    const fillTransition = { duration: FILL_DURATION, ease: FILL_EASE };

    const setMergedRef = React.useCallback(
      (node: HTMLElement | null) => {
        buttonRef.current = node;
        assignRef(ref, node as any);
      },
      [ref]
    );

    const Comp = asChild ? MotionSlot : MotionButton;

    // Based on the variant, the filled text color should contrast with the fill background.
    // We use foreground for the fill circle.
    const activeTextClass = variant === "signal" ? "text-primary" : "text-black dark:text-neutral-950";
    const fillBgClass = variant === "signal" ? "bg-white" : "bg-foreground dark:bg-neutral-50";

    const sharedMotionProps = {
      "aria-busy": loading || undefined,
      disabled: isDisabled,
      "data-pressed": isPressed ? "true" : "false",
      className: cn(
        actionVariants({ variant, size }),
        showFill && activeTextClass,
        className
      ),
      onBlur: (event: any) => {
        onBlur?.(event);
        setIsPressed(false);
        if (!event.defaultPrevented) {
          setHovered(false);
        }
      },
      onClick: onClick as any,
      onFocus: (event: any) => {
        onFocus?.(event);
        if (isDisabled || event.defaultPrevented) return;
        if (event.currentTarget.matches(":focus-visible")) {
          updateOriginFromCenter();
          setHovered(true);
        }
      },
      onKeyDown: (event: any) => {
        onKeyDown?.(event);
        if (event.defaultPrevented || isDisabled || event.repeat || (event.key !== " " && event.key !== "Enter")) {
          return;
        }
        if (event.key === " ") event.preventDefault();
        updateOriginFromCenter();
        setIsPressed(true);
        setHovered(true);
      },
      onKeyUp: (event: any) => {
        onKeyUp?.(event);
        if (event.key === " " || event.key === "Enter") {
          setIsPressed(false);
          if (!event.currentTarget.matches(":focus-visible")) {
            setHovered(false);
          }
        }
      },
      onPointerCancel: (event: any) => {
        onPointerCancel?.(event);
        setIsPressed(false);
      },
      onPointerDown: (event: any) => {
        onPointerDown?.(event);
        if (event.defaultPrevented || isDisabled || event.button !== 0) return;
        updateOriginFromPointer(event);
        setIsPressed(true);
        setHovered(true);
      },
      onPointerEnter: (event: any) => {
        onPointerEnter?.(event);
        if (isDisabled || event.defaultPrevented) return;
        updateOriginFromPointer(event);
        setHovered(true);
      },
      onPointerLeave: (event: any) => {
        onPointerLeave?.(event);
        setHovered(false);
        setIsPressed(false);
      },
      onPointerUp: (event: any) => {
        onPointerUp?.(event);
        setIsPressed(false);
      },
      ref: setMergedRef as any,
      whileTap: isDisabled ? undefined : { scale: 0.985 },
    } as const;

    const fillOverlay = (
      <span className="absolute inset-0 overflow-hidden rounded-[inherit] pointer-events-none">
        <motion.span
          animate={{ scale: showFill && coverSize > 0 ? 1 : 0 }}
          aria-hidden
          className={cn("absolute -translate-x-1/2 -translate-y-1/2 rounded-full", fillBgClass)}
          initial={false}
          style={{
            height: coverSize,
            left: origin.x,
            top: origin.y,
            width: coverSize,
          }}
          transition={fillTransition}
        />
      </span>
    );

    const dotEl = dot ? (
      <span
        aria-hidden
        className={cn(
          "size-2 rounded-full transition-transform duration-300 ease-out-expo group-hover:scale-125",
          variant === "signal" ? (showFill ? "bg-primary" : "bg-primary-foreground/70") : "bg-signal"
        )}
      />
    ) : null;

    // When asChild, Radix Slot requires exactly ONE child element.
    // The fill circle animation needs multiple inner elements which is
    // incompatible with Slot. So for asChild we use MotionSlot for
    // semantic correctness (renders as <Link>/<a> not <button>) with
    // a simpler scale+opacity hover effect instead of the radial fill.
    if (asChild) {
      return (
        <MotionSlot
          {...props}
          aria-busy={loading || undefined}
          className={cn(
            actionVariants({ variant, size }),
            className
          )}
          ref={setMergedRef as any}
          whileTap={isDisabled ? undefined : { scale: 0.985 }}
          whileHover={isDisabled ? undefined : { scale: 1.02 }}
        >
          {children}
        </MotionSlot>
      );
    }

    return (
      <MotionButton
        type={type}
        {...props}
        {...sharedMotionProps}
      >
        {fillOverlay}
        <span className="relative z-10 flex items-center gap-3">
          {children}
          {dotEl}
        </span>
      </MotionButton>
    );
  }
);
Action.displayName = "Action";

export { Action, actionVariants };
