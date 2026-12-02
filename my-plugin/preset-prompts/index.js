/**
 * Host half of the preset-prompts plugin.
 *
 * This plugin is UI-only: every preset is stored in the browser and every
 * prompt is written into the composer draft from the Client half
 * (`./client.js`). The Host registers no services or tools, so this body is
 * intentionally empty.
 */
export function apply() {}
