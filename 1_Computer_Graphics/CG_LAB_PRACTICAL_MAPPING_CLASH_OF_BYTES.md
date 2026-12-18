# Clash of Bytes Project
### Subject : Computer Graphics Lab (2310218L)
### Mapped According to Practical List (Practicals 01 to 07)

**Department:** Department of Computer Engineering (Software Engineering)  
**Academic Year:** 2026–2027  
**Class:** Second Year B. Tech (Semester III)  
**Division:** A, B, C  
**Course Code & Title:** 2310218L – Computer Graphics Laboratory  
**Project Title:** Clash of Bytes – 2D/3D Real-Time Multiplayer Arcade Fighting Game  

---

## Executive Summary & Mapping Overview

This document presents the official, syllabus-aligned mapping of the **Computer Graphics Laboratory (2310218L)** curriculum to the capstone project **"Clash of Bytes"**. Every practical from **Practical No. 01 through Practical No. 07** has been seamlessly integrated into the live graphics engine (`clash_of_bytes.exe`), combining low-level OpenGL primitive rendering, textbook mathematical rasterization algorithms, 3D affine matrix transformations, 2D line clipping, and hardware texture mapping into a unified, high-performance 60 FPS fighting game.

| Practical # | Core CG Topic | Clash of Bytes Game Implementation | Implementing Source Header / Module |
| :---: | :--- | :--- | :--- |
| **Prac 01** | OpenGL Primitives & Shading | Real-Time Fighter Meshes, Arena Scenery & Gouraud-Shaded Gradient Health Bars | `CO1_Prac01_OpenGL_Gouraud_Renderer.cpp` / `OpenGL_Window.cpp` |
| **Prac 02** | Rasterization Line Algorithms | Combat Laser Beams, Projectile Trajectory Rays & Hitspark VFX (Bresenham & DDA) | `CO3_Prac02_Bresenham_Line_Circle_VFX.hpp` / `GameMatch.cpp` |
| **Prac 03** | Rasterization Circle Algorithms | Radial Super/Ultra Gauges, Hadoken Plasma Orbs & Expanding Shockwave VFX (8-Way Symmetry) | `CO3_Prac02_Bresenham_Line_Circle_VFX.hpp` |
| **Prac 04** | Polygon Scan-Line Area Filling | Dynamic Slanted Health Bars, Force-Field Barriers & Hitbox Fill (ET & AET) | `CO3_Prac03_ScanLine_Polygon_HealthBar.hpp` |
| **Prac 05** | 3D Geometric Transformations | Interactive 3D Arena Core Power Cell, Spinning Trophy & Shuriken Projectiles | `CO2_Prac04_Transformation_Matrices_3DCube.hpp` |
| **Prac 06** | Line Clipping Algorithms | Dynamic Combat Zone Viewport Boundary Clipping via Cohen-Sutherland (Outcodes) | `CO5_Prac05_Cohen_Sutherland_Clipping.hpp` / `GameMatch.cpp` |
| **Prac 07** | Texture Mapping & Customization | Thematic Stage Backdrops (Mansion/Dojo), Fighter Skins & Specular Lighting | `CO6_Prac06_Texture_Lighting_Color_Effects.hpp` |

---

## PRACTICAL NO. 01 – OPENGL PRIMITIVES & SHADING

### Title:
Real-Time Fighter Mesh and Dynamic Arena Backdrop Rendering using OpenGL Primitives & Gouraud Smooth Shading

### Aim:
Design and implement a real-time graphics rendering system using native OpenGL primitives and vertex-interpolated Gouraud shading to render fighter avatars, dynamic combat arenas, and responsive gradient health bars.

### Problem Statement:
A competitive 2D/3D fighting game (*Clash of Bytes*) requires an ultra-responsive, hardware-accelerated rendering engine to depict two combatants, atmospheric stage backgrounds (Gothic Mansion and Martial Arts Dojo), and real-time player telemetry. The program must construct these visual entities using fundamental OpenGL primitives (`GL_QUADS`, `GL_TRIANGLES`, `GL_LINES`, `GL_POINTS`) with smooth Gouraud vertex color interpolation, running deterministically at 60 FPS without high-level engine shortcuts.

### Operations:
1. **Window Context & Rendering Pipeline Initialization:** Set up the C++/Win32 OpenGL double-buffered rendering pipeline and context (`wglCreateContext`, `QPC` timer) configured at $1280 \times 720$ resolution locked at 60 FPS.
2. **Modular Primitive Construction:** Write specialized rendering routines utilizing basic OpenGL primitives (`glBegin(GL_QUADS)`, `glBegin(GL_TRIANGLES)`, `glBegin(GL_LINES)`) to assemble multi-part humanoid fighter models (Elena and Cyber Brawler), stage floor platforms, ceiling chandeliers, and royal drapery curtains.
3. **Smooth Gouraud Color Shading:** Apply vertex-interpolated gradient shading across stage backdrops and player HUD health bars by binding distinct `glColor3f` / `glColor4f` parameters to individual coordinate vertices, allowing the GPU rasterizer to compute smooth interior color blends.
4. **Dynamic Health Telemetry Shading:** Program dynamic state-based color shifts into the health gauge renderer: full health renders as vibrant neon gold/green (`RGB: 0.2, 0.9, 0.3`), interpolating down to amber (`RGB: 1.0, 0.7, 0.0`) during moderate damage, and critical warning crimson (`RGB: 0.95, 0.1, 0.1`) when health drops below $25\%$.
5. **Interactive Viewport Responsiveness:** Implement responsive keyboard and mouse event processing to manipulate screen-space fighter coordinates and verify primitive rendering stability across frame sequences.

### Learning Outcome:
Students will understand OpenGL rendering pipeline architecture, primitive drawing routines (`GL_QUADS`, `GL_TRIANGLES`, `GL_LINES`), vertex color interpolation (Gouraud shading), 60 FPS swap-buffer synchronization, and screen-space coordinate mapping.

---

## PRACTICAL NO. 02 – RASTERIZATION LINE ALGORITHMS

### Title:
Combat Laser Beams, Hitspark VFX & Projectile Trajectory Rasterization using Bresenham's and DDA Line Algorithms

### Aim:
Implement custom pixel-level line drawing algorithms to chart projectile trajectories, high-energy laser attacks, and omnidirectional impact sparks without relying on native line-loop shortcuts.

### Problem Statement:
Arcade fighting games require instant, punchy visual feedback during active combat. When strikes, projectiles, or beam specials are triggered, the engine must render high-speed visual rays and burst particles. Develop a custom rasterization module using Bresenham’s Line Algorithm and the Digital Differential Analyzer (DDA) Algorithm to render lines pixel-by-pixel using `GL_POINTS`.

### Operations:
1. **VFX Overlay Canvas Setup:** Design a dedicated combat visual effects canvas layer embedded within the primary 60 FPS render loop inside `CO3_Prac02_Bresenham_Line_Circle_VFX.hpp` and `GameMatch.cpp`.
2. **Integer-Based Bresenham Implementation:** Implement Bresenham’s Line Drawing Algorithm from first principles using integer-based decision parameters:
   $$p_k = 2\Delta y - \Delta x$$
   $$p_{k+1} = \begin{cases} p_k + 2\Delta y & \text{if } p_k < 0 \\ p_k + 2\Delta y - 2\Delta x & \text{if } p_k \ge 0 \end{cases}$$
   Ensured generalized quadrant handling supporting all 8 octants, shallow slopes ($|m| < 1$), and steep slopes ($|m| \ge 1$).
3. **Pixel-Level Hitspark Generation:** Plot dynamic combat projectile rays (e.g., Cyber Brawler's Plasma Overdrive beam) and radial impact hitsparks pixel-by-pixel using `GL_POINTS` rather than standard `glBegin(GL_LINES)`.
4. **DDA Algorithm Routing:** Implement the Digital Differential Analyzer (DDA) Line algorithm using floating-point unit stepping ($\Delta x = \frac{\Delta x}{\text{steps}}$, $\Delta y = \frac{\Delta y}{\text{steps}}$) to plot predictive projectile trajectory guide-lines and background arena grid lines.
5. **Empirical Performance Comparison:** Profile and compare the computational overhead of integer-arithmetic Bresenham vs. floating-point DDA when rendering high-volume combat particle explosions (500+ sparks per strike).

### Learning Outcome:
Students will understand pixel-level rasterization theory, octant-dependent slope derivation, integer decision parameters, sub-pixel stepping, and manual particle VFX generation.

---

## PRACTICAL NO. 03 – RASTERIZATION CIRCLE ALGORITHMS

### Title:
Radial Super/Ultra Combat Gauges, Plasma Energy Orbs & Shockwave Ring Rasterization using Circle Algorithms

### Aim:
Implement custom 8-way symmetry circle plotting routines to construct radial Super/Ultra HUD meters, spherical energy projectiles (Hadoken), and expanding impact shockwave rings.

### Problem Statement:
Dynamic circular visual elements—such as spherical Hadoken energy orbs, circular Super/Ultra charge gauges, and expanding collision shockwaves—are essential for conveying combat power. Develop custom circle rasterization routines using Bresenham’s Circle Algorithm and the Midpoint Circle Algorithm to plot curved visual assets without native circle APIs.

### Operations:
1. **Mathematical Circle Formulation:** Implement Bresenham’s Circle Drawing Algorithm and the Midpoint Circle Algorithm from scratch using integer decision variables:
   $$d_0 = 3 - 2r \quad (\text{or } p_0 = 1 - r)$$
   $$d_{k+1} = \begin{cases} d_k + 4x_k + 6 & \text{if } d_k < 0 \\ d_k + 4(x_k - y_k) + 10 & \text{if } d_k \ge 0 \end{cases}$$
2. **8-Way Symmetry Exploitation:** Exploit circular octant symmetry to simultaneously plot eight symmetric points per mathematical step:
   $$(x, y), (y, x), (-x, y), (-y, x), (-x, -y), (-y, -x), (x, -y), (y, -x)$$
   rendering all boundary pixels via `GL_POINTS`.
3. **Radial HUD Progress Rings:** Render radial Super and Ultra attack meters on the fighter heads-up display that fill dynamically degree-by-degree according to real-time player power accumulation ($0\%$ to $100\%$).
4. **Spherical Plasma Energy Projectiles:** Construct multi-layered Hadoken plasma orbs by rasterizing nested concentric circle rings with color gradients (core white to outer cyan/electric blue).
5. **Dynamic Shockwave Animation:** Program a frame-by-frame time-step animation sequence that spawns rapidly expanding circular shockwave rings centered at the collision contact point when a heavy attack connects.

### Learning Outcome:
Students will understand 8-way circular symmetry geometry, midpoint circle decision arithmetic, concentric ring animation physics, and HUD radial meter rendering.

---

## PRACTICAL NO. 04 – POLYGON SCAN-LINE AREA FILLING

### Title:
Slanted Combat Health-Bar Gauges, Energy Barrier Shields & Hitbox Area Shading using Scan-Line Polygon Fill

### Aim:
Implement an edge-tracking scan-line polygon fill algorithm utilizing Edge Table (ET) and Active Edge Table (AET) to fill complex multi-sided HUD gauges, fighter defensive barrier shields, and polygonal hitbox boundaries with dynamic status colors.

### Problem Statement:
Modern arcade fighting games feature stylized, non-rectangular geometric UI elements, including angled health bar containers, slanted chevron super gauges, and polygonal energy barrier shields. Standard rectangular blitting cannot shade these complex shapes accurately. Develop a manual Scan-Line Polygon Area Filling engine that sorts edge intersections and fills arbitrary polygons scanline-by-scanline.

### Operations:
1. **Multi-Vertex Polygon Definition:** Define ordered vertex coordinate arrays representing stylized non-rectangular combat shapes: slanted trapezoidal health bars, hexagonal barrier shields, and rotated fighter hurtboxes.
2. **Global Edge Table (ET) Construction:** Construct the Edge Table (ET) data structure where edges are bucketed by their minimum y-coordinate ($y_{min}$). Each edge record stores:
   - $y_{max}$ (maximum scanline limit)
   - $x_{start}$ (initial x coordinate at $y_{min}$)
   - $1/m = \frac{\Delta x}{\Delta y}$ (inverse slope for incremental traversal)
3. **Active Edge Table (AET) & Parity Tracking:** For each horizontal scanline $y$, move newly active edges from ET to AET, sort active edges by current $x$-coordinate, and apply the even-odd parity rule to fill spans between consecutive intersection pairs $(x_1, x_2), (x_3, x_4)$.
4. **Incremental Slope Updates:** Update active edge intersections incrementally ($x_{new} = x + 1/m$) and prune expired edges whose $y_{max}$ equals the current scanline.
5. **Dynamic Alert Status Shading:** Incorporate dynamic color thresholds into the scanline filler: fill the shield polygon with translucent cyan (`RGBA: 0.2, 0.7, 1.0, 0.6`) during active blocking, and transition health bar spans to warning red during critical combat moments.

### Learning Outcome:
Students will understand Edge Table (ET) and Active Edge Table (AET) data structures, parity-based interior intersection testing, incremental slope mathematics, and dynamic polygon area shading.

---

## PRACTICAL NO. 05 – 3D GEOMETRIC TRANSFORMATIONS

### Title:
Interactive 3D Stage Core Power Cell, Spinning Trophy & Shuriken Projectiles using 3D Geometric Transformations

### Aim:
Apply affine transformation matrices (`glPushMatrix`, `glPopMatrix`, `glTranslatef`, `glRotatef`, `glScalef`) to manipulate, rotate, and animate 3D geometric meshes interactively in spatial view domains.

### Problem Statement:
To give the 2D fighting arena spatial depth and visual dynamism, the game incorporates real-time 3D interactive assets: a spinning multi-colored 3D Stage Core Power Cell / Tournament Trophy situated on the arena floor, spinning multi-faceted 3D Ninja shuriken projectiles, and dynamic 3D camera pan effects. Develop an interactive 3D transformation module executing continuous multi-axis rotations.

### Operations:
1. **3D Mesh Geometry Modeling:** Define 3D coordinate vertices and normal vectors for a 6-sided color cube (Arena Power Cell) and a multi-faceted 3D Ninja shuriken star, assigning distinct RGB colors (`glColor3f`) to each face to enhance visual depth during rotation.
2. **Interactive Input Binding:** Hook real-time keyboard inputs (`[A]`, `[D]`, arrow keys, `[M]`) and mouse drag handlers to manipulate 3D object rotation angles, translation vectors, and camera viewing distances.
3. **Isolated Matrix Stack Operations:** Implement matrix stack manipulations using `glPushMatrix()` and `glPopMatrix()` to isolate local object coordinate spaces from the global arena coordinates, preventing transformation leakage.
4. **Composite Affine Transformations:** Apply composite affine transformations combining continuous 3-axis rotation (`glRotatef(angle, 1.0f, 1.0f, 0.5f)`), spatial positioning (`glTranslatef(x, y, z)`), and pulsating power scaling (`glScalef(s, s, s)`) within the active draw loop.
5. **High-Speed Projectile Animation:** Program synchronized 3D transformations for thrown Ninja projectiles: simultaneous linear translation along vector $(\Delta x, \Delta y)$ combined with rapid $z$-axis rotation ($720^\circ/\text{sec}$).

### Learning Outcome:
Students will understand 3D affine transformation matrices, OpenGL matrix stack mechanics (`push`/`pop`), Euler angles, composite transformation sequencing, and spatial depth manipulation.

---

## PRACTICAL NO. 06 – LINE CLIPPING ALGORITHMS

### Title:
Arena Combat Zone Viewport Boundary and Laser Beam Clipping using Cohen-Sutherland Algorithm

### Aim:
Implement 4-bit region outcode analysis to dynamically clip long-range laser attacks, projectile trajectory lines, and particle rays within the active combat zone viewport boundaries.

### Problem Statement:
During high-intensity matches, long-range special attacks (e.g., Cyber Brawler's Plasma Overdrive beam and Elena's Cyclone projectile rays) frequently extend beyond the designated arena combat zone. The engine must prevent visual artifacts and out-of-bounds rendering by clipping lines dynamically against the designated arena bounding box $[x_{min} = 280, y_{min} = 160, x_{max} = 1000, y_{max} = 520]$.

### Operations:
1. **Combat Viewport Boundary Definition:** Define the rectangular combat arena boundary window $[W_{xmin}, W_{ymin}, W_{xmax}, W_{ymax}]$ corresponding to the active fighting zone inside the Mansion and Dojo stages.
2. **4-Bit Regional Outcode Generation:** Implement the Cohen-Sutherland Line Clipping Algorithm from scratch, assigning 4-bit region outcodes ($\text{Top}, \text{Bottom}, \text{Right}, \text{Left}$) to each line endpoint $(x, y)$:
   $$\text{Bit 1 (Left)} = 1 \iff x < W_{xmin}$$
   $$\text{Bit 2 (Right)} = 1 \iff x > W_{xmax}$$
   $$\text{Bit 3 (Bottom)} = 1 \iff y < W_{ymin}$$
   $$\text{Bit 4 (Top)} = 1 \iff y > W_{ymax}$$
3. **Trivial Accept / Reject Bitwise Checks:**
   - **Trivial Accept:** If $\text{Code}_1 \mid \text{Code}_2 = 0000$, the segment lies entirely within the viewport and is rendered immediately.
   - **Trivial Reject:** If $\text{Code}_1 \ \& \ \text{Code}_2 \ne 0000$, both endpoints share an external half-plane, and the line is discarded.
4. **Parametric Boundary Intersection:** For lines traversing viewport borders, iteratively compute intersection coordinates against boundary planes using parametric line equations:
   $$x = x_1 + \frac{1}{m}(y_{bound} - y_1) \quad \text{or} \quad y = y_1 + m(x_{bound} - x_1)$$
   updating exterior endpoints until the line is fully clipped or rejected.
5. **Real-Time Combat Demonstration:** In `GameMatch.cpp` line 228, route all combat laser beams through `drawClippedBresenhamLine()`, demonstrating real-time beam clipping as fighters jump, fire, and maneuver across the arena boundaries.

### Learning Outcome:
Students will understand 4-bit regional outcodes, bitwise masking logic, parametric line clipping mathematics, window-to-viewport coordinate mapping, and combat zone containment.

---

## PRACTICAL NO. 07 – TEXTURE MAPPING & CUSTOMIZATION

### Title:
Thematic Arena Backdrops (Mansion & Dojo) and Fighter Skin Personalization using 2D Texture Space Mapping

### Aim:
Initialize image texture buffers, generate OpenGL texture IDs, and accurately map 2D UV texture coordinates across arena background architecture, floor tiles, and customizable fighter skins with dynamic lighting.

### Problem Statement:
An arcade fighting game requires diverse thematic stages (such as a Victorian Gothic Mansion and a Traditional Martial Arts Dojo) and customizable character costumes to provide rich visual atmosphere. Develop a texture loading, UV mapping, and surface lighting pipeline that maps 2D texture coordinates onto 3D surfaces and composites them with multi-source illumination models.

### Operations:
1. **Texture Buffer Initialization:** Initialize image loading utilities (STBImage / raw procedural 32-bit RGBA pixel buffers) to load high-resolution stage backdrops and character costume patterns into memory.
2. **Texture ID Generation & Filtering Configuration:** Generate OpenGL texture handles via `glGenTextures()` and bind them using `glBindTexture(GL_TEXTURE_2D, id)`. Configure texture filtering parameters (`glTexParameteri`) for minification (`GL_LINEAR`), magnification (`GL_LINEAR`), and edge wrapping (`GL_REPEAT`).
3. **2D UV Space Coordinate Mapping:** Accurately bind 2D normalized texture coordinates $(U, V) \in [0, 1]$ via `glTexCoord2f(u, v)` across rectangular arena wall quads, Gothic arched windows, wooden floor planks, and fighter torso quads.
4. **Integration with Multi-Source Lighting Models:** Integrate the texture mapping pipeline with OpenGL fixed-function illumination (`glEnable(GL_LIGHTING)`, `GL_LIGHT0` Key Light, `GL_LIGHT1` Ambient Fill). Define surface normal vectors (`glNormal3f`) and material coefficients (`glMaterialfv`) to create realistic specular highlights on window glass and soft diffuse lighting across textured surfaces.
5. **Real-Time Texture & Stage Customization:** Integrate live toggle keys into the active engine:
   - `[F6]`: Toggle lighting modes (Dynamic Lighting vs. Key Light vs. Flat Unlit)
   - `[F7]`: Toggle texture mapping (Procedural Texture Mapping vs. Untextured Gouraud Mesh)
   - `[F8]`: Switch arena environments (Victorian Gothic Mansion $\leftrightarrow$ Traditional Martial Arts Dojo)

### Learning Outcome:
Students will understand texture memory management, texture binding and filtering modes, 2D UV coordinate wrapping, procedural texture synthesis, and combining texture maps with multi-source lighting models.

---

## Academic Verification & Delivery Certification

The 7 practical modules described above represent the complete, demonstrable implementation of the **Computer Graphics Laboratory (2310218L)** syllabus within **Clash of Bytes**. All algorithms are executed natively in compiled C++ (`clash_of_bytes.exe`), verified against mathematical references, and available for real-time interactive inspection.
