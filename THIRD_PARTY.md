# Third-party materials

The [Apache 2.0 license](LICENSE) applies to the project's original software. Each component below retains its own terms. The deployed app links to these files under **How to use → Credits & licenses**.

| Component | Source and use | License and notices |
| --- | --- | --- |
| Scoring rules and evaluation | [fantasy-realms](https://github.com/fantasy-realms/fantasy-realms.github.io) adapted for the supported deck in deck.js and hand.js | [MIT](docs/scoring-license.txt), copyright 2026 fantasy-realms |
| OCR model files | [PaddleOCR ONNX export by monkt](https://huggingface.co/monkt/paddleocr-onnx/tree/7b02d0a30a07ba2b92ad1ff5a8941ae2c633de65), detection/v3/det.onnx and languages/english/{rec.onnx, dict.txt} | [Apache 2.0](docs/ocr-license.txt) |
| WebAssembly runtime and JavaScript loaders | [Microsoft ONNX Runtime Web 1.20.1](https://github.com/microsoft/onnxruntime/tree/v1.20.1), ort.wasm.min.js and ort-wasm-simd-threaded.{mjs,wasm} | [MIT](docs/runtime-license.txt) and [third-party notices](docs/runtime-notices.txt) |
| Cinzel 600 | [Fontsource](https://fontsource.org/fonts/cinzel), Latin | [SIL OFL 1.1](docs/cinzel-license.txt) |
| Crimson Pro 500 | [Fontsource](https://fontsource.org/fonts/crimson-pro), Latin | [SIL OFL 1.1](docs/crimson-pro-license.txt) |
| DM Sans 400 and 600 | [Fontsource](https://fontsource.org/fonts/dm-sans), Latin | [SIL OFL 1.1](docs/dm-sans-license.txt) |

The castle background was generated for this project with ChatGPT. The browser draws the practice cards with Canvas. The optional Node tests use [@napi-rs/canvas](https://github.com/Brooooooklyn/canvas) installed separately. No game card illustrations, publisher logos or rulebook files are distributed here.
