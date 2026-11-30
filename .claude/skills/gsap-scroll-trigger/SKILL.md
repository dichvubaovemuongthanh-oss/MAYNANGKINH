---
name: gsap-scroll-trigger
description: Scroll-driven animation with GSAP ScrollTrigger — reveal on scroll, scrub, pinning, horizontal scroll sections, batch reveals and responsive setups with matchMedia. Use when anything should animate as the user scrolls.
---

# GSAP ScrollTrigger

## Setup

```html
<script src="https://cdn.jsdelivr.net/npm/gsap@3.13.0/dist/gsap.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/gsap@3.13.0/dist/ScrollTrigger.min.js"></script>
<script>gsap.registerPlugin(ScrollTrigger);</script>
```
npm: `import { gsap } from "gsap"; import { ScrollTrigger } from "gsap/ScrollTrigger"; gsap.registerPlugin(ScrollTrigger);`

## 1. Reveal once when entering the viewport

```js
gsap.from(".section-title", {
  y: 40, autoAlpha: 0, duration: 0.8, ease: "power3.out",
  scrollTrigger: {
    trigger: ".section-title",
    start: "top 85%",            // [trigger edge] [viewport edge]
    toggleActions: "play none none none", // onEnter onLeave onEnterBack onLeaveBack
  },
});
```

## 2. Many items: ScrollTrigger.batch (cheaper than one trigger each)

```js
gsap.set(".card", { y: 40, autoAlpha: 0 });
ScrollTrigger.batch(".card", {
  start: "top 85%",
  onEnter: (els) => gsap.to(els, { y: 0, autoAlpha: 1, stagger: 0.1, overwrite: true }),
});
```

## 3. Scrub — progress tied to scroll position

```js
gsap.to(".progress-bar", {
  scaleX: 1, ease: "none", transformOrigin: "left center",
  scrollTrigger: { trigger: "body", start: "top top", end: "bottom bottom", scrub: true },
});
```
`scrub: true` is instant; `scrub: 1` adds 1s of smoothing. Use `ease: "none"` with scrub.

## 4. Pin a section while a timeline plays

```js
const tl = gsap.timeline({
  scrollTrigger: { trigger: ".showcase", start: "top top", end: "+=1500", scrub: 1, pin: true },
});
tl.from(".step-1", { autoAlpha: 0, y: 50 })
  .from(".step-2", { autoAlpha: 0, y: 50 })
  .from(".step-3", { autoAlpha: 0, y: 50 });
```

## 5. Horizontal scroll section

```js
const track = document.querySelector(".h-track");
gsap.to(track, {
  x: () => -(track.scrollWidth - window.innerWidth),
  ease: "none",
  scrollTrigger: {
    trigger: ".h-wrapper", pin: true, scrub: 1,
    end: () => "+=" + (track.scrollWidth - window.innerWidth),
    invalidateOnRefresh: true, // recompute function values on resize
  },
});
```

## Responsive: gsap.matchMedia

```js
const mm = gsap.matchMedia();
mm.add("(min-width: 768px)", () => { /* desktop: pin + scrub */ });
mm.add("(max-width: 767px)", () => { /* mobile: simple fades, no pin */ });
mm.add("(prefers-reduced-motion: reduce)", () => { gsap.globalTimeline.timeScale(100); });
```
Everything created inside a `mm.add` callback is reverted automatically when the query stops matching.

## Rules & gotchas

- Add `markers: true` while developing; remove before shipping.
- Put `scrollTrigger` on the **timeline**, not on tweens inside a timeline.
- Never animate the pinned element itself; animate its children.
- Call `ScrollTrigger.refresh()` after content changes height (images/fonts loaded late, accordions). Set `width`/`height` on images to avoid layout shift.
- Create triggers in page order (top to bottom), or set `refreshPriority`.
- Avoid pinning on mobile unless tested — address-bar resize causes jumps; `ScrollTrigger.config({ ignoreMobileResize: true })` helps.
