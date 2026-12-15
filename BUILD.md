# Prototype 0.1 build

This web prototype implements §9.1 of Yash Patil's *NookRumble — Business Research / SRS* (2026-11-28). The web form and its deviation from the specification's Unity recommendation are recorded in the README.

## Run and review

Serve this directory as static files, for example with `python3 -m http.server 8000`, and open `http://localhost:8000/` in a browser. On a phone, open the server's address on the same network. No build, installation, external assets, or network access by the game is required. Refresh the page to restart.

Hold the on-screen arrows: the left pair steers, and the right pair brakes/reverses and accelerates. Hold steering and a pedal together to turn. Arrow keys or WASD are secondary controls.

## §9.1 discharge

1. **One arena:** a single rectangular, bounded play space, drawn with a light border.
2. **One drivable car:** the mint car accelerates, brakes/reverses, and steers. Steering depends on movement, including reversed steering while backing up.
3. **Camera:** the view stays centered on the player's car as it moves.
4. **Touch controls:** independently held on-screen buttons support simultaneous steering and acceleration or reverse.
5. **Collision:** both cars bounce off the arena bounds and transfer momentum when they collide. Drive into a wall or the coral car to see the response.
6. **One simple opponent:** the coral car drives around a fixed sequence of waypoints.

Where §9.1 leaves details unspecified, the prototype uses a top-down view, a rectangular arena, simple momentum and circular collision shapes, and deterministic waypoint driving. It has no scoring, win condition, or additional game modes.
