# Meridian Tower asset register

The game embeds the following Astra C models from immutable releases. The selected GLBs are present under `assets/c-v*/`. Their catalog entries include source hashes, triangle counts, bounds and placement metadata. The standalone loader batches matching mesh primitives and materials by floor. Local walls, props, stairs, material finishes, poster illustrations, exterior, NPC rigs and the rescue craft belong to the map source.

| Release | Models in the playable map | Placement |
| --- | --- | --- |
| 0.1.0 | alder-directory, ward-cot, feeder-switchgear, club-armchair | Public directory on G, cots on 06, electrical rooms and hospitality seating. |
| 0.2.0 | alder-bell-cart, dispatch-desk, service-crt, linen-lamp, reeded-credenza, channel-suite-bed, enamel-range | Lobby, hotel reception, newspaper and signal offices, guest bedrooms, kitchens and residences. |
| 0.2.0 | doublecut-guitar, tremont-combo | Rehearsal corner beside the piano on 17. |
| 0.3.0 | district-estate, brass-reception, hotel-key-case, circulation-pump | Motor Court and street vehicles, Hotel Aureole concierge desk and keys, Central Plant pumps. |
| 0.5.0 | northline-stepvan, evac-chair, alder-fanlight | Walk-in receiving van on B1, folded stair evacuation chair on 06 and lift-door lintels on G, 09 and 17. |
| 0.6.0 | borough-gondola, pantry-stock, open-dairy-case, creamery-crate | Inside the two-door Evening Edition store on M. The till is a scavenging station. |
| 0.7.0 | crown-conference-table, alder-task-chair, carousel-projector | Two conference table sections, eleven chairs and a tabletop projector on 16. An empty place on the east side lets the player operate the slide carousel. |

The replacement estate from 0.3.0 is selected for the game. The original version remains in source history. Environmental releases outside the table are available separately from Astra C. This map makes no runtime request to another assignment or an external asset server.

The original generated harbor panorama, lobby mural, four-finish atlas and four illustrated prints are preserved under `assets/original/`. Their compressed counterparts are embedded in each standalone HTML build. The floor-level murals, slide plates, directory and documents also use procedural Canvas textures. Audio provenance and licenses are in `assets/audio/`. The short piano coda, rotor mix and annunciator tones are synthesized locally.

## Native S89 refuge rooms

The High-Rise loader reads three additional Astra C models from the game's `assets/astra-c/models/` directory. A depot valise sits in the G security booth and another beside the trunk on 17. On 06 the county response case rests 0.90 m above the floor on the ward dressing cart. The loaded trolley has a single search volume. The west walls of the security booth and transfer ward carry the [evacuation supply register](meridian-refuge-register.svg).

### Staff routes and rooftop rescue

The press office, assembly kitchen, baggage room, dining pantry and clock shop have walk-through staff passages. Floor 12 has a west service door to the visiting nurse’s supplies. The penthouse salon opens toward freight. The floor 06 freight escort case supplies the return from the auxiliary cell.

On 06, the projecting TRANSFER EXIT sign faces the cell. A double floor stripe turns through a 3.20 m permanent opening in the east end of the rear dispensary wall and ends at the Stair B vestibule door. That door opens with E for the climb to 07. The west dispensary door still leads back toward freight.

The scenario uses the host helicopter at a 105 m hover. Its existing cable ends 0.25 m above the 95 m roof. The radio handset sits beside the boarding point. The landing lamps change from amber to green when the aircraft reaches its hover.

### B2 plant cross-aisle

Pressure receivers 2A and 2B share the former east boiler bay. Their plinths leave 3.40 m clear at the crossing. From the black-start panel, the green-and-cream floor stripe leads between them, follows the west side of the Stair B rail and reaches the west door of freight. The outer aisle also passes around the low end of the stair and rejoins the stripe beyond the rail.

The green-cross first-response cabinet is at floor coordinates `(-1.30, -12.65)` in X/Z order. From `(-1.30, -11.40)`, look down at the cabinet at Y=0.60 and hold E to search. Take All grants one medical spray and twelve light rounds. The cabinet uses the original B2 medical container.

Run `node v2.0-ec/tests/astra-b-highrise-survival.test.cjs` for the CPU regression covering these routes, finite inventory grants, height-sensitive interactions and the host aircraft. The fixture uses simulated input, audio and UI devices.
