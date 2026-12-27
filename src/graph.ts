import type { GraphLink, GraphNode, GraphToken, MoveModel, NodeId, ProblemRules } from "./types";
import type { GraphRuleContext } from "./problem-rules";
import { getJumpTargets } from "./move-rules";

export class Graph {
    public readonly nodes: GraphNode[];
    public readonly links: GraphLink[];
    public tokens: GraphToken[];
    public parameter: number;
    // Swappable: the problem can be changed under a graph, and rebuilding the
    // graph to do it would throw away the arrangement the user made.
    public rules: ProblemRules;
    // What counts as one move, set by whoever owns the graph.
    public moves: MoveModel = { rule: "sliding", side: "min", bound: 0 };
    public nextNodeId: number;
    public nodeById: Map<NodeId, GraphNode>;

    constructor({
        nodes,
        links,
        tokens,
        parameter,
        rules,
        nextNodeId,
    }: {
        nodes: GraphNode[];
        links: GraphLink[];
        tokens: GraphToken[];
        parameter: number;
        rules: ProblemRules;
        nextNodeId: number;
    }) {
        this.nodes = nodes;
        this.links = links;
        this.tokens = tokens;
        this.parameter = parameter;
        this.rules = rules;
        this.nextNodeId = nextNodeId;
        this.nodeById = new Map(nodes.map(node => [node.id, node]));
    }

    getSortedNodes(): GraphNode[] {
        return [...this.nodes].sort((leftNode, rightNode) => this.compareNodeIds(leftNode.id, rightNode.id));
    }

    getLinkKey(linkData: GraphLink): string {
        const sourceId = this.getLinkEndpoint(linkData.source);
        const targetId = this.getLinkEndpoint(linkData.target);

        return String(sourceId) < String(targetId)
            ? `${sourceId}--${targetId}`
            : `${targetId}--${sourceId}`;
    }
    
    getClosedNeighborhood(nodeId: NodeId): Set<NodeId> {
        const neighborhood = new Set<NodeId>([nodeId]);

        this.links.forEach(linkData => {
            const sourceId = this.getLinkEndpoint(linkData.source);
            const targetId = this.getLinkEndpoint(linkData.target);

            if (sourceId === nodeId) neighborhood.add(targetId);
            if (targetId === nodeId) neighborhood.add(sourceId);
        });

        return neighborhood;
    }
    
    areNeighbors(sourceNodeId: NodeId, targetNodeId: NodeId): boolean {
        return this.links.some(linkData => {
            const sourceId = this.getLinkEndpoint(linkData.source);
            const targetId = this.getLinkEndpoint(linkData.target);
            return (sourceId === sourceNodeId && targetId === targetNodeId) ||
                (sourceId === targetNodeId && targetId === sourceNodeId);
        });
    }
    
    hasEdge(sourceNodeId: NodeId, targetNodeId: NodeId): boolean {
        return this.areNeighbors(sourceNodeId, targetNodeId);
    }

    countTokensInNeighborhood(neighborhood: Set<NodeId>, candidateTokens: GraphToken[]): number {
        return candidateTokens.filter(token => neighborhood.has(token.nodeId)).length;
    }

    compareNodeIds(leftId: NodeId, rightId: NodeId): number {
        const leftNumber = typeof leftId === "number" ? leftId : Number(leftId);
        const rightNumber = typeof rightId === "number" ? rightId : Number(rightId);

        if (Number.isFinite(leftNumber) && Number.isFinite(rightNumber)) {
            return leftNumber - rightNumber;
        }

        return String(leftId).localeCompare(String(rightId));
    }

    refreshNodeIndex(): void {
        this.nodeById = new Map(this.nodes.map(node => [node.id, node]));
    }

    allocateNodeId(): number {
        const nextNodeId = this.nextNodeId;
        this.nextNodeId += 1;
        return nextNodeId;
    }

    setParameter(nextParameter: number): void {
        this.parameter = nextParameter;
    }

    getTokenAtNode(nodeId: NodeId, ignoredTokenId: string | null = null): GraphToken | null {
        return this.tokens.find(token => token.nodeId === nodeId && token.id !== ignoredTokenId) || null;
    }

    isConfigurationValid(candidateTokens: GraphToken[] = this.tokens, candidateParameter: number = this.parameter): boolean {
        return this.rules.isConfigurationValid(this as GraphRuleContext, candidateTokens, candidateParameter);
    }

    canPlaceTokenAtNode(nodeId: NodeId, candidateTokens: GraphToken[] = this.tokens, candidateParameter: number = this.parameter): boolean {
        return this.rules.canPlaceTokenAtNode(this as GraphRuleContext, nodeId, candidateTokens, candidateParameter);
    }

    canMoveToken(tokenId: string, targetNodeId: NodeId, candidateParameter: number = this.parameter): boolean {
        if (this.moves.rule !== "sliding") {
            return this.getLegalMoveTargets(tokenId, candidateParameter).includes(targetNodeId);
        }

        return this.rules.canMoveToken(this as GraphRuleContext, tokenId, targetNodeId, candidateParameter);
    }

    /** Where one move takes the token. Empty under addition and removal, where tokens do not travel. */
    getLegalMoveTargets(tokenId: string, candidateParameter: number = this.parameter): NodeId[] {
        if (this.moves.rule === "addition-removal") return [];
        if (this.moves.rule === "jumping") return getJumpTargets(this, tokenId, candidateParameter);

        return this.rules.getLegalMoveTargets(this as GraphRuleContext, tokenId, candidateParameter);
    }

    getPlacements(tokens: GraphToken[] = this.tokens, candidateParameter: number = this.parameter): NodeId[] {
        return this.rules.getPlacements(this as GraphRuleContext, tokens, candidateParameter);
    }

    isEdgeAdditionValid(parameter: number, sourceNodeId: NodeId, targetNodeId: NodeId): boolean {
        return this.rules.isEdgeAdditionValid(this as GraphRuleContext, parameter, sourceNodeId, targetNodeId);
    }

    addNodeAtPoint(x: number, y: number): GraphNode {
        const nodeData: GraphNode = {
            id: this.allocateNodeId(),
            x,
            y,
            vx: 0,
            vy: 0,
            fx: x,
            fy: y,
            anchorX: x,
            anchorY: y,
        };

        this.nodes.push(nodeData);
        this.refreshNodeIndex();
        return nodeData;
    }

    getLinkEndpoint(endpoint: NodeId | GraphNode): NodeId {
        return typeof endpoint === "object" ? endpoint.id : endpoint;
    }

    addEdge(sourceNodeId: NodeId, targetNodeId: NodeId, parameter: number): boolean {
        if (!this.isEdgeAdditionValid(parameter, sourceNodeId, targetNodeId)) {
            return false;
        }

        this.links.push({ source: sourceNodeId, target: targetNodeId });
        return true;
    }

    removeEdge(sourceNodeId: NodeId, targetNodeId: NodeId): boolean {
        let removed = false;

        for (let index = this.links.length - 1; index >= 0; index -= 1) {
            const linkData = this.links[index];
            const linkSourceId = this.getLinkEndpoint(linkData.source);
            const linkTargetId = this.getLinkEndpoint(linkData.target);

            if ((linkSourceId === sourceNodeId && linkTargetId === targetNodeId) ||
                (linkSourceId === targetNodeId && linkTargetId === sourceNodeId)) {
                this.links.splice(index, 1);
                removed = true;
            }
        }

        return removed;
    }

    removeNode(nodeId: NodeId): boolean {
        const nodeIndex = this.nodes.findIndex(nodeData => nodeData.id === nodeId);
        if (nodeIndex === -1) {
            return false;
        }

        const tokenOnNode = this.getTokenAtNode(nodeId);
        if (tokenOnNode) {
            this.deleteTokenAtNode(nodeId);
        }

        this.nodes.splice(nodeIndex, 1);

        for (let index = this.links.length - 1; index >= 0; index -= 1) {
            const linkData = this.links[index];
            const sourceId = this.getLinkEndpoint(linkData.source);
            const targetId = this.getLinkEndpoint(linkData.target);
            if (sourceId === nodeId || targetId === nodeId) {
                this.links.splice(index, 1);
            }
        }

        this.refreshNodeIndex();
        return true;
    }

    moveToken(tokenId: string, targetNodeId: NodeId): boolean {
        const token = this.tokens.find(item => item.id === tokenId);
        if (!token) {
            return false;
        }

        token.nodeId = targetNodeId;
        return true;
    }

    addTokenAtNode(nodeId: NodeId, parameter: number): boolean {
        if (this.getTokenAtNode(nodeId)) {
            return false;
        }

        // The problem decides whether a token may be placed here. For a packing
        // that means the board must stay legal; for a domination it does not,
        // because a dominating set is built up from a board that is not one yet.
        if (!this.canPlaceTokenAtNode(nodeId, this.tokens, parameter)) {
            return false;
        }

        this.putTokenAt(nodeId);
        return true;
    }

    /** Adds a token without asking any rule. */
    putTokenAt(nodeId: NodeId): void {
        this.tokens.push({ id: `t${Date.now()}${Math.floor(Math.random() * 1000)}_${nodeId}`, nodeId });
    }

    deleteTokenAtNode(nodeId: NodeId): boolean {
        const tokenIndex = this.tokens.findIndex(token => token.nodeId === nodeId);
        if (tokenIndex === -1) {
            return false;
        }

        this.tokens.splice(tokenIndex, 1);
        return true;
    }

    toggleTokenAtNode(nodeId: NodeId, p: number): boolean {
        if (this.getTokenAtNode(nodeId)) {
            return this.deleteTokenAtNode(nodeId);
        }

        return this.addTokenAtNode(nodeId, p);
    }
}