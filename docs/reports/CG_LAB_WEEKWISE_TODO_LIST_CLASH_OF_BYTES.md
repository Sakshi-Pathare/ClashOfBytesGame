# Department of Computer Engineering (Software Engineering)
### Academic Year: 2026–2027
### Class: SY B. Tech (Semester III) | Division: A, B, C
### Subject: Computer Graphics Lab (2310218L)
### Project: Clash of Bytes – 2D/3D Real-Time Multiplayer Arcade Fighting Game

---

## 1. Week-Wise TODO List & Implementation Roadmap

| Week | Phase | Core Tasks & Practicals | Further Practice / Extension | Project Oriented Task (Clash of Bytes) |
| :---: | :--- | :--- | :--- | :--- |
| **Week 1** | **Phase 1: Foundations** | **Implement Practical No. 01:** Develop a program to draw geometric primitives (triangles, quads, polygons) using OpenGL and apply vertex-interpolated Gouraud shading. | Draw multi-colored geometric fighter body components and create smooth gradient health bar background rectangles. | **Project Setup:** Initialize the C++/Win32 OpenGL double-buffered rendering pipeline context (`OpenGL_Window.cpp`), locked at 60 FPS in $1280 \times 720$ resolution. |
| **Week 2** | **Phase 1: Foundations** | **Implement Practical No. 02 (Part A):** Bresenham's Line drawing algorithm with integer decision arithmetic for all octants ($|m| < 1$ and $|m| \ge 1$). | Implement the DDA Line drawing algorithm using floating-point increments and benchmark rendering throughput against Bresenham's method. | **Pixel Rasterization Engine:** Implement pixel-level coordinate plotting via `GL_POINTS`; generate combat projectile trajectory rays and hitspark visual effects. |
| **Week 3** | **Phase 1: Foundations** | **Implement Practical No. 02 (Part B) / Practical No. 03:** Bresenham's Circle drawing algorithm using 8-way circular symmetry. | Implement the Midpoint Circle drawing algorithm / Animate expanding concentric rings for impact shockwaves upon heavy combat collisions. | **Circular HUD & Energy VFX:** Build radial Super/Ultra meter gauges that fill dynamically; render spherical Hadoken energy plasma orbs on the combat stage. |
| **Week 4** | **Phase 1: Foundations** | **Implement Practical No. 03 / Practical No. 04:** Fill complex multi-sided polygons using the manual Scan-Line Polygon Area Fill algorithm with Edge Table (ET) and Active Edge Table (AET). | Implement parity-based edge intersection sorting logic; compare with boundary fill, flood fill, and seed fill algorithms. | **Polygon Area Shading:** Apply color filling algorithms into project: render slanted futuristic health bar interiors, energy barrier shields, and dynamic combat hitbox status colors. |
| **Week 5** | **Phase 2: Math & Curves** | **Implement Practical No. 04 / Practical No. 05:** Draw a 3D color cube with distinct face colors and spin it continuously using OpenGL transformation matrices (`glRotatef`, `glTranslatef`, `glScalef`). | Create and rotate a 3D multi-point Ninja shuriken star about the origin and about an arbitrary fixed point in 3D spatial view domains. | **3D Affine Transformations:** Master 2D/3D transformation matrices through project implementation: render the rotating Stage Core Power Cell / Trophy on the arena floor and spinning projectile weapons. |
| **Week 6** | **Phase 2: Math & Curves** | **Implement Practical No. 05 / Practical No. 06:** Clip lines dynamically using the Cohen-Sutherland 2D Line Clipping algorithm with 4-bit region outcodes ($\text{Top}, \text{Bottom}, \text{Right}, \text{Left}$). | Develop a program to animate arena drapery flags and projectile curved trajectories using the Bezier Curve algorithm. | **Viewport Boundary Clipping:** Learn window-to-viewport coordinate mapping and apply Cohen-Sutherland line clipping to restrict laser beams and trajectory lines within the visible combat zone $[280, 160, 1000, 520]$. |
| **Week 7** | **Phase 2: Math & Curves** | **Implement Practical No. 06 / Practical No. 07:** Create and bind textures (checkerboard pattern, stone bricks, gothic wood) using 2D texture mapping (`glTexImage2D`, `glTexCoord2f`). | Develop a program to apply textures to 3D cubes and cylindrical arena pillars with multi-source OpenGL lighting (`GL_LIGHT0`, `GL_LIGHT1`). | **Texture Mapping & Atmosphere:** Integrate the Fighting Game Project with texture mapping, atmospheric lighting, and color effects (Victorian Gothic Mansion & Martial Arts Dojo stages). |
| **Week 8** | **Phase 3: Integrated Project** | Set up unified project repository architecture, modular headers, and automated master build system (`build.bat`). | Configure compiler optimization flags (`-O2`, `-std=c++17`, `-lopengl32`, `-lglu32`, `-lgdi32`, `-lwinmm`) and verify zero-warning compilation. | **Architecture Integration:** Initialize master game window, orthographic coordinate projection (`glOrtho`), camera coordinate system, and primary 60 FPS game loop (`GameMatch.cpp`). |
| **Week 9** | **Phase 3: Integrated Project** | Build core combat logical updates, dual-player keyboard state management, and real-time user interactive inputs. | Implement dual fighter input mapping (P1: WASD + F,G,H,R / P2: Arrow keys + J,K,L,U), input buffering, and strike detection. | **State Logic & Physics:** Implement keyboard handlers, baseline physics (gravity, jumps, crouches, dashes), and finite state machine (IDLE, WALK, JUMP, ATTACK, HIT, BLOCK). |
| **Week 10** | **Phase 3: Integrated Project** | Apply transformations, scaling, and textures to all project visual assets and combatants. | Integrate multi-source lighting (spotlight, ambient, point light) and live toggle keys (`[F6]` lighting, `[F7]` textures, `[F8]` stage switch). | **Asset Pipeline Synthesis:** Integrate your practical learning (3D matrices, scanline health bars, Cohen-Sutherland clipped laser beams, texture mapping) directly into active gameplay assets. |
| **Week 11** | **Phase 3: Integrated Project** | System testing, collision clipping checks, and GUI optimization across both native engine and Java launchers. | Validate AABB hitbox vs. hurtbox collision detection (`[F1]` debug mode) and timer countdown synchronization. | **Quality Assurance & Cloud Sync:** Fix viewport/ratio bugs, eliminate frame drops, optimize frame rate to rock-solid 60 FPS, polish HUD neon colors, and integrate Java Swing Dual Auth & Supabase Cloud Telemetry. |
| **Week 12** | **Phase 3: Integrated Project** | Final code refactoring, academic code review, and project delivery packaging. | Package automated 1-click batch launchers (`run_game.bat`, `run_dsa.bat`, `run_gui.bat`, `build.bat`) and clean build artifacts. | **Final Delivery:** Complete comprehensive academic documentation, write README.md, generate verification audit reports, and record a video demonstration of all 7 practicals running in-game. |

---

## 2. Phase-Wise Milestone Deliverables & Verification Criteria

```mermaid
flowchart TD
    subgraph P1["PHASE 1: FOUNDATIONS (Weeks 1–4)"]
        W1["Week 1: OpenGL Setup & Gouraud Primitives (Prac 01)"] --> W2["Week 2: Bresenham & DDA Line Rasterization (Prac 02)"]
        W2 --> W3["Week 3: Bresenham Circle & Radial Super Gauges (Prac 03)"]
        W3 --> W4["Week 4: Scan-Line Polygon Fill for Health Bars (Prac 04)"]
    end

    subgraph P2["PHASE 2: MATH & CURVES (Weeks 5–7)"]
        W4 --> W5["Week 5: 3D Transformation Matrices & Spinning Cube (Prac 05)"]
        W5 --> W6["Week 6: Cohen-Sutherland Viewport Boundary Clipping (Prac 06)"]
        W6 --> W7["Week 7: 2D Texture Space Mapping & Stage Lighting (Prac 07)"]
    end

    subgraph P3["PHASE 3: INTEGRATED PROJECT (Weeks 8–12)"]
        W7 --> W8["Week 8: Engine Architecture & Build Pipeline"]
        W8 --> W9["Week 9: Real-Time Dual-Player Input & Physics FSM"]
        W9 --> W10["Week 10: Full Practical Feature Synthesis & Hotkeys"]
        W10 --> W11["Week 11: Collision Testing, 60 FPS Lock & Supabase Auth"]
        W11 --> W12["Week 12: Final Academic Audit, Documentation & Package"]
    end
```

### Phase 1: Foundations (Weeks 1 to 4)
- **Goal:** Establish low-level graphics fundamentals, window contexts, and custom pixel rasterization algorithms.
- **Key Deliverables:**
  1. `OpenGL_Window.cpp`: Win32 native window context with double-buffering and 60 FPS high-precision timer (`QueryPerformanceCounter`).
  2. `CO1_Prac01_OpenGL_Gouraud_Renderer.cpp`: Primitive-assembled fighter components and smooth Gouraud-shaded health bar gradient rectangles.
  3. `CO3_Prac02_Bresenham_Line_Circle_VFX.hpp`: Custom Bresenham and DDA line plotters, integer-arithmetic circle renderers, and radial Super gauges.
  4. `CO3_Prac03_ScanLine_Polygon_HealthBar.hpp`: Global Edge Table (ET) and Active Edge Table (AET) rasterizer for dynamic slanted health bars.
- **Verification Command:**
  ```cmd
  run_game.bat
  ```
  *(Press `[F1]` to view primitive hitboxes, observe Gouraud health bar gradient, and trigger attacks to see Bresenham hitsparks and Hadoken plasma orbs).*

---

### Phase 2: Math, Transformations & Clipping (Weeks 5 to 7)
- **Goal:** Master affine transformation matrices, 2D boundary clipping, and hardware texture mapping with illumination.
- **Key Deliverables:**
  1. `CO2_Prac04_Transformation_Matrices_3DCube.hpp`: Standalone 3D rotating color cube rendered using `glPushMatrix`, `glRotatef`, `glTranslatef`, and `glScalef`.
  2. `CO5_Prac05_Cohen_Sutherland_Clipping.hpp`: 4-bit region outcode line clipper (`drawClippedBresenhamLine()`) restricting beams to arena limits $[280, 160, 1000, 520]$.
  3. `CO6_Prac06_Texture_Lighting_Color_Effects.hpp`: Procedural 32-bit RGBA texture maps bound to arena walls, Gothic windows, and decorative chandelier fixtures with two-source Phong/Gouraud lighting.
- **Verification Hotkeys in Game:**
  - `[F6]`: Cycle Lighting modes (Full Dynamic Spotlight + Ambient vs. Key Light vs. Flat Unlit).
  - `[F7]`: Cycle Textures (Procedural Texture Mapping vs. Untextured Gouraud Polygon Mesh).
  - `[F8]`: Switch Stage Environments (Victorian Gothic Mansion $\leftrightarrow$ Traditional Martial Arts Dojo).
  - `[M]` / `[F3]`: Shift between Practice Mode and Real Combat Fight.

---

### Phase 3: Integrated Project & Final Delivery (Weeks 8 to 12)
- **Goal:** Unify all computer graphics practicals with the companion academic subjects (DSA, COA, Java OOP), optimize performance, and prepare final documentation.
- **Key Deliverables:**
  1. `GameMatch.cpp` & `main.cpp`: Complete 60 FPS real-time fighting game engine orchestrating graphics, collision, input, and match rounds.
  2. `GameLauncherGUI.java`: Java Swing Dual-Player Local Authentication Portal with Supabase Cloud Database telemetry and Match History tracking.
  3. `dsa_practicals.exe` & `coa_practicals.exe`: Companion academic engines demonstrating 9 DSA practicals (with timed benchmarks) and 5 COA modules.
  4. `build.bat`: One-click master compilation script building all C++ binaries and Java bytecode suites.
  5. `ACADEMIC_TASK_VERIFICATION_REPORT.md` & `README.md`: Comprehensive academic audits and project run instructions.

---

## 3. Four-Course Academic Syllabus Integration Matrix

| Subject & Course Code | Practical Modules Implemented | How It Connects to Computer Graphics in Clash of Bytes |
| :--- | :--- | :--- |
| **1. Computer Graphics Lab (`2310218L`)** | Practicals 01 to 07 (Primitives, Bresenham, Circles, Scanline, 3D Matrices, Clipping, Textures) | Renders the primary real-time game world at 60 FPS, providing visual output for combatants, arenas, HUD, and VFX. |
| **2. Programming Lab DSA (`2310214L`)** | 9 Practicals + Timed Benchmarks (CO1–CO5) | Powers combat data structures: Dynamic Linked List Move Catalog, Circular Buff Queue, and $O(1)$ Hash Table lookups. |
| **3. Computer Organization & Architecture (`2310221L`)** | 4 Practicals + Task 4 Pipeline (CO1–CO4) | Simulates the 80386 ALU flags, executes native 64-bit assembly damage math, Booth's multiplication, and hardware string scans. |
| **4. Problem Solving Using Java OOP (`2310262L`)** | CO1–CO4 Suites + Swing GUI + Cloud DB | Provides the desktop launcher, 2-player local authentication portal, and Supabase cloud match history synchronization. |

---

## 4. Final Submission Checklist & Verification Sign-Off

- [x] **Practical 01:** OpenGL primitives (`GL_QUADS`, `GL_TRIANGLES`) and smooth Gouraud vertex shading verified.
- [x] **Practical 02:** Bresenham and DDA line drawing algorithms verified pixel-by-pixel for combat laser beams and sparks.
- [x] **Practical 03:** 8-way symmetry Bresenham and Midpoint circle drawing algorithms verified for radial meters and Hadoken orbs.
- [x] **Practical 04:** Scan-line polygon area fill algorithm with Edge Table (ET) and Active Edge Table (AET) verified for slanted HUD bars.
- [x] **Practical 05:** 3D geometric affine transformations (`glRotatef`, `glTranslatef`, `glScalef`) verified on spinning arena power cells.
- [x] **Practical 06:** Cohen-Sutherland 4-bit region outcode line clipping verified against arena combat zone boundaries.
- [x] **Practical 07:** 2D texture UV mapping and multi-source lighting verified across Gothic Mansion and Dojo environments.
- [x] **Build System:** Master `build.bat` executes with exit code 0; zero compiler warnings across GCC and OpenJDK.
- [x] **Deliverable Package:** Single verified ZIP deliverable generated at `C:\Users\Atharva\Downloads\clash_of_bytes_milestone1_task3_updated.zip`.
