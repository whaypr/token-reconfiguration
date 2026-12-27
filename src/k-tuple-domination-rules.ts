import type { GraphToken, NodeId } from "./types";
import type { GraphRuleContext, TypedProblemRules } from "./problem-rules";
import { buildClosedNeighborhoods, countTokensAround, emptyVertices } from "./neighborhoods";

// k-tuple domination: every closed neighbourhood holds AT LEAST k tokens. It is
// k-Limited Packing with the inequality turned round, and the two are each
// other's linear-programming duals (Dobson, Leoni and Nasini, "The multiple
// domination and limited packing problems in graphs", IPL 2011). k = 1 is the
// ordinary dominating set.
//
// The one real difference from the packing rules is which way validity runs.
// Removing a token from a packing never breaks it; adding a token to a
// dominating set never breaks it. So a dominating set is built by placing
// tokens on a board that is not yet dominated, and placing is refused only on a
// vertex that already holds a token.

export function isConfigurationValid(state: GraphRuleContext, candidateTokens: GraphToken[], k: number): boolean {
    const counts = countTokensAround(buildClosedNeighborhoods(state), candidateTokens);

    return [...counts.values()].every(count => count >= k);
}

// Unlike canPlaceTokenAtNode, which lets an unfinished set be built up, this asks
// for the result to dominate: the new token has to reach every vertex short of one.
export function getPlacements(state: GraphRuleContext, tokens: GraphToken[], k: number): NodeId[] {
    const neighborhoods = buildClosedNeighborhoods(state);
    const short = [...countTokensAround(neighborhoods, tokens)].filter(([, count]) => count < k);

    if (short.some(([, count]) => count < k - 1)) return [];

    return emptyVertices(state, tokens)
        .filter(nodeId => short.every(([shortId]) => neighborhoods.get(nodeId)!.has(shortId)));
}

export function canPlaceTokenAtNode(state: GraphRuleContext, nodeId: NodeId): boolean {
    return !state.tokens.some(token => token.nodeId === nodeId);
}

export function canMoveToken(state: GraphRuleContext, tokenId: string, targetNodeId: NodeId, k: number): boolean {
    const token = state.tokens.find(item => item.id === tokenId);
    if (!token || token.nodeId === targetNodeId || !state.areNeighbors(token.nodeId, targetNodeId)) return false;
    if (state.tokens.some(item => item.nodeId === targetNodeId && item.id !== tokenId)) return false;
    const proposedTokens = state.tokens.map(item => item.id === tokenId ? { ...item, nodeId: targetNodeId } : item);
    return isConfigurationValid(state, proposedTokens, k);
}

export function getLegalMoveTargets(state: GraphRuleContext, tokenId: string, k: number): NodeId[] {
    const token = state.tokens.find(item => item.id === tokenId);
    if (!token) return [];
    return state.links
        .map(link => {
            const sourceId = state.getLinkEndpoint(link.source);
            const targetId = state.getLinkEndpoint(link.target);
            if (sourceId === token.nodeId) return targetId;
            if (targetId === token.nodeId) return sourceId;
            return null;
        })
        .filter((nodeId): nodeId is NodeId => nodeId !== null && canMoveToken(state, tokenId, nodeId, k));
}

// A new edge only makes neighbourhoods larger, so it can never take domination
// away. It is refused only when it would not be a new edge at all.
export function isEdgeAdditionValid(state: GraphRuleContext, _k: number, sourceNodeId: NodeId, targetNodeId: NodeId): boolean {
    return sourceNodeId !== targetNodeId && !state.hasEdge(sourceNodeId, targetNodeId);
}

export const kTupleDominationRules: TypedProblemRules = {
    isConfigurationValid,
    canPlaceTokenAtNode,
    canMoveToken,
    getLegalMoveTargets,
    getPlacements,
    isEdgeAdditionValid,
};
