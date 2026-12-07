/**
 * Canvas Channel Reducer — Pure reducer for `CanvasState`.
 *
 * @module channels-canvas/reducer
 */

import { ActionType } from '../common/actions.js';
<<<<<<< HEAD
import type { CanvasAction } from '../action-origin.generated.js';
import type { CanvasState } from './state.js';

/**
 * Pure reducer for canvas state.
 *
 * The channel currently has one full-replacement action. The `if` form keeps
 * unknown future actions forward-compatible because TypeScript cannot narrow a
 * single-variant action union to `never` for the usual exhaustiveness helper.
 */
export function canvasReducer(state: CanvasState, action: CanvasAction, log?: (msg: string) => void): CanvasState {
  if (action.type === ActionType.CanvasStateChanged) {
    return action.canvas;
  }

  (log ?? console.warn)(`Unhandled action type: ${JSON.stringify(action)}`);
  return state;
=======
import type { CanvasState } from './state.js';
import type { CanvasAction } from '../action-origin.generated.js';
import { softAssertNever } from '../common/reducer-helpers.js';

/**
 * Pure reducer for canvas state. Handles all {@link CanvasAction} variants.
 *
 * `canvas/updated` is a sparse merge — a present field overwrites the
 * corresponding {@link CanvasState} field and an absent field preserves the
 * current value. `canvas/closeRequested` is a pure signal with no state effect
 * (the host acts on it out of band), mirroring how `terminal/input` is
 * side-effect-only.
 */
export function canvasReducer(state: CanvasState, action: CanvasAction, log?: (msg: string) => void): CanvasState {
  switch (action.type) {
    case ActionType.CanvasUpdated:
      return {
        ...state,
        title: action.title ?? state.title,
        activity: action.activity ?? state.activity,
        contentUri: action.contentUri ?? state.contentUri,
        availability: action.availability ?? state.availability,
      };

    case ActionType.CanvasCloseRequested:
      // Side-effect-only: a client→host "user hit ✕" signal. The host runs
      // the close flow; the reducer keeps no state for it.
      return state;

    default:
      softAssertNever(action, log);
      return state;
  }
>>>>>>> 8251dd333c9758e5cbe9e26d2972f9d2d722477d
}
