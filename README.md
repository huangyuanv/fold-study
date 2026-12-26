# Fold study

[Open the viewer](https://huangyuanv.github.io/fold-study/) · [Watch the 12-second motion study](https://huangyuanv.github.io/fold-study/fold.mp4)

Can six rectangles become a closed carton? Start with a preset, move the fold slider and turn the box with your finger, pointer or arrow keys. Change the dimensions to see the panel layout update. The graphics are an original fictional coffee label.

### Try a file

1. Pick Wide carton, then Save net. The download is a small geometry-only SVG.
2. Switch to Tall carton. Open SVG and choose the file you saved. Imported panels retain their own dimensions. Switch back to a preset to edit sizes.
3. Move one vertical edge in the file without fixing the matching panel and try again. An invalid import leaves the previous layout on screen.

The demo opens locally from `index.html` with no build step. The viewer reads the file as plain text. It never injects it into the page or uploads it. The supported format is deliberately narrow. Use the exported file or [the example](example.svg) as a template. It contains a single svg root and six self-closing rect elements with integer x, y, width and height. The first panel is the front. One drawing unit represents one millimetre. Exported geometry omits artwork and printer marks.

### How the fold works

The parser finds full shared edges and checks that they form a connected tree of six faces. Each child inherits a 3D frame from its parent and pivots about the shared edge. At 90 degrees the six normals must be distinct. All 24 panel corners must coincide in eight groups of three. This rejects strips that would fold back onto themselves. The Canvas viewer uses an orthographic projection of those frames.

Run `node check.cjs` to reproduce the geometry checks. It enumerates 35 free hexominoes and accepts the 11 cube nets. It checks all six root choices on those nets plus 15 rectangular cases, sampling 31 angles each. It also checks 12 rejected inputs. The motion study uses frames from the same renderer with a scripted camera.

This is a small AI-built geometry prototype. It does not parse general artwork, production dielines, scans or PDFs. It assumes zero thickness, makes no guarantee of a collision-free path and does not model glue flaps, bleed or manufacturing tolerances. Layout checks were run at several desktop WebView sizes. Mobile hardware has not been tested. No client materials or assignments were used.
