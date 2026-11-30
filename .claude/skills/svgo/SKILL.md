---
name: svgo
description: Optimize and minify SVG files with SVGO (v4) — CLI, folder batch, config file (svgo.config.mjs), keeping viewBox/IDs for animation, and the Node API. Use when adding SVG icons/logos/illustrations to a site, before animating SVGs with GSAP, or when SVG files are large.
---

# SVGO — SVG optimizer

## Install / run

No install needed — run with npx (always pin the major version):

```bash
npx svgo@4 --version
```

Or install once per container: `npm install -g svgo@4` (cloud containers are reset, so prefer `npx`).
In a project with package.json: `npm install -D svgo@4` and add a script:
```json
"scripts": { "svg": "svgo -f assets/svg -o public/svg" }
```

## Common commands

```bash
svgo logo.svg -o logo.min.svg          # one file → new file
svgo logo.svg                          # overwrite in place
svgo -f assets/svg -o public/svg       # whole folder
svgo -rf assets/svg                    # recursive, in place
svgo logo.svg --pretty --indent=2      # readable output (for hand editing)
svgo logo.svg -p 2                     # number precision (lower = smaller, may distort)
svgo logo.svg --config svgo.config.mjs # custom config
```

Always keep the original source SVG (e.g. `assets/svg-src/`) and write optimized files to a separate folder, so you can re-run with different settings.

## Config file (svgo.config.mjs)

```js
export default {
  multipass: true,
  floatPrecision: 2,
  plugins: [
    {
      name: "preset-default",
      params: {
        overrides: {
          cleanupIds: false,        // keep id="..." used by CSS/GSAP/<use>
          convertShapeToPath: false // keep <circle>/<rect> if you animate their attributes
        },
      },
    },
    "removeDimensions",            // drop width/height, keep viewBox → scales with CSS
    { name: "prefixIds", params: { prefix: "mnk" } }, // avoid ID clashes when inlining many SVGs
  ],
};
```

**SVGO v4 changes (vs v3):** `removeViewBox` and `removeTitle` are no longer in `preset-default` (viewBox and `<title>` are kept by default). Add them explicitly only if you really want them removed — removing viewBox breaks responsive scaling.

## SVG that will be animated (GSAP / CSS)

- Keep IDs/classes you target: `cleanupIds: false`; also don't use `removeUnknownsAndDefaults` on `data-*` you need.
- Keep groups you animate: override `collapseGroups: false` and `moveGroupAttrsToElems: false`.
- Keep shapes if animating `r`, `cx`, `width`: `convertShapeToPath: false`.
- Stroke-drawing animations need `stroke` paths intact — check visually after optimizing.

## Accessibility

Keep `<title>` (v4 default) or add `role="img" aria-label="..."` when inlining. Decorative SVG: `aria-hidden="true"`.

## Node API

```js
import { optimize } from "svgo";
import { readFileSync, writeFileSync } from "node:fs";

const { data } = optimize(readFileSync("in.svg", "utf8"), { path: "in.svg", multipass: true });
writeFileSync("out.svg", data);
```

## Checklist after optimizing

1. Open the result in a browser and compare with the original (same look, same size behavior).
2. Report size saved (SVGO prints `x KiB - y% = z KiB`).
3. Don't run SVGO on SVGs exported with embedded raster images (`<image href="data:...">`) expecting big wins — compress the raster separately or vectorize.
