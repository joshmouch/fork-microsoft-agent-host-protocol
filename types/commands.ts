/**
 * Command Types — Aggregator shim that re-exports channel-organized command
 * declarations. New code should import directly from the per-channel files
 * under `types/common/`, `types/channels-root/`, `types/channels-session/`,
 * `types/channels-terminal/`, and `types/channels-changeset/`.
 *
 * @module commands
 */

export * from './common/commands.js';
export * from './channels-root/commands.js';
export * from './channels-session/commands.js';
export * from './channels-chat/commands.js';
export * from './channels-terminal/commands.js';
export * from './channels-changeset/commands.js';
export * from './channels-resource-watch/commands.js';
<<<<<<< HEAD
export * from './channels-automation/commands.js';
=======
export * from './channels-canvas/commands.js';
>>>>>>> 8251dd333c9758e5cbe9e26d2972f9d2d722477d
