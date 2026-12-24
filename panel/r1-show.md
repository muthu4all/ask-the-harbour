# Round 1: Show and Story

One harbour, one storm, one box, one refusal. Performance and effort numbers below are guesses to test on an ordinary laptop.

## 1. Simulator, not toy

**Scale.** One unit is one metre. A forty-foot box is 12.19 x 2.44 x 2.59. Ladders, handrails and vans give the eye a ruler. Show no human figures: "never people" should be visible in the picture.

**Containers.** Instanced boxes, one batch per yard block so off-screen blocks are skipped. Do not draw boxes buried in a stack. Corrugation is a normal map, not geometry. Vary fading. Markings come from a texture atlas: invented line names, door bars, and codes with correct check digits, such as `ASKU 417032 7`.

**Light.** One sun, one 2048 shadow map fitted to the view and snapped to whole texels so edges do not crawl. Distant trucks get a soft dark patch. Ambient light comes from the sky (PMREM), rebuilt only when the sun has moved noticeably. AgX tone mapping, exposure set by time of day.

**Ambient occlusion.** Fake it. A small top-down texture stores stack height per slot; use it to darken aisles and lower box sides. Add a dark skirt where stacks, wheels and hulls touch down.

**Sea.** Avoid the stock mirror water; it draws the scene twice. Write one shader: two drifting normal maps, sky colour by viewing angle, sun glitter, a dark smear under hulls, foam at quay and waterline. Fade ripples with distance. Big waves shrink the ship.

**Sky and fog.** Match fog to the horizon colour, warmer towards the sun. Haze hides the model's edge.

**Night.** Not hundreds of lights. Paint every floodlight pool into one top-down lamp texture that ground, boxes and vehicles all sample. Bloom on lamps only.

**Motion.** Toys give themselves away here. Everything accelerates, cruises and brakes. A load on a 30-metre cable swings with a period of about 11 seconds. Trailers cut corners. Above about 20x speed, single lifts look like insects; show flow streaks and changing stacks instead.

**Camera.** Narrow view, 28 to 35 degrees. Eased moves, no endless orbit.

**Density.** Put tyre marks, slot numbers, drains and paint wear into the ground texture; add fences and bollards. Empty concrete looks amateur.

**Sound.** Off until clicked. Low hum, wind, a clunk delayed by distance.

**Budget.** Under 200 draw calls and one million visible triangles, pixel ratio capped at 1.5, frame rate at 60. Drop resolution automatically, slow down when idle, stop when hidden.

**Avoid:** bright primaries, lens flare, black shadows, hologram grids, identical trucks, flickering cables.

## 2. The opening and the tour

**First 20 seconds**, skippable from the first frame:

- **0 to 3:** Dawn, at water level. A hull fills half the frame. No logo, no loading bar.
- **3 to 8:** The camera rises over the rail; the whole yard appears.
- **8 to 12:** A crane lifts one red-lead box. Clunk. Its code appears.
- **12 to 16:** A line runs from the box through yard, gate and rail to a distant lit house.
- **16 to 20:** "Everything here can answer a question. Ask." Buttons: *Two-minute tour*, *Take the controls*. Label: "Invented harbour, invented data".

**Two-minute tour**

1. **0:00 Where is it?** Click the box: medicine, must stay cold. Its history unrolls.
2. **0:15 Does it balance?** One box is missing from the count. It is in the wrong slot. "A gap is a reason to ask, not a verdict."
3. **0:35 What is coming?** Drag time forward 18 hours. A storm delays a ship, a block overfills, the gate queue reaches the public road.
4. **1:00 What can we do?** The planner offers three plans. Compare two. The best one makes something worse, and says so.
5. **1:25 What if the rule changes?** Rehearse a night-truck limit. See who pays for it.
6. **1:40 Who may ask?** An official asks if the box stayed cold: "Yes", with proof. Then asks for the driver's name: **refused, and recorded.**
7. **1:52 What else?** Pull back along the road to the house.

Beat 6 is the one buyers will repeat to their boss.

## 3. The screens

The harbour gets at least three quarters of the window.

**Always visible:** a top strip with clock, speed, *Live simulation* or *Rehearsal*, and the invented-data note; a question bar; a bottom timeline; a narrow layer rail. One drawer opens on the right, never two. Six numbers at most, each clickable to show its working.

**Timeline.** Past is solid ink; future is dashed with a widening band. Ships, storm and rule changes are marks on it. Snapshots make scrubbing instant.

**Compare.** Same camera, same moment. By default, outline only what differs and list how the six numbers change. A draggable divider is optional.

**Follow a container.** The camera trails it; the drawer becomes a strip of places, handovers and temperature. Draw waiting to length: it is the story.

**X-ray.** The surface fades to chart paper; power, water, drains, data and rule zones appear as chart lines.

**Identity: "Working Chart".** Nautical charts, hull primer and quay paint, not science fiction.

| Role | Hex |
|---|---|
| Chart paper, panels | `#F3EFE4` |
| Land buff | `#E6D9B8` |
| Ink | `#14262E` |
| Magenta: rules, rehearsal | `#A12A68` |
| Red lead: trouble, hero box | `#B23F26` |
| Tarpaulin green: cleared | `#1F6A5C` |
| Deep water: selection | `#2C6487` |
| Quay yellow: machines | `#F2B632` |

Ink, magenta, red, green and blue all measure about 5:1 contrast or better on the paper colour; yellow is never text on paper. Pair colour with a word. Type: Barlow Condensed for headings, like stencilled steel; B612, drawn for cockpit screens, for text and numbers.

Rehearsal puts a magenta hatched border round the window.

## 4. House, shop, vehicle, factory

Do not build four more simulators. Follow the box out of the gate. Each stop is a small cutaway on the same paper plinth, with the same four headings (things, flows, rules, questions), one working question and one refusal.

- **Vehicle:** "Within its weight limit?" Yes. "Where was it on Sunday?" Refused.
- **Shop:** "Does stock balance?" A gap, with three innocent explanations.
- **Factory:** Move one slider; watch product, by-product, stock and loss rebalance.
- **House:** "Can it take a car charger?" Wiring, water and drains in x-ray.

A minute each, harbour paused. Spend about 85% of the effort on the harbour. The sameness of the panels *is* the argument for the framework.

## 5. The book

**Running story.** A fictional harbour has 36 hours before a storm. Ines, the duty planner, must get one cold box to a small town. Each chapter opens with a page of her night, then explains one idea. At the climax a decent official, for a good reason, asks for everything. The harbour says no, and still helps.

1. The box nobody could find
2. A photograph is not a twin
3. Your house, answered
4. Things, flows, rules, questions
5. The balance test
6. The harbour at night
7. Vehicles, shops and factories
8. Ask, do not take: privacy
9. Never people: the red line
10. Rehearsing tomorrow
11. What AI sees, and where it fools itself
12. When twins are wrong, stolen or abused
13. How a government starts: one service, one year
14. The storm, and the morning after

**Analogies.** A doorman who checks your age without keeping your address. A bank statement that must add up. A flight simulator for policy.

**Pictures.** Simulator renders, chart-style cutaways, a double-page x-ray house, one box's journey along the foot of every page.

**Title.** *Ask the Harbour* is short and active, but alone it sounds like a novel and hides the house. Keep it only with a subtitle: ***Digital twins that answer questions and keep secrets***. *Answerable Twins* suits the framework, since "answerable" also means accountable. Our editor prefers *The House That Could Answer*.

## 6. Cut first, in order

1. Free-text chat that pretends to understand anything; offer good fixed questions.
2. Weather beyond dawn, day, night and storm.
3. Mirror reflections and screen-space effects.
4. Free-form port building; offer three expansion options.
5. Shop and factory models, down to illustrated panels.
6. 3D on phones; show the filmed tour.

Never cut the refusal, the balance test, believable crane motion or the invented-data label.

## 7. Motions

1. **The refusal is the centrepiece.** The tour must show a question refused and recorded.
2. **One harbour, four exhibits.** No other twin gets its own simulation until the harbour runs smoothly on an ordinary laptop and a stranger understands it in two minutes.
3. **Working Chart is the single identity** for simulator, book and site. Magenta means rule or rehearsal, nothing else.
