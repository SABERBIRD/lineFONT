# lineFONT roadmap

## Next release: 0.0.3

Branch `003` already includes the SVG glyph workflow (21, 22, 25), font
contribution checks (24), integration work (26, 27, 39) and batch CLI (40).
Verify these before release. Whole-font import (33) is implemented on this
branch and excluded from the release.

1. Keep both existing .lint profiles, M/L/C and M/L/C/Q/T/S/A, and the five
   complete blocks. No schema changes are planned.
2. Exclude whole-font import (33) while retaining the single-glyph workflow.
   Check the core, preview, CLI, tests, packaging and release notes together.
3. Fix overflow without squeezing glyphs. Verify italic layout and justification
   against the cases below. Preserve placed strokes through export.
4. Run geometry and installation checks (17, 38, 41). Confirm what performance
   measurements exist before relying on item 19. Verify the bundled fonts
   cover U+00B7 in the example in item 28 or report the missing symbol.

Version 1.0 is a later milestone. Automated geometry checks are required
for 1.0. Physical tests (28) are optional.

Item numbers are stable references. Open items are listed in recommended
order within each section. Releases are created on request. Changes to the
.lint schema require a format-version decision.

## Application integration

Keep Rust, JS/WASM, C, C++ and Python available through the repository
and GitHub Releases. Use existing automation without requiring new registry
accounts or manual signing. For Linux x86-64, attach the tested Python wheel
and C/C++ archive with CMake support from the 003 workflow to the release
instead of repacking a C-only archive. Verify the published downloads (38).

- [ ] **38. Release integration checks.** Run documented examples in clean consumer projects. JS installs the tarball, Rust consumes the crate and C compiles against public headers and the library. Check glyph counts, missing clusters and strokes, plus the version table and instructions against tagged artifacts.
- [ ] **41. Integration support matrix.** For each released package, document language, OS, architecture, installation command and verified minimal example. Update the table based on clean installation checks (38).

## Compatibility and maintenance

Continue returning caret positions on every layout. Revisit this only if
profiling shows a significant cost.

Keep the layout core usable on its own. Separate optional tools such as
the preview and SVG glyph importer from the core build. Verify that an application
can load a .lint and lay out text without bundling those tools (35, 36).

Keep line wrapping in the core. When a line still exceeds the requested
width after wrapping, preserve glyph proportions and report the overflowing
line to the caller. Let the application decide how to handle it. Test with
a single glyph wider than the line and document the behavior change (17, 20).

**Text frame width.** Resolve italic geometry before measuring the text.
Use the family's authored italic and its metrics when available. Otherwise
generate the slant automatically and measure the resulting strokes. Apply
the same layout rules to both sources without asking the user to choose.

Measure the active styles, including overhangs and marks. With automatic
width, let the frame grow or shrink as the user changes styles. With a fixed
width, keep the requested width (for example, 140 mm), rewrap as needed and
let the height change. Do not reserve space for inactive styles, squeeze
glyphs or adjust spacing to compensate for a change of style.

**Justification.** Keep this alignment mode. Reproduce the reported uneven
alignment in the editor and compare it with the core for the same input.
Check automatically wrapped lines with inner spaces, explicit line breaks,
final lines and single words separately. Verify that only eligible spaces
expand and that the preview and export agree.

Test both italic sources with a word, a line and the full selection, then
switch back. Cover left, center and right alignment, automatic width and
fixed width. Include “ШКІВ ТИП Т” at 4 mm in a 37 mm frame and a family
where different letters are wider in different styles.

**Document and export fidelity (17, 20).** Draw and export the same placed
strokes. Preserve the frame origin, alignment, line breaks, glyph shapes,
scale and transforms. Frame padding affects placement but adds no tool path.
Never refit, recenter or wrap the text again during export. Save enough
font and layout data to reproduce the same result when reopening a document.
Test a ten-letter, two-line mixed-style sample through save/reopen and
supported export/import round trips. Compare placed strokes in document
units, including open paths. Report any required approximation or missing
font before proceeding. Never silently substitute a font or change layout.

- [ ] **20. Version compatibility.** Cover geometry, metrics, unknown fields and document reproduction.
- [ ] **16. Unicode policy.** Record the data version, update process and unsupported-cluster behavior.
- [ ] **15. Diacritic corpus.** Cover NFC/NFD, multiple marks, uppercase and lowercase, and a nonzero baseline.
- [ ] **17. Reproducible layout (required for 1.0).** Run the fixtures in `examples/conformance/` through Rust, JS/WASM and C. For control glyphs at 2, 3 and 4 mm, compare stroke coordinates, bounds, advances and caret positions against independently calculated expectations within stated tolerances. Check stroke order and pen lifts exactly.
- [ ] **35. Separate preview build.** Move the browser entry point and modules into `apps/preview/`. Replace regex-based import/export rewriting with module bundling. Test the installed CLI, a self-contained HTML file opened offline via file://, and matching card geometry in HTML and SVG.
- [ ] **36. Core and ABI boundary.** Move JSON dispatch, buffer management and thread state out of `core/src/lib.rs`. Check public signatures, responses and diagnostics against the item 17 corpus.
- [ ] **18. Limits and fuzzing.** Cover malformed files, composites, command counts, time and memory.

## Author and device checks

Trial for item 10: show the author's optional language list separately
from measured alphabet coverage. Use external profiles, count composed
letters, and list missing letters without blocking publication. Keep the
five existing block rules. Test whether preferring complete alphabet
coverage in automatic selection reduces font mixing. Respect manual order.

- [ ] **8. Mobile accessibility, partly complete.** Larger touch targets, visible focus, keyboard card access, local scrolling and a script-blocking notice are implemented. Tested in Chromium at 320 px with touch input. Verify file picking, pinch zoom, copying and SVG download on physical Android and iOS devices.
- [ ] **10. Language sample quality, partly complete.** There are technical phrases and separate alphabet checks for 19 languages. Native-speaker review is pending. Each sample's status is stored in the catalog.
- **28. Optional community tests.** Volunteers with a plotter or engraver can try «Ґвинт М3 · ⌀6 ±0,1 мм · 45° · αβ» at 2, 3 and 4 mm. Record the fonts, tool width, settings and photos. To locate discrepancies, compare the library strokes, editor export, machine instructions and physical output at each step. Hardware access and test reports are optional for release.

## Later features and dependencies

- [ ] **42. Additional font formats.** Consider SHP/SHX when AutoCAD users request it.

- [ ] **43. Text along a path.** Support three placements on open and closed
  curves, including circles: on the path, above it and below it. Define
  the sides relative to path direction and test all three placements
  with reversed paths. Check that preview and export use the same placed
  strokes.
- [ ] **44. Wrap text around obstacles.** The editor selects or automatically
  detects the outer boundary and any interior obstacles in the drawing.
  Pass one closed outer contour and a separate list of zero or more closed
  exclusion contours to lineFONT. The API needs no selection mode. Keep
  these layout inputs outside the .lint font file.
  Lay out text in the available space, preserving usable gaps between
  obstacles. Report text that does not fit. Test two separate holes with
  room for a word between them, overlapping obstacles and a blocked line.

For both features, return structured diagnostics when layout fails.
Distinguish invalid geometry from insufficient space. Identify the affected
contour or the first unplaced text position in UTF-16 units where applicable.
The editor decides how to present the error. Never silently drop text.

- [ ] **29. Route optimization (optional).** Keep authored stroke order and direction in the core. If needed, use a separate module before plotting to reduce pen-up travel. Verify that the drawn geometry is unchanged.

- [ ] **34. Recommended line height.** Evaluate automatic spacing from actual stroke bounds and stroke width. Keep manual adjustment. Test Ukrainian overhangs and accented Greek letters before considering any new font metric.

## Excluded from the next release

- **23. Compare versions.** Keep side-by-side comparison (7). Defer overlays
  for glyphs, advances and anchors until font authors request them.

- **30. MCP adapter.** Defer while the CLI covers current automation needs.

- **32. Inscription DXF.** Leave DXF export to the host application. Keep providing positioned glyph strokes through the layout API.

- **33. Whole-font import.** Omit the SVG font and LibreCAD LFF importers from the core, CLI and preview. Keep single-glyph SVG template import (22). Revisit whole-font import if a user needs it.
  The branch implementation converts Hershey Text-compatible SVG and LibreCAD LFF in the CLI and offline viewer, previews strokes and missing characters, reports losses and requires permission to omit incomplete blocks. Preserve the provenance and reproducibility of the NormStroke and Relief conversions.

## Completed

- [x] **24. CI for font contributions.** Validate .lint and block completeness, require third-party provenance and matching license notices, verify packaged notices, and publish coverage and visual specimens.
- [x] **39. Guide for binding authors.** Documented Rust, WASM and C ABI entry points, buffer ownership, diagnostics and document switching. The installed Python adapter runs the shared layout fixtures.
- [x] **27. C, C++ and Python packages.** CI builds and tests Ubuntu 24.04 Linux x86-64 artifacts. The archive provides CMake targets and a typed C++ adapter. The wheel includes the native core.
- [x] **40. Batch CLI.** Reads UTF-8 text from a file or stdin and emits millimetre SVG or layout JSON. Tests cover multiline layout, physical SVG dimensions and faulty fonts.
- [x] **22. SVG import.** Import path geometry and nested transforms in font units, convert to M/L/C and report arc approximation and outline risks. Preview the pen path and export a validated .lint. Flat export resolves aliases and composites while retaining effective advances.
- [x] **25. Font author guide.** Includes a font catalog, licenses and an end-to-end SVG template, Ґ edit, composition proof and PR workflow.
- [x] **26. External application quickstarts.** Added a typed Rust request with defaults and a packageable Cargo crate, plus verified clean-project examples for JS, Rust and C.
- [x] **21. Glyph SVG template.** Download a template for a selected font and character with metrics, guides and metadata. The author guide covers the five complete blocks, free characters, licensing and a minimal .lint.
- [x] **31. Offline inscription mode.** Multiline text, UTF-8 .txt import, millimetre controls, wrapping, SVG and single-page PDF. Chromium checks cover the last line, page dimensions and open strokes. Physical printing at 100% and pen passes have not been tested.
- [x] **37. Getting started by task.** Three README entry points, a version table, separate integration, authoring and preview guides, and JS, Rust and C examples.
- [x] **1. On-screen specimen size.** Capital height 12–96 CSS px with wrapping to available width.
- [x] **2. Missing characters.** Show original clusters and Unicode codes with a copy action.
- [x] **3. Specimen SVG download.** Preserve the current phrase, size and line breaks.
- [x] **4. Local .lint in HTML.** Validate with the core, update metrics, phrase and cards, and recover after errors.
- [x] **5. Glyph search.** Search all pages by character or Unicode code without regenerating the HTML.
- [x] **6. Glyph detail.** Toggle paths, directions, control points, advance and anchors.
- [x] **7. Two-font comparison.** Use a shared phrase, height and layout settings.
- [x] **9. Preview localization.** Ukrainian and English labels, errors and accessible names.
- [x] **11. Exact ink bounds API.** Rust curve extrema and shared examples for bindings, preview and export.
- [x] **12. JSON Schema.** Structural schema and a defined boundary for geometry validation.
- [x] **13. Structured diagnostics.** Error code, field path, glyph Unicode and command position.
- [x] **14. Language coverage.** Alphabets, combining marks, direct and composed glyphs, and missing characters.
- [x] **19. Performance measurement.** Large texts and collections, font registration, lookup and layout.
