import { o as __toESM } from "../_runtime.mjs";
import { t as cva } from "../_libs/class-variance-authority+clsx.mjs";
import { t as cn } from "./utils-C_uf36nf.mjs";
import { n as require_react } from "../_libs/@radix-ui/react-compose-refs+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@react-three/drei+[...].mjs";
import { t as motion } from "../_libs/motion.mjs";
import { t as Slot } from "../_libs/radix-ui__react-slot.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/action-BWPlMupC.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var actionVariants = cva("group relative inline-flex items-center justify-center gap-3 rounded-xl font-medium transition-colors duration-300 ease-out-expo disabled:pointer-events-none disabled:opacity-50 disabled:cursor-not-allowed overflow-hidden touch-manipulation select-none", {
	variants: {
		variant: {
			signal: "bg-primary text-primary-foreground hover:bg-signal active:bg-signal-dim border-none",
			glass: "bg-white/5 border border-white/10 text-white hover:bg-white/10",
			ghost: "text-muted-foreground hover:text-foreground bg-transparent border-none"
		},
		size: {
			sm: "h-9 px-4 text-sm",
			md: "h-11 px-5 text-sm",
			lg: "h-14 px-7 text-base"
		}
	},
	defaultVariants: {
		variant: "signal",
		size: "md"
	}
});
var FILL_DURATION = .5;
var FILL_EASE = [
	.16,
	1,
	.3,
	1
];
function getCoverDiameter(width, height, x, y) {
	return Math.ceil(2 * Math.max(Math.hypot(x, y), Math.hypot(width - x, y), Math.hypot(x, height - y), Math.hypot(width - x, height - y)));
}
function assignRef(ref, value) {
	if (typeof ref === "function") {
		ref(value);
		return;
	}
	if (ref) ref.current = value;
}
var MotionButton = motion.create("button");
var MotionSlot = motion.create(Slot);
var Action = import_react.forwardRef(({ className, variant, size, asChild, dot, children, disabled = false, loading = false, type = "button", onBlur, onClick, onFocus, onKeyDown, onKeyUp, onPointerCancel, onPointerDown, onPointerEnter, onPointerLeave, onPointerUp, ...props }, ref) => {
	const buttonRef = import_react.useRef(null);
	const isDisabled = Boolean(disabled || loading);
	const [hovered, setHovered] = import_react.useState(false);
	const [isPressed, setIsPressed] = import_react.useState(false);
	const [origin, setOrigin] = import_react.useState({
		x: 0,
		y: 0
	});
	const [coverSize, setCoverSize] = import_react.useState(0);
	const updateOrigin = import_react.useCallback((x, y) => {
		const node = buttonRef.current;
		if (!node) return;
		const rect = node.getBoundingClientRect();
		setOrigin({
			x,
			y
		});
		setCoverSize(getCoverDiameter(rect.width, rect.height, x, y));
	}, []);
	const updateOriginFromPointer = import_react.useCallback((event) => {
		const rect = event.currentTarget.getBoundingClientRect();
		updateOrigin(event.clientX - rect.left, event.clientY - rect.top);
	}, [updateOrigin]);
	const updateOriginFromCenter = import_react.useCallback(() => {
		const node = buttonRef.current;
		if (!node) return;
		const rect = node.getBoundingClientRect();
		updateOrigin(rect.width / 2, rect.height / 2);
	}, [updateOrigin]);
	const showFill = !isDisabled && (hovered || isPressed);
	import_react.useLayoutEffect(() => {
		const node = buttonRef.current;
		if (!(node && showFill)) return;
		const measure = () => {
			const rect = node.getBoundingClientRect();
			setCoverSize(getCoverDiameter(rect.width, rect.height, origin.x, origin.y));
		};
		measure();
		const observer = new ResizeObserver(measure);
		observer.observe(node);
		if (document.fonts?.ready) document.fonts.ready.then(measure).catch(() => void 0);
		return () => observer.disconnect();
	}, [
		showFill,
		origin.x,
		origin.y
	]);
	const fillTransition = {
		duration: FILL_DURATION,
		ease: FILL_EASE
	};
	const setMergedRef = import_react.useCallback((node) => {
		buttonRef.current = node;
		assignRef(ref, node);
	}, [ref]);
	const activeTextClass = variant === "signal" ? "text-primary" : "text-black dark:text-neutral-950";
	const fillBgClass = variant === "signal" ? "bg-white" : "bg-foreground dark:bg-neutral-50";
	const sharedMotionProps = {
		"aria-busy": loading || void 0,
		disabled: isDisabled,
		"data-pressed": isPressed ? "true" : "false",
		className: cn(actionVariants({
			variant,
			size
		}), showFill && activeTextClass, className),
		onBlur: (event) => {
			onBlur?.(event);
			setIsPressed(false);
			if (!event.defaultPrevented) setHovered(false);
		},
		onClick,
		onFocus: (event) => {
			onFocus?.(event);
			if (isDisabled || event.defaultPrevented) return;
			if (event.currentTarget.matches(":focus-visible")) {
				updateOriginFromCenter();
				setHovered(true);
			}
		},
		onKeyDown: (event) => {
			onKeyDown?.(event);
			if (event.defaultPrevented || isDisabled || event.repeat || event.key !== " " && event.key !== "Enter") return;
			if (event.key === " ") event.preventDefault();
			updateOriginFromCenter();
			setIsPressed(true);
			setHovered(true);
		},
		onKeyUp: (event) => {
			onKeyUp?.(event);
			if (event.key === " " || event.key === "Enter") {
				setIsPressed(false);
				if (!event.currentTarget.matches(":focus-visible")) setHovered(false);
			}
		},
		onPointerCancel: (event) => {
			onPointerCancel?.(event);
			setIsPressed(false);
		},
		onPointerDown: (event) => {
			onPointerDown?.(event);
			if (event.defaultPrevented || isDisabled || event.button !== 0) return;
			updateOriginFromPointer(event);
			setIsPressed(true);
			setHovered(true);
		},
		onPointerEnter: (event) => {
			onPointerEnter?.(event);
			if (isDisabled || event.defaultPrevented) return;
			updateOriginFromPointer(event);
			setHovered(true);
		},
		onPointerLeave: (event) => {
			onPointerLeave?.(event);
			setHovered(false);
			setIsPressed(false);
		},
		onPointerUp: (event) => {
			onPointerUp?.(event);
			setIsPressed(false);
		},
		ref: setMergedRef,
		whileTap: isDisabled ? void 0 : { scale: .985 }
	};
	const fillOverlay = /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: "absolute inset-0 overflow-hidden rounded-[inherit] pointer-events-none",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(motion.span, {
			animate: { scale: showFill && coverSize > 0 ? 1 : 0 },
			"aria-hidden": true,
			className: cn("absolute -translate-x-1/2 -translate-y-1/2 rounded-full", fillBgClass),
			initial: false,
			style: {
				height: coverSize,
				left: origin.x,
				top: origin.y,
				width: coverSize
			},
			transition: fillTransition
		})
	});
	const dotEl = dot ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		"aria-hidden": true,
		className: cn("size-2 rounded-full transition-transform duration-300 ease-out-expo group-hover:scale-125", variant === "signal" ? showFill ? "bg-primary" : "bg-primary-foreground/70" : "bg-signal")
	}) : null;
	if (asChild) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MotionSlot, {
		...props,
		"aria-busy": loading || void 0,
		className: cn(actionVariants({
			variant,
			size
		}), className),
		ref: setMergedRef,
		whileTap: isDisabled ? void 0 : { scale: .985 },
		whileHover: isDisabled ? void 0 : { scale: 1.02 },
		children
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(MotionButton, {
		type,
		...props,
		...sharedMotionProps,
		children: [fillOverlay, /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
			className: "relative z-10 flex items-center gap-3",
			children: [children, dotEl]
		})]
	});
});
Action.displayName = "Action";
//#endregion
export { Action as t };
