---
name: gsap-performance
description: Keep GSAP animations smooth (60fps) especially on phones — animate transforms/opacity only, avoid layout thrash, quickTo/quickSetter for pointer-follow, will-change, lazy ScrollTriggers, reduced motion and debugging jank. Use when animations stutter or before shipping animation-heavy pages.
---

# GSAP Performance

## 1. Animate only cheap properties

| Cheap (GPU compositor) | Expensive (layout/paint) — avoid |
|---|---|
| `x`, `y`, `xPercent`, `yPercent` | `top`, `left`, `margin`, `padding` |
| `scale`, `scaleX/Y`, `rotation` | `width`, `height` |
| `opacity` / `autoAlpha` | `box-shadow`, `filter: blur()` on large areas |
| `clipPath` (moderate) | `border-radius` on many elements |

Need to animate size? Animate `scale` and counter-scale children, or use the Flip plugin.

## 2. Pointer-follow / frequent updates: quickTo

```js
const xTo = gsap.quickTo(".cursor", "x", { duration: 0.4, ease: "power3" });
const yTo = gsap.quickTo(".cursor", "y", { duration: 0.4, ease: "power3" });
window.addEventListener("pointermove", (e) => { xTo(e.clientX); yTo(e.clientY); });
```
Never create a new `gsap.to()` on every mousemove/scroll event.

## 3. Avoid layout thrash

- Read all measurements first, then write: don't interleave `getBoundingClientRect()` with style changes in a loop.
- Use function-based values (`x: () => el.offsetWidth`) + `invalidateOnRefresh: true` so measuring happens only on refresh.

## 4. Fewer triggers, fewer nodes

- Use `ScrollTrigger.batch()` instead of one ScrollTrigger per card.
- Don't SplitText long paragraphs into chars.
- Use `once: true` on reveal triggers that never need to reverse — they self-kill after firing.
- Kill what you don't need: `tween.kill()`, `ScrollTrigger.getAll().forEach(t => t.kill())` on page teardown (or rely on `useGSAP` / `gsap.context().revert()`).

## 5. will-change — sparingly

```css
.hero-image { will-change: transform; }
```
Only on a few elements that animate continuously. Applying it to everything wastes GPU memory and can make things slower on mobile.

## 6. Avoid conflicting tweens

`overwrite: "auto"` (or `true`) when the same property may be tweened again before finishing (hover in/out).

## 7. Respect reduced motion

```js
gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
  // all non-essential motion lives here
});
```

## 8. Lag smoothing & ticker

Default `gsap.ticker.lagSmoothing(500, 33)` is fine. If syncing with another library's loop (Lenis, Three.js), drive it from `gsap.ticker.add()` instead of a separate `requestAnimationFrame`.

## Debugging jank

1. Chrome DevTools → Performance → record while scrolling; look for long purple (Layout) or green (Paint) blocks.
2. Rendering tab → enable "Paint flashing" and "Layer borders".
3. Test on a real mid-range Android phone with CPU throttling 4×.
4. Check images: huge unoptimized images being scaled are the #1 cause of janky scroll pages — serve correctly sized WebP/AVIF.
