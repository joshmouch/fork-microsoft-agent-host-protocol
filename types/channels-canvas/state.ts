/**
<<<<<<< HEAD
 * Canvas Channel State Types — Per-canvas presentation state exposed on
 * `ahp-canvas:` channels.
 *
 * Stability: 1 - Experimental
 *
=======
 * Canvas Channel State Types — Per-open-instance state exposed on
 * `ahp-canvas:` channels.
 *
>>>>>>> 8251dd333c9758e5cbe9e26d2972f9d2d722477d
 * @module channels-canvas/state
 */

import type { URI } from '../common/state.js';
<<<<<<< HEAD

/**
 * Stable reference to a subscribable canvas channel.
 *
 * Chat state intentionally carries only this reference so the experimental
 * canvas presentation model can evolve without changing the stable chat
 * channel shape.
 *
 * @category Canvas State
 */
export interface CanvasReference {
  /** Canvas channel URI. Subscribe to this resource for the full state. */
  resource: URI;
}

/**
 * Full state for one live canvas, returned when a client subscribes to its
 * `ahp-canvas:` URI.
 *
 * The client already knows the subscribed resource, so the state does not
 * redundantly carry its channel URI.
=======
import type { CanvasAvailability } from '../channels-session/state.js';

// ─── Canvas State ────────────────────────────────────────────────────────────

/**
 * Full state for a single open canvas instance, delivered when a client
 * subscribes to the instance's `ahp-canvas:/<id>` channel.
 *
 * One channel exists per open instance — the same "one channel per resource"
 * convention used by terminals, changesets, and resource watches. The instance
 * is identified by that channel URI alone, so this state carries no separate
 * instance handle. The lightweight catalogue entry that advertises the channel
 * is {@link OpenCanvasRef} on {@link SessionState.openCanvases}; this state is
 * the authoritative, mutable per-instance view a renderer reads. The provider
 * source that backs the instance lives on its
 * {@link SessionCanvasDeclaration} in {@link SessionState.canvases}, keyed by
 * `(providerId, canvasId)`.
 *
 * Rendering is state-driven: a client renders the canvas by reading
 * {@link contentUri} and resolving it per the renderer's URL policy — directly
 * for a reachable address, or over the general `resourceRead` command for a
 * content-reference address. It never receives a "render this" request.
>>>>>>> 8251dd333c9758e5cbe9e26d2972f9d2d722477d
 *
 * @category Canvas State
 */
export interface CanvasState {
<<<<<<< HEAD
  /** Stable caller-supplied instance identifier. */
  instanceId: string;
  /** Owning extension/provider identifier. */
  extensionId: string;
  /** Owning extension display name, when available. */
  extensionName?: string;
  /** Provider-local canvas type identifier. */
  canvasId: string;
  /** Provider-supplied title, when available. */
  title?: string;
  /** Provider-supplied status text, when available. */
  status?: string;
  /**
   * Current absolute HTTP(S) source URL; absent when the live source is unavailable.
   * Hosts MUST clear this field when the provider becomes unavailable.
   *
   * Source URLs MUST be redacted from diagnostic logs and MUST NOT be reused
   * from persisted state after a provider or host restart.
   */
  url?: URI;
=======
  /** Provider-local canvas id this instance was opened from. */
  canvasId: string;
  /**
   * Owning provider id — an opaque namespace string AHP does not interpret,
   * carried so a provider-local {@link canvasId} stays unique across providers.
   * Distinct from the provider's client connection: one client can proxy
   * several providers.
   */
  providerId: string;
  /**
   * Input the agent supplied when opening the instance. Retained so the
   * instance can be resumed or rebound after a reconnect.
   */
  input?: Record<string, unknown>;
  /** Current instance title. */
  title?: string;
  /** Human-readable description of what the canvas is currently doing; provider-defined and opaque to AHP. */
  activity?: string;
  /**
   * Renderer-targeted address for the opaque canvas content. Clients MAY load a
   * directly-reachable address (`https:`, an in-process scheme,
   * `http://localhost`) themselves; any other scheme — or an address the
   * renderer cannot reach directly — is resolved with the general `resourceRead`
   * command. Resolving over `resourceRead` keeps content flowing entirely over
   * the AHP transport, so a relayed or brokered deployment — where the host is
   * reachable only over AHP and cannot be dialed directly — can still serve
   * every byte, with no port or direct connection required. The renderer
   * dispatches on the scheme and enforces its URL policy. See
   * {@link /specification/canvas-channel | Canvas Channel}.
   */
  contentUri?: URI;
  /** Whether this instance's provider is currently available. */
  availability: CanvasAvailability;
>>>>>>> 8251dd333c9758e5cbe9e26d2972f9d2d722477d
}
