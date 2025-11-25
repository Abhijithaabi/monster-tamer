import Phaser from "../lib/phaser.js";
/**
 * @typedef {Object} AnimateTextConfig
 * @property {number} [delay = 25]
 * @property {() => void} [callback]
 *
 */

/**
 *
 * @param {Phaser.Scene} scene
 * @param {Phaser.GameObjects.Text} target
 * @param {string} text
 * @param {AnimateTextConfig} config
 * @returns {void}
 */
export function animateText(scene, target, text, config) {
  const length = text.length;

  let i = 0;
  scene.time.addEvent({
    repeat: length - 1,
    delay: config?.delay || 25,
    callback: () => {
      target.text += text[i];
      ++i;
      if (i === length - 1 && config?.callback) {
        config.callback();
      }
    },
  });
}
