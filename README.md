# Lunch Rush

A three-lane endless runner. Pip, a red panda courier, sprints through a seaside tram town with hungry gulls behind him, then on through a tunnel to the next map.

**Controls:** arrow keys or WASD (Space also jumps), or swipe on a phone. P pauses, M mutes.

**Maps:** Seaside Town, Red Canyon, Lantern Market and Snow Peak. Each lasts 600 m and ends in a tunnel; pick where to start on the title screen.

**Rush:** coins, deliveries and close calls fill the bar. When it is full, Pip smashes through everything for seven seconds.

## Run it

It is a plain static site with no build step. Open `index.html`, or serve the folder:

    npx serve .

The page loads three.js from jsDelivr and its fonts from Google Fonts, so it needs an internet connection.

## What is where

- `index.html`: page, menus and styles
- `game.js`: the game
- `audio.js`: music and sound effects, synthesised in the browser
- `assets.js`: the Blender models and animations, as an embedded GLB
- `blender/lunch-rush.blend`: every model, the rig and seven animations (Blender 5.3)
- `blender/*.py`: the scripts that build the models; `python build.py` needs the `bpy` package and exports to `/tmp/out`
