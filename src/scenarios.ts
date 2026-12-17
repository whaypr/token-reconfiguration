import d3is_reconfigure from "./scenarios/d3is_reconfigure.json";
import _2lp_reconfigure from "./scenarios/2lp_reconfigure.json";
import _2lp_blockAccess from "./scenarios/2lp_blockAccess.json";
import _3lp_sat from "./scenarios/3lp_sat.json";
import _3lp_sat2 from "./scenarios/3lp_sat2.json";
import _4lp_and_gadget from "./scenarios/4lp_and_gadget.json";
import _4lp_or_gadget from "./scenarios/4lp_or_gadget.json";
import _3lp_connected_gadgets from "./scenarios/3lp_connected_gadgets.json";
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
