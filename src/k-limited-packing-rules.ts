import type { GraphToken, NodeId } from "./types";
import type { GraphRuleContext, TypedProblemRules } from "./problem-rules";
import { buildClosedNeighborhoods, countTokensAround, emptyVertices } from "./neighborhoods";

export function isConfigurationValid(
    state: GraphRuleContext,
    candidateTokens: GraphToken[],
    candidateK: number,
): boolean {
    const counts = countTokensAround(buildClosedNeighborhoods(state), candidateTokens);

    return [...counts.values()].every(count => count <= candidateK);
}

export function getPlacements(state: GraphRuleContext, tokens: GraphToken[], k: number): NodeId[] {
    const neighborhoods = buildClosedNeighborhoods(state);
    const counts = countTokensAround(neighborhoods, tokens);

    if ([...counts.values()].some(count => count > k)) return [];

    return emptyVertices(state, tokens)
        .filter(nodeId => [...neighborhoods.get(nodeId)!].every(neighborId => counts.get(neighborId)! < k));
}

export function canPlaceTokenAtNode(
    state: GraphRuleContext,
    nodeId: NodeId,
    candidateTokens: GraphToken[],
    candidateK: number,
): boolean {
    if (state.tokens.some(token => token.nodeId === nodeId)) {
        return false;
    }

    const proposedTokens = [...candidateTokens, { id: "__proposed__", nodeId }];
    return isConfigurationValid(state, proposedTokens, candidateK);
}

export function canMoveToken(
    state: GraphRuleContext,
    tokenId: string,
    targetNodeId: NodeId,
    candidateK: number,
): boolean {
    const token = state.tokens.find(item => item.id === tokenId);
    if (!token) {
        return false;
    }

    if (token.nodeId === targetNodeId) {
        return false;
    }

    if (!state.areNeighbors(token.nodeId, targetNodeId)) {
        return false;
    }

    if (state.tokens.some(item => item.nodeId === targetNodeId && item.id !== tokenId)) {
        return false;
    }

    const proposedTokens = state.tokens.map(item => item.id === tokenId
        ? { ...item, nodeId: targetNodeId }
        : item);

    return isConfigurationValid(state, proposedTokens, candidateK);
}

export function getLegalMoveTargets(
    state: GraphRuleContext,
    tokenId: string,
    candidateK: number,
): NodeId[] {
    const token = state.tokens.find(item => item.id === tokenId);
    if (!token) {
        return [];
    }

    return state.links
        .map(linkData => {
            const sourceId = state.getLinkEndpoint(linkData.source);
            const targetId = state.getLinkEndpoint(linkData.target);
            if (sourceId === token.nodeId) return targetId;
            if (targetId === token.nodeId) return sourceId;
            return null;
        })
        .filter((nodeId): nodeId is NodeId => nodeId !== null && canMoveToken(state, tokenId, nodeId, candidateK));
}

export function isEdgeAdditionValid(
    state: GraphRuleContext,
    k: number,
    sourceNodeId: NodeId,
    targetNodeId: NodeId,
): boolean {
    if (sourceNodeId === targetNodeId || state.hasEdge(sourceNodeId, targetNodeId)) {
        return false;
    }

    const proposedLinks = [...state.links, { source: sourceNodeId, target: targetNodeId }];

    return state.nodes.every(nodeData => {
        const neighborhood = new Set<NodeId>([nodeData.id]);

        proposedLinks.forEach(linkData => {
            const linkSourceId = state.getLinkEndpoint(linkData.source);
            const linkTargetId = state.getLinkEndpoint(linkData.target);

            if (linkSourceId === nodeData.id) {
                neighborhood.add(linkTargetId);
            }

            if (linkTargetId === nodeData.id) {
                neighborhood.add(linkSourceId);
            }
        });

        return state.countTokensInNeighborhood(neighborhood, state.tokens) <= k;
    });
}

export const kLimitedPackingRules: TypedProblemRules = {
    isConfigurationValid,
    canPlaceTokenAtNode,
    canMoveToken,
    getLegalMoveTargets,
    getPlacements,
    isEdgeAdditionValid,
};