import { DIRECTION } from "../../common/direction.js";

import Phaser from "../../lib/phaser.js";
import { getTargetPositionFromGameObjectPositionAndDirection } from "../../utils/grid-utils.js";
import { exhaustiveGuard } from "../../utils/guard.js";

/**
 * @typedef {Object} CharacterIdleFrameConfig
 * @property {number} UP
 * @property {number} DOWN
 * @property {number} LEFT
 * @property {number} RIGHT
 * @property {number} NONE
 */

/**
 * @typedef {Object} CharacterConfig
 * @property {Phaser.Scene} scene
 * @property {string} assetKey
 * @property {import("../../types/typedef").Coordinate} [origin = {x: 0, y: 0}]
 * @property {import("../../types/typedef").Coordinate} position
 * @property {import("../../common/direction.js").Direction} direction
 * @property {()=> void} [spriteGridMovementFinishedCallback]
 * @property {CharacterIdleFrameConfig} idleFrameConfig
 * @property {Phaser.Tilemaps.TilemapLayer} [collisionLayer]
 */
export class Character {
  /** @type {Phaser.Scene} */
  _scene;
  /** @type {Phaser.GameObjects.Sprite} */
  _phaserGameObject;
  /** @type {import('../../common/direction.js').Direction} */
  _direction;
  /** @type {boolean} */
  _isMoving;
  /** @type {import('../../types/typedef').Coordinate} */
  _targetPosition;
  /** @type {import('../../types/typedef').Coordinate} */
  _previousTargetPosition;
  /** @type {()=> void | undefined} */
  _spriteGridMovementFinishedCallback;
  /** @type {CharacterIdleFrameConfig} */
  _idleFrameConfig;
  /** @type {import('../../types/typedef').Coordinate} */
  _origin;
  /** @type {Phaser.Tilemaps.TilemapLayer | undefined} */
  _collisionLayer;
  /**
   *
   * @param {CharacterConfig} config
   */
  constructor(config) {
    this._scene = config.scene;
    this._direction = config.direction;
    this._isMoving = false;
    this._targetPosition = { ...config.position };
    this._previousTargetPosition = { ...config.position };
    this._idleFrameConfig = config.idleFrameConfig;
    this._origin = config.origin ? { ...config.origin } : { x: 0, y: 0 };
    this._collisionLayer = config.collisionLayer;
    this._spriteGridMovementFinishedCallback =
      config.spriteGridMovementFinishedCallback;
    this._phaserGameObject = this._scene.add
      .sprite(
        config.position.x,
        config.position.y,
        config.assetKey,
        this._getIdleFrame()
      )
      .setOrigin(0);
  }

  /**
   * @type {Phaser.GameObjects.Sprite}
   */
  get sprite() {
    return this._phaserGameObject;
  }

  /**
   * @type {boolean}
   */
  get isMoving() {
    return this._isMoving;
  }

  /**
   * @type {import('../../common/direction.js').Direction}
   */
  get direction() {
    return this._direction;
  }

  /**
   * @param {import('../../common/direction.js').Direction} direction
   * @returns {void}
   */
  moveCharacter(direction) {
    if (this._isMoving) return;
    this._moveSprite(direction);
  }

  /**
   * @param {DOMHighResTimeStamp} time
   * @returns {void}
   */
  update(time) {
    if (this._isMoving) {
      return;
    }
    const idleFrame =
      this._phaserGameObject.anims.currentAnim?.frames[1].frame.name;
    this._phaserGameObject.anims.stop();
    if (!idleFrame) return;
    switch (this._direction) {
      case DIRECTION.UP:

      case DIRECTION.DOWN:

      case DIRECTION.LEFT:

      case DIRECTION.RIGHT:
        this._phaserGameObject.setFrame(idleFrame);
        break;
      case DIRECTION.NONE:
        break;
      default:
        exhaustiveGuard(this._direction);
    }
  }

  /**
   * @returns {number}
   */
  _getIdleFrame() {
    return this._idleFrameConfig[this._direction];
  }

  /**
   * @param {import('../../common/direction.js').Direction} direction
   * @returns {void}
   */
  _moveSprite(direction) {
    this._direction = direction;
    if (this._isBlockingTile()) return;
    this._isMoving = true;
    this.#handleSpriteMovement();
  }

  /**
   * @returns {boolean}
   */
  _isBlockingTile() {
    if (this._direction === DIRECTION.NONE) return;
    const targetPosition = { ...this._targetPosition };
    const updatedPosition = getTargetPositionFromGameObjectPositionAndDirection(
      targetPosition,
      this._direction
    );
    return this.#doesPositionCollideWithCollisionLayer(updatedPosition);
  }

  /**
   * @returns {void}
   */
  #handleSpriteMovement() {
    if (this._direction === DIRECTION.NONE) return;
    const updatedPosition = getTargetPositionFromGameObjectPositionAndDirection(
      this._targetPosition,
      this._direction
    );
    this._previousTargetPosition = { ...this._targetPosition };
    this._targetPosition.x = updatedPosition.x;
    this._targetPosition.y = updatedPosition.y;

    this._scene.add.tween({
      delay: 0,
      duration: 600,
      y: {
        from: this._phaserGameObject.y,
        start: this._phaserGameObject.y,
        to: this._targetPosition.y,
      },
      x: {
        from: this._phaserGameObject.x,
        start: this._phaserGameObject.x,
        to: this._targetPosition.x,
      },
      targets: this._phaserGameObject,
      onComplete: () => {
        this._isMoving = false;
        this._previousTargetPosition = { ...this._targetPosition };
        this._spriteGridMovementFinishedCallback?.();
      },
    });
  }

  /**
   * @param {import('../../types/typedef').Coordinate} position
   * @returns {boolean}
   */
  #doesPositionCollideWithCollisionLayer(position) {
    if (!this._collisionLayer) return false;
    const {x,y} = position;
    const tile = this._collisionLayer.getTileAtWorldXY(x,y,true);
    return tile?.index !== -1;
  }
}
