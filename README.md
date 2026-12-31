# Weather Shower
A fun project.
A Chrome extension that showers snow, rain, chocolate or fire over the website you are viewing.

## Tech stack

| Part | Technology |
|---|---|
| Extension platform | Chrome Extension, Manifest V3 |
| Popup | HTML and CSS |
| Logic | Plain JavaScript |
| Animation | Canvas 2D API and `requestAnimationFrame` |
| Chrome APIs | `chrome.tabs`, `chrome.scripting` |

There is no framework, build step, server or external library.

## Files

- `manifest.json`: name, version, popup and permissions
- `popup.html`: the buttons, the amount slider and their styles
- `popup.js`: handles clicks and holds the animation function, `shower()`

## Install

1. Unzip the folder.
2. Open `chrome://extensions` and turn on **Developer mode**.
3. Click **Load unpacked** and select the folder that contains `manifest.json`.

## Use

Open a website, click the extension icon and pick an effect. **Stop** removes it. To apply a new amount, click the effect again.

## How it works

```mermaid
flowchart TD
  A[Click a button in the popup] --> B[Find the active tab]
  B --> C[Inject shower function into the page]
  C --> D[Remove any earlier effect]
  D --> E{Stop?}
  E -- Yes --> F[Done]
  E -- No --> G[Add a full-screen canvas]
  G --> H[Create particles]
  H --> I[Move and draw each frame]
  I --> I
```

## The logic

**1. Injection.** `popup.js` calls `chrome.scripting.executeScript` with the effect name and amount. The function runs inside the web page, so it cannot use variables from the popup.

**2. Overlay.** A canvas is fixed over the whole window with the highest `z-index`. `pointer-events: none` lets clicks and scrolling pass through to the page. It is resized with the window and scaled for sharp screens.

**3. Particles.** Each falling item is an object with a position (`x`, `y`), speed (`v`), size, angle and spin. They start at random points above the screen.

**4. Animation loop.** On every frame the canvas is cleared, each particle moves down by `speed × step`, and it is redrawn. `step` is based on the time since the last frame, so the speed is similar on 60 Hz and 120 Hz screens.

**5. Recycling.** A particle that leaves the bottom is reset to the top. The number of particles stays constant.

**6. Cleanup.** `window.__showerStop` cancels the loop, removes the resize listener and deletes the canvas.

## Effects

| Effect | Drawing | Speed (pixels per 60 Hz frame) |
|---|---|---|
| Snow | White circles with a soft shadow, swaying sideways | 0.5 to 2 |
| Rain | Thin blue lines | 10 to 18 |
| Chocolate | Spinning two-tone squares | 2 to 5 |
| Fire | Flickering radial gradients stretched into flames | 3 to 7 |

## Permissions

- `activeTab`: temporary access to the current tab, only after you click the extension
- `scripting`: allows the animation to be injected

The code collects and sends no data.

## Limitations

- It does not run on `chrome://` pages or the Chrome Web Store.
- Reloading or leaving the page ends the effect.
- A high amount may slow down weaker computers, especially with snow or fire.

## Add a new effect

1. Add a button in `popup.html` with `data-fx="hearts"`, and a background color for it.
2. Add `hearts: [2, 4]` to `speeds` in `popup.js`.
3. Add a `hearts(p)` drawing function to `draw`.
