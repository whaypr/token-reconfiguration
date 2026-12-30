# Token reconfiguration

An interactive web app for reconfiguring tokens on graphs. It accompanies the master's thesis *k-limited packing and related problems — complexity and reconfiguration* by Patrik Drbal, supervised by Dušan Knop at the Faculty of Information Technology, Czech Technical University in Prague.

Tokens stand on the vertices of a graph, at most one on each. The tokens have to satisfy the chosen problem before and after every move. The app checks every move, comes with the constructions discussed in the thesis, and can draw the graph of reachable configurations.

## Problems

| Problem | Condition on the tokens |
| --- | --- |
| k-limited packing | Every closed neighborhood contains at most k tokens. |
| k-tuple dominating set | Every closed neighborhood contains at least k tokens. |
| Distance-d independent set | Every two tokens are at distance at least d. |
| Directed distance-d independent set | The same, with arrows ignored. Tokens slide only along arrows. |

For k = 1, a k-limited packing is the same as a distance-3 independent set.

## Moves

| Rule | One move |
| --- | --- |
| Token sliding | A token moves along an edge to an empty vertex. |
| Token jumping | A token moves to any empty vertex. |
| Token addition and removal | A token is added or removed. The number of tokens stays at least p, or at most p for dominating sets. |

A scenario opens with the rule it is designed for. This is token jumping for the three scenarios whose ids contain `_jump_`, and token sliding for all others. The numbers of moves and configurations given with a scenario hold for its own rule unless stated otherwise.

## Running the app

You need Node.js 20.19 or newer (22.12 or newer in the 22 series) and [pnpm](https://pnpm.io).

```sh
pnpm install
pnpm dev        # development server
pnpm build      # type check and production build into dist/
pnpm preview    # serve the production build
```

The built app makes no requests to other servers. It has to be served over HTTP, because browsers do not load its scripts when `dist/index.html` is opened directly as a file.

Mouse, keyboard and touch controls are described in the app under *About and guide*.

## Scenarios

The address `?scenario=<id>` opens a scenario directly, for example `?scenario=2lp_ladder`. The ids are in [src/scenarios.ts](src/scenarios.ts), together with an explanation of each construction and its source. The thesis links to these ids, so they must not change.

To add a scenario:

1. Draw it in the app, select all of it and press *Save*.
2. Put the JSON file into `src/scenarios/`.
3. Add an entry to `src/scenarios.ts`.

## Limits of the configuration graph

When every token has a marked goal, the search behind the configuration graph stops at the first solution it finds. It is also bounded in the number of configurations, in depth and in time. When it stops at a limit, the panel says so. An unreached goal then does not prove that the goal is unreachable. A drawn solution is always a sequence of legal moves, but not always a shortest one.

## Source code

| Files in `src/` | Contents |
| --- | --- |
| `problems.ts`, `*-rules.ts` | The problems and their rules |
| `move-rules.ts` | What counts as one move |
| `scenarios.ts`, `scenarios/` | The built-in scenarios |
| `graph.ts`, `graph-factory.ts`, `subgraph.ts` | The graph and its saved form |
| `configuration-space.ts`, `configuration-board.ts` | Search through configurations |
| `reconfiguration-panel.ts` | Drawing of the configuration graph |
| `core.ts`, `*-gestures.ts`, `graph-interactions.ts`, `selection.ts` | The board and its editing |
| `main.ts`, `panel-layout.ts` | The controls around the board |

A new problem needs a rules file and an entry in `problems.ts`. The board and the configuration search both use those rules.

## License

[MIT](LICENSE). The bundled fonts, Space Grotesk and DM Mono, are under the SIL Open Font License 1.1.
