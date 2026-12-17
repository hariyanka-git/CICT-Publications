CICT MAIN ATRIUM — REFERENCE ASSETS
===================================
The images in this folder are exact-design reference crops from the original
CICT atrium render (not independently generated alternative designs).
They have been carefully upscaled for easier viewing; this does not add real
underlying 3D geometry or original texture detail.

FILES
00_Full_Atrium_Reference.png — overall alignment, lighting, and proportions
01_Central_Portal_and_Floating_Book.png — multicolour lotus-shaped main arch, central hallway, hovering open book and adjacent display pedestal
02_Left_Display_Shelf.png — illuminated burgundy exhibition bookshelf with brass items and carved gold lattice
03_Left_Gopuram_Mural.png — sepia gopuram mural with teal curved lower panel and lotus icon
04_Right_Nataraja_Mural.png — sepia Nataraja relief/mural with teal lower panel and lotus icon
05_Skylight_Ceiling.png — oval glass skylight with cream/gold lotus tracery, concentric ceiling and ring light
06_Lotus_Floor_and_Book_Podium.png — illuminated round marble pedestal and teal/maroon/gold lotus marble floor inlay

READY-TO-PASTE CLAUDE PROMPT
----------------------------
Recreate the main atrium of my CICT Publications virtual museum to closely
match all seven attached reference images. First inspect the existing
src/components/Scene3D.jsx and public/ui assets. Preserve all existing
navigation, room interactions, floating-book animation, audio, language toggle,
book search and other working features; do not replace the entire scene or
break event handlers. Use 00_Full_Atrium_Reference.png for the exact layout,
lighting and camera viewpoint. Use images 01-06 as close visual references for
each area. There is ONE central hallway through the teal, burgundy and cream
lotus-shaped main arch; the floating book is centered on a cream/gold lit round
podium, with symmetric side murals and display niches, a glass lotus-patterned
skylight above, and a large multicolour lotus floor inlay. Match the materials:
cream marble, teal enamel, burgundy panels, brushed brass, soft amber LED edges,
and warm beige gallery walls. These are visual references; rebuild sensible
3D geometry and materials (Three.js) instead of stretching screenshot crops
across walls. Make it neat, symmetrical, walkable, optimized and responsive.
Before editing, inspect existing asset names and verify dimensions, normals,
UV mapping, transparent materials and collision/navigation behavior. Avoid
adding unrelated objects or extra doorways. Validate after each change.
