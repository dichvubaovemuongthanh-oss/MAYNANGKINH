---
name: gsap-text
description: Animate text with GSAP — SplitText (chars/words/lines, masks), typewriter with TextPlugin, scrambles, and counting numbers. Use for headline reveals, typing effects, animated statistics and kinetic typography.
---

# GSAP Text Animation

## Setup

```html
<script src="https://cdn.jsdelivr.net/npm/gsap@3.13.0/dist/gsap.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/gsap@3.13.0/dist/SplitText.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/gsap@3.13.0/dist/TextPlugin.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/gsap@3.13.0/dist/ScrambleTextPlugin.min.js"></script>
<script>gsap.registerPlugin(SplitText, TextPlugin, ScrambleTextPlugin);</script>
```
All of these are free since GSAP 3.13.

## 1. Headline reveal by lines with a mask

```js
document.fonts.ready.then(() => {           // split AFTER fonts load, or line breaks are wrong
  SplitText.create(".hero h1", {
    type: "lines,words",
    mask: "lines",                           // each line clipped → text slides up from below
    autoSplit: true,                         // re-split on resize / font load
    onSplit(self) {
      return gsap.from(self.lines, { yPercent: 100, duration: 0.8, stagger: 0.08, ease: "power4.out" });
    },
  });
});
```
Returning the animation from `onSplit` lets SplitText revert and re-run it correctly on re-split.

## 2. Characters popping in

```js
const split = SplitText.create(".tagline", { type: "chars" });
gsap.from(split.chars, { autoAlpha: 0, y: 20, rotate: 10, stagger: 0.02, ease: "back.out(2)" });
```

## 3. Typewriter (TextPlugin)

```js
gsap.to(".typed", { text: "Máy nâng kính – an toàn, nhanh, chính xác", duration: 2.5, ease: "none" });
```

## 4. Scramble

```js
gsap.to(".code", { duration: 1.5, scrambleText: { text: "READY", chars: "upperCase", speed: 0.5 } });
```

## 5. Counting numbers

```js
document.querySelectorAll("[data-count]").forEach((el) => {
  const obj = { v: 0 };
  gsap.to(obj, {
    v: +el.dataset.count, duration: 2, ease: "power1.out",
    scrollTrigger: { trigger: el, start: "top 90%" },
    onUpdate: () => (el.textContent = Math.round(obj.v).toLocaleString("vi-VN")),
  });
});
```
`<span data-count="1200">0</span>`

## Rules

- Split after `document.fonts.ready`; otherwise lines are measured with fallback fonts.
- Vietnamese diacritics: use `type: "words"` or `"lines"` when possible. Splitting by `chars` is fine with precomposed Unicode (NFC) text; normalize with `str.normalize("NFC")` if text comes from user input, or combining accents become separate "chars".
- SplitText adds `aria-label` on the parent and hides the pieces from screen readers by default (`aria: "auto"`); keep it.
- Don't split huge paragraphs into chars — hundreds of DOM nodes hurts performance; use lines/words.
- Call `split.revert()` when done if the text must be selectable/responsive again.
