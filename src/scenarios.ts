import d3is_reconfigure from "./scenarios/d3is_reconfigure.json";
import _2lp_ladder from "./scenarios/2lp_ladder.json";
import _2lp_reconfigure from "./scenarios/2lp_reconfigure.json";
import _2lp_blockAccess from "./scenarios/2lp_blockAccess.json";
import _2lp_path_lock from "./scenarios/2lp_path_lock.json";
import _3lp_sat from "./scenarios/3lp_sat.json";
import _3lp_sat2 from "./scenarios/3lp_sat2.json";
import _4lp_and_gadget from "./scenarios/4lp_and_gadget.json";
import _4lp_or_gadget from "./scenarios/4lp_or_gadget.json";
import _3lp_connected_gadgets from "./scenarios/3lp_connected_gadgets.json";
import _4lp_ncl_graph from "./scenarios/4lp_ncl_graph.json";
import _4lp_ncl_graph_small from "./scenarios/4lp_ncl_graph_small.json";
import _4lp_ncl_graph_hard from "./scenarios/4lp_ncl_graph_hard.json";
import type { Scenario } from "./types";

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
    {
        ...d3is_reconfigure,
        id: "d3is_reconfigure",
        name: "Distance-3 Independent Set | Move tokens",
        description: "Goal: Move the yellow tokens to the vertices marked with a blue square.",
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
    },
    {
        ..._2lp_reconfigure,
        id: "2lp_reconfigure",
        name: "2-Limited Packing | Move tokens",
        description: "Goal: Move the yellow tokens to the vertices marked with a blue square.",
    },
    {
        ..._2lp_blockAccess,
        id: "2lp_blockAccess",
        name: "2-Limited Packing | Block access",
        description: "Goal: Prevent the yellow tokens from reaching the vertices marked with a blue square. You are not allowed to delete anything in the given graph.",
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
    },
    {
        ..._3lp_sat,
        id: "3lp_sat",
        name: "3-Limited Packing | SAT",
        description: "Goal: Find a way to place yellow token on the vertex marked with a blue square. You are not allowed to delete anything in the given graph.",
    },
    {
        ..._3lp_sat2,
        id: "3lp_sat2",
        name: "3-Limited Packing | SAT harder",
        description: "Goal: Find a way to place yellow token on the vertex marked with a blue square. You are not allowed to delete anything in the given graph.",
    },
    // The gadgets behind PSPACE-completeness on planar graphs. They simulate the
    // vertices of Nondeterministic Constraint Logic (R. A. Hearn and E. D.
    // Demaine, arXiv:cs/0205005): each movable token is an edge of the constraint
    // graph, and its position is the edge's direction. All the other tokens are
    // stuck for good. They fill the neighbourhoods of the two vertices where an
    // input meets the output up to one free place, so only one of the two can
    // stand there at a time.
    // AND: the output's way down borders on both inputs.
    {
        ..._4lp_and_gadget,
        id: "4lp_and_gadget",
        name: "4-Limited Packing | AND gadget",
        description: "Goal: Move the top token (the output) to the vertex marked with a blue square. Both bottom tokens (the inputs) have to make room for it. You are not allowed to add tokens or change the given graph.",
    },
    // OR: the output has two ways down, each bordering on one input. Only the
    // left one is marked, because every marked vertex has to be covered at once.
    {
        ..._4lp_or_gadget,
        id: "4lp_or_gadget",
        name: "4-Limited Packing | OR gadget",
        description: "Goal: Move the top token (the output) to the vertex marked with a blue square while moving only one of the two bottom tokens (the inputs). You are not allowed to add tokens or change the given graph.",
    },
    // Gadgets are connected by sharing a token. Here two ORs share both their
    // inputs, and their outputs are the inputs of one AND at the top.
    {
        ..._3lp_connected_gadgets,
        id: "3lp_connected_gadgets",
        name: "3-Limited Packing | Connected gadgets",
        description: "Goal: Move the top token to the vertex marked with a blue square. The two OR gadgets on the sides have to let it through. You are not allowed to add tokens or change the given graph.",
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
    },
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
