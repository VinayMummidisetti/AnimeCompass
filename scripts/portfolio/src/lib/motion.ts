export const REVEAL_INITIAL = {
  opacity: 0,
  y: 14,
  scale: 0.99,
} as const;

export const REVEAL_ANIMATE = {
  opacity: 1,
  y: 0,
  scale: 1,
} as const;

export const REVEAL_VIEWPORT = {
  once: true,
  amount: 0.08,
  margin: '0px 0px -60px 0px',
} as const;

export const REVEAL_EASE = [0.22, 1, 0.36, 1] as const;

export function revealTransition(index = 0) {
  return {
    duration: 0.48,
    delay: index * 0.06,
    ease: REVEAL_EASE,
  };
}
