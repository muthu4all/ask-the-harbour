# Ask the Harbour

**A digital twin of a whole harbour that you can question, and that sometimes refuses to answer.**

![Three plans for getting a harbour ready for a storm, each with its winners and its losers](docs/plan.jpg)

**[Open the harbour](https://muthu4all.github.io/ask-the-harbour/)** · [Read the book](https://muthu4all.github.io/ask-the-harbour/book/) · [The framework](https://muthu4all.github.io/ask-the-harbour/framework/) · [The proposal](https://muthu4all.github.io/ask-the-harbour/proposal/)

A storm is coming in twenty-five hours. Somewhere out at sea is a white box of medicine. Three plans are on the screen. Each one is better for
somebody and worse for somebody else, and says who.

This project is a proposal, a book and a working demonstration of one idea: **let things keep their own records, and let them answer questions**,
instead of copying everything about everybody into one large database. The idea is called **Answerable Twins**.

> The harbour is invented, and so is all of its data. It has not been checked against any real port.

## What is here

| | |
|---|---|
| **The simulator** (`app/`) | A container port in three dimensions, in an ordinary browser. Find a box, break a crane, bring a storm, try a law, plan until 2040, ask as an outsider and be refused. Also a house, a shop, a lorry and a factory |
| **The book** (`book/`, [PDF](ask-the-harbour.pdf)) | *Ask the Harbour: How things can answer our questions without giving us away*. 77 pages of plain English |
| **The framework** (`spec/`) | [Answerable Twins 1.0](spec/framework.md): the text, a [data format](spec/answerable-twin.schema.json), a checker with no dependencies, five good examples and 37 broken ones |
| **The proposal** (`proposal/`) | [One harbour, ten questions, twelve months](proposal/proposal.md), for a government and for the companies that would build it |
| **The argument** (`panel/`, `research/`) | Six simulated viewpoints wrote papers, disagreed and voted on fourteen motions. All of it is printed, including the vote that was lost. Sources are in the research notes |

## Try it

```sh
node serve.mjs            # then open http://localhost:5231/ask-the-harbour/
```

That is the finished site. Nothing is installed, and nothing leaves your computer. Take the two-minute tour first.

Check a twin file:

```sh
node spec/check.mjs spec/examples/good/harbour.json spec/examples/broken/ASK-3.json
```

## How it works

```
app/src/engine    the harbour, with no pictures in it: the same settings always give the same day, to the last box
app/src/view      draws what the engine recorded
app/src/ui        panels, tour, twins
```

- The **planner** tries 21 ways of running the port in 128 simulated runs, and marks the best ones again on futures that it has not seen.
- The **question door** is real code. It checks the register, the office, the purpose, the authority and the daily count, and seals every line of its log.
  In a web page all the data sits on the visitor's computer, so this shows the *rule* and not the *security*.
- There is **no language model** in the simulator. Every picture is drawn from the simulation while you watch.

## Working on it

Node 22 or newer. Python 3.9 with `markdown`, `matplotlib`, `numpy`, `Pillow` and `PyMuPDF`, only for the book and the papers.

```sh
cd app && npm ci && npm test                       # 36 tests of the engine
cd app && npm run dev                              # work on the simulator
cd spec && node --test "test/*.test.mjs"           # 56 tests of the framework
cd app && BASE=http://localhost:5231/ask-the-harbour/ npm run e2e    # 9 walks through the built site, in Chrome, without the graphics card
cd book && bash all.sh                             # the book
cd pages && python build.py                        # the two papers
node build.mjs                                     # everything into site/
```

`site/` is the finished site. The workflow *Publish the site* sends it to GitHub Pages when somebody presses the button.

## What has not been shown

No real port, town or factory has used this. The rules have not been attacked by people who are paid to break things. Nobody knows yet what it would cost a
small manufacturer. The questions that the panel could not settle are listed at the end of the [framework](spec/framework.md#open).

## Who made it

The idea and the direction are by **Muthukumar Subramanian** ([LinkedIn](https://www.linkedin.com/in/muthu4all)). The panel, the research, the code, the pictures and the text were
made with Aasha, an AI assistant (Claude, by Anthropic). No real person took part in the panel.

Code under the [MIT licence](LICENSE). Words and pictures under [CC BY 4.0](LICENSE-TEXT.md). [Other people's work](CREDITS.md). Nothing here is legal or financial advice.
