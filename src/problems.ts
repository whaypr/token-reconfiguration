import { distanceDRules } from "./distance-d-rules";
import { directedDistanceDRules } from "./directed-distance-d-rules";
import { kTupleDominationRules } from "./k-tuple-domination-rules";
import { kLimitedPackingRules } from "./k-limited-packing-rules";
import type { ProblemDefinition } from "./types";

export const problems: ProblemDefinition[] = [
    {
        id: "k-limited-packing",
        name: "k-Limited Packing",
        parameterLabel: "k",
        parameterDescription: "Maximum tokens in every closed neighborhood",
        defaultParameter: 2,
        minParameter: 0,
        maxParameter: 10,
        parameterStep: 1,
        rules: kLimitedPackingRules,
        tokenBound: "min",
    },
    {
        id: "k-tuple-dominating-set",
        name: "k-Tuple Dominating Set",
        parameterLabel: "k",
        parameterDescription: "Minimum tokens in every closed neighborhood",
        defaultParameter: 1,
        minParameter: 1,
        maxParameter: 10,
        parameterStep: 1,
        rules: kTupleDominationRules,
        tokenBound: "max",
    },
    {
        id: "distance-d-independent-set",
        name: "Distance-d Independent Set",
        parameterLabel: "d",
        parameterDescription: "Minimum shortest-path distance between every two tokens",
        defaultParameter: 2,
        minParameter: 1,
        maxParameter: 10,
        parameterStep: 1,
        rules: distanceDRules,
        tokenBound: "min",
    },
    {
        id: "directed-distance-d-independent-set",
        name: "Directed Distance-d Independent Set",
        parameterLabel: "d",
        parameterDescription: "Minimum shortest-path distance between every two tokens, with arrows ignored. Slides follow the arrows.",
        defaultParameter: 2,
        minParameter: 1,
        maxParameter: 10,
        parameterStep: 1,
        rules: directedDistanceDRules,
        tokenBound: "min",
        directedEdges: true,
    },
];