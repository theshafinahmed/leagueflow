import gsap from "gsap";

/**
 * Reusable GSAP motion primitives. Durations/easing are constants so every
 * animated component in the app moves at the same pace — nothing hardcodes
 * its own numbers.
 */
export const MOTION_DURATION = {
  press: 0.1,
  fast: 0.2,
  base: 0.4,
  slow: 0.6,
} as const;

export const MOTION_EASE = "power3.out";

export function prefersReducedMotion(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function fadeIn(target: gsap.TweenTarget, delay = 0): gsap.core.Tween | void {
  if (prefersReducedMotion()) return;

  return gsap.fromTo(
    target,
    { opacity: 0 },
    { opacity: 1, duration: MOTION_DURATION.fast, delay, ease: MOTION_EASE },
  );
}

export function fadeInUp(target: gsap.TweenTarget, delay = 0): gsap.core.Tween | void {
  if (prefersReducedMotion()) return;

  return gsap.fromTo(
    target,
    { opacity: 0, y: 16 },
    { opacity: 1, y: 0, duration: MOTION_DURATION.base, delay, ease: MOTION_EASE },
  );
}

export function staggerReveal(
  targets: gsap.TweenTarget,
  stagger = 0.06,
): gsap.core.Tween | void {
  if (prefersReducedMotion()) return;

  return gsap.fromTo(
    targets,
    { opacity: 0, y: 16 },
    { opacity: 1, y: 0, duration: MOTION_DURATION.base, stagger, ease: MOTION_EASE },
  );
}

/**
 * Wires a neo-brutalist "press" interaction onto an element (scales down on
 * press, springs back on release). Returns a cleanup function.
 */
export function pressScale(target: HTMLElement): () => void {
  const onDown = () => {
    if (prefersReducedMotion()) return;
    gsap.to(target, { scale: 0.97, duration: MOTION_DURATION.press, ease: MOTION_EASE });
  };
  const onUp = () => {
    if (prefersReducedMotion()) return;
    gsap.to(target, { scale: 1, duration: MOTION_DURATION.fast, ease: MOTION_EASE });
  };

  target.addEventListener("pointerdown", onDown);
  target.addEventListener("pointerup", onUp);
  target.addEventListener("pointerleave", onUp);

  return () => {
    target.removeEventListener("pointerdown", onDown);
    target.removeEventListener("pointerup", onUp);
    target.removeEventListener("pointerleave", onUp);
  };
}
