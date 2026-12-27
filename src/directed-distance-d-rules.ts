import type { NodeId } from "./types";
import type { GraphRuleContext, TypedProblemRules } from "./problem-rules";
import { canPlaceTokenAtNode, getPlacements, isConfigurationValid, isEdgeAdditionValid } from "./distance-d-rules";

// Distance-d independent sets under directed token sliding: which configurations
// are legal is exactly the undirected rule — distances are measured with the
// arrows ignored — and only the moves change. A token slides from an edge's
// source to its target and never back, so the move relation is not symmetric.
// This is the setting of Dirks and Vigny, "Token Sliding Reconfiguration on
// DAGs" (arXiv:2504.10671).

function hasArc(state: GraphRuleContext, sourceNodeId: NodeId, targetNodeId: NodeId): boolean {
    return state.links.some(link =>
        state.getLinkEndpoint(link.source) === sourceNodeId && state.getLinkEndpoint(link.target) === targetNodeId);
}

export function canMoveToken(state: GraphRuleContext, tokenId: string, targetNodeId: NodeId, distance: number): boolean {
    const token = state.tokens.find(item => item.id === tokenId);
    if (!token || token.nodeId === targetNodeId || !hasArc(state, token.nodeId, targetNodeId)) return false;
    if (state.tokens.some(item => item.nodeId === targetNodeId && item.id !== tokenId)) return false;
    const proposedTokens = state.tokens.map(item => item.id === tokenId ? { ...item, nodeId: targetNodeId } : item);
    return isConfigurationValid(state, proposedTokens, distance);
}

export function getLegalMoveTargets(state: GraphRuleContext, tokenId: string, distance: number): NodeId[] {
    const token = state.tokens.find(item => item.id === tokenId);
    if (!token) return [];
    return state.links
        .filter(link => state.getLinkEndpoint(link.source) === token.nodeId)
        .map(link => state.getLinkEndpoint(link.target))
        .filter(nodeId => canMoveToken(state, tokenId, nodeId, distance));
}

export const directedDistanceDRules: TypedProblemRules = {
    isConfigurationValid,
    canPlaceTokenAtNode,
    canMoveToken,
    getLegalMoveTargets,
    getPlacements,
    isEdgeAdditionValid,
};
