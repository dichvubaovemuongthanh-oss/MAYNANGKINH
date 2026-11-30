---
name: gsap-timelines
description: Sequence multiple GSAP animations with gsap.timeline() — position parameter, labels, defaults, nesting and playback control. Use when building multi-step intros, hero sequences, or any animation where steps must run in order or overlap precisely.
---

# GSAP Timelines

## Setup

```html
<script src="https://cdn.jsdelivr.net/npm/gsap@3.13.0/dist/gsap.min.js"></script>
```
or `npm install gsap` → `import { gsap } from "gsap";`

GSAP (including all former "Club" plugins such as SplitText, ScrollSmoother, MorphSVG) is free for commercial use since 3.13.

## Core pattern

```js
const tl = gsap.timeline({
  defaults: { duration: 0.6, ease: "power3.out" }, // inherited by every child tween
});

tl.from(".logo",    { y: -40, autoAlpha: 0 })
  .from(".title",   { y: 30,  autoAlpha: 0 }, "-=0.3")   // overlap previous by 0.3s
  .from(".btn",     { scale: 0.8, autoAlpha: 0, stagger: 0.1 }, "<0.2") // 0.2s after previous START
  .add("cards")                                           // label
  .from(".card",    { y: 50, autoAlpha: 0, stagger: 0.15 }, "cards");
```

Prefer `autoAlpha` over `opacity`: it also toggles `visibility`, so hidden items can't be clicked.

## Position parameter (3rd argument)

| Value | Meaning |
|---|---|
| *(omitted)* | at the end of the timeline |
| `1.5` | at absolute time 1.5s |
| `"+=0.5"` / `"-=0.5"` | 0.5s after / before the end of the timeline |
| `"<"` | at the start of the previous tween |
| `">"` | at the end of the previous tween |
| `"<0.2"` / `">-0.1"` | offset from previous start / end |
| `"label"` / `"label+=0.3"` | at / after a label |

## Control

```js
const tl = gsap.timeline({ paused: true, repeat: -1, yoyo: true, repeatDelay: 1 });
tl.play(); tl.pause(); tl.reverse(); tl.restart();
tl.seek("cards"); tl.progress(0.5); tl.timeScale(2);
tl.eventCallback("onComplete", () => console.log("done"));
```

## Nesting (keep long sequences maintainable)

```js
function intro()  { return gsap.timeline().from(".hero h1", { y: 40, autoAlpha: 0 }); }
function cards()  { return gsap.timeline().from(".card", { y: 40, autoAlpha: 0, stagger: 0.1 }); }

gsap.timeline().add(intro()).add(cards(), "-=0.2");
```

## Rules

- One timeline per sequence; never chain with `delay` math across separate tweens.
- Put shared duration/ease in `defaults`.
- Use `from()` for entrance animations, but call `gsap.set()` or CSS `visibility:hidden` first to avoid a flash of unstyled content (FOUC); `autoAlpha` + initial `visibility:hidden` in CSS is the usual fix.
- `fromTo()` when the start state must be explicit (e.g. re-runnable animations).
- Kill timelines you no longer need: `tl.kill()` (see gsap-react for cleanup in components).
