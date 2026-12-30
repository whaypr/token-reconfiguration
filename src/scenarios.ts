import d3is_reconfigure from "./scenarios/d3is_reconfigure.json";
import directed_d2is_sat from "./scenarios/directed_d2is_sat.json";
import directed_d2is_multicolored from "./scenarios/directed_d2is_multicolored.json";
import directed_d2is_dead_ends from "./scenarios/directed_d2is_dead_ends.json";
import d2is_house from "./scenarios/d2is_house.json";
import directed_d2is_house_twins from "./scenarios/directed_d2is_house_twins.json";
import d2is_house_subdivided from "./scenarios/d2is_house_subdivided.json";
import _1tds_house_vertex_cover from "./scenarios/1tds_house_vertex_cover.json";
import _1tds_split_jumps from "./scenarios/1tds_split_jumps.json";
import _2lp_ladder from "./scenarios/2lp_ladder.json";
import _2lp_blockAccess from "./scenarios/2lp_blockAccess.json";
import _2lp_path_lock from "./scenarios/2lp_path_lock.json";
import _1lp_jump_grid from "./scenarios/1lp_jump_grid.json";
import _2lp_jump_triangle from "./scenarios/2lp_jump_triangle.json";
import _2lp_jump_ring from "./scenarios/2lp_jump_ring.json";
import _3lp_sat from "./scenarios/3lp_sat.json";
import _3lp_sat2 from "./scenarios/3lp_sat2.json";
import _4lp_and_gadget from "./scenarios/4lp_and_gadget.json";
import _4lp_or_gadget from "./scenarios/4lp_or_gadget.json";
import _3lp_connected_gadgets from "./scenarios/3lp_connected_gadgets.json";
import _4lp_ncl_graph from "./scenarios/4lp_ncl_graph.json";
import _4lp_ncl_graph_small from "./scenarios/4lp_ncl_graph_small.json";
import _4lp_ncl_graph_hard from "./scenarios/4lp_ncl_graph_hard.json";
import type { Scenario, ScenarioGroup, SerializedProblemContext } from "./types";

// The JSON files name their move rule as well, but an imported file types it as any
// string, so a scenario that does not slide states its rule here.
function jumping(problem: { id: string; name: string; parameter: number; moves: { bound: number } }): SerializedProblemContext {
    return { ...problem, moves: { rule: "jumping", bound: problem.moves.bound } };
}

// The bundled scenarios live as JSON rather than as TypeScript literals: they
// are the very files the Selection panel's Save writes, so one can be exported
// from a running app, tweaked, and dropped back in here unchanged. The `version`
// each carries is that format's own field and is simply left behind here; every
// other field is checked against `Scenario` by the annotation below, which is why
// these are spread into a new object rather than cast — a cast would wave through
// a misspelt `nodeId` just as happily as a correct one, and a misread token is
// invisible: the graph opens, with fewer tokens than the file says.
//
// An `id` is public: `?scenario=<id>` opens that scenario, and links of that form
// are printed in the thesis. A name may change freely; a published id may not.
const drawnScenarios: Scenario[] = [
    // The house is a square with a triangular roof and a chimney; swapping which
    // diagonal of the square holds the tokens takes 5 slides, through the roof and
    // up the chimney. The same puzzle returns below in three other forms, each a
    // reduction that keeps the answer: subdivided, with one-way edges, and as a
    // vertex cover. All four are solvable.
    {
        ...d2is_house,
        id: "d2is_house",
        name: "Distance-2 Independent Set | House",
        description: "Goal: Move the yellow tokens to the vertices marked with a blue square. You are not allowed to change the given graph.",
        group: "related",
        notes: "The shortest solution takes 5 moves. The scenarios with a house in their name are the same puzzle after different reductions.",
    },
    // V. Bartier, N. Bousquet and M. Mühlenthaler, "Independent set
    // reconfiguration in H-free graphs" (2024), arXiv:2402.03063, Theorem 5:
    // replacing every edge by a path through two new vertices, each path
    // carrying one extra token, keeps sliding between MAXIMUM independent sets
    // exactly as possible as before. Only the original vertices are marked.
    {
        ...d2is_house_subdivided,
        id: "d2is_house_subdivided",
        name: "Distance-2 Independent Set | House, subdivided",
        description: "Goal: Get a token onto every vertex marked with a blue square; the other tokens may end anywhere. You are not allowed to change the given graph.",
        group: "related",
        notes: "Every edge of the house is replaced by a path through two new vertices that carries one extra token. This preserves whether one maximum independent set can be reconfigured into another.",
        source: {
            label: "V. Bartier, N. Bousquet and M. Mühlenthaler, Independent set reconfiguration in H-free graphs (2024), Theorem 5",
            url: "https://arxiv.org/abs/2402.03063",
        },
    },
    {
        ...d3is_reconfigure,
        id: "d3is_reconfigure",
        name: "Distance-3 Independent Set | Move tokens",
        description: "Goal: Move the yellow tokens to the vertices marked with a blue square.",
        group: "related",
    },
    // A small maze with no way back. Each token has two ways down to its square,
    // through either vertex below it, so there are four solutions, each 4 slides
    // long. The two inner ways border each other, so a token taking one may have
    // to wait for the other. Three kinds of wrong move cannot be undone:
    // - The bottom-left corner is a sink. The left token can fall in on its way
    //   down, or even from its own square.
    // - The left token's inner way also leads to the right token's square. Taken
    //   while the right token is still at the top, it leaves that token nowhere
    //   to go.
    // - From the same vertex the left token can step right, onto the right
    //   token's inner way. With the right token on its outer way, both are stuck:
    //   the only way on for either is the right square, which borders the other.
    // Of the 20 reachable configurations, 6 can no longer reach the goal, and 3
    // of those allow no move at all.
    {
        ...directed_d2is_dead_ends,
        id: "directed_d2is_dead_ends",
        name: "Directed Distance-2 Independent Set | Dead ends",
        description: "Goal: Move the yellow tokens to the vertices marked with a blue square. Tokens slide only along the arrows, so a wrong move cannot be undone. You are not allowed to change the given graph.",
        group: "related",
        notes: "The shortest solution takes 4 moves. Of the 20 reachable configurations, 6 can no longer reach the goal.",
    },
    // N. Banerjee, C. Engels and D. A. Hoang, "Directed Token Sliding" (2024),
    // arXiv:2411.16149, Theorem 2 (Ito et al. 2022, Theorem 3.1, is the same
    // idea): every vertex v gets a twin v′, and every edge uv becomes the
    // directed 4-cycle u → v → u′ → v′ → u. A twin has its vertex's
    // neighbourhood, so sliding back along an edge is a three-step detour.
    {
        ...directed_d2is_house_twins,
        id: "directed_d2is_house_twins",
        name: "Directed Distance-2 Independent Set | House with one-way edges",
        description: "Goal: Move the yellow tokens to the vertices marked with a blue square. Tokens slide only along the arrows. You are not allowed to change the given graph.",
        group: "related",
        notes: "Every vertex of the house gets a twin, and every edge becomes a directed 4-cycle, so sliding back along an edge is a three-step detour.",
        source: {
            label: "N. Banerjee, C. Engels and D. A. Hoang, Directed Token Sliding (2024), Theorem 2",
            url: "https://arxiv.org/abs/2411.16149",
        },
    },
    // T. Ito et al., "Independent set reconfiguration on directed graphs",
    // MFCS 2022, arXiv:2203.13435, Theorem 3.2: Multicolored Independent Set
    // reduces to directed sliding on a DAG. The inner ring holds the start
    // tokens and the goal squares, every start pointing at every goal. Each
    // outer petal is one colour class, entered from its start and left towards
    // its goal; the edges between petals are the conflicts. The token without a
    // petal can only leave once every other start is empty, so the petal tokens
    // must at that moment form an independent set with one vertex per class.
    // The conflicts admit exactly one such pick, and none of the nine vertices
    // is ruled out by conflicting with a whole class on its own.
    {
        ...directed_d2is_multicolored,
        id: "directed_d2is_multicolored",
        name: "Directed Distance-2 Independent Set | Multicolored independent set",
        description: "Goal: Move the yellow tokens to the vertices marked with a blue square. Tokens slide only along the arrows. You are not allowed to change the given graph.",
        group: "related",
        notes: "Reduction from Multicolored Independent Set. Each outer petal is one colour class and the edges between petals are the conflicts. The remaining token can leave only while the petal tokens form an independent set with one vertex from every class.",
        source: {
            label: "T. Ito et al., Independent set reconfiguration on directed graphs (2022), Theorem 3.2",
            url: "https://arxiv.org/abs/2203.13435",
        },
    },
    // J. Dirks and A. Vigny, "Token Sliding Reconfiguration on DAGs" (2025),
    // arXiv:2504.10671, Theorem 2: 3-SAT reduces to independent set
    // reconfiguration under directed sliding. Built for (x ∨ y) ∧ (¬x ∨ z).
    // Every token starts on a source and must end on a sink, so each one only
    // ever moves down the arrows:
    // - Bottom: one gadget per variable (y, x, z from left to right). Its token
    //   picks true or false by stepping beside one literal's sink, which keeps
    //   that literal's token out of it for good.
    // - Middle: each literal's token, whose sink lies directly below it.
    // - Top: one gadget per clause. Its token can only step through a literal
    //   whose token has already moved down.
    // - Left: the timing token w. It may go up only once both clause tokens have
    //   left, and only then can the variable tokens finish below.
    // The goal is reachable exactly when the formula is satisfiable; with the
    // arrows ignored, unsatisfiable formulas become solvable too.
    {
        ...directed_d2is_sat,
        id: "directed_d2is_sat",
        name: "Directed Distance-2 Independent Set | SAT",
        description: "Goal: Move the yellow tokens to the vertices marked with a blue square. Tokens slide only along the arrows. You are not allowed to change the given graph.",
        group: "related",
        notes: "Reduction from 3-SAT, built for (x ∨ y) ∧ (¬x ∨ z). Each variable token at the bottom chooses true or false, and each clause token at the top can pass only through a literal that has been satisfied. The goal is reachable exactly when the formula is satisfiable.",
        source: {
            label: "J. Dirks and A. Vigny, Token Sliding Reconfiguration on DAGs (2025), Theorem 2",
            url: "https://arxiv.org/abs/2504.10671",
        },
    },
    // M. Bonamy, P. Dorbec and P. Ouvrard, "Dominating sets reconfiguration
    // under token sliding" (2021), arXiv:1912.03127, Theorem 5: vertex cover
    // sliding reduces to dominating set sliding on a bipartite graph. Every edge
    // of the house becomes a middle vertex, and a hub adjacent to every house
    // vertex holds a token that never moves. The covers are the complements of
    // the house's independent sets, so every slide there is two slides here.
    {
        ..._1tds_house_vertex_cover,
        id: "1tds_house_vertex_cover",
        name: "1-Tuple Dominating Set | House as a vertex cover",
        description: "Goal: Move the yellow tokens to the vertices marked with a blue square. You are not allowed to add tokens or change the given graph.",
        group: "related",
        notes: "Reduction from vertex cover sliding to dominating set sliding on a bipartite graph. Every edge of the house becomes a middle vertex, and every slide in the house takes two slides here.",
        source: {
            label: "M. Bonamy, P. Dorbec and P. Ouvrard, Dominating sets reconfiguration under token sliding (2019), Theorem 5",
            url: "https://arxiv.org/abs/1912.03127",
        },
    },
    // Same paper, Theorem 4: dominating set reconfiguration by JUMPING reduces
    // to sliding on a split graph. The inner clique is a copy of an 8-vertex
    // graph G with 9 edges, and each outer vertex stands for one vertex v of G,
    // joined to the clique copies of v's closed neighbourhood. A slide between
    // two clique vertices is therefore a jump in G, and the outer vertices
    // check that G stays dominated. Only two tokens end somewhere new, yet the
    // shortest solution takes 5 moves: every direct jump leaves part of G
    // undominated, so tokens have to step aside first. Instances that need
    // three such detours are rare; a search of about 660,000 small ones found
    // two.
    {
        ..._1tds_split_jumps,
        id: "1tds_split_jumps",
        name: "1-Tuple Dominating Set | Jumping through a clique",
        description: "Goal: Move the yellow tokens to the vertices marked with a blue square. You are not allowed to add tokens or change the given graph.",
        group: "related",
        notes: "Reduction from token jumping to token sliding on a split graph. A slide between two vertices of the inner clique is a jump in the original graph. The shortest solution takes 5 moves.",
        source: {
            label: "M. Bonamy, P. Dorbec and P. Ouvrard, Dominating sets reconfiguration under token sliding (2019), Theorem 4",
            url: "https://arxiv.org/abs/1912.03127",
        },
    },
    // The example of the thesis introduction (Figure 1), shown there together
    // with its configuration graph. Under sliding, only 9 configurations are
    // reachable and only the 2x4 ladder on the left ever changes. The target
    // takes 4 slides, in two ways; sliding the right token of the ladder's top
    // row first is a dead end.
    {
        ..._2lp_ladder,
        id: "2lp_ladder",
        name: "2-Limited Packing | Ladder",
        description: "Goal: Move the yellow tokens to the vertices marked with a blue square.",
        group: "packing",
        notes: "9 configurations are reachable, and the shortest solution takes 4 moves. The configuration graph draws one of the solutions.",
    },
    {
        ..._2lp_blockAccess,
        id: "2lp_blockAccess",
        name: "2-Limited Packing | Block access",
        description: "Goal: Prevent the yellow tokens from reaching the vertices marked with a blue square. You are not allowed to delete anything in the given graph.",
        group: "packing",
    },
    // The next three open under token jumping. In each, the goal cannot be reached
    // by sliding, and jumping needs more moves than there are tokens to relocate,
    // because some tokens have to step aside first. All numbers come from an
    // exhaustive search of both kinds of moves.
    // Only two of the four tokens end somewhere new, yet it takes 8 jumps.
    {
        ..._1lp_jump_grid,
        id: "1lp_jump_grid",
        name: "1-Limited Packing | Jumping on a grid",
        description: "Goal: Move the yellow tokens to the vertices marked with a blue square. A token may jump to any empty vertex. You are not allowed to add tokens or change the given graph.",
        group: "packing",
        notes: "The shortest solution takes 8 jumps, although only two tokens end somewhere new. Under token sliding, 13 configurations are reachable and the goal is not among them.",
        problem: jumping(_1lp_jump_grid.problem),
    },
    {
        ..._2lp_jump_triangle,
        id: "2lp_jump_triangle",
        name: "2-Limited Packing | Jumping on a triangle",
        description: "Goal: Move the yellow tokens to the vertices marked with a blue square. A token may jump to any empty vertex. You are not allowed to add tokens or change the given graph.",
        group: "packing",
        notes: "The shortest solution takes 7 jumps. Under token sliding, only 6 configurations are reachable and the goal is not among them.",
        problem: jumping(_2lp_jump_triangle.problem),
    },
    // Sliding reaches almost every packing of this size, but not the goal.
    {
        ..._2lp_jump_ring,
        id: "2lp_jump_ring",
        name: "2-Limited Packing | Jumping around a ring",
        description: "Goal: Move the yellow tokens to the vertices marked with a blue square. A token may jump to any empty vertex. You are not allowed to add tokens or change the given graph.",
        group: "packing",
        notes: "The shortest solution takes 10 jumps. Under token sliding, 52 of the 54 configurations with nine tokens are reachable, but the goal is not among them.",
        problem: jumping(_2lp_jump_ring.problem),
    },
    // A path with a lock on it. The middle vertex of the path, the gate, has one
    // neighbour off the path, and that neighbour's closed neighbourhood holds two
    // tokens: a weight on its leaf (left) and a key on its home (right). A token
    // on the gate would make it three, so nothing can cross. Sliding the key one
    // step to the right opens the path; sliding it back closes it again, but not
    // while a token stands on the gate.
    // Nothing can ever step onto the gate's neighbour: it borders the centre of
    // the frozen blocker below it, whose closed neighbourhood is full for good.
    // So the weight and the key can never reach the path, and the traveller can
    // never leave it. 13 configurations are reachable: every position of the
    // traveller and the key, except the key at home with the traveller on the
    // gate.
    {
        ..._2lp_path_lock,
        id: "2lp_path_lock",
        name: "2-Limited Packing | Locked path",
        description: "Goal: Move the token at the left end of the path to the vertex marked with a blue square. The path is locked in the middle; the lock is opened and closed by tokens off the path. You are not allowed to add tokens or change the given graph.",
        group: "packing",
        notes: "13 configurations are reachable, and the shortest solution takes 7 moves.",
    },
    {
        ..._3lp_sat,
        id: "3lp_sat",
        name: "3-Limited Packing | SAT",
        description: "Goal: Find a way to place yellow token on the vertex marked with a blue square. You are not allowed to delete anything in the given graph.",
        group: "packing",
    },
    {
        ..._3lp_sat2,
        id: "3lp_sat2",
        name: "3-Limited Packing | SAT harder",
        description: "Goal: Find a way to place yellow token on the vertex marked with a blue square. You are not allowed to delete anything in the given graph.",
        group: "packing",
    },
    // The gadgets behind PSPACE-completeness on planar graphs, designed for the
    // thesis; only the constraint logic is from the paper. They simulate the
    // vertices of Nondeterministic Constraint Logic (R. A. Hearn and E. D.
    // Demaine, arXiv:cs/0205005): each movable token is an edge of the constraint
    // graph, and its position is the edge's direction. All the other tokens are
    // stuck for good. They fill the neighbourhoods of the two vertices where an
    // input meets the output up to one free place, so only one of the two can
    // stand there at a time.
    // These two are drawn for k = 3. Their ids say 4lp because an earlier drawing
    // was for k = 4, and a published id may not change.
    // AND: the output's way down borders on both inputs.
    {
        ..._4lp_and_gadget,
        id: "4lp_and_gadget",
        name: "3-Limited Packing | AND gadget",
        description: "Goal: Move the top token (the output) to the vertex marked with a blue square. Both bottom tokens (the inputs) have to make room for it. You are not allowed to add tokens or change the given graph.",
        group: "constraint-logic",
        notes: "This gadget was designed for the thesis. It simulates an AND vertex of Nondeterministic Constraint Logic. Each movable token is an edge of the constraint graph, and its position is the direction of that edge.",
        source: {
            citedFor: "Nondeterministic Constraint Logic",
            label: "R. A. Hearn and E. D. Demaine, PSPACE-Completeness of Sliding-Block Puzzles and Other Problems through the Nondeterministic Constraint Logic Model of Computation (2002)",
            url: "https://arxiv.org/abs/cs/0205005",
        },
    },
    // OR: the output has two ways down, each bordering on one input. Only the
    // left one is marked, because every marked vertex has to be covered at once.
    {
        ..._4lp_or_gadget,
        id: "4lp_or_gadget",
        name: "3-Limited Packing | OR gadget",
        description: "Goal: Move the top token (the output) to the vertex marked with a blue square while moving only one of the two bottom tokens (the inputs). You are not allowed to add tokens or change the given graph.",
        group: "constraint-logic",
        notes: "This gadget was designed for the thesis. It simulates an OR vertex of Nondeterministic Constraint Logic. The output has two ways down, each blocked by one input. Only the left one is marked.",
        source: {
            citedFor: "Nondeterministic Constraint Logic",
            label: "R. A. Hearn and E. D. Demaine, PSPACE-Completeness of Sliding-Block Puzzles and Other Problems through the Nondeterministic Constraint Logic Model of Computation (2002)",
            url: "https://arxiv.org/abs/cs/0205005",
        },
    },
    // Gadgets are connected by sharing a token. Here two ORs share both their
    // inputs, and their outputs are the inputs of one AND at the top.
    {
        ..._3lp_connected_gadgets,
        id: "3lp_connected_gadgets",
        name: "3-Limited Packing | Connected gadgets",
        description: "Goal: Move the top token to the vertex marked with a blue square. The two OR gadgets on the sides have to let it through. You are not allowed to add tokens or change the given graph.",
        group: "constraint-logic",
        notes: "Built from the AND and OR gadgets designed for the thesis. Gadgets are connected by sharing a token. Two ORs share both their inputs, and their outputs are the inputs of the AND at the top.",
        source: {
            citedFor: "Nondeterministic Constraint Logic",
            label: "R. A. Hearn and E. D. Demaine, PSPACE-Completeness of Sliding-Block Puzzles and Other Problems through the Nondeterministic Constraint Logic Model of Computation (2002)",
            url: "https://arxiv.org/abs/cs/0205005",
        },
    },
    // A whole constraint graph: a triangular prism with three ORs on top and
    // three ANDs below. Every edge of the prism is one movable token shared by
    // the two gadgets it joins:
    // - Top ring: an edge between every two ORs, the third one going around.
    // - Bottom ring: the same for the ANDs, joining their inputs.
    // - Spokes: each OR's output is also the output of the AND below it.
    // A token standing next to a gadget is an edge pointing away from it. A spoke
    // can stand at its AND only while both of that AND's inputs stand at the other
    // two, so at most one spoke is down at a time. To bring the right one down,
    // the left one has to go back up, which needs room at its OR, and the bottom
    // ring has to turn. The shortest solution takes 6 moves, and 52
    // configurations are reachable.
    {
        ..._4lp_ncl_graph,
        id: "4lp_ncl_graph",
        name: "4-Limited Packing | NCL constraint graph",
        description: "Goal: Get a token onto the vertex marked with a blue square. Three OR gadgets (top) and three AND gadgets (bottom) share their movable tokens. You are not allowed to add tokens or change the given graph.",
        group: "constraint-logic",
        notes: "Built from the AND and OR gadgets designed for the thesis. The constraint graph is a triangular prism, and each of its edges is one movable token. 52 configurations are reachable, and the shortest solution takes 6 moves.",
        source: {
            citedFor: "Nondeterministic Constraint Logic",
            label: "R. A. Hearn and E. D. Demaine, PSPACE-Completeness of Sliding-Block Puzzles and Other Problems through the Nondeterministic Constraint Logic Model of Computation (2002)",
            url: "https://arxiv.org/abs/cs/0205005",
        },
    },
    // The next two also join an AND's input (a red edge, weight 1) to an OR (a
    // blue edge, weight 2). NCL allows that through its red-blue conversion
    // gadget; here nothing is needed, because a token carries no weight. Both were
    // picked by searching every choice of ANDs and ORs on their graph for the
    // longest shortest solution, and in both some token has to move away and
    // later come back.
    // The complete graph on four vertices: an AND on the left and on the right, an
    // OR between them and an OR below. The token between the right AND and the
    // lower OR has to make the detour. The shortest solution takes 8 moves, and 15
    // configurations are reachable.
    {
        ..._4lp_ncl_graph_small,
        id: "4lp_ncl_graph_small",
        name: "4-Limited Packing | Small NCL graph",
        description: "Goal: Get a token onto the vertex marked with a blue square. Two AND gadgets (left and right) and two OR gadgets (middle and bottom) share their movable tokens. You are not allowed to add tokens or change the given graph.",
        group: "constraint-logic",
        notes: "Built from the AND and OR gadgets designed for the thesis. The constraint graph is the complete graph on four vertices. 15 configurations are reachable, and the shortest solution takes 8 moves.",
        source: {
            citedFor: "Nondeterministic Constraint Logic",
            label: "R. A. Hearn and E. D. Demaine, PSPACE-Completeness of Sliding-Block Puzzles and Other Problems through the Nondeterministic Constraint Logic Model of Computation (2002)",
            url: "https://arxiv.org/abs/cs/0205005",
        },
    },
    // The triangular prism again, now with the ANDs and ORs mixed. From left to
    // right: an OR; an OR above an AND; two ANDs joined by their outputs; an OR.
    // Three tokens have to move away and come back. The shortest solution takes 15
    // moves, the most possible from anywhere among the 35 reachable configurations.
    {
        ..._4lp_ncl_graph_hard,
        id: "4lp_ncl_graph_hard",
        name: "4-Limited Packing | Harder NCL graph",
        description: "Goal: Get a token onto the vertex marked with a blue square. Three AND gadgets and three OR gadgets share their movable tokens, and some tokens have to move away and come back. You are not allowed to add tokens or change the given graph.",
        group: "constraint-logic",
        notes: "Built from the AND and OR gadgets designed for the thesis. The constraint graph is a triangular prism with ANDs and ORs mixed. 35 configurations are reachable, and the shortest solution takes 15 moves.",
        source: {
            citedFor: "Nondeterministic Constraint Logic",
            label: "R. A. Hearn and E. D. Demaine, PSPACE-Completeness of Sliding-Block Puzzles and Other Problems through the Nondeterministic Constraint Logic Model of Computation (2002)",
            url: "https://arxiv.org/abs/cs/0205005",
        },
    },
];

// The headings of the Scenario menu, in the order they appear there.
export const SCENARIO_GROUPS: Array<{ id: ScenarioGroup; label: string }> = [
    { id: "packing", label: "k-limited packing" },
    { id: "constraint-logic", label: "Constraint logic gadgets" },
    { id: "related", label: "Related problems" },
];

export const scenarios: Scenario[] = [
    {
        id: "empty",
        name: "Empty plane",
        description: "Just an empty plane.",
        nodes: [],
        links: [],
        tokens: [],
    },
    ...drawnScenarios,
];
