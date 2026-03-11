export function createUIState() {
  return {
    // click-placement state
    startIndex: null,
    preview: [],

    // drag-placement state
    isDown: false,
    dragStart: null,
    dragMoved: false,

    // browser quirk: click fires after drag sometimes
    suppressNextClick: false,
  };
}

export function clearClickSelection(ui) {
  ui.startIndex = null;
  ui.preview = [];
}

export function clearDragSelection(ui) {
  ui.dragStart = null;
  ui.dragMoved = false;
  ui.preview = [];
  ui.isDown = false;
}