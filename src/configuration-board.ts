import { createGraph } from "./graph-factory";
import { canRemoveToken, getAdditions, isTokenCountAllowed } from "./move-rules";
import type { GraphLinkInput, MoveModel, NodeId, ProblemDefinition } from "./types";
import type { ConfigurationKey, Occupancy } from "./configuration-space";

// Everything the configuration search needs to know about the canvas, read once.
// A copy rather than a live view: a search outlives the frame it started in, and
// a vertex added or a token dragged mid-search would otherwise change the graph
// under a picture that is half-drawn. The panel asks for a fresh reading whenever
// the board says it has changed.
export interface BoardReading {
    problem: ProblemDefinition;
    parameter: number;
    moves: MoveModel;
    // Every vertex, including the ones with no edges. They are part of the rule
    // — a closed neighbourhood is counted around them too — so leaving them out
    // would answer the rules against a different graph than the one on screen.
    nodeIds: NodeId[];
    links: GraphLinkInput[];
    // The vertices carrying a token, in no particular order.
    occupancy: Occupancy;
    // The vertices the reader marked with a square: the goal a level asks the
    // tokens to be moved onto.
    goalNodeIds: NodeId[];
}

// `from` is null for a token that was added and `to` for one that was removed.
export interface TokenMove {
    from: NodeId | null;
    to: NodeId | null;
}

export interface ConfigurationProbe {
    compareIds(left: NodeId, right: NodeId): number;
    /** Every configuration one legal move away, as occupancies. */
    successorsOf(occupancy: Occupancy): Occupancy[];
    /**
     * Every configuration from which one legal slide leads to this one. The same
     * set as `successorsOf` whenever every slide can be undone; it differs only
     * for slides along edges that have a direction.
     */
    predecessorsOf(occupancy: Occupancy): Occupancy[];
    /** Whether the rules, and the bound on the number of tokens, accept this configuration. */
    isValid(occupancy: Occupancy): boolean;
    vertexCount: number;
    tokenCount: number;
}

/**
 * A question-and-answer stand for the board: a graph of its own holding the same
 * vertices and edges, whose tokens are replaced by the configuration being asked
 * about.
 *
 * This exists so the search can ask about configurations that are not on screen —
 * and so that it asks the REAL rules. `Graph` is itself the context the problems
 * read (every rule method is handed `this`), and each of them answers from the
 * graph's own `tokens`, so substituting the tokens on a throwaway graph is
 * enough to move the whole rule set onto a hypothetical board. Re-deriving the
 * rules here instead would give the demo a second, quieter definition of what is
 * legal, and the two would drift.
 */
export function createConfigurationProbe(reading: BoardReading): ConfigurationProbe {
    // Built through the factory the scenarios use, so a probe graph is assembled
    // exactly like a real one. The coordinates it seeds are meaningless here —
    // no rule reads a position — and an empty token list because every question
    // brings its own.
    const probe = createGraph(
        reading.nodeIds.map(id => ({ id })),
        reading.links.map(link => ({ ...link })),
        [],
        reading.parameter,
        reading.problem.rules,
        0,
        0,
    );

    probe.moves = reading.moves;

    // Tokens in a search are interchangeable: a configuration is the set of
    // vertices carrying one, so the ids only have to be distinct long enough to
    // name a token to the rules.
    function tokensFor(occupancy: Occupancy) {
        return occupancy.map((nodeId, index) => ({ id: `configuration-token-${index}`, nodeId }));
    }

    function compareIds(left: NodeId, right: NodeId): number {
        return probe.compareNodeIds(left, right);
    }

    function sorted(occupancy: Occupancy): Occupancy {
        return [...occupancy].sort(compareIds);
    }

    // Both ends of every edge, whatever its direction: a slide into a vertex can
    // only have come from a vertex next to it, and which of those were legal is
    // the rules' question, not this map's.
    const touching = new Map<NodeId, NodeId[]>(reading.nodeIds.map(id => [id, []]));
    for (const link of reading.links) {
        touching.get(link.source)?.push(link.target);
        touching.get(link.target)?.push(link.source);
    }

    return {
        compareIds,
        successorsOf(occupancy: Occupancy): Occupancy[] {
            const tokens = tokensFor(occupancy);
            probe.tokens = tokens;

            const successors: Occupancy[] = [];

            if (reading.moves.rule === "addition-removal") {
                for (const nodeId of getAdditions(probe, reading.parameter)) {
                    successors.push(sorted([...occupancy, nodeId]));
                }

                for (const token of tokens) {
                    if (canRemoveToken(probe, token, reading.parameter)) {
                        successors.push(sorted(occupancy.filter(nodeId => compareIds(nodeId, token.nodeId) !== 0)));
                    }
                }

                return successors;
            }

            for (const token of tokens) {
                // Asked with the parameter rather than left to the graph's own,
                // so the reading and the rules agree on the number even if the
                // board moved on after this probe was built.
                for (const targetNodeId of probe.getLegalMoveTargets(token.id, reading.parameter)) {
                    successors.push(sorted([
                        // The vertex the token leaves is out, the one it arrives
                        // at is in. Everything else is untouched, which is what
                        // makes this one move rather than several.
                        ...occupancy.filter(nodeId => compareIds(nodeId, token.nodeId) !== 0),
                        targetNodeId,
                    ]));
                }
            }

            return successors;
        },
        predecessorsOf(occupancy: Occupancy): Occupancy[] {
            const predecessors: Occupancy[] = [];

            for (const arrivedAt of occupancy) {
                const others = occupancy.filter(nodeId => compareIds(nodeId, arrivedAt) !== 0);

                for (const cameFrom of touching.get(arrivedAt) ?? []) {
                    if (others.some(nodeId => compareIds(nodeId, cameFrom) === 0)) continue;

                    // Put the token back where it might have come from, then ask
                    // the rules whether that board is legal and whether the slide
                    // from it is. Deriving it here instead would give the search
                    // a second definition of a legal move.
                    const before = [...others, cameFrom];
                    const tokens = tokensFor(before);
                    if (!probe.isConfigurationValid(tokens, reading.parameter)) continue;

                    probe.tokens = tokens;
                    const mover = tokens[tokens.length - 1];
                    if (probe.getLegalMoveTargets(mover.id, reading.parameter).some(nodeId => compareIds(nodeId, arrivedAt) === 0)) {
                        predecessors.push(sorted(before));
                    }
                }
            }

            return predecessors;
        },
        isValid(occupancy: Occupancy): boolean {
            return isTokenCountAllowed(reading.moves, occupancy.length)
                && probe.isConfigurationValid(tokensFor(occupancy), reading.parameter);
        },
        vertexCount: reading.nodeIds.length,
        tokenCount: occupancySize(reading),
    };
}

function occupancySize(reading: BoardReading): number {
    return reading.occupancy.length;
}

/**
 * A configuration's identity. JSON rather than a joined string so an id that
 * holds the separator cannot make two different configurations collide — `["1|2"]`
 * and `["1","2"]` have to be two dots, not one.
 *
 * Sorted first, because the configuration is a SET of occupied vertices: the same
 * tokens listed in another order are the same configuration, and an unsorted key
 * would spend a slot of the search's budget on every order it was seen in.
 */
export function makeOccupancyKey(occupancy: Occupancy, compareIds: (left: NodeId, right: NodeId) => number): ConfigurationKey {
    return JSON.stringify([...occupancy].sort(compareIds).map(id => (typeof id === "number" ? id : String(id))));
}

export function occupanciesCover(goals: NodeId[], occupancy: Occupancy, compareIds: (left: NodeId, right: NodeId) => number): boolean {
    return goals.every(goalNodeId => occupancy.some(nodeId => compareIds(nodeId, goalNodeId) === 0));
}

/** The one move between two configurations, or null when they differ in any other way. */
export function moveBetweenOccupancies(before: Occupancy, after: Occupancy, compareIds: (left: NodeId, right: NodeId) => number): TokenMove | null {
    const left = [...before].sort(compareIds);
    const right = [...after].sort(compareIds);
    let from: NodeId | undefined;
    let to: NodeId | undefined;
    let leftIndex = 0;
    let rightIndex = 0;

    while (leftIndex < left.length || rightIndex < right.length) {
        if (leftIndex < left.length && rightIndex < right.length && compareIds(left[leftIndex], right[rightIndex]) === 0) {
            leftIndex += 1;
            rightIndex += 1;
            continue;
        }

        if (rightIndex >= right.length || (leftIndex < left.length && compareIds(left[leftIndex], right[rightIndex]) < 0)) {
            if (from !== undefined) return null;
            from = left[leftIndex++];
        } else {
            if (to !== undefined) return null;
            to = right[rightIndex++];
        }
    }

    return from !== undefined || to !== undefined ? { from: from ?? null, to: to ?? null } : null;
}
