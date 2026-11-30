---
name: gsap-react
description: Use GSAP correctly in React / Next.js with the useGSAP hook — scoping, automatic cleanup, contextSafe event handlers, refs, ScrollTrigger in SPAs and SSR. Use whenever GSAP code lives inside React components.
---

# GSAP in React

## Setup

```bash
npm install gsap @gsap/react
```

```jsx
"use client"; // Next.js App Router: GSAP runs only on the client
import { useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP, ScrollTrigger); // once, at module level
```

## Basic pattern

```jsx
export default function Hero() {
  const container = useRef(null);

  useGSAP(() => {
    // selector strings are scoped to `container` — ".title" won't match other components
    gsap.from(".title", { y: 40, autoAlpha: 0, duration: 0.8 });
    gsap.from(".card", { y: 40, autoAlpha: 0, stagger: 0.1,
      scrollTrigger: { trigger: ".cards", start: "top 80%" } });
  }, { scope: container });

  return (
    <section ref={container}>
      <h1 className="title">Hello</h1>
      <div className="cards">{/* ... */}</div>
    </section>
  );
}
```

`useGSAP` wraps everything in a `gsap.context()` and **reverts all tweens and ScrollTriggers on unmount** — no manual cleanup needed. It uses `useIsomorphicLayoutEffect`, so it is SSR-safe.

## Re-run on state change

```jsx
useGSAP(() => {
  gsap.to(".box", { x: open ? 200 : 0 });
}, { scope: container, dependencies: [open], revertOnUpdate: true });
```

## Event handlers: contextSafe

Animations created **outside** the hook body (clicks, hovers, timers) are not tracked unless wrapped:

```jsx
const { contextSafe } = useGSAP({ scope: container });

const onClick = contextSafe(() => {
  gsap.to(".box", { rotation: "+=360" });
});

return <button onClick={onClick}>Spin</button>;
```

## Keep a timeline in a ref for play/reverse

```jsx
const tl = useRef();
useGSAP(() => {
  tl.current = gsap.timeline({ paused: true }).to(".menu", { x: 0 }).from(".menu li", { autoAlpha: 0, stagger: 0.05 });
}, { scope: container });

useEffect(() => { open ? tl.current.play() : tl.current.reverse(); }, [open]);
```

## Rules

- Never use plain `useEffect` + GSAP without `gsap.context()` and `ctx.revert()` — React 18 Strict Mode runs effects twice and you get duplicated animations.
- Always pass `scope`; use refs or scoped selectors, never global `document.querySelector`.
- Don't let GSAP and React both control the same style/prop; React re-render may overwrite GSAP inline styles. Animate elements whose style React doesn't set.
- Route changes in SPAs: `useGSAP` cleanup kills old ScrollTriggers; call `ScrollTrigger.refresh()` after new page content has loaded/laid out.
- React Native: GSAP is DOM-based and does not work there — use Reanimated instead.
