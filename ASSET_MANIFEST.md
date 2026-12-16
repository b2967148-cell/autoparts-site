# Asset manifest

Every asset that ships in this build, where it came from, and what its licence allows.
"Commercial use" says whether the licence permits use on a commercial storefront.

## 3D

| Asset | Type | Source | Author / publisher | Licence | Commercial use | Format / size | Local path | Optimised | Used for |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| CarConcept (graphite paint variant) | 3D car model | https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/CarConcept | Eric Chadwick, Darmstadt Graphics Group | CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/) | Yes, with attribution | GLB, 1.36 MB after optimisation, 78,549 triangles | src/automotive/cars/car-concept-desktop.glb.zip | Draco decoded, welded, simplified, textures to WebP at 768 px, quantised, meshopt-compressed | Hero vehicle, temporary (see note) |
| Studio environment | Lighting | Built in code (`studioEnvironment()` in src/hero3d.ts) | This project | None needed | Yes | none shipped | src/hero3d.ts | n/a | Reflections and studio lighting on the hero |
| Brake disc, turbocharger, headlight, engine block | Floating parts | Built in code from three.js primitives | This project | None needed | Yes | none shipped | src/hero3d.ts | n/a | Hero floating components |
| Engine explorer model | 3D engine | Procedural, built in code | This project | None needed | Yes | none shipped | src/engine3d.ts | n/a | Engine explorer section and product pages |

### Note on the hero car

CarConcept is a concept wedge: it has no production grille or headlights and its silhouette does not read as a
saloon a parts store sells for. It is in the build as a **documented temporary** while a production-looking sedan is
sourced. It is behind the `HERO_MODEL` flag in `src/hero-cinema.tsx`.

Free and CC routes checked for a replacement, all without a reachable commercial-licence download:

| Source | What it has | Why it did not ship |
| --- | --- | --- |
| Khronos glTF Sample Assets | CarConcept, ToyCar | Only these two vehicles; neither is a production sedan |
| Poly Haven (522 CC0 models) | No vehicles | Nothing to use |
| Sketchfab | Many sedans, marked downloadable | Download needs an authenticated Sketchfab account; none is connected, so no file and no verifiable licence could be recorded |
| CGTrader / TurboSquid | Production sedans | Paid, and the purchase needs an account and a payment |
| Quaternius / Kenney (CC0) | Stylised low-poly cars | Quality below the brief; would look like a toy |

## Photography

The three graded hero photographs and their derivatives stay in the bundle as the poster and the static fallback.
Their sources, authors and licences are recorded in `MODEL-SOURCES.md` (Toyota Corolla CC BY-SA 3.0, Kia Sportage
CC BY-SA 4.0, Hyundai Accent CC0 1.0).

## Icons and fonts

Icons are drawn in this project (`src/icons.tsx`). Fonts are self-hosted subsets: Tajawal and Noto Kufi Arabic and
IBM Plex Sans, all SIL Open Font License 1.1, shipped as woff2 in `src/fonts/`.
