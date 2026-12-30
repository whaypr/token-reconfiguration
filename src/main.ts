import "@fontsource/space-grotesk/400.css";
import "@fontsource/space-grotesk/500.css";
import "@fontsource/space-grotesk/600.css";
import "@fontsource/space-grotesk/700.css";
import "@fontsource/dm-mono/400.css";
import { createTokenReconfigurationApp } from "./core";
import { createReconfigurationPanel } from "./reconfiguration-panel";
import { createPanelLayout } from "./panel-layout";
import { LAYOUT_OPTIONS } from "./layouts";
import { MOVE_RULES, isMoveRule } from "./move-rules";
import { problems } from "./problems";
import { SCENARIO_GROUPS, scenarios } from "./scenarios";
import { DEFAULT_COLOR_HINTS } from "./types";
import {
    DEFAULT_GRID_SPACING,
    GRID_SPACING_STEP,
    MAX_GRID_SPACING,
    MIN_GRID_SPACING,
    clampGridSpacing,
} from "./grid";
import type { ColorHints, InteractionMode, MoveModel, TokenReconfigurationApp, ProblemDefinition, Scenario, SerializedProblemContext } from "./types";

const SCENARIO_PARAMETER = "scenario";

function bootstrap(): void {
    const scenarioSelect = document.getElementById("scenarioSelect") as HTMLSelectElement;
    const scenarioInfo = document.getElementById("scenarioInfo") as HTMLElement;
    const problemSelect = document.getElementById("problemSelect") as HTMLSelectElement;
    const parameterLabel = document.getElementById("parameterLabel") as HTMLElement;
    const parameterDescription = document.getElementById("parameterDescription") as HTMLElement;
    const moveRuleSelect = document.getElementById("moveRuleSelect") as HTMLSelectElement;
    const tokenBoundField = document.getElementById("tokenBoundField") as HTMLElement;
    const tokenBoundDescription = document.getElementById("tokenBoundDescription") as HTMLElement;
    const tokenBoundInput = document.getElementById("tokenBoundInput") as HTMLInputElement;
    const layoutPicker = document.getElementById("layoutPicker") as HTMLDetailsElement;
    const layoutPickerBackdrop = document.getElementById("layoutPickerBackdrop") as HTMLDivElement;
    const layoutOptions = document.getElementById("layoutOptions") as HTMLDivElement;
    const repulsionToggle = document.getElementById("repulsionToggle") as HTMLInputElement;
    const neighborhoodCountToggle = document.getElementById("neighborhoodCountToggle") as HTMLInputElement;
    const moveDirectionToggle = document.getElementById("moveDirectionToggle") as HTMLInputElement;
    const colorMovableToggle = document.getElementById("colorMovableToggle") as HTMLInputElement;
    const colorFrozenToggle = document.getElementById("colorFrozenToggle") as HTMLInputElement;
    const colorPlaceableToggle = document.getElementById("colorPlaceableToggle") as HTMLInputElement;
    const modeTokensButton = document.getElementById("modeTokensButton") as HTMLButtonElement;
    const modeGraphButton = document.getElementById("modeGraphButton") as HTMLButtonElement;
    const copySelectionButton = document.getElementById("copySelectionButton") as HTMLButtonElement;
    const pasteSelectionButton = document.getElementById("pasteSelectionButton") as HTMLButtonElement;
    const saveSelectionButton = document.getElementById("saveSelectionButton") as HTMLButtonElement;
    const importSelectionButton = document.getElementById("importSelectionButton") as HTMLButtonElement;
    const clearSelectionButton = document.getElementById("clearSelectionButton") as HTMLButtonElement;
    const deleteSelectionButton = document.getElementById("deleteSelectionButton") as HTMLButtonElement;
    const selectionImportInput = document.getElementById("selectionImportInput") as HTMLInputElement;
    const spaceGraphToggle = document.getElementById("spaceGraphToggle") as HTMLInputElement;
    const spaceFrame = document.getElementById("spaceFrame") as HTMLDivElement;
    const snapToGridToggle = document.getElementById("snapToGridToggle") as HTMLInputElement;
    const gridSpacingInput = document.getElementById("gridSpacingInput") as HTMLInputElement;

    if (!scenarioSelect || !scenarioInfo || !problemSelect || !parameterLabel || !parameterDescription || !moveRuleSelect || !tokenBoundField || !tokenBoundDescription || !tokenBoundInput || !layoutPicker || !layoutPickerBackdrop || !layoutOptions || !repulsionToggle || !neighborhoodCountToggle || !moveDirectionToggle || !colorMovableToggle || !colorFrozenToggle || !colorPlaceableToggle || !modeTokensButton || !modeGraphButton || !copySelectionButton || !pasteSelectionButton || !saveSelectionButton || !importSelectionButton || !clearSelectionButton || !deleteSelectionButton || !selectionImportInput || !spaceGraphToggle || !spaceFrame || !snapToGridToggle || !gridSpacingInput || scenarios.length === 0 || problems.length === 0) {
        window.setTimeout(bootstrap, 0);
        return;
    }

    let currentApp: TokenReconfigurationApp | null = null;
    let currentProblem = problems[0];
    let interactionMode: InteractionMode = "tokens";
    // The grid density, as this file last handed it to an app. Kept here because
    // the box can be emptied or argued with, and the value it should then show is
    // the one the canvas is actually drawing — which a rebuilt app has to be told
    // again, since a scenario switch throws the old one away.
    let gridSpacing = DEFAULT_GRID_SPACING;

    // Built once, before there is a board for it to read. Choosing a scenario
    // destroys the app and builds a new one, so the panel is handed a way to ask
    // for whichever app is current rather than the app itself — the alternative
    // is rebuilding the panel, and losing a picture that took seconds to search,
    // every time the problem dropdown is touched.
    const configurationPanel = createReconfigurationPanel({
        svgSelector: "#spaceSvg",
        readoutSelector: "#spaceReadout",
        descriptionSelector: "#spaceDescription",
        tabsSelector: "#spaceDiagramTabs",
        completeGraphSelector: "#spaceCompleteGraph",
        getBoard: () => currentApp?.readBoard() ?? null,
        applyOccupancy: occupancy => currentApp?.applyOccupancy(occupancy) ?? false,
        setMovePreview: move => currentApp?.setMovePreview(move),
        setStatus: message => {
            currentApp?.setStatus(message);
        },
    });

    // Where the panel itself sits: beside the canvases while there is room, a
    // drawer over them when there is not, and collapsed or unfolded as the reader
    // left it. Nothing below changes — this file keeps owning every control's
    // value, and the panel only decides whether they are on screen.
    createPanelLayout({
        shellSelector: "#controlsShell",
        toggleSelector: "#panelToggle",
        fabSelector: "#controlsFab",
        backdropSelector: "#controlsBackdrop",
        groupSelector: "#controls details.control-group",
    });

    // Only the words here. The number box — its bounds, step and value — is the
    // app's to keep in step with the rules it is enforcing, because undo can
    // move the problem without asking this file first.
    function renderProblem(problem = currentProblem): void {
        parameterLabel.textContent = `${problem.parameterLabel}`;
        parameterDescription.textContent = problem.parameterDescription;
    }

    function renderMoves({ rule, side, bound }: MoveModel): void {
        moveRuleSelect.value = rule;
        tokenBoundField.hidden = rule !== "addition-removal";
        tokenBoundDescription.textContent = side === "min" ? "Minimum number of tokens" : "Maximum number of tokens";
        tokenBoundInput.value = String(bound);
    }

    function applyInteractionMode(mode: InteractionMode): void {
        interactionMode = mode;
        modeTokensButton.classList.toggle("active", mode === "tokens");
        modeGraphButton.classList.toggle("active", mode === "graph");
        modeTokensButton.setAttribute("aria-pressed", String(mode === "tokens"));
        modeGraphButton.setAttribute("aria-pressed", String(mode === "graph"));
        currentApp?.setInteractionMode(mode);
    }

    function readColorHints(): ColorHints {
        return {
            movable: colorMovableToggle.checked,
            frozen: colorFrozenToggle.checked,
            placeable: colorPlaceableToggle.checked,
        };
    }

    function applyControlsToApp(): void {
        if (!currentApp) {
            return;
        }

        currentApp.setRepulsionEnabled(repulsionToggle.checked);
        currentApp.setNeighborhoodCountVisibility(neighborhoodCountToggle.checked);
        currentApp.setMoveDirectionVisibility(moveDirectionToggle.checked);
        currentApp.setInteractionMode(interactionMode);
        currentApp.setColorHints(readColorHints());
        currentApp.setSnapToGridEnabled(snapToGridToggle.checked);
        currentApp.setGridSpacing(gridSpacing);
    }

    // The box states the bounds it is held to and the step it moves by, so the
    // spinner can never land on a value the app would refuse, and neither number
    // is written down twice.
    function syncGridSpacingInput(): void {
        gridSpacingInput.min = String(MIN_GRID_SPACING);
        gridSpacingInput.max = String(MAX_GRID_SPACING);
        gridSpacingInput.step = String(GRID_SPACING_STEP);
    }

    function applyGridSpacing(rawValue: number): void {
        // An emptied box is not a request for a different grid, and a number past
        // either bound is not one the canvas would draw: either way the value the
        // grid is actually using goes back into the box, so the control never
        // claims a density the pane disagrees with.
        const spacing = Number.isFinite(rawValue) ? clampGridSpacing(rawValue) : gridSpacing;

        gridSpacing = spacing;
        gridSpacingInput.value = String(spacing);
        currentApp?.setGridSpacing(spacing);
    }

    // A layout is an action, not a setting: picking one rearranges the graph
    // once and leaves no control behind in a "selected" state, because the
    // arrangement is free to change again the moment a vertex is dragged.
    function renderLayoutOptions(): void {
        LAYOUT_OPTIONS.forEach(({ value, label }) => {
            const button = document.createElement("button");
            button.type = "button";
            button.className = "layout-option";
            button.textContent = label;
            button.addEventListener("click", () => {
                if (!currentApp) {
                    return;
                }

                currentApp.applyLayout(value);
                // Worth saying out loud: the menu closes and no control is left
                // showing a chosen layout, so the status line is the only thing
                // confirming the arrangement really changed.
                currentApp.setStatus(`${label} layout applied.`);
                layoutPicker.removeAttribute("open");
            });
            layoutOptions.appendChild(button);
        });
    }

    // The backdrop is what a press meant to dismiss the menu lands on, so
    // closing here is all it takes — and the canvas below never sees the click,
    // which matters because a background click there edits the graph.
    layoutPickerBackdrop.addEventListener("click", () => {
        layoutPicker.removeAttribute("open");
    });

    // The menu floats inside the panel's own scroll box now that the panel is a
    // column, so opening it near the bottom of a short panel — a phone sheet, a
    // low window — would leave its last layouts below the edge of that box.
    // "nearest" so a menu that is already fully in view does not move anything.
    layoutPicker.addEventListener("toggle", () => {
        if (layoutPicker.open) {
            layoutOptions.scrollIntoView({ block: "nearest" });
        }
    });

    function renderScenarioOptions(): void {
        scenarioSelect.innerHTML = "";

        const appendOptions = (parent: HTMLElement, belongs: (scenario: Scenario) => boolean): void => {
            scenarios.forEach((scenario, index) => {
                if (!belongs(scenario)) {
                    return;
                }

                const option = document.createElement("option");
                option.value = String(index);
                option.textContent = scenario.name;
                parent.appendChild(option);
            });
        };

        appendOptions(scenarioSelect, scenario => !scenario.group);

        SCENARIO_GROUPS.forEach(({ id, label }) => {
            const group = document.createElement("optgroup");
            group.label = label;
            appendOptions(group, scenario => scenario.group === id);
            scenarioSelect.appendChild(group);
        });
    }

    // Background only: the goal itself is in the status line.
    function renderScenarioInfo(scenario: Scenario): void {
        scenarioInfo.replaceChildren();
        scenarioInfo.hidden = !scenario.notes && !scenario.source;

        if (scenario.notes) {
            const paragraph = document.createElement("p");
            paragraph.textContent = scenario.notes;
            scenarioInfo.appendChild(paragraph);
        }

        if (scenario.source) {
            const paragraph = document.createElement("p");
            const link = document.createElement("a");
            link.href = scenario.source.url;
            link.target = "_blank";
            link.rel = "noopener";
            link.textContent = scenario.source.label;
            paragraph.append(`${scenario.source.citedFor ?? "Source"}: `, link);
            scenarioInfo.appendChild(paragraph);
        }
    }

    function loadScenario(index: number): void {
        const scenario = scenarios[index] || scenarios[0];

        if (currentApp) {
            currentApp.destroy();
        }

        // A scenario drawn under one problem is meaningless under another, so
        // its own problem wins over whatever the dropdown happened to show — and
        // the dropdown then says what the rules are actually applying.
        const scenarioProblem = findProblemById(scenario.problem?.id) || currentProblem;
        currentProblem = scenarioProblem;
        problemSelect.value = String(problems.indexOf(scenarioProblem));

        currentApp = createTokenReconfigurationApp({
            svgSelector: "svg",
            parameterInputSelector: "#parameterValue",
            statusSelector: "#status",
            nodes: scenario.nodes,
            links: scenario.links,
            tokens: scenario.tokens,
            initialParameter: clampParameter(
                scenario.problem?.parameter ?? scenarioProblem.defaultParameter,
                scenarioProblem,
            ),
            problem: scenarioProblem,
            initialMoves: scenario.problem?.moves,
            // Undo can put a different problem back on the graph, and the
            // dropdown plus its two labels have to follow without being told.
            onProblemChange: problem => {
                currentProblem = problem;
                problemSelect.value = String(problems.indexOf(problem));
                renderProblem(problem);
            },
            onMovesChange: renderMoves,
        });

        // A new board starts with the scenario's own rule, which is sliding unless
        // the scenario says otherwise.
        renderMoves(currentApp.readBoard().moves);

        applyControlsToApp();
        renderProblem(scenarioProblem);
        renderScenarioInfo(scenario);
        currentApp.setStatus(scenario.description);

        // A token that slides, or a square marked, cannot change which
        // configurations are reachable — only where the board is within them, or
        // what counts as having arrived. Everything else can, and is worth
        // searching again for. The panel was built once, so this listener is
        // attached to an app that did not exist a moment ago and dies with it.
        currentApp.onBoardChange(reason => {
            if (reason === "token-moved" || reason === "goals-changed") {
                configurationPanel.relocate();
            } else {
                configurationPanel.invalidate();
            }
        });

        // Said out loud rather than waited for: the new app announces itself once
        // while it is still being built, which is before there is a listener to
        // hear it. Without this the panel would keep drawing the previous
        // scenario's configurations until the board was touched.
        configurationPanel.invalidate();
    }

    // The address names the open scenario, so that a single one can be linked to
    // from outside: `?scenario=3lp_sat`. It names an id rather than a position for
    // the same reason a saved file does — the list gets reordered, links do not.
    function openLinkedScenario(): void {
        const linkedId = new URLSearchParams(window.location.search).get(SCENARIO_PARAMETER);
        const linkedIndex = linkedId ? scenarios.findIndex(scenario => scenario.id === linkedId) : 0;
        const index = Math.max(linkedIndex, 0);

        scenarioSelect.value = String(index);
        loadScenario(index);

        // Said rather than passed over, or a mistyped link would look like an app
        // that opened empty for no reason.
        if (linkedIndex === -1) {
            currentApp?.setStatus(`There is no scenario "${linkedId}". Pick one from the Scenario menu.`);
        }
    }

    // Keeps the address telling the truth after another scenario is picked, which
    // also makes it the link to share. Replaced rather than pushed: the app does
    // not listen for Back, so an extra history entry would change the address and
    // leave the board as it was.
    function linkToScenario(index: number): void {
        const url = new URL(window.location.href);

        // The first scenario is what the bare address opens anyway.
        if (index === 0) {
            url.searchParams.delete(SCENARIO_PARAMETER);
        } else {
            url.searchParams.set(SCENARIO_PARAMETER, scenarios[index].id);
        }

        window.history.replaceState(window.history.state, "", url);
    }

    // Saved files name a problem by id rather than by position, so a reordered
    // problem list still opens them under the problem they were saved with. The
    // scenario picker leans on the same match for the same reason.
    function findProblemById(problemId: string | undefined): ProblemDefinition | null {
        if (!problemId) {
            return null;
        }

        return problems.find(problem => problem.id === problemId) || null;
    }

    renderScenarioOptions();

    problems.forEach((problem, index) => {
        const option = document.createElement("option");
        option.value = String(index);
        option.textContent = problem.name;
        problemSelect.appendChild(option);
    });

    MOVE_RULES.forEach(({ id, name }) => {
        const option = document.createElement("option");
        option.value = id;
        option.textContent = name;
        moveRuleSelect.appendChild(option);
    });

    // The graph in the canvas is the user's work, so changing the problem does
    // not reload it. Only when no graph exists yet does the choice decide which
    // scenario to build.
    problemSelect.addEventListener("change", event => {
        currentProblem = problems[Number.parseInt((event.target as HTMLSelectElement).value, 10)] || problems[0];
        renderProblem();

        if (currentApp) {
            currentApp.setProblem(currentProblem);
        } else {
            loadScenario(Number.parseInt(scenarioSelect.value, 10));
        }
    });

    moveRuleSelect.addEventListener("change", () => {
        if (isMoveRule(moveRuleSelect.value)) {
            currentApp?.setMoveRule(moveRuleSelect.value);
        }
    });

    tokenBoundInput.addEventListener("change", () => {
        currentApp?.setTokenBound(tokenBoundInput.valueAsNumber);
    });

    scenarioSelect.addEventListener("change", event => {
        const index = Number.parseInt((event.target as HTMLSelectElement).value, 10);
        loadScenario(index);
        linkToScenario(index);
    });

    repulsionToggle.addEventListener("change", () => {
        if (currentApp) {
            currentApp.setRepulsionEnabled(repulsionToggle.checked);
        }
    });

    neighborhoodCountToggle.addEventListener("change", () => {
        if (currentApp) {
            currentApp.setNeighborhoodCountVisibility(neighborhoodCountToggle.checked);
        }
    });

    moveDirectionToggle.addEventListener("change", () => {
        if (currentApp) {
            currentApp.setMoveDirectionVisibility(moveDirectionToggle.checked);
        }
    });

    snapToGridToggle.addEventListener("change", () => {
        if (currentApp) {
            currentApp.setSnapToGridEnabled(snapToGridToggle.checked);
        }
    });

    // "change", like the parameter box: a density is typed, and the grid should
    // not be redrawn for every digit of the way from 4 to 40.
    gridSpacingInput.addEventListener("change", () => {
        applyGridSpacing(gridSpacingInput.valueAsNumber);
    });

    // Three switches, one value object: whichever changes, the app is handed
    // the whole set, so it can never see a half-applied group of hints.
    for (const hintToggle of [colorMovableToggle, colorFrozenToggle, colorPlaceableToggle]) {
        hintToggle.addEventListener("change", () => {
            currentApp?.setColorHints(readColorHints());
        });
    }

    // Opened before the panel is told to start, so the first size it measures is
    // a box that already has one: a search started in a hidden frame would lay its
    // rings out around a canvas of nothing.
    spaceGraphToggle.addEventListener("change", () => {
        spaceFrame.classList.toggle("is-open", spaceGraphToggle.checked);
        configurationPanel.setOpen(spaceGraphToggle.checked);
    });

    modeTokensButton.addEventListener("click", () => {
        applyInteractionMode("tokens");
    });

    modeGraphButton.addEventListener("click", () => {
        applyInteractionMode("graph");
    });

    copySelectionButton.addEventListener("click", () => {
        currentApp?.copySelection();
    });

    pasteSelectionButton.addEventListener("click", () => {
        currentApp?.pasteSelection();
    });

    saveSelectionButton.addEventListener("click", () => {
        currentApp?.saveSelection();
    });

    importSelectionButton.addEventListener("click", () => {
        selectionImportInput.click();
    });

    deleteSelectionButton.addEventListener("click", () => {
        currentApp?.deleteSelection();
    });

    clearSelectionButton.addEventListener("click", () => {
        if (!currentApp) {
            return;
        }

        currentApp.clearNodeSelection();
        currentApp.setStatus("Selection cleared.");
    });

    selectionImportInput.addEventListener("change", async () => {
        const file = selectionImportInput.files?.[0];

        if (!currentApp || !file) {
            selectionImportInput.value = "";
            return;
        }

        const savedProblem = await currentApp.importSelection(file);

        if (savedProblem) {
            adoptSavedProblem(savedProblem);
        }

        selectionImportInput.value = "";
    });

    // A file names its problem by id, which is the only stable handle on it —
    // names are display text and ids survive a rename. An id this build does not
    // know is ignored: the vertices are still good geometry, so they stay pasted
    // and the graph simply keeps the problem it was already using.
    function adoptSavedProblem(savedProblem: SerializedProblemContext): void {
        const matchIndex = problems.findIndex(problem => problem.id === savedProblem.id);

        if (matchIndex === -1) {
            currentApp?.setStatus(`Imported under ${savedProblem.name}, which this build does not have — kept the current problem.`);
            return;
        }

        // setProblem announces through onProblemChange when the problem really
        // changes; a same-problem import leaves only the parameter to report,
        // which setProblem's own message already covers.
        currentApp?.setProblem(problems[matchIndex], clampParameter(savedProblem.parameter, problems[matchIndex]));

        if (savedProblem.moves) {
            currentApp?.setMoveRule(savedProblem.moves.rule, savedProblem.moves.bound);
        }
    }

    // A file could carry a value the current problem's own bounds reject, so it
    // is pulled inside them rather than handed over to be silently refused.
    function clampParameter(value: number, problem: ProblemDefinition): number {
        return Math.min(problem.maxParameter, Math.max(problem.minParameter, value));
    }

    window.addEventListener("keydown", event => {
        if (!currentApp || !(event.ctrlKey || event.metaKey) || event.key.toLowerCase() !== "z") {
            return;
        }

        const target = event.target as HTMLElement | null;
        const isTextInput = target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable);

        if (isTextInput) {
            return;
        }

        event.preventDefault();
        currentApp.undo();
    });

    problemSelect.value = "0";
    renderProblem();
    renderLayoutOptions();
    repulsionToggle.checked = false;
    neighborhoodCountToggle.checked = false;
    moveDirectionToggle.checked = false;
    // Assigned rather than left to the HTML `checked` attribute: browsers
    // restore a form control's previous state across a reload, so the attribute
    // alone is only an initial value and would not be the default the second
    // time the page loads.
    colorMovableToggle.checked = DEFAULT_COLOR_HINTS.movable;
    colorFrozenToggle.checked = DEFAULT_COLOR_HINTS.frozen;
    colorPlaceableToggle.checked = DEFAULT_COLOR_HINTS.placeable;
    // Same reason as the three above, with one more: the frame's visibility is a
    // class rather than a form state, so a restored tick would otherwise open no
    // frame at all.
    spaceGraphToggle.checked = false;
    // The grid starts off, for the same reason as the switches above: a browser
    // that restores a ticked box across a reload would otherwise open a pane the
    // reader never asked to have ruled.
    snapToGridToggle.checked = false;
    syncGridSpacingInput();
    gridSpacingInput.value = String(gridSpacing);
    openLinkedScenario();
}

if (document.readyState === "loading") {
    window.addEventListener("DOMContentLoaded", bootstrap, { once: true });
} else {
    bootstrap();
}