# Reference layout cases

[Cases](cases.json) pairs ordered font files with layout requests and their expected results. Run the same cases against an independent reader to check Unicode lookup, ranges, fallback and strokes.

Compare the selected font index, UTF-16 ranges, command letters, command order and missing clusters exactly. Compare coordinates, advances and caret positions using the recorded absolute tolerance in request units. These cases cover selected behavior shared with the reference layout API. The list can grow without changing the file format.

For the composed Ї controls at cap height h, the scale is h/10 and the
top offset is 0.2h. The stem runs from (0.2h, 0.2h) to (0.2h, 1.2h).
An independent pen move starts the mark at (0.1h, 0) and draws to
(0.3h, 0). The cell spans 0.8h by 1.5h. Tolerance is 1e-8 document units.
CI sets LINEFONT_C and LINEFONT_RUST to the two consumer executables and
compares the complete results with JS/WASM in tests/conformance.test.mjs.
