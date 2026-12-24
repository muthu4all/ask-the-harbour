# Round 1: Harbour operations seat

Simulated viewpoints: terminal operations (Ops), harbour master (HM), yard, inland logistics, drivers. All ranges are **typical, unverified**: general knowledge, not checked.

## 1. Real or toy: what we check first

We click one container. No weight, size, status, destination or next move, and we leave. Then we watch for something impossible, like a box pulled from the bottom of a stack.

| Mechanic | What must be right | Typical, unverified |
|---|---|---|
| Berth | Ship length plus clearance; depth against draught; ships cannot shuffle once tied up | 15 to 30 m between ships |
| Crane split | Cranes cannot cross and need a gap. The busiest crane sets the finish time | 2 to 4 on a mid-size ship, 5 to 8 on a large one |
| Crane rate | Gross rate, including hatch covers, waiting and shift change | 20 to 35 moves an hour |
| Yard address | Block, bay, row, tier. A 20 ft box cannot sit on a 40 ft one | Rubber-tyred crane blocks: 6 rows, 4 to 5 high |
| Yard fullness | Work slows well before 100% | Trouble starts at 70 to 80% |
| Rehandles | Boxes above must move first, using crane time | One random pick from a full 4-high stack: 1.5 on average (arithmetic) |
| Dwell | Imports, exports, transhipment and empties differ | 3 to 7 days for imports |
| Reefers | Limited plugged slots; time off power tracked | 5 to 15% of boxes |
| Dangerous goods | Segregation by class pair, not one "danger corner" | A few percent of boxes |
| Equipment | Shared pools; quay cranes starve without trucks | 4 to 8 trucks per quay crane |
| Gate | Appointments, no-shows, early arrivals, peaks | 30 to 90 minutes inside |
| Rail | Fixed departure; missing it costs a day, not an hour | No safe general range |
| Holds | A held box cannot leave, and still occupies its slot | No safe general range; user sets it |
| Marine | Tide window, pilot, tugs, one-way channel, under-keel margin | 1 to 3 tugs; margin about 10% of draught |
| Weather | Wind stops cranes by gust; fog stops the channel, not the yard | Crane stop at about 18 to 25 m/s |

**One test we will run.** Ship of 3,000 moves, five cranes at 27 an hour: 135 an hour, about 22 hours. Stop one crane for six hours. If work can be re-split perfectly, the ship loses about 1.2 hours. If that crane held the longest job and nobody can take over, up to six. Dividing total moves by cranes is a toy.

**A second test.** Over a long run, boxes in the yard = daily arrivals x average dwell. If not, the numbers are painted on.

## 2. The decisions people really take

**Daily:** (1) which ship berths where and when; (2) how many cranes, on which bays; (3) where each discharged box goes; (4) how to split trucks and yard cranes between ship, gate and rail; (5) how many truck slots to open each hour; (6) what to drop when something breaks.

**Yearly:** (7) build quay, buy cranes, stack higher or cut dwell; (8) the rail share.

**Best live demo: 6, then 7.** Six has a clock, a victim and a visible answer. Decision 3 is invisible, so show it as an X-ray: colour each box by how many are in its way.

HM dissents: much of the day's trouble is at sea. Show the queue and tide clock.

## 3. Scenarios that make a director lean forward

**A. The bad Tuesday.** A large ship arrives nine hours late on a falling tide, a quay crane fails, and 60 reefers are aboard with 40 free plugs. Wait, swap berths, or cut and run? Show three plans side by side with who loses under each.

**B. Wind at 14:00.** Four hours' notice: rush the ship or clear the gate?

**C. The gate jam.** Everyone books 08:00. Spread the appointments, watch the queue fall, then see which drivers now work nights.

**D. Ten years.** Demand grows at a rate the user sets. Compare new berth, higher stacks, more rail, shorter dwell. Cutting dwell from six days to five gives the same yard room for 20% more boxes (6 / 5 = 1.2), with no concrete. Say on screen too: this does nothing if the quay is the bottleneck.

**Before and after numbers to show:** ship hours at berth; ships waiting; gross crane rate; rehandles per box delivered; truck time inside, as median **and worst tenth**; yard fullness; reefer hours off plug; missed trains; diesel and electricity. For expansion: the year each part runs out, and cost per extra box (invented, labelled).

**Size of gain we would believe** (panel guess): rehandles down 10 to 25%, truck time down 10 to 30%, ship time down 3 to 10%. At 50%, we assume the "before" was made stupid on purpose.

## 4. Where optimisation claims are dishonest

- **Weak baseline.** "Before" is random stacking. Use a decent rule-based planner and publish its rules.
- **Perfect foresight.** The planner knows a crane will fail at 11:20. Give it only what a planner knew then.
- **One lucky run.** Run many futures, same random events for both plans. Show the range and how often the new plan **loses**.
- **Moved pain.** Ship time falls because trucks wait outside the gate, uncounted. Start the truck clock when it joins the road queue.
- **Clean data.** Real boxes are sometimes not where the system says. Add a location-error setting and show the gain shrink.
- **"Optimal".** Say "best of 400 plans tried in 3 seconds".

Every number opens to its formula. Permanent label: *invented harbour, not validated against any port*.

## 5. What people fear

**Drivers:** unpaid waiting, fines for delays the port caused, tracking beyond the gate.

**Crane operators:** a rate with their name on it, pressure to work near the wind limit, remote operation taking the job.

**Neighbours:** night trucks, alarms, light, dust, unexplained dangerous goods. "Optimised" often means "busier, later".

## 6. Where the hypothesis is weak

1. **Yes/no answers do not run a port.** A planner needs exact weight, position and class, now. "Yes, with proof" suits an inspector. You need two doors: **working data** shared under contract for the job, and **answers** for everyone else.
2. **"The owner" is a fiction for a container.** The line owns the box, a trader the goods, the terminal its position, customs the hold.
3. **"Never people" fails in the first hour.** One crane, one shift, one operator: the crane's twin is a person's record. Report by crane-shift group with a minimum size and delay. Ops objects that safety investigations need detail. Agreed, under the terms in motion 3.
4. **The balance test counts boxes, not contents.** The box is sealed. We expect most gaps to be late messages, not theft (guess). Show each gap with an age and likely cause.
5. **"Exact" is wrong.** Every item should show when it was last seen and how sure we are.

## 7. Features to add

- **Plan against actual**, with replay.
- **Override button** with a reason, scored later without naming anyone.
- **Who pays panel**: ship, truck, neighbour and worker costs for every plan.
- **Break-it mode**: visitors cause the failure.
- **Empties**: they fill yards and cause wasted truck trips.
- **Emergency view**: "What is burning, what is beside it, who needs to know?"
- **Pre-arrival release**: customs clearing before the ship docks, as a policy rehearsal.

Build one terminal deeply: about three berths, eight quay cranes, one gate, one rail track.

## 8. Motions for the whole panel

1. **No plan is shown without its losers.** Every result shows ship, truck, worker and neighbour effects, the range over many runs, and how often it loses to a published, competent baseline.
2. **Two doors, not one.** The framework separates working data shared under contract from answers given to outsiders, and names who may answer for each fact.
3. **No individual performance scoring.** Data that points to one worker is grouped and delayed by default, opened only for safety with a reason, a second signature and notice.
