# Answerable Twins
> Version 1.0, December 2026. An open framework for digital twins that answer questions without giving people away.

An **answerable twin** is a working record of one real thing, such as a house, a shop, a lorry, a factory or a harbour. It is kept up to date, it knows how far each fact can be trusted, and other people can ask it questions. They get an answer and a receipt. They do not get the record.

The word *answerable* has two meanings, and this framework needs both. The twin can answer. And whoever asks can be held to account for asking.

This page is the full text. The words **must**, **should** and **may** are used in the strict sense: *must* is a condition of using the name, *should* needs a written reason if you do otherwise, and *may* is a free choice. The data format, the checker and all the examples are published with it, and the checker is [further down this page](#try).

## What it claims, and what it does not {#claims}

It claims that answers can be traced: who said it, how they know, how old it is, which rule was used, and who asked.

It does **not** claim that answers are true. A signature proves who said something. It cannot prove that the meter was not bypassed. Every part of this framework that looks like bureaucracy is there because of that one sentence.

It does not claim to solve privacy. It makes prying harder, rarer and visible. A determined government with a bad law can still do harm, and the text says where.

It is not a new standard for shapes, sensors or messages. Buildings, factories and ports already have good ones. It is a thin layer that sits on top: *one small contract for asking, the same for a house and a harbour*.

## Five kinds of record {#records}

| Record | What it holds | In a house | In a harbour |
|---|---|---|---|
| **Thing** | A name that never changes, what it is part of, what it is connected to | the drain | berth 2 |
| **Fact** | One statement about one thing, with its luggage | the drain runs clear, seen Monday | 28.7 tonnes, weighed at 02:31 |
| **Flow** | Something that moved, seen from both ends | water, out | a box, ship to yard |
| **Rule** | The law's words, the calculation beside them, and test cases | highest load under the limit | cranes stop at 18 m/s |
| **Question** | What may be asked, by whom, why, and until when | is the load within its limit? | did this box stay cold? |

### What every fact carries

- **Two clocks.** When it was seen, and when we were told.
- **A unit and a doubt.** The doubt is one standard error, in the same unit. "20 tonnes" with no doubt is not a fact.
- **How we know**, in words, and then a **grade**.
- **A best-before date.** The area of a wall is good for years. The position of a crane is good for seconds.
- **One named party who may answer for it.**

A fact is never rubbed out. A correction is a new fact that points at the old one. *Unknown* is an allowed value, and a better one than a guess.

### Grades

| Grade | Meaning |
|---|---|
| **A** | A sealed device, and somebody independent has checked it |
| **B** | Confirmed by a certified third party |
| **C** | The owner's own device |
| **D** | The owner's word |

An answer **must** take the grade of its weakest important input. Words come first and the letter second. A low grade **must never** be treated as suspicion: a sealed meter costs money, and poor people are not liars.

### Handovers and balances

What was here, plus what came in, less what went out, should be what is here now. The gap has to be compared with the doubt of everything that was measured.

That test has a hole in it. Somebody who hides the same amount on both sides balances perfectly. So:

- Every important flow **should** be measured at both ends: *my "out" must equal your "in"*, within the doubt of both scales.
- If one owner controls both ends, that **must** be shown beside the match.
- A balance **should** use at least one outside record, such as the supplier's.
- Gaps **should** also be added up over the year, because a little hidden every month leaves a trail in one direction.
- A gap is a reason to look. It is **never** a verdict.

## Two doors {#doors}

**The working door** is for people doing the job. A crane planner needs the exact weight and place of every box, now. Yes and no would sink the harbour. So the working door gives data, and it **must** name every recipient, carry only the fields that the job needs, close when the job ends, forbid any other use, and write every use in the log.

**The asking door** is for everybody else: departments, neighbours, insurers, buyers, journalists, ministers. It gives answers. The rest of this page is mostly about this door.

A government **must not** buy through the working door what it may not ask for at the asking door.

## Asking {#asking}

The gateway checks six things before anything is answered.

1. Is the question on the public register?
2. May this office ask it?
3. Is it for a registered purpose?
4. Would the answer describe a person?
5. Has this office asked too many different questions today?
6. Does it need written authority from somebody else?

Then it answers or refuses. Either way there is a receipt, and either way there is a line in the log. A refusal **must** give its reason and say what may be asked instead.

### The register

Every question has a public entry: its exact words, a version, who may ask, for what purpose, on what legal basis, **who approved it**, the day it ends, and what may happen after an answer. Only two things may happen after an answer: *nothing*, or *a person looks*. There is no third box to tick.

Whoever asks a question **must not** be the one who approved it.

### Three steps of authority

| Step | What you get | What it needs |
|---|---|---|
| **1. Answer** | A sentence, a grade, an age and a receipt | The public register |
| **2. Sealed extract** | Named records, for one case, for a limited time | Written authority from another office. For a home, a judge |
| **3. Inspection** | A person at the gate | The powers that the law already gives |

**Break glass** stands beside the ladder and not on it. It is for danger to life. It opens one page that was agreed before the emergency: where to shut off gas and power, what dangerous stock is there, the exits, the headcount and the gathering point. Never names. It shuts itself, and somebody from another office **must** review every use.

### Fair counting

Many small questions can rebuild a hidden record. "Was it above 5? Above 4? Above 3?" So different questions are counted for each office and each purpose. Three rules stop the counter from becoming a weapon:

- asking the *same* question again is free;
- danger to life is never counted, so nobody can silence the twin on the night of a leak;
- each purpose has its own count, so one department cannot use up another's.

A second limit belongs above any single twin: how many twins one office may ask in a day. One polite question put to ten million homes breaks no limit in any of them. The operator of the gateway and the independent body **must** watch that number, because no single twin can see it.

### Telling people

People who are asked about **must** be told, in plain words, who asked and what was said. At once is the rule. Notice **may** be delayed for one named place, with approval from another office, until an end date that the software enforces by itself. The number of delays **must** be published every year. Pretending that there are no secret questions would be the only dishonest answer.

## The sixteen protections {#protections}

The opposition on the panel wrote these. Several were changed by the other seats, and the changes are shown, because the reasons are useful.

### Nine that software can enforce

**S1. No free questions.** Only questions on a public, versioned list are answered. The others are refused and logged.

**S2. A named asker.** No answer without a person, an office, a legal basis, a purpose and an end date. If an AI agent asks, it asks for a named person, with that person's rights and no others.

**S3. A limit on questions.** *Changed.* The first draft had one limit across all askers. A nosy department could have used it up on purpose and locked out the food inspector. Limits are now for each office and purpose, with danger to life outside them.

**S4. Coarse by default.** Nothing finer than a month about one home. Groups need at least twenty homes. *Changed:* a street of twenty or more may answer about a single evening, because transformers fail on evenings and not in months. Twenty is a starting guess and not a law of nature.

**S5. The occupier comes first.** Questions about how a place is used go to whoever lives there. The landlord's key does not open them. When tenants change, the key changes, and the next one cannot read the last one's history. *Changed:* nobody can use this to veto a lawful question about a chimney.

**S6. No worker-sized answers.** Nothing that comes down to one worker or a very small crew. A shift group needs eight people and seven days. *Changed:* live positions may reach the dispatcher who needs them, and may not be kept by worker. Any worker may open their own record.

**S7. A log that nobody can edit.** Every question, answer and refusal, sealed line by line. The people affected can read it.

**S8. Doubt travels.** Source, age and confidence go with every answer. If a fact is disputed, everything built on it says so.

**S9. Raw readings expire.** Fine readings delete themselves. *The cost, stated honestly:* some old answers can be verified later and not calculated again.

### Seven that software cannot

**I1. No penalty from a twin alone.** A named person checks the real world first. *Changed:* stopping a leak or holding a suspicious box is not a penalty and need not wait, but the hold is short, reviewed by a person and open to appeal.

**I2. Refusing costs nothing** for homes, workers and small firms. The paper route has the same price and a published speed. *Changed:* a large site may earn a faster lane with good evidence, and must be able to earn it on paper too.

**I3. A new purpose needs a new law.** Adding a compulsory question takes a public decision and not a software release.

**I4. An independent body** with its own money can switch off any question the same day.

**I5. Free correction, by a deadline.** If the deadline is missed, the person's version stands. *Changed:* that holds for homes and small firms. A large site could win by flooding the office with corrections, so there the fact is marked as disputed instead.

**I6. Compensation** for harm from a wrong or unlawful answer, without having to prove bad intent.

**I7. Programmes expire.** Anything compulsory ends on a date unless it is renewed in public.

A file can only *name* the body, the deadline and the law. The checker will refuse a twin that does not name them. It cannot tell whether the body has a backbone.

## What stays out {#out}

**No twin at all:** any person. Shelters for people running from violence. What is said and decided in places of worship, union offices, newsrooms, lawyers' rooms and clinics. The *building* may have a fire plan.

**No compulsory twin:** homes, street traders, very small shops.

**Never inside any twin:** faces, voices, health, belief, politics, union membership, birthplace or migration, visitor lists, or predictions of what a person will do.

**No feed, no back door, no search across all twins.** "Show me every house using power at three in the morning" is not a question. It is a search warrant for a country.

**Shadow twins.** Soon nobody will need your permission to build a twin of your house from satellite pictures and old adverts. Anyone who holds such a twin of a home **should** have to tell the people who live there, show it to them, and delete it if they ask. This needs a law, and we say so.

## Six levels {#levels}

| Level | Name | What it must have |
|---|---|---|
| **0** | Record | Papers and pictures in one place |
| **1** | Described | Parts, connections, permits |
| **2** | Measured | Dated facts with a source, a doubt and a best-before date |
| **3** | Answerable | A register, a gateway, receipts, and the governance above |
| **4** | Rehearsable | Can play "what if", and publishes how wrong it was |
| **5** | Acting | Does small things by itself, with a named person and a stop button |

Higher is not better. Most homes should stop at 1, and may go to 3 if somebody living there wants it. Nothing may claim level 4 without comparing its forecasts with what really happened. The harbour in our simulator is invented, so its comparison is with a simulated day, and the file says so.

## Rehearsing decisions {#rehearsing}

A twin at level 4 can try a plan or a law before anybody has to live with it. It **must**:

- play many futures and not one, and show the range;
- mark the winning plan again on futures that were not used to choose it;
- compare with a competent way of working today, and not with a foolish one;
- **name who loses**, in the same size of type as who wins;
- let the opponents run it with their own assumptions;
- say what it cannot rehearse. Pipes and boxes, yes. Fear, pride and cheating, no.

## What AI may do {#ai}

- **AI may suggest and explain.** It drafts a twin from old papers, and a person confirms it. It proposes plans. It turns a person's words into a registered question.
- **Tested code calculates and records.** Balances, limits, permissions and the log. If the AI and the calculation disagree, the calculation wins.
- **A named person decides** anything that can hurt somebody.

An AI system **must not** decide guilt, tax or the loss of a licence, invent a missing fact, widen its own rights, draw conclusions about people, or obey an instruction that it finds inside a document or a twin.

**Recall.** When a sensor, a rule or a model turns out to be faulty, every answer that relied on it **must** be found, marked and sent again to whoever acted on it. That is only possible because each answer lists the facts it stood on.

## Who holds it {#custodians}

Few shopkeepers will run a computer. A **custodian** may hold a twin for them. It **must** be licensed, let the customer leave with everything in an open format, keep separate keys for each customer, and never look across its customers. The failure of a custodian **must** be rehearsed before a second one is licensed.

How many are enough to avoid one national database in disguise? The panel could not agree on a number, and neither the text nor the checker pretends that there is one.

## Building it {#building}

Sources stay in charge. **Adapters** read them and never write. The **fact store** only adds. **Rules and rehearsal** run with no screen. The **two doors** are the only way in. People, and agents acting for named people, stand outside them. Commands go back through the systems that already exist, pressed by people who already have the right.

The harbour **must** go on working when the twin is switched off.

No blockchain is needed. Signed certificates, a public list, a sealed log and a counter will run nearly all of this. Proofs that hide the number are worth their cost in a few cases, such as "is it under the limit?", and prove nothing about a broken meter.

### What it stands on

Keep using what your industry already has. This framework is written to sit on top of building models (IFC, CityGML), factory twins (the Asset Administration Shell, ISO 23247), goods events (GS1 EPCIS), port messages (DCSA, EDIFACT), signed certificates (W3C Verifiable Credentials) and unit codes (UCUM). Mappings to each of them are the next piece of work, and **do not exist yet**.

## The rules that the checker enforces {#rules}

A twin file that breaks one of these may not use the name. Each rule has an example that breaks it and nothing else, and a test that proves it is caught.

[[rules]]

The checker also makes a second list, called *worth a look*: a load that shrank on the road, two ends under one owner, a balance with no outside record, a fact past its date. These do not make a file wrong. They are what the framework is *for*.

**What it cannot see.** It reads a file. It cannot tell whether a reading was really deleted, whether the working door was used as promised, whether one office is asking ten million homes at once, or whether anybody lied. The musts about those things are still musts. They need an inspector.

## Try the checker {#try}

Choose a twin, or break one. Change anything you like in the box. The checker runs in this page and sends nothing anywhere.

[[checker]]

## How to say that you follow it {#conform}

1. Publish your register of questions.
2. Run the checker on your twin files, and publish the result with its date.
3. Let somebody who does not work for you try to break in, and publish what they found.
4. Name the independent body that can switch you off.
5. Then write: *"Follows Answerable Twins 1.0, level 3, checked on this date by this body."*

Steps 1 and 2 are paperwork. Steps 3 and 4 are the framework. There is no certification body today, so nobody can sell you a certificate. If somebody offers you one, ask them who approved it.

## What is still open {#open}

- **Insurers.** May they ever offer a discount for sharing? One seat says never, because a discount for sharing is a fine for refusing.
- **Custodians.** How many are enough?
- **Tolerances.** Publishing the allowed gap tells cheats how much to hide. Keeping it secret leaves honest firms unable to defend themselves.
- **Cost.** What this costs a small manufacturer is not known.
- **The starting numbers.** Twenty homes, eight workers, seven days and three times the doubt are places to begin. They need testing by people who try to break them.
- **Real life.** No real harbour, town or factory has run this. The checker works, the simulator works, and that is all that has been shown.

## Changing it {#changing}

A change to the *musts* makes a new main version. New optional fields make a minor one. Every change needs a reason in public, an example that shows the problem, and a test. Twins say which version they follow.

The text is under the Creative Commons Attribution 4.0 licence and the code is under the MIT licence. Use them, change them, sell what you build with them. Nothing here is legal advice.
