---
name: cict-heritage-design
description: Architectural, 3D Three.js, and bilingual Tamil-English UI design standards for the Central Institute of Classical Tamil (CICT) 3D virtual gallery and archive.
---

# CICT Heritage Gallery Design System

Apply these visual, spatial, and typographic standards whenever creating or modifying rooms, 3D scenes, overlays, or UI components in this repository.

## 1. Color & Material Palette
- **Grand Hall & Atrium Surfaces:** Warm ivory/cream veined marble (`#F7F1E3`, `#EAD7B7`), champagne gold (`#D4AF37`), warm cove glow (`#FFE09E`), deep crimson maroon (`#6E141A`), and emerald teal (`#134E4A`).
- **Archive, Timeline & Reader Modals:** Dark obsidian (`#0B0D10` / `#12151C`) paired with brushed gold borders (`#D4AF37`) and warm parchment (`#F4ECD8`) for readable book/news spreads.
- **Lighting & Tone Mapping:** Use `ACESFilmicToneMapping` with balanced exposure (`1.0–1.15`) so marble veining, gold filigree, and emissive cove strips remain rich without blowing out highlights.

## 2. 3D Scene & Texture Engineering (Three.js / R3F)
- **Color Space:** Always set `texture.colorSpace = THREE.SRGBColorSpace` on diffuse/albedo textures and UI plaques.
- **Cutout Assets (`public/ui/`):** Whenever loading standalone PNG/JPG props or medallions that have solid white exteriors, strip connected border white pixels into transparent alpha via canvas preprocessing so zero white rectangular boxes appear in 3D space.
- **Performance:** Reuse shared materials, use `InstancedMesh` for repeated pillars, lamps, planters, and ceiling medallions, and dispose geometries/textures on unmount to keep frame rates smooth.
- **Camera & Interaction:** Smoothly lerp camera focus on click/hover transitions, preserve orbit/drag look-around, and provide `Esc` / back-navigation exits.

## 3. Bilingual Tamil & English Typography
- **Tamil Diacritic Safety:** Never use tight line-heights (`leading-none`) on Tamil script. Use `leading-relaxed` (`1.6–1.75`) and generous vertical padding so upper and lower vowel markers (`ி`, `ீ`, `ு`, `ூ`, `ெ`, `ே`, `ை`) never clip.
- **Hierarchy:** Pair classical serif headings for English titles with clean Unicode Tamil typography (`Noto Serif Tamil` / `Noto Sans Tamil`), keeping `Tamil & English` balanced in default bilingual mode (`ta-en`) and responsive across all 141 supported locales.
- **Iconography:** Use `lucide-react` icons consistently across HUD controls, room navigation, audio players, and modals.
