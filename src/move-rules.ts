import type { Graph } from "./graph";
import type { GraphToken, MoveModel, MoveRule, NodeId, ProblemDefinition } from "./types";

// What counts as one move. The problem says which configurations are legal; the
// move rule says which of them are one step apart:
// - sliding: a token moves along an edge to an empty vertex,
// - jumping: a token moves to any empty vertex,
// - addition and removal: a token appears or disappears, and the number of tokens
//   stays within a bound. Without one, every packing could be emptied and built
//   up again, and the question would be trivial.
export const MOVE_RULES: Array<{ id: MoveRule; name: string }> = [
    { id: "sliding", name: "Token sliding" },
    { id: "jumping", name: "Token jumping" },
    { id: "addition-removal", name: "Token addition and removal" },
];

export function isMoveRule(value: unknown): value is MoveRule {
    return MOVE_RULES.some(rule => rule.id === value);
}

// The tightest bound that still allows a move from here: one token fewer than now
// for a packing, one more for a domination. For a packing, two configurations of
// this size are connected under it exactly when they are connected by jumping.
export function defaultTokenBound(problem: ProblemDefinition, tokenCount: number): number {
    return problem.tokenBound === "min" ? Math.max(0, tokenCount - 1) : tokenCount + 1;
}

export function createMoveModel(problem: ProblemDefinition, rule: MoveRule, tokenCount: number, bound?: number): MoveModel {
    return { rule, side: problem.tokenBound, bound: bound ?? defaultTokenBound(problem, tokenCount) };
}

/** Whether a configuration of this many tokens is allowed at all. */
export function isTokenCountAllowed(moves: MoveModel, tokenCount: number): boolean {
    if (moves.rule !== "addition-removal") return true;

    return moves.side === "min" ? tokenCount >= moves.bound : tokenCount <= moves.bound;
}

// Arrows restrict slides and nothing else, so this is the only pairing whose moves
// cannot all be taken back.
export function hasOneWayMoves(problem: ProblemDefinition, moves: MoveModel): boolean {
    return problem.directedEdges === true && moves.rule === "sliding";
}

/** Vertices the token may jump to. */
export function getJumpTargets(graph: Graph, tokenId: string, parameter: number): NodeId[] {
    const token = graph.tokens.find(item => item.id === tokenId);
    if (!token) return [];

    return graph.getPlacements(graph.tokens.filter(item => item !== token), parameter)
        .filter(nodeId => nodeId !== token.nodeId);
}

/** Vertices where a token may be added as one move. */
export function getAdditions(graph: Graph, parameter: number): NodeId[] {
    return isTokenCountAllowed(graph.moves, graph.tokens.length + 1)
        ? graph.getPlacements(graph.tokens, parameter)
        : [];
}

export function canRemoveToken(graph: Graph, token: GraphToken, parameter: number): boolean {
    return isTokenCountAllowed(graph.moves, graph.tokens.length - 1)
        && graph.isConfigurationValid(graph.tokens.filter(item => item !== token), parameter);
}
