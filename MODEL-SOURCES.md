# 3D engine model: sources checked and licence status

The engine explorer runs a **code-built procedural model** (raw WebGL, no external asset).
It is labelled as a placeholder in the UI, in both languages.

## Hero photo: Toyota Corolla E210, night scene

The home-page hero photo is a real photograph of a Toyota Corolla, used under CC BY-SA 3.0.
It is the model sold in Egypt from 2019, so the car on the page is one the store actually stocks parts for.

| Field | Value |
| --- | --- |
| Work | 2024 Toyota Corolla LE in Classic Silver Metallic, front right |
| Author | Mr.choppers |
| Source | https://commons.wikimedia.org/wiki/File:2024_Toyota_Corolla_LE_in_Classic_Silver_Metallic,_front_right.jpg |
| Licence | CC BY-SA 3.0 (https://creativecommons.org/licenses/by-sa/3.0/) |
| Changes | Cropped to the hero panel's 2000x1251 frame and colour-graded into the site's night look |
| Where used | Home-page hero panel, `src/photos/hero-corolla-night-{760,1200}.{webp,jpg}` |
| Attribution shown | Footer credit line on every page, plus this file |

The supplied original is 2000x1251. The bundle ships 760w and 1200w derivatives in WebP with a JPEG fallback,
generated from the graded frame. The grading darkens the scene to match the navy page and the existing scrim;
nothing is drawn over the photo itself.

## Hero photo: Kia Sportage NQ5, night scene

The second hero slide is a real photograph of a Kia Sportage, used under CC BY-SA 4.0.
It is the NQ5 generation sold in Egypt, so the car on the page is one the store stocks parts for.

| Field | Value |
| --- | --- |
| Work | 2023 Kia Sportage X-Line AWD, front right |
| Author | MercurySable99 |
| Source | https://commons.wikimedia.org/wiki/File:2023_Kia_Sportage_X-Line_AWD,_front_right,_12-08-2022.jpg |
| Licence | CC BY-SA 4.0 (https://creativecommons.org/licenses/by-sa/4.0/) |
| Changes | Cropped to the hero panel's 2000x1251 frame and colour-graded into the site's night look |
| Where used | Home-page hero panel, second slide, `src/photos/hero-sportage-night-{760,1200}.{webp,jpg}` |
| Attribution shown | Footer credit line, which follows the visible slide, plus this file |

The supplied original is 2000x1251. The bundle ships 760w and 1200w derivatives in WebP with a JPEG fallback,
generated from the graded frame. The photo is the second slide, so its image is lazy-loaded and the first slide
is the one painted on load.

## Hero photo: Hyundai Accent RB, night scene

The third hero slide is a real photograph of a Hyundai Accent, released under CC0 1.0.
It is the Accent sold in Egypt, so the car on the page is one the store stocks parts for.

| Field | Value |
| --- | --- |
| Work | 2016 Hyundai Accent SE sedan in Ultra Black Pearl, front left |
| Author | Cutlass |
| Source | https://commons.wikimedia.org/wiki/File:2016_Hyundai_Accent_SE_sedan_in_Ultra_Black_Pearl,_front_left,_05-16-2026.jpg |
| Licence | CC0 1.0 (https://creativecommons.org/publicdomain/zero/1.0/) |
| Changes | Cropped to the hero panel's 2000x1251 frame and colour-graded into the site's night look |
| Where used | Home-page hero panel, third slide, `src/photos/hero-accent-night-{760,1200}.{webp,jpg}` |
| Attribution shown | Footer credit line, which follows the visible slide, plus this file |

The supplied original is 2000x1251. The bundle ships 760w and 1200w derivatives in WebP with a JPEG fallback,
generated from the graded frame. This car faces left, so the panel's object-position keeps the nose, badge and
headlight clear of the edge mask and lets the fade fall on the rear. The photo is the third slide, so its image
is attached lazily, after the first photo has painted.

## What was checked (15 Dec 2026)

| Source | What it offers | Result |
| --- | --- | --- |
| Khronos glTF Sample Assets (`KhronosGroup/glTF-Sample-Assets`, `Models/model-index.json`, 157 models) | Reference glTF scenes | No engine or engine-assembly model. Closest mechanical models are not engines (ToyCar, Gearbox-type assets are not in this repo). |
| Khronos glTF Sample Models (legacy repo, `2.0/2CylinderEngine`) | A 2-cylinder engine GLB, 1.8 MB, loads and would fit the scene | The model README states only that Okino converted the data from JT to COLLADA. **No licence is stated**, so commercial use cannot be established. Not used. |
| Poly Haven (`api.polyhaven.com/assets?t=models`, 522 CC0 models) | All CC0 | No engine, motor, gearbox or mechanical assembly model. |
| Kenney (CC0 kits) | Low-poly themed kits | No engine assembly; style would not suit a parts catalogue. |
| Sketchfab CC0 / CC-BY downloads | Has engine models | Download requires an authenticated Sketchfab account. No account is connected to this project, so nothing could be obtained and the licence of a specific model could not be recorded. |

## Decision

Keep the procedural model, keep it clearly labelled, and do not present it as a licensed CAD asset.
If a licensed engine GLB is supplied (or a Sketchfab account is connected), the scene is built to take it:
`src/engine3d.tsx` renders through a single draw path, and the hotspot anchors are defined in one table
(`ASSEMBLIES`) so they can be re-anchored to the real model's node names.

Required for a replacement: a licence that permits commercial use (CC0 or CC BY), the licence text and
attribution stored here, a visible credit line on the explorer page, and Draco or meshopt compression
if the file exceeds roughly 3 MB.
