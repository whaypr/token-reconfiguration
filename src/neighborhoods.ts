import type { GraphToken, NodeId } from "./types";
import type { GraphRuleContext } from "./problem-rules";

// Shared by the rules that would otherwise walk every edge once per vertex. Built
// afresh for each question, so it can never describe an earlier graph.

export function buildClosedNeighborhoods(state: GraphRuleContext): Map<NodeId, Set<NodeId>> {
    const neighborhoods = new Map<NodeId, Set<NodeId>>(state.nodes.map(node => [node.id, new Set([node.id])]));

    for (const link of state.links) {
        const sourceId = state.getLinkEndpoint(link.source);
        const targetId = state.getLinkEndpoint(link.target);
        neighborhoods.get(sourceId)?.add(targetId);
        neighborhoods.get(targetId)?.add(sourceId);
    }

    return neighborhoods;
}

/** How many of the tokens stand in each vertex's closed neighborhood. */
export function countTokensAround(neighborhoods: Map<NodeId, Set<NodeId>>, tokens: GraphToken[]): Map<NodeId, number> {
    const counts = new Map<NodeId, number>([...neighborhoods.keys()].map(id => [id, 0]));

    for (const token of tokens) {
        for (const nodeId of neighborhoods.get(token.nodeId) ?? []) {
            counts.set(nodeId, counts.get(nodeId)! + 1);
        }
    }

    return counts;
}

export function emptyVertices(state: GraphRuleContext, tokens: GraphToken[]): NodeId[] {
    const occupied = new Set(tokens.map(token => token.nodeId));

    return state.nodes.map(node => node.id).filter(nodeId => !occupied.has(nodeId));
}
