# The Unintuitive Optimum

Two identical cars drive the same fictional circuit. One follows the shortest line, the other the fastest line found by an optimiser. Both laps are computed in the browser.

## Run it

Requires Node 20 or later.

```
npm install
npm run dev        # development
npm test           # physics, boundary, timing, optimiser and API route tests
npm run build      # type check and production build into dist/
npm start          # serve dist/ and the API route on http://localhost:3000
```

## Environment variables

Copy `.env.example` to `.env`. Everything works without a key: "Explain the Result" then writes its text from the simulation data and labels it as simulation analysis.

- `COHERE_API_KEY`: enables the language model explanation through `POST /api/explain`. It never reaches the browser.
- `COHERE_MODEL`: optional model name.

`npm run dev` reads `.env`. For the production server use `node --env-file=.env server/index.mjs`, or set the variable on your host.

## Deploy

- **Vercel**: import the project and keep the Vite defaults. `api/explain.mjs` becomes the serverless route. Add `COHERE_API_KEY` in the project settings if you want it.
- **Any Node host**: run `npm install && npm run build`, then `npm start`. `PORT` is respected.
- **Static host**: upload `dist/`. The explanation uses the simulation analysis.
- **One file**: `npx vite build --mode single` writes a self-contained `dist-single/index.html`.

The route has a small rate limit per server process. Put your host's own limits in front of it before publicising a deployment that uses your key.

## Physics

Each car is a point mass in SI units (`src/engine/physics.ts`).

- Grip: `a_grip = mu (g + c v^2)`, where `c` is a small downforce term shared by both cars.
- Cornering: `v^2 = mu g / (k - mu c)` for curvature `k`. With no downforce this is `v = sqrt(mu g r)`.
- Friction circle: `a_lat^2 + a_long^2 <= a_grip^2`. The engine is limited by peak acceleration and by power, and drag grows with `v^2`.
- Speed profile: cap at cornering speed, then a backward pass for braking and a forward pass for acceleration, each with a Heun correction. Both cars start from rest.
- Time: the sum of `2 ds / (v_i + v_i+1)`, which is exact for constant acceleration in each step.

## Optimisation

A line is a lateral offset from the centreline, held as a cubic B-spline with 169 control points (`src/engine/trajectory.ts`). Penalties keep the full body inside the track and the radius above the steering limit.

Both objectives use the same multi-scale pattern search, a form of coordinate descent (`src/engine/optimise.ts`). It moves a smooth bump of control points and keeps the change only if the objective falls.

- Shortest distance minimises `L = integral ds`, starting from the centreline.
- Minimum time minimises `T = integral ds / v(s)`. Sixteen random lines compete, and the slower half is dropped at iterations 6, 14, 26 and 42.

Seeds are fixed, so the same conditions give the same result. "Watch the Search" replays the recorded iterations of that run. Results are the best lines found, with no proof of global optimality. Other seeds tested land within 0.05 s.

## Limits

This is a simplified model, without the accuracy of a professional simulator. There is no weight transfer, suspension, tyre temperature or wear, gears, or steering delay. The main map draws the track 1.8 times wider than scale (2.8 in the search view); the close view is at true scale.

## Hero car

The car is an original, unbranded model built in code and rendered with Blender Cycles. To render it again: `pip install bpy`, then `python assets-src/car.py hero hero.png .85 72`.

Fonts are Bodoni Moda, Instrument Sans and IBM Plex Mono, all under the SIL Open Font License.
