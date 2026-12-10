# Neonstadt world format

The editable world description is `source/world.json`. Its current schema is version `1`.

- `bounds`: maximum absolute city coordinate.
- `roadSpacing`: distance between the north/south and east/west road corridors.
- `roadWidth`: street width.
- `spawn`: player start coordinates and initial heading.
- `districts`: named city areas and their center points.
- `hotspots`: race events. Each hotspot has a unique `id`, title, subtitle, district, world coordinates, chapter requirement, event type and display color.
- `pickups`: bottle/can collectible spawn positions.
- `sponsorLocations`: configurable in-world placements (`vending`, `billboard`, `storefront`, `product-display`, and `vehicle-branding`). Vehicle branding uses indices `0–5` for the six moving scooters and `6–9` for the four moving cars; labels are rendered on both sides. All sponsor IDs and vehicle targets must be unique, and vehicle/building/shop references must remain in range.
- `skyAd`: optional low-poly Zeppelin placement with configurable label, color, altitude, route depth and speed.

Coordinates use Three.js world space: positive X is east, positive Z is south, and the scooter initially faces negative Z. Hotspots link to existing story chapters. The chapter requirement is checked against the local save's unlocked chapter number.

The procedural renderer in `source/city-world.js` creates the roads, buildings, emissive windows, street furniture and hotspot markers from this data. It uses generated geometry and materials; it does not contain copied Need for Speed maps or game assets.

Keep points on the road network and within the configured bounds. Buildings and road collisions are generated from the same road grid; if you change the grid layout substantially, update the collision logic and add tests.
