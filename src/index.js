import { createApp } from "./app.js";
import { createUIState } from "./uiState.js";
import { getDom, buildBoard } from "./dom.js";
import { render as renderFn } from "./renderer.js";
import { bindPlacementEvents } from "./eventsPlacement.js";
import { bindBattleEvents } from "./eventsBattle.js";

const { game } = createApp();
window.game = game; // keep console debugging

const dom = getDom();
buildBoard(dom.playerBoardEl);
buildBoard(dom.computerBoardEl);

const ui = createUIState();

// render function with dependencies pre-bound
const render = () => renderFn({ dom, game, ui });

bindPlacementEvents({ dom, game, ui, render });
bindBattleEvents({ dom, game, render });

render();