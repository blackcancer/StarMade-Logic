# Packaged native runtimes

StarMade-Logic 1.0.0 includes compiled JavaScript libraries so the user does
not need a network connection or an SDK build merely to open a circuit.

| Component | Version | Source / notice |
|---|---|---|
| StarMade-Decoder | 2.5.2 | `sdk/decoder/LICENSE`; commit `b1b85001f7cbb02aee7adac0d523cbe1e2363bae` |
| StarMade-3D | 1.4.2 | `sdk/starmade-3d/LICENSE`; implementation baseline `f160edaeb804a5918733673afb56d68128648f09` |
| Three.js | 0.164.1 | `sdk/three/LICENSE` |
| fflate | 0.8.4 | `sdk/fflate/LICENSE`, replaces the copy in the Three.js add-ons |
| buffer | 6.0.3 | `sdk/buffer/LICENSE` |
| base64-js | 1.5.1 | `sdk/base64-js/LICENSE` |
| ieee754 | 1.2.1 | `sdk/ieee754/LICENSE` |

Bundled from the pinned npm distributions. Renderer sources come from the matching Git commit. Runtime digests in vendor/runtime/checksums.json. See `references.lock.json`.

The native connection geometry is an explicit Java-to-JavaScript adaptation of
StarMade-Open's ConnectionDrawer at `e5a3b49d86943c4d618cea6512e28fa0b95901df`.
The source reference is documented in the implementation and native view contract.
No Java source corpus is bundled. The connection material uses the native white,
shininess-64/specular-0.9 convention; lighting is adapted to Three.js.

Game shaders, block textures, screen images and font files are **not distributed**
in this release. They are read from the user's explicitly selected installation.
No new license over StarMade artwork is granted by this package. The user-supplied
smooth SVG artwork retains the provenance recorded in the icon manifest.

The HTML carries its required compiled runtime code but not game assets or fonts.
The full source archive also contains the corresponding dependency sources and
licenses for inspection/rebuilding. esbuild 0.28.2 is a build-only dependency.

The Rail clock example uses the Arkahys 10 Hz clock supplied for this project.
Additional community templates used by the tests are obtained directly from
StarMade Dock and are excluded from distributions. The MIT grant covers
InitSysRev's contributions. Third-party components retain their own licenses.
Browser QR and PDF codecs carry license notices in assets/qr-codecs.js and
assets/pdf-codecs.js, including the fonts used for printed documents.
