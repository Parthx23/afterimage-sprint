# Afterimage — Orbit

[Play in a browser](https://parthx23.github.io/afterimage-sprint/)

Press Space or tap the playfield to change orbits. The ship flies clockwise. When the red cross appears, move to the other lane before the next gate. A safe crossing earns 10 points and gold adds 15. Three hits end the flight. The purple ring on a retry traces the lane choices of the previous flight.

Voyage visits three planets in 24 gates. Endless speeds up until you lose all three lives. Daily gives everyone the same UTC-seeded gold route for 16 gates. High scores stay on the device.

## How the hunter learns

A second-order Markov model keeps a pair of Laplace-smoothed counts for each of the four two-lane histories. The first two missing moves default to inner. At 47% of each approach, the hunter blocks the most probable lane, alternating on ties. Only after crossing does it update the counts with your actual choice. The HUD shows the current history and its observation counts without pseudocounts. Retry preserves the learned model. Selecting a mode or returning to the menu clears it.

The game uses vanilla JavaScript, Canvas 2D, Web Audio and localStorage. It runs offline without any model service. Open index.html next to orbit.js, or run python -m http.server in the checkout.

## Background

An earlier pre-event practice prototype explored adaptive pursuit in a maze. This sprint entry was written from an empty repo during the event, with new orbital gameplay, model, graphics and code. Built with Codex assistance.

[Watch the 90-second demo](./Orbit-90.mp4) with automated gameplay and synthesized narration.
