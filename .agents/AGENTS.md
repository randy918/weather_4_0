# Workspace Rules - Doppler Radar Presentation

When displaying RainViewer Doppler radar data in this workspace, follow these constraints:

1. **Separated Stacking Contexts (HUD style)**:
   - Apply `mix-blend-mode: lighten;` directly to the parent circular container (e.g. `#weather-desc-image.radar-mode`), keeping its background transparent (`background-color: transparent; background-image: none; animation: none;`). This blends the radar map features and echoes smoothly over the dark purple page background.
   - Separate the base map tiles (CartoDB dark matter) and RainViewer echoes into two elements: a static `.radar-map-bg` (at `z-index: 1`) and the animating `.radar-frame` (at `z-index: 2`), ensuring the base map roads and text remain perfectly sharp and crisp.

2. **Approved Clean Storm Core Isolation Filter**:
   - Apply the following SVG filter ONLY to the animating `.radar-frame` layer to isolate yellow, orange, red, and pink/violet storm cores and remove all ground clutter/noise, blue haze, and green halos:
     ```xml
     <filter id="remove-blue-haze" color-interpolation-filters="sRGB">
       <feColorMatrix type="matrix" values="
         1   0   0   0   0
         0   1   0   0   0
         0   0   1   0   0
         3.0 3.0 -5.0 1.0 -0.1
       "/>
       <feComponentTransfer>
         <feFuncA type="linear" slope="10" intercept="-4"/>
       </feComponentTransfer>
     </filter>
     ```

3. **No Dilation/Morphology**:
   - Avoid using `<feMorphology>` dilate/erode or other pixel-expanding filters on the radar layers, as they cause blocky, aliased, pixelated shapes and distort color channels (causing colors like white/pink to swallow red/yellow).

4. **Subtle Map Details**:
   - Set the `.radar-map-bg` opacity to a subtle level (e.g. `0.15`) so that base map county lines and labels remain perfectly sharp and readable, but are faint enough not to clutter the screen or distract from the storm cores.

5. **Smooth Sweep Line (iPad/Safari optimization)**:
   - Always animate the `.radar-sweep-line` rotation using CSS `@keyframes` rather than high-frequency JS timers (`requestAnimationFrame` or short `setInterval` intervals). This keeps animation on the GPU compositor thread and prevents WebKit from throttling the rotation to a freeze during idle periods.
   - Set a solid color background on the `.radar-sweep-line` (rather than a linear-gradient) to prevent subpixel antialiasing distortion or wobblying during WebKit rotation.
   - Synchronize the CSS animation inline in JS when initiating the loop by resetting it (e.g., toggling `style.animation = 'none'`, forcing offsetWidth reflow, and setting `style.animation = ...` with the correct duration).

6. **Preserve Radar Sizing, Zoom, and Offsets**:
   - Never alter the zoom constants (`RAINVIEWER_ZOOM_LEFT`, `RAINVIEWER_ZOOM_RIGHT`, `RADAR_ZOOM_LEFT`, `RADAR_ZOOM_RIGHT`) or circle coverage diameters (e.g., `RADAR_INNER_CIRCLE_DIAMETER`), as these are calibrated to ensure the coordinate ratios and maps line up perfectly.

7. **Mundane & Readable Coding Style**:
   - Keep JS, CSS, and HTML simple, direct, and readable.
   - Avoid over-engineering, complex abstractions, or unnecessary hidden logic.
   - Use straightforward JS constants, CSS variables, and clean DOM manipulation that the user can easily read, tweak, and edit manually.
   - Never run `git commit` or modifying Git commands automatically; leave file changes uncommitted on disk for the user to review and commit on their timeline.

8. **Dual Desktop & Mobile Config Constants**:
   - Whenever creating or updating UI layout & typography parameters, ALWAYS provide explicit `_DESKTOP` and `_MOBILE` constant pairs (e.g. `FEATURE_WIDTH_DESKTOP`, `FEATURE_WIDTH_MOBILE`, `FEATURE_FONT_SIZE_DESKTOP`, `FEATURE_FONT_SIZE_MOBILE`).
   - This allows the user to easily read, tweak, and edit separate numbers for desktop and mobile right in the JS/CSS config section.

9. **Strong Preference for JS CSS Variables (JS-Driven Configuration)**:
   - To maximize readability, configuration simplicity, and dynamic responsiveness, ALWAYS define styling variables (such as layout dimensions, margins, paddings, colors, font sizes, transitions, and offsets) as editable JS constants at the top of JS functions/modules.
   - Inject these configurations into the DOM via `element.style.setProperty('--variable-name', value)` (or on `document.documentElement` for global scope).
   - In the stylesheet (`.css` / `.scss`), reference these configurations exclusively using `var(--variable-name)`. Avoid hardcoding specific layout, spacing, and color numbers in traditional CSS files so that all configurations remain centralized in JS.
   - Note: The abbreviation **jcv** or **JCV** strictly refers to "JS CSS Variables" or "JS-Driven Configuration" as defined in this rule.

10. **Commit Message Timestamps**:
   - When generating or proposing git commit messages in this workspace, always append a hyphen and the current local timestamp flush to the end of the commit summary (e.g. `-[YYYY-MM-DD HH:MM:SS]`).

11. **Abbreviation Rule - Opacity**:
   - Whenever the user uses the abbreviation "o", it means they are referring to "opacity".

12. **Directional Abbreviations Rule - N E W S / n e w s**:
   - Whenever the user uses "N", "E", "W", "S" or "n", "e", "w", "s" (or "NEWS" / "news"), they are casual abbreviations for cardinal directions:
     - `N` / `n` = "up" (top)
     - `E` / `e` = "right"
     - `W` / `w` = "left"
     - `S` / `s` = "down" (bottom)
   - Use this mapping whenever spatial positioning or direction is referenced and an x/y/z coordinate context is not called for.

13. **Passive Self-Documentation & Metadata Dating (`weather.js`, `sky_robot.py` & Primal Files)**:
   - Whenever modifying `src/js/weather.js`, `sky_robot.py`, or any other primal file with a top-of-file `Last Updated` / `Changelog` header, ALWAYS update the timestamp to the current minute (`YYYY-MM-DD HH:MM am/pm`) and prepend a concise changelog line at the top of the header.
   - Maintain passive self-documentation throughout the app (inline config comments, dated changelog headers, and clear log messages) so the user can immediately verify which version of a file is deployed on GoDaddy or locally just by inspecting the first few lines.


14. **Modular JS Layout (weather.js is now ONLY an entry point) & Context Hygiene**:
   - `src/js/weather.js` is no longer the app. It holds the `Version` / `Last Updated` / `Changelog` header and a list of `import './folder/file.js'` lines (startup order). The real code lives in ~100 small modules under `src/js/` (`config/`, `core/`, `forecast/`, `space-weather/`, `radar/`, `alerts/`, `clocks/`, `dials/`, `celestial/`, `orrery/`, `weather-cells/`, `ui/`, `weather/`, `app/`, `dev/`, ...).
   - Rule 13 still applies: when you edit ANY module under `src/js/`, update the `Last Updated` timestamp and prepend a changelog line in the **`weather.js` header** (that is where the user checks versions).
   - `VERSION_NUMBER` / `VERSION_DATE` live in `src/js/config/version.js` (rewritten by the passive-versioning plugin in `vite.config.js`). Do not move them.
   - **NEVER read a whole large file.** Before opening anything, find the right module with `grep`/search (names are descriptive), then read only the needed line range. Never `cat`/view a file over ~800 lines in full. Keep tool output short (use `cut -c1-160`, `head`, `-m`).
   - Keep every module small and single-purpose (target under ~1,500 lines; split a module if it grows past that). New config constants go in the matching `config/*-config.js` (or feature `*-config.js`) file with `_DESKTOP` / `_MOBILE` pairs (rules 8 & 9).
   - State that several modules must ASSIGN lives on the shared `state` object (`src/js/core/state.js`, used as `state.name`). A `let` imported from another module cannot be reassigned, so if a new cross-module variable is needed, put it on `state`.
   - Prefer many small, focused edits over giant rewrites, and avoid huge pasted outputs, so the conversation context stays small and fast. If a conversation gets long/heavy (many large reads or edits), tell the user to start a fresh one ("+" initiator) BEFORE it stalls.
