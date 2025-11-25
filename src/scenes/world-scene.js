import Phaser from "../lib/phaser.js";
import { WORLD_ASSET_KEYS } from "../assets/asset-keys.js";
import { SCENE_KEYS } from "./scene-keys.js";
import { Player } from "../world/characters/player.js";
import { Controls } from "../utils/controls.js";
import { DIRECTION } from "../common/direction.js";
import { TILE_SIZE, TILED_COLLISION_LAYER_ALPHA } from "../config.js";
import { DATA_MANAGER_STORE_KEYS, dataManager } from "../utils/data-manager.js";

export class WorldScene extends Phaser.Scene {
  /** @type {Controls} */
  #controls;
  /** @type {Player} */
  #player;
  /** @type {Phaser.Tilemaps.TilemapLayer} */
  #encounterLayer;
  /** @type {boolean} */
  #wildMonsterEncountered;
  constructor() {
    super({
      key: SCENE_KEYS.WORLD_SCENE,
    });
  }
  init() {
    this.#wildMonsterEncountered = false;
  }

  create() {
    const x = 6 * TILE_SIZE;
    const y = 22 * TILE_SIZE;
    this.cameras.main.setBounds(0, 0, 1280, 2176);
    this.cameras.main.setZoom(0.8);
    this.cameras.main.centerOn(x, y);

    const map = this.make.tilemap({
      key: WORLD_ASSET_KEYS.WORLD_MAIN_LEVEL,
    });
    const collisionTiles = map.addTilesetImage(
      "collision",
      WORLD_ASSET_KEYS.WORLD_COLLISON
    );
    if (!collisionTiles) {
      console.warn(
        `[${WorldScene.name}:create] encountered error while adding collision tileset using data from tiled`
      );
      return;
    }
    const collisionLayer = map.createLayer("Collision", collisionTiles, 0, 0);
    if (!collisionLayer) {
      console.warn(
        `[${WorldScene.name}:create] encountered error while creating collision layer using data from tiled`
      );
      return;
    }
    collisionLayer.setAlpha(TILED_COLLISION_LAYER_ALPHA).setDepth(2);
    const encounterTiles = map.addTilesetImage(
      "encounter",
      WORLD_ASSET_KEYS.WORLD_ENCOUNTER_ZONE
    );
    if (!encounterTiles) {
      console.warn(
        `[${WorldScene.name}:create] encountered error while adding encounter tileset using data from tiled`
      );
      return;
    }
    this.#encounterLayer = map.createLayer("Encounter", encounterTiles, 0, 0);
    if (!this.#encounterLayer) {
      console.warn(
        `[${WorldScene.name}:create] encountered error while creating encounter layer using data from tiled`
      );
      return;
    }
    this.#encounterLayer.setAlpha(TILED_COLLISION_LAYER_ALPHA).setDepth(2);
    this.add.image(0, 0, WORLD_ASSET_KEYS.WORLD_BACKGROUND, 0).setOrigin(0);
    this.#player = new Player({
      scene: this,
      position: dataManager.store.get(DATA_MANAGER_STORE_KEYS.PLAYER_POSITION),
      direction: dataManager.store.get(
        DATA_MANAGER_STORE_KEYS.PLAYER_DIRECTION
      ),
      collisionLayer: collisionLayer,
      spriteGridMovementFinishedCallback: () => {
        this.#handlePlayerMovementUpdate();
      },
    });
    this.cameras.main.startFollow(this.#player.sprite);
    this.add.image(0, 0, WORLD_ASSET_KEYS.WORLD_FOREGROUND, 0).setOrigin(0);
    this.#controls = new Controls(this);
    this.cameras.main.fadeIn(1000, 0, 0, 0);
  }
  update(time) {
    if (this.#wildMonsterEncountered) {
      this.#player.update(time);
      return;
    }
    const selectedDirection = this.#controls.getDirectionKeyPressedDown();
    if (selectedDirection !== DIRECTION.NONE) {
      this.#player.moveCharacter(selectedDirection);
    }
    this.#player.update(time);
  }
  #handlePlayerMovementUpdate() {
    dataManager.store.set(DATA_MANAGER_STORE_KEYS.PLAYER_POSITION, {
      x: this.#player.sprite.x,
      y: this.#player.sprite.y,
    });
    dataManager.store.set(
      DATA_MANAGER_STORE_KEYS.PLAYER_DIRECTION,
      this.#player.direction
    );
    if (!this.#encounterLayer) {
      return;
    }
    const isInEncounterZone =
      this.#encounterLayer.getTileAtWorldXY(
        this.#player.sprite.x,
        this.#player.sprite.y,
        true
      ).index !== -1;
    if (!isInEncounterZone) {
      return;
    }
    console.log(
      `[${WorldScene.name}:handlePlayerMovementUpdate] player is in encounter zone`
    );
    this.#wildMonsterEncountered = Math.random() < 0.2;
    if (this.#wildMonsterEncountered) {
      console.log(
        `[${WorldScene.name}:handlePlayerMovementUpdate] wild monster encountered`
      );
      this.cameras.main.fadeOut(2000);
      this.cameras.main.once(
        Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE,
        () => {
          this.scene.start(SCENE_KEYS.BATTLE_SCENE);
        }
      );
    }
  }
}
