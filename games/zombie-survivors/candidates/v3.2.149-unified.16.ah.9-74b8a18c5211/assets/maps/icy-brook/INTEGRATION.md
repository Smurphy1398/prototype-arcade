# Adopting Icy Brook

The standalone build runs on its own. Its map ID is `icy-brook`. Source coordinates are metres with Y up, positive X east and positive Z south. The scene and simulation share the same support-height function. The county has twelve buildings, three creek crossings and a separate set of operated doors.

## Start with the scene

Keep `src` alongside `art/models` and serve them from the same local origin. Use the host’s Three.js r128 instance. The mount accepts a model URL resolver when assets live elsewhere. The default resolves GLBs relative to the map source.

```js
import { mountCounty, mapLayout, mapSurface } from './icy-brook/src/county.mjs';

const layout = mapLayout();
const county = await mountCounty(THREE, hostScene, {
  modelURL: id => new URL('./icy-brook/art/models/' + id + '.glb', import.meta.url).href,
  sky: false
});

const heightAtSpawn = mapSurface.groundY(layout.spawn.x, layout.spawn.z);
const openDoors = new Set();
county.update(playerX, playerZ, forwardX, forwardZ, openDoors, frameSeconds);

// On map exit, after removing host-owned colliders and gameplay records.
county.dispose();
```

`hostScene`, the player coordinates and the forward vector come from the receiving runtime. Pass a unit horizontal forward vector in world coordinates. Use a parent with an identity world transform. The mount adds one scene root. It owns the geometry, model textures, signs, vegetation and door visuals attached to that root. The playable prototype uses this same mount. The host retains its camera, lights, fog, renderer, AI, collision and inventory. Set `sky: true` to include the county’s sky and distant terrain. With `sky: false`, the host supplies its own backdrop.

## Register the play space

1. Select the map explicitly before the normal world build. The AD6 read-only reference is commit `89530722d17a917a6b7e98484ab60e727df8539b`, version `v3.2.128-astra-ad.6`, fingerprint `fr-efad65c3a723`. Its `v2.0-ec/src/world.js` defines `buildMap()`. Its `s84-terrain.js` infers District when Mall and Prison are inactive. Add an explicit fourth-map condition in the receiving candidate so District scenery and terrain hooks cannot claim Icy Brook.
2. Feed the two distinct height samplers to the appropriate host systems. `mapSurface.terrainY(x,z)` is the snow and channel bed. `mapSurface.groundY(x,z)` includes the decks and ramps. Use the latter for feet, pickups and navigation support. `isWeakIce(x,z)` marks blocked walking cells. The marked Lampwick crossing permits travel on the ice. Apply the water restriction to locomotion separately from visibility.
3. Request fresh records from `mapLayout()`. Each static blocker has X/Z center, width, depth, base height and collision height. The twelve buildings include the seasonal Frost Sugarhouse. Each front or rear door has a separate stable ID, its owning building, hinge X, orientation, width and height. The wall records include the axis and absolute window apertures. The standalone planner keeps walls solid for feet. Its sight query can see through the clear parts of a pane, while intact glazing stops projectiles. Keep gate blockers and animated gate state synchronized. The north doors open from the opposite hinge orientation. A host rebuild must remove its registrations from the previous map.
4. Give the existing director the spawn candidates in `infectedSpawns`. Query the active support, occupancy and distance before spawning. Supply the doors, rails, furnishing footprints and ice restrictions to the host planner. AD6’s `s78-district-nav.js` calls the budgeted `s71l02_cachedSearch` and uses live actor support and traversal state. Run the representative routes under the actual host planner after registration.
5. Bind contextual interactions, including the lodge wall chart, and cache records and their named building IDs to the active inventory and interaction systems. The generator fuel and relay fuse are quest flags. Reuse host weapon and medical inventory rules. The standalone combat model, relief lanterns, timed searches, procedural music and dispatch mission are available as readable demonstrations in `survival.mjs`, `sound.mjs` and `place.mjs`.
6. The exact imported environmental models, release versions, bounds and SHA-256 values are in `art/model-sources.json`. Models use GLB 2 with embedded data. The estate has both painted body and textured windshield primitives. The model loader retains each group. The Bluebird apron uses four wheel contacts. The Three.js runtime license is in `vendor/THREE-LICENSE.txt`.

## Exercise a receiving candidate

Enter and leave the lodge, diner and cabin through opposite doors. Follow one infected across County Road into a home and another from Sawyer Wood across the timber footbridge onto Signal Ridge. Check thin ice, the usable ford, timed scavenging under pressure, closed-door pursuit and the complete radio rescue. Repeat with the host’s normal director, weapons and inventory. Switch from Icy Brook to District, Mall and Prison and back, checking bounds, heights, collision, spawn ownership, music, visual teardown and saved-map identity.

The receiver fixture mounts and disposes the county against the shipped r128 runtime. Dynamic dispatch lamps and radio audio live in the standalone presentation. The receiving game may reuse their state mapping in `dispatch.mjs` and `sound.mjs`. The standalone evidence measures its own players and infected. AD6 host registration, native AD6 pursuit and cumulative cross-map performance remain integration work.