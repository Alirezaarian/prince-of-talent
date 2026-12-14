(() => {
  var __create = Object.create;
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __getProtoOf = Object.getPrototypeOf;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __commonJS = (cb, mod) => function __require() {
    try {
      return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
    } catch (e) {
      throw mod = 0, e;
    }
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
    // If the importer is in node compatibility mode or this is not an ESM
    // file that has been converted to a CommonJS file using a Babel-
    // compatible transform (i.e. "__esModule" has not been set), then set
    // "default" to the CommonJS "module.exports" for node compatibility.
    isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
    mod
  ));

  // ../tmp/pf-build-phaser-shim-do7WkR/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-do7WkR/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/audio.ts
  var DungeonAudio = class {
    ctx = null;
    buffers = /* @__PURE__ */ new Map();
    bgm = null;
    unlocked = false;
    muted = false;
    loadingStarted = false;
    isMuted() {
      return this.muted;
    }
    unlockAndStartBgm() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) {
          this.ctx = new AudioCtx();
        }
      }
      if (this.ctx && this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {
        });
      }
      if (!this.loadingStarted) {
        this.loadingStarted = true;
        this.loadAllSfx();
      }
      if (!this.bgm) {
        this.bgm = new Audio("assets/audio/dungeon_bgm.mp3");
        this.bgm.loop = true;
        this.bgm.volume = 0.34;
      }
      this.unlocked = true;
      this.bgm.muted = this.muted;
      if (!this.muted) {
        this.bgm.play().catch(() => {
        });
      }
    }
    toggleMute() {
      this.muted = !this.muted;
      if (this.bgm) {
        this.bgm.muted = this.muted;
        if (!this.muted && this.unlocked) {
          this.bgm.play().catch(() => {
          });
        }
      }
      return this.muted;
    }
    playSfx(key, volume = 0.55) {
      if (this.muted || !this.unlocked || !this.ctx) return;
      const buf = this.buffers.get(key);
      if (!buf) return;
      try {
        const src = this.ctx.createBufferSource();
        const gain = this.ctx.createGain();
        src.buffer = buf;
        gain.gain.value = volume;
        src.connect(gain);
        gain.connect(this.ctx.destination);
        src.start();
      } catch {
      }
    }
    async loadAllSfx() {
      if (!this.ctx) return;
      const keys = [
        "step",
        "careful_step",
        "jump",
        "land",
        "skid",
        "fall",
        "gate_open",
        "plate_click",
        "math_correct",
        "math_wrong",
        "sword_swing",
        "sword_hit",
        "sword_block",
        "hero_hurt",
        "guard_defeat"
      ];
      await Promise.all(
        keys.map(async (k) => {
          try {
            const res = await fetch(`assets/audio/${k}.wav`);
            if (!res.ok) return;
            const arr = await res.arrayBuffer();
            if (!this.ctx) return;
            const decoded = await this.ctx.decodeAudioData(arr);
            this.buffers.set(k, decoded);
          } catch {
          }
        })
      );
    }
  };

  // src/level.ts
  var TILE_SIZE = 48;
  var GRID_COLS = 18;
  var GRID_ROWS = 9;
  var WORLD_WIDTH = GRID_COLS * TILE_SIZE;
  var WORLD_HEIGHT = GRID_ROWS * TILE_SIZE;
  function normalizeLayout(rows, expectedCols) {
    return rows.map((r) => {
      if (r.length === expectedCols) return r;
      if (r.length < expectedCols) return r.padEnd(expectedCols, "#");
      return r.slice(0, expectedCols);
    });
  }
  var LEVEL_1_LAYOUT = normalizeLayout(
    [
      "########################",
      // 0
      "#CCCCCCCCCCCCCCCCCCCCCC#",
      // 1
      "#.AT.PG..B..A.T#A.B.TPE#",
      // 2: Gate 1 (6), decoy alcove (12..14), wall (15), Exit (22)
      "#....PG........#.....PE#",
      // 3
      "#FFFFFFFF..FFFF#FFFF..F#",
      // 4: Drop shaft 9..10, East climb shaft 20..21 (ledge at 22!)
      "#########..#########..##",
      // 5
      "#.B..A..T..P..PG.A.BF.A#",
      // 6: West dead-end (1..8), Gate 2 (15), Step ledge col 20 -> climb to 22/19!
      "#.......P.....PG......P#",
      // 7
      "#FFFFFFFFFFFFFFFFFFFFFF#",
      // 8: Solid lower floor
      "########################",
      // 9
      "########################"
      // 10
    ],
    24
  );
  var LEVEL_2_LAYOUT = normalizeLayout(
    [
      "##########################",
      // 0
      "#CCCCCCCCCCCCCCCCCCCCCCCC#",
      // 1
      "#.AT.PG..B..A#A.E.P..T.BA#",
      // 2: Top: Gate 1 (6), wall (13), Exit (16)
      "#....PG......#..E.P.....P#",
      // 3
      "#FFFFFFFFF..F#FFFFFFFF..F#",
      // 4: West drop 10..11, East climb 22..23
      "##########..##########..##",
      // 5
      "#.B..T..A....T..A.#A.BF.A#",
      // 6: Mid: West dead-end, drop 16..17, wall (18), East shaft step col 22!
      "#.......P.........#.....P#",
      // 7
      "#FFFFFFFFFFFFFFF..#FFF.FF#",
      // 8: Mid drop 16..17; East shaft open 22, ledge 23!
      "################..####..##",
      // 9
      "#.A.T..B..P...PG..A..TF.B#",
      // 10: Bottom: Gate 2 (15), step col 22 -> climb right to 23 (row 8)!
      "#.........P...PG........P#",
      // 11
      "#FFFFFFFFFFFFFFFFFFFFFFFF#",
      // 12: Solid bottom floor
      "##########################"
      // 13
    ],
    26
  );
  var LEVEL_3_LAYOUT = normalizeLayout(
    [
      "############################",
      // 0
      "#CCCCCCCCCCCCCCCCCCCCCCCCCC#",
      // 1
      "#.T.A.PG..B..A.T#A.B..T..AB#",
      // 2: Top: Gate 1 (7), decoy east (13..15), wall (16)
      "#.....PG........#.........P#",
      // 3
      "#FFFFFFFFFF..FFF#FFFFFFFFFF#",
      // 4: Drop shaft 11..12
      "###########..###############",
      // 5
      "#.A.B..T....A..T.PG..A.T..B#",
      // 6: Mid: West dead-end, Gate 2 (18)
      "#..........P.....PG.......P#",
      // 7
      "#FFFFFFFFFFFFFFFFFFFFFFF..F#",
      // 8: East drop shaft 24..25
      "########################..##",
      // 9
      "#.E.P.T..PG..B..A..T..B..A.#",
      // 10: Bottom: Exit (2), Gate 3 (10)
      "#.E.P....PG...............P#",
      // 11
      "#FFFFFFFFFFFFFFFFFFFFFFFFFF#",
      // 12: Solid bottom floor
      "############################"
      // 13
    ],
    28
  );
  var LEVEL_4_LAYOUT = normalizeLayout(
    [
      "############################",
      // 0
      "#CCCCCCCCCCCCCCCCCCCCCCCCCC#",
      // 1
      "#.T..A.B..T....PG..A.BT..PE#",
      // 2: Top: Gate 3 (16), Exit (26)
      "#..............PG........PE#",
      // 3
      "#FF..FFFFFFFFFFFFFFFFFFFFFF#",
      // 4: Left climb shaft 3..4
      "###..#######################",
      // 5
      "#.A.F..T...PG..B..A..T..B.A#",
      // 6: Mid: Step col 4 -> climb right to 5! Gate 2 (12)
      "#..........PG.............P#",
      // 7
      "#FFFFFFFFFFFFFFFFFFF..FFFFF#",
      // 8: Right climb shaft 20..21 + East dead-end (22..26)
      "####################..######",
      // 9
      "#.T..A.PG..B..A..T..F..B.AT#",
      // 10: Bottom: Gate 1 (8), Step col 20 -> climb left to 19! East decoy (22..26)
      "#......PG.................P#",
      // 11
      "#FFFFFFFFFFFFFFFFFFFFFFFFFF#",
      // 12: Solid bottom floor
      "############################"
      // 13
    ],
    28
  );
  var LEVEL_5_LAYOUT = normalizeLayout(
    [
      "##############################",
      // 0
      "#CCCCCCCCCCCCCCCCCCCCCCCCCCCC#",
      // 1
      "#.AT.PG..B..A#E.P..T.PG..A.BT#",
      // 2: Top: Gate 1 (6), wall (13), Exit (14), Gate 3 (22)
      "#....PG......#E.P....PG.....P#",
      // 3
      "#FFFFFFFFF..F#FFFFFFFFFFFF..F#",
      // 4: West drop 10..11, East climb 26..27
      "##########..##############..##",
      // 5
      "#.B..T..A....T...PG..A..B.F.A#",
      // 6: Mid: Gate 2 (18), Step col 26 -> climb left to 25!
      "#.......P........PG.........P#",
      // 7
      "#FFFFFFFFFFFFF..FFFFFF..FFFFF#",
      // 8: 2-tile chasm 14..15 & crypt climb-out 22..23
      "##############..######..######",
      // 9
      "#.T..A..B..P.....T..A.F..B..T#",
      // 10: Lower crypt bypass! Step col 22 -> climb left to 21!
      "#..........P................P#",
      // 11
      "#FFFFFFFFFFFFFFFFFFFFFFFFFFFF#",
      // 12: Solid lower crypt floor
      "##############################"
      // 13
    ],
    30
  );
  var LEVEL_6_LAYOUT = normalizeLayout(
    [
      "################################",
      // 0
      "#CCCCCCCCCCCCCCCCCCCCCCCCCCCCCC#",
      // 1
      "#.T.PG..A..T..B...A..T..B..A..T#",
      // 2: Top: Gate 1 (5) + decoy far-east balcony
      "#...PG........................P#",
      // 3
      "#FFFFFFFFF..FFF..FFFFF..FFFFFFF#",
      // 4: Bridge gaps 10..11, 15..16; drop shaft 22..23
      "##########..###..#####..########",
      // 5
      "#.A.B...T.....PG..B..A..T.F..B.#",
      // 6: Mid: Gate 2 (15), step col 26 (decoys)
      "#.............PG...............#",
      // 7
      "#FFFF..FFFFFFFFFFFFFFFFFFFFFFFF#",
      // 8: West drop shaft at 5..6
      "#####..#########################",
      // 9
      "#.T....B..A..T..B..A.PG..T.A.PE#",
      // 10: Bottom: Gate 3 (22), Exit (30)
      "#....................PG......PE#",
      // 11
      "#FFFFFFFFFFFFFFFFFFFFFFFFFFFFFF#",
      // 12: Solid bottom floor
      "################################"
      // 13
    ],
    32
  );
  var LEVEL_7_LAYOUT = normalizeLayout(
    [
      "################################",
      // 0
      "#CCCCCCCCCCCCCCCCCCCCCCCCCCCCCC#",
      // 1
      "#.AT.PG..B..A#A.E.P..T.PG..B.AT#",
      // 2: Top: Gate 1 (6), wall (13), Exit (16), Gate 4 (24)
      "#....PG......#..E.P....PG......#",
      // 3
      "#FFFFFFFFF..F#FFFFFFFFFFFFF..FF#",
      // 4: West drop 10..11, Far-east climb 27..28
      "##########..###############..###",
      // 5
      "#.B.T...A....PG..A..T.#A.B.F..A#",
      // 6: Mid: Gate 2 (14), wall (22), step col 27 -> climb left to 26 (row 4)!
      "#............PG.......#.......P#",
      // 7
      "#FFFFFFFFFFFFFFFFFF..F#FFFF.FFF#",
      // 8: Mid drop 19..20; east shaft open at 27, step ledge at 28!
      "###################..######..###",
      // 9
      "#.A.T..B..P....T....B.PG..AF..B#",
      // 10: Bottom: Gate 3 (23), step col 27 -> climb right to 28 (row 8)!
      "#.........P...........PG.......#",
      // 11
      "#FFFFFFFFFFFFFFFFFFFFFFFFFFFFFF#",
      // 12: Solid bottom floor
      "################################",
      // 13
      "################################"
      // 14
    ],
    32
  );
  var LEVEL_8_LAYOUT = normalizeLayout(
    [
      "##################################",
      // 0
      "#CCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCC#",
      // 1
      "#.A.T..B..T..A..B..PG..A..T..B..A#",
      // 2: Top: Gate 3 (20)
      "#..................PG...........P#",
      // 3
      "#FFFFFFFFF..FFFFFFFFFFFFFFFFF..FF#",
      // 4: West drop 10..11, East climb 29..30
      "##########..#################..###",
      // 5
      "#.E.P.PG..T..#..A..T.PG..A.B.F..A#",
      // 6: Mid-left: Exit (2), Gate 4 (7), wall (13) | Mid-right: Gate 2 (22), step col 29!
      "#.E.P.PG.....#.......PG.........P#",
      // 7
      "#FFFFFFFFFFFF#FF..FFFFFFFFFFFFFFF#",
      // 8: Mid-east climb opening 16..17
      "################..################",
      // 9
      "#.T.A.PG..B..A..F..T..A..B..T..A.#",
      // 10: Bottom: Gate 1 (7), step col 16 + east dead-end (19..32)
      "#.....PG.........................#",
      // 11
      "#FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF#",
      // 12: Solid bottom floor
      "##################################",
      // 13
      "##################################"
      // 14
    ],
    34
  );
  var LEVEL_9_LAYOUT = normalizeLayout(
    [
      "####################################",
      // 0
      "#CCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCC#",
      // 1
      "#.AT.PG..B..A#A.E.P..T..PG..B..A..T#",
      // 2: F1: Gate 1 (6), wall (13), Exit (16), Gate 4 (25)
      "#....PG......#..E.P.....PG........P#",
      // 3
      "#FFFFFFFFF..F#FFFFFFFFFFFFFFFFF..FF#",
      // 4: Drop 10..11, Far-east climb 31..32
      "##########..###################..###",
      // 5
      "#.B.T..A....T..PG..B..A#A.B.T..F..A#",
      // 6: F2: Gate 2 (16), wall (23), step col 31 -> climb left to 30 (row 4)!
      "#..............PG......#..........P#",
      // 7
      "#FFFFFFFFFFFFFFFFFFF..F#FFFFFFF.FFF#",
      // 8: Drop 20..21; East shaft open 31, step ledge 32!
      "####################..#########..###",
      // 9
      "#.T..A..B....T..A..B...A..T..B.F..A#",
      // 10: F3: Winding gallery, step col 31 -> climb right to 32 (row 8)!
      "#.................................P#",
      // 11
      "#FFFFFFFFFF..FFFFFFFFFFFFFFFFFF.FFF#",
      // 12: Drop 11..12; East shaft open 31, step ledge 32!
      "###########..##################..###",
      // 13
      "#.A.B..T......A..T..PG..B..A..TF..B#",
      // 14: F4: Gate 3 (21), step col 31 -> climb right to 32 (row 12)!
      "#...................PG............P#",
      // 15
      "#FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF#",
      // 16: Solid deep vault floor
      "####################################"
      // 17
    ],
    36
  );
  var LEVEL_10_LAYOUT = normalizeLayout(
    [
      "######################################",
      // 0
      "#CCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCC#",
      // 1
      "#.T.PG..A.B.A#A.E.P..T...PG..B..A..T.#",
      // 2: F1: Gate 1 (5), wall (13), Exit (16), Gate 5 (26)
      "#...PG.......#..E.P......PG.........P#",
      // 3
      "#FFFFFFFFF..F#FFFFFFFFFFFFFFFFFFF..FF#",
      // 4: Drop 10..11, Grand east climb 33..34
      "##########..#####################..###",
      // 5
      "#.A.B..T....A..PG..B..A.#A.B..T..F..A#",
      // 6: F2: Gate 2 (16), wall (24), step col 33 -> climb left to 32 (row 4)!
      "#..............PG.......#...........P#",
      // 7
      "#FFFFFFFFFFFFFFFFFFFF..F#FFFFFFFF.FFF#",
      // 8: Drop 21..22; East shaft open 33, step ledge 34!
      "#####################..##########..###",
      // 9
      "#.B..T...A.PG..T..B..A...T..A..B.F..A#",
      // 10: F3: Gate 3 (12), step col 33 -> climb right to 34 (row 8)!
      "#..........PG.......................P#",
      // 11
      "#FFFF..FFFFFFFFFFFFFFFFFFFFFFFFFF.FFF#",
      // 12: West drop 5..6; East shaft open 33, step ledge 34!
      "#####..##########################..###",
      // 13
      "#.T....B..A..T...PG..B..A..T..A..F..B#",
      // 14: F4: Gate 4 (18), step col 33 -> climb right to 34 (row 12)!
      "#................PG.................P#",
      // 15
      "#FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF#",
      // 16: Solid royal crypt floor
      "######################################"
      // 17
    ],
    38
  );
  var HERO_SPAWN_COL = 2;
  var HERO_SPAWN_FLOOR_ROW = 4;
  var LEVELS = [
    {
      id: 1,
      nameFa: "\u062A\u0627\u0644\u0627\u0631 \u0644\u0627\u062C\u0648\u0631\u062F",
      subtitleFa: "\u0647\u0632\u0627\u0631\u062A\u0648\u06CC \u0686\u0631\u062E\u0634\u06CC \u062F\u0648\u0637\u0628\u0642\u0647 \u0628\u0627 \u0646\u0642\u0634 \u0647\u0646\u062F\u0633\u06CC \u0644\u0627\u062C\u0648\u0631\u062F\u06CC",
      themeId: 1,
      themeBgHex: "#081024",
      themeRimColor: 16772793,
      cols: 24,
      rows: 11,
      layout: LEVEL_1_LAYOUT,
      spawnCol: 2,
      spawnFloorRow: 4,
      exitCol: 22,
      exitTopRow: 2,
      exitFloorRow: 4,
      pitRespawnRow: null,
      guardHp: 3,
      checkpoints: [
        { minCol: 0, col: 2, floorRow: 4 },
        { minCol: 9, col: 9, floorRow: 8 }
      ],
      gates: [
        { id: 1, col: 6, topRow: 2, bottomRow: 3, floorRow: 4, plateCol: null, guardSpawnCol: 8.5, guardStopCol: 7.4, guardExitCol: 8.8 },
        { id: 2, col: 15, topRow: 6, bottomRow: 7, floorRow: 8, plateCol: 14, guardSpawnCol: 18.2, guardStopCol: 16.5, guardExitCol: 19 }
      ]
    },
    {
      id: 2,
      nameFa: "\u062F\u0647\u0644\u06CC\u0632 \u0634\u0628\u200C\u0637\u0644\u0627\u06CC\u06CC",
      subtitleFa: "\u0647\u0632\u0627\u0631\u062A\u0648\u06CC \u0627\u0633\u0644\u06CC\u0645\u06CC \u06F3 \u0637\u0628\u0642\u0647 \u0628\u0627 \u0628\u0646\u200C\u0628\u0633\u062A\u200C\u0647\u0627 \u0648 \u0635\u0639\u0648\u062F \u0634\u0631\u0642\u06CC",
      themeId: 2,
      themeBgHex: "#0b0908",
      themeRimColor: 16771210,
      cols: 26,
      rows: 14,
      layout: LEVEL_2_LAYOUT,
      spawnCol: 2,
      spawnFloorRow: 4,
      exitCol: 16,
      exitTopRow: 2,
      exitFloorRow: 4,
      pitRespawnRow: null,
      guardHp: 3,
      checkpoints: [
        { minCol: 0, col: 2, floorRow: 4 },
        { minCol: 10, col: 10, floorRow: 8 },
        { minCol: 16, col: 16, floorRow: 12 }
      ],
      gates: [
        { id: 1, col: 6, topRow: 2, bottomRow: 3, floorRow: 4, plateCol: null, guardSpawnCol: 8.6, guardStopCol: 7.4, guardExitCol: 9 },
        { id: 2, col: 15, topRow: 10, bottomRow: 11, floorRow: 12, plateCol: 14, guardSpawnCol: 18.8, guardStopCol: 16.8, guardExitCol: 19.6 }
      ]
    },
    {
      id: 3,
      nameFa: "\u0628\u0627\u063A \u0632\u0645\u0631\u062F",
      subtitleFa: "\u0647\u0632\u0627\u0631\u062A\u0648\u06CC \u0632\u0645\u0631\u062F\u06CC\u0646 \u06F3 \u0637\u0628\u0642\u0647 \u0628\u0627 \u0645\u0633\u06CC\u0631 \u0645\u0627\u0631\u067E\u06CC\u0686 \u0648 \u06F3 \u062F\u0631\u0648\u0627\u0632\u0647",
      themeId: 3,
      themeBgHex: "#051a13",
      themeRimColor: 16772252,
      cols: 28,
      rows: 14,
      layout: LEVEL_3_LAYOUT,
      spawnCol: 2,
      spawnFloorRow: 4,
      exitCol: 2,
      exitTopRow: 10,
      exitFloorRow: 12,
      pitRespawnRow: null,
      guardHp: 3,
      checkpoints: [
        { minCol: 0, col: 2, floorRow: 4 },
        { minCol: 11, col: 11, floorRow: 8 },
        { minCol: 18, col: 22, floorRow: 12 }
      ],
      gates: [
        { id: 1, col: 7, topRow: 2, bottomRow: 3, floorRow: 4, plateCol: null, guardSpawnCol: 9.8, guardStopCol: 8.4, guardExitCol: 10.3 },
        { id: 2, col: 18, topRow: 6, bottomRow: 7, floorRow: 8, plateCol: 17, guardSpawnCol: 21.4, guardStopCol: 19.6, guardExitCol: 22 },
        { id: 3, col: 10, topRow: 10, bottomRow: 11, floorRow: 12, plateCol: 11, guardSpawnCol: 6.5, guardStopCol: 8.5, guardExitCol: 5.5 }
      ]
    },
    {
      id: 4,
      nameFa: "\u0628\u0631\u062C \u0634\u0634\u200C\u0636\u0644\u0639\u06CC",
      subtitleFa: "\u0635\u0639\u0648\u062F \u0632\u06CC\u06AF\u0632\u0627\u06AF\u06CC \u0627\u0632 \u06F3 \u0637\u0628\u0642\u0647 \u0628\u0627 \u0634\u0628\u06A9\u0647\u0654 \u0637\u0644\u0627\u06CC\u06CC \u0648 \u06AF\u0631\u0641\u062A\u0646 \u0644\u0628\u0647",
      themeId: 4,
      themeBgHex: "#0d0c0b",
      themeRimColor: 16771224,
      cols: 28,
      rows: 14,
      layout: LEVEL_4_LAYOUT,
      spawnCol: 2,
      spawnFloorRow: 12,
      exitCol: 26,
      exitTopRow: 2,
      exitFloorRow: 4,
      pitRespawnRow: null,
      guardHp: 4,
      checkpoints: [
        { minCol: 0, col: 2, floorRow: 12 },
        { minCol: 10, col: 18, floorRow: 8 },
        { minCol: 6, col: 6, floorRow: 4 }
      ],
      gates: [
        { id: 1, col: 8, topRow: 10, bottomRow: 11, floorRow: 12, plateCol: null, guardSpawnCol: 11.4, guardStopCol: 9.5, guardExitCol: 12.2 },
        { id: 2, col: 12, topRow: 6, bottomRow: 7, floorRow: 8, plateCol: 13, guardSpawnCol: 8.4, guardStopCol: 10.4, guardExitCol: 7.4 },
        { id: 3, col: 16, topRow: 2, bottomRow: 3, floorRow: 4, plateCol: 15, guardSpawnCol: 19.8, guardStopCol: 17.6, guardExitCol: 21 }
      ]
    },
    {
      id: 5,
      nameFa: "\u0634\u0628\u0633\u062A\u0627\u0646 \u0639\u0642\u06CC\u0642",
      subtitleFa: "\u0647\u0632\u0627\u0631\u062A\u0648\u06CC \u0634\u0627\u062E\u0647\u200C\u062F\u0627\u0631 \u06AF\u0644\u200C\u0648\u0628\u0648\u062A\u0647 \u0628\u0627 \u0633\u0631\u062F\u0627\u0628 \u0632\u06CC\u0631\u0632\u0645\u06CC\u0646\u06CC \u0648 \u0645\u0633\u06CC\u0631 \u0628\u0631\u06AF\u0634\u062A",
      themeId: 5,
      themeBgHex: "#170e09",
      themeRimColor: 16773822,
      cols: 30,
      rows: 14,
      layout: LEVEL_5_LAYOUT,
      spawnCol: 2,
      spawnFloorRow: 4,
      exitCol: 14,
      exitTopRow: 2,
      exitFloorRow: 4,
      pitRespawnRow: null,
      guardHp: 4,
      checkpoints: [
        { minCol: 0, col: 2, floorRow: 4 },
        { minCol: 10, col: 10, floorRow: 8 },
        { minCol: 20, col: 24, floorRow: 4 }
      ],
      gates: [
        { id: 1, col: 6, topRow: 2, bottomRow: 3, floorRow: 4, plateCol: null, guardSpawnCol: 8.6, guardStopCol: 7.4, guardExitCol: 9 },
        { id: 2, col: 18, topRow: 6, bottomRow: 7, floorRow: 8, plateCol: 17, guardSpawnCol: 21.2, guardStopCol: 19.5, guardExitCol: 21.6 },
        { id: 3, col: 22, topRow: 2, bottomRow: 3, floorRow: 4, plateCol: 23, guardSpawnCol: 18.6, guardStopCol: 20.5, guardExitCol: 17.5 }
      ]
    },
    {
      id: 6,
      nameFa: "\u067E\u0644\u200C\u0647\u0627\u06CC \u0644\u0627\u062C\u0648\u0631\u062F\u06CC",
      subtitleFa: "\u067E\u0644\u200C\u0647\u0627\u06CC \u0642\u0648\u0633\u06CC \u0648 \u067E\u06CC\u0686\u200C\u0648\u062E\u0645 \u0632\u06CC\u0631\u0632\u0645\u06CC\u0646\u06CC \u06F3 \u0637\u0628\u0642\u0647",
      themeId: 1,
      themeBgHex: "#081024",
      themeRimColor: 16772793,
      cols: 32,
      rows: 14,
      layout: LEVEL_6_LAYOUT,
      spawnCol: 2,
      spawnFloorRow: 4,
      exitCol: 30,
      exitTopRow: 10,
      exitFloorRow: 12,
      pitRespawnRow: null,
      guardHp: 4,
      checkpoints: [
        { minCol: 0, col: 2, floorRow: 4 },
        { minCol: 18, col: 21, floorRow: 8 },
        { minCol: 5, col: 7, floorRow: 12 }
      ],
      gates: [
        { id: 1, col: 5, topRow: 2, bottomRow: 3, floorRow: 4, plateCol: null, guardSpawnCol: 8.2, guardStopCol: 6.4, guardExitCol: 8.8 },
        { id: 2, col: 15, topRow: 6, bottomRow: 7, floorRow: 8, plateCol: 16, guardSpawnCol: 11.4, guardStopCol: 13.4, guardExitCol: 10.4 },
        { id: 3, col: 22, topRow: 10, bottomRow: 11, floorRow: 12, plateCol: 21, guardSpawnCol: 25.8, guardStopCol: 23.6, guardExitCol: 26.8 }
      ]
    },
    {
      id: 7,
      nameFa: "\u062A\u0627\u0644\u0627\u0631 \u0622\u06CC\u0646\u0647 \u0648 \u0633\u0627\u06CC\u0647",
      subtitleFa: "\u0647\u0632\u0627\u0631\u062A\u0648\u06CC \u0627\u0633\u0644\u06CC\u0645\u06CC \u062F\u0648 \u0628\u0627\u0644 \u0628\u0627 \u06F4 \u062F\u0631\u0648\u0627\u0632\u0647 \u0648 \u0635\u0639\u0648\u062F \u0627\u0632 \u0628\u0631\u062C \u0634\u0631\u0642\u06CC",
      themeId: 2,
      themeBgHex: "#0b0908",
      themeRimColor: 16771210,
      cols: 32,
      rows: 15,
      layout: LEVEL_7_LAYOUT,
      spawnCol: 2,
      spawnFloorRow: 4,
      exitCol: 16,
      exitTopRow: 2,
      exitFloorRow: 4,
      pitRespawnRow: null,
      guardHp: 4,
      checkpoints: [
        { minCol: 0, col: 2, floorRow: 4 },
        { minCol: 10, col: 10, floorRow: 8 },
        { minCol: 19, col: 19, floorRow: 12 }
      ],
      gates: [
        { id: 1, col: 6, topRow: 2, bottomRow: 3, floorRow: 4, plateCol: null, guardSpawnCol: 8.6, guardStopCol: 7.4, guardExitCol: 9 },
        { id: 2, col: 14, topRow: 6, bottomRow: 7, floorRow: 8, plateCol: 13, guardSpawnCol: 17.4, guardStopCol: 15.5, guardExitCol: 18 },
        { id: 3, col: 23, topRow: 10, bottomRow: 11, floorRow: 12, plateCol: 22, guardSpawnCol: 26.2, guardStopCol: 24.5, guardExitCol: 26.6 },
        { id: 4, col: 24, topRow: 2, bottomRow: 3, floorRow: 4, plateCol: 25, guardSpawnCol: 20.4, guardStopCol: 22.4, guardExitCol: 19.6 }
      ]
    },
    {
      id: 8,
      nameFa: "\u062F\u0698 \u0627\u0631\u06AF \u0632\u0645\u0631\u062F",
      subtitleFa: "\u0642\u0644\u0639\u0647\u0654 \u0632\u0645\u0631\u062F\u06CC\u0646 \u06F3 \u0637\u0628\u0642\u0647 \u0628\u0627 \u062A\u0627\u0644\u0627\u0631 \u0645\u062E\u0641\u06CC \u063A\u0631\u0628\u06CC \u0648 \u06F4 \u062F\u0631\u0648\u0627\u0632\u0647",
      themeId: 3,
      themeBgHex: "#051a13",
      themeRimColor: 16772252,
      cols: 34,
      rows: 15,
      layout: LEVEL_8_LAYOUT,
      spawnCol: 2,
      spawnFloorRow: 12,
      exitCol: 2,
      exitTopRow: 6,
      exitFloorRow: 8,
      pitRespawnRow: null,
      guardHp: 5,
      checkpoints: [
        { minCol: 0, col: 2, floorRow: 12 },
        { minCol: 18, col: 18, floorRow: 8 },
        { minCol: 24, col: 26, floorRow: 4 }
      ],
      gates: [
        { id: 1, col: 7, topRow: 10, bottomRow: 11, floorRow: 12, plateCol: null, guardSpawnCol: 10.6, guardStopCol: 8.5, guardExitCol: 11.4 },
        { id: 2, col: 22, topRow: 6, bottomRow: 7, floorRow: 8, plateCol: 21, guardSpawnCol: 25.6, guardStopCol: 23.6, guardExitCol: 26.4 },
        { id: 3, col: 20, topRow: 2, bottomRow: 3, floorRow: 4, plateCol: 21, guardSpawnCol: 16.4, guardStopCol: 18.4, guardExitCol: 15.4 },
        { id: 4, col: 7, topRow: 6, bottomRow: 7, floorRow: 8, plateCol: 8, guardSpawnCol: 4.5, guardStopCol: 5.7, guardExitCol: 4 }
      ]
    },
    {
      id: 9,
      nameFa: "\u0647\u0632\u0627\u0631\u062A\u0648\u06CC \u0633\u0644\u0637\u0627\u0646",
      subtitleFa: "\u0647\u0632\u0627\u0631\u062A\u0648\u06CC \u0628\u0632\u0631\u06AF \u06F4 \u0637\u0628\u0642\u0647 \u0628\u0627 \u0634\u0628\u06A9\u0647\u0654 \u0637\u0644\u0627\u06CC\u06CC \u0648 \u0646\u06AF\u0647\u0628\u0627\u0646\u0627\u0646 \u0633\u0631\u0633\u062E\u062A",
      themeId: 4,
      themeBgHex: "#0d0c0b",
      themeRimColor: 16771224,
      cols: 36,
      rows: 18,
      layout: LEVEL_9_LAYOUT,
      spawnCol: 2,
      spawnFloorRow: 4,
      exitCol: 16,
      exitTopRow: 2,
      exitFloorRow: 4,
      pitRespawnRow: null,
      guardHp: 5,
      checkpoints: [
        { minCol: 0, col: 2, floorRow: 4 },
        { minCol: 10, col: 10, floorRow: 8 },
        { minCol: 11, col: 11, floorRow: 16 }
      ],
      gates: [
        { id: 1, col: 6, topRow: 2, bottomRow: 3, floorRow: 4, plateCol: null, guardSpawnCol: 8.6, guardStopCol: 7.4, guardExitCol: 9 },
        { id: 2, col: 16, topRow: 6, bottomRow: 7, floorRow: 8, plateCol: 15, guardSpawnCol: 19.2, guardStopCol: 17.4, guardExitCol: 19.6 },
        { id: 3, col: 21, topRow: 14, bottomRow: 15, floorRow: 16, plateCol: 20, guardSpawnCol: 24.8, guardStopCol: 22.6, guardExitCol: 25.6 },
        { id: 4, col: 25, topRow: 2, bottomRow: 3, floorRow: 4, plateCol: 26, guardSpawnCol: 21.4, guardStopCol: 23.4, guardExitCol: 20.4 }
      ]
    },
    {
      id: 10,
      nameFa: "\u062A\u0627\u0644\u0627\u0631 \u062A\u0627\u062C \u0648 \u062A\u062E\u062A",
      subtitleFa: "\u0645\u0631\u062D\u0644\u0647\u0654 \u0646\u0647\u0627\u06CC\u06CC \u2014 \u0647\u0632\u0627\u0631\u062A\u0648\u06CC \u06F4 \u0637\u0628\u0642\u0647 \u0648 \u06F5 \u062F\u0631\u0648\u0627\u0632\u0647\u0654 \u0633\u0644\u0637\u0646\u062A\u06CC",
      themeId: 5,
      themeBgHex: "#170e09",
      themeRimColor: 16773822,
      cols: 38,
      rows: 18,
      layout: LEVEL_10_LAYOUT,
      spawnCol: 2,
      spawnFloorRow: 4,
      exitCol: 16,
      exitTopRow: 2,
      exitFloorRow: 4,
      pitRespawnRow: null,
      guardHp: 5,
      checkpoints: [
        { minCol: 0, col: 2, floorRow: 4 },
        { minCol: 10, col: 10, floorRow: 8 },
        { minCol: 5, col: 7, floorRow: 16 }
      ],
      gates: [
        { id: 1, col: 5, topRow: 2, bottomRow: 3, floorRow: 4, plateCol: null, guardSpawnCol: 8.2, guardStopCol: 6.4, guardExitCol: 8.8 },
        { id: 2, col: 16, topRow: 6, bottomRow: 7, floorRow: 8, plateCol: 15, guardSpawnCol: 19.4, guardStopCol: 17.5, guardExitCol: 20 },
        { id: 3, col: 12, topRow: 10, bottomRow: 11, floorRow: 12, plateCol: 13, guardSpawnCol: 8.6, guardStopCol: 10.5, guardExitCol: 7.8 },
        { id: 4, col: 18, topRow: 14, bottomRow: 15, floorRow: 16, plateCol: 17, guardSpawnCol: 21.8, guardStopCol: 19.6, guardExitCol: 22.8 },
        { id: 5, col: 26, topRow: 2, bottomRow: 3, floorRow: 4, plateCol: 27, guardSpawnCol: 22.2, guardStopCol: 24.4, guardExitCol: 21.2 }
      ]
    }
  ];
  function getLevelById(levelId) {
    return LEVELS.find((lvl) => lvl.id === levelId) ?? LEVELS[0];
  }
  function tileCharAt(level, col, row) {
    if (row < 0 || row >= level.rows || col < 0 || col >= level.cols) {
      return "#";
    }
    return level.layout[row][col];
  }
  function isSolidTileAt(level, col, row) {
    const ch = tileCharAt(level, col, row);
    return ch === "#" || ch === "C" || ch === "F";
  }
  function isSolidTile(col, row) {
    return isSolidTileAt(LEVELS[0], col, row);
  }
  function tileCenterX(col) {
    return col * TILE_SIZE + TILE_SIZE * 0.5;
  }
  function tileTopY(row) {
    return row * TILE_SIZE;
  }
  function worldXToCol(x) {
    return Math.floor(x / TILE_SIZE);
  }
  function worldYToRow(y) {
    return Math.floor(y / TILE_SIZE);
  }
  function toPersianDigits(value) {
    const map = ["\u06F0", "\u06F1", "\u06F2", "\u06F3", "\u06F4", "\u06F5", "\u06F6", "\u06F7", "\u06F8", "\u06F9"];
    return String(value).replace(/\d/g, (d) => map[Number(d)]);
  }
  function normalizeDigitsToAscii(raw) {
    const persian = "\u06F0\u06F1\u06F2\u06F3\u06F4\u06F5\u06F6\u06F7\u06F8\u06F9";
    const arabic = "\u0660\u0661\u0662\u0663\u0664\u0665\u0666\u0667\u0668\u0669";
    return raw.replace(/[۰-۹]/g, (ch) => String(persian.indexOf(ch))).replace(/[٠-٩]/g, (ch) => String(arabic.indexOf(ch))).trim();
  }
  function generateMathQuestion(gateId, levelId = 1) {
    let a;
    let b;
    let op;
    let answer;
    if (levelId <= 1) {
      if (Math.random() < 0.55) {
        a = 4 + Math.floor(Math.random() * 14);
        b = 3 + Math.floor(Math.random() * 11);
        op = "+";
        answer = a + b;
      } else {
        a = 10 + Math.floor(Math.random() * 16);
        b = 3 + Math.floor(Math.random() * Math.min(9, a - 2));
        op = "-";
        answer = a - b;
      }
    } else if (levelId <= 3) {
      if (gateId >= 3 && Math.random() < 0.5) {
        a = 4 + Math.floor(Math.random() * 6);
        b = 3 + Math.floor(Math.random() * 6);
        op = "\xD7";
        answer = a * b;
      } else if (Math.random() < 0.5) {
        a = 16 + Math.floor(Math.random() * 28);
        b = 11 + Math.floor(Math.random() * 24);
        op = "+";
        answer = a + b;
      } else {
        a = 32 + Math.floor(Math.random() * 35);
        b = 12 + Math.floor(Math.random() * 19);
        op = "-";
        answer = a - b;
      }
    } else if (levelId <= 6) {
      const r = Math.random();
      if (r < 0.38 || gateId >= 3) {
        a = 6 + Math.floor(Math.random() * 9);
        b = 4 + Math.floor(Math.random() * 6);
        op = "\xD7";
        answer = a * b;
      } else if (r < 0.7) {
        a = 28 + Math.floor(Math.random() * 48);
        b = 17 + Math.floor(Math.random() * 36);
        op = "+";
        answer = a + b;
      } else {
        a = 54 + Math.floor(Math.random() * 42);
        b = 18 + Math.floor(Math.random() * 34);
        op = "-";
        answer = a - b;
      }
    } else if (levelId <= 8) {
      const r = Math.random();
      if (r < 0.45) {
        a = 9 + Math.floor(Math.random() * 10);
        b = 6 + Math.floor(Math.random() * 6);
        op = "\xD7";
        answer = a * b;
      } else if (r < 0.72) {
        a = 45 + Math.floor(Math.random() * 52);
        b = 27 + Math.floor(Math.random() * 49);
        op = "+";
        answer = a + b;
      } else {
        a = 72 + Math.floor(Math.random() * 56);
        b = 28 + Math.floor(Math.random() * 42);
        op = "-";
        answer = a - b;
      }
    } else {
      const r = Math.random();
      if (r < 0.5) {
        a = 12 + Math.floor(Math.random() * 13);
        b = 6 + Math.floor(Math.random() * 8);
        op = "\xD7";
        answer = a * b;
      } else if (r < 0.75) {
        a = 68 + Math.floor(Math.random() * 75);
        b = 47 + Math.floor(Math.random() * 68);
        op = "+";
        answer = a + b;
      } else {
        a = 115 + Math.floor(Math.random() * 75);
        b = 48 + Math.floor(Math.random() * 62);
        op = "-";
        answer = a - b;
      }
    }
    return {
      gateId,
      a,
      b,
      op,
      answer,
      expression: `${a} ${op} ${b} = ?`
    };
  }

  // src/platform.ts
  var memoryStore = /* @__PURE__ */ new Map();
  function isCoarsePointer() {
    try {
      return window.matchMedia?.("(pointer: coarse)")?.matches ?? false;
    } catch {
      return false;
    }
  }
  function vibrate(ms = 12) {
    try {
      navigator.vibrate?.(ms);
    } catch {
    }
  }
  async function loadSetting(key) {
    try {
      if (window.pillowfort?.storage) {
        return await Promise.race([
          window.pillowfort.storage.get(key),
          new Promise((resolve) => setTimeout(() => resolve(null), 250))
        ]);
      }
      return window.localStorage.getItem(key);
    } catch {
      return memoryStore.get(key) ?? null;
    }
  }
  async function saveSetting(key, value) {
    memoryStore.set(key, value);
    try {
      if (window.pillowfort?.storage) {
        await window.pillowfort.storage.set(key, value);
        return;
      }
      window.localStorage.setItem(key, value);
    } catch {
    }
  }

  // src/scenes/TestRoomScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/physics.ts
  var HERO_HALF_W = 8;
  var HERO_HEIGHT = 38;
  var HERO_MAX_HP = 4;
  var GRAVITY = 900;
  var MAX_FALL_SPEED = 420;
  var JUMP_VELOCITY = -255;
  var WALK_SPEED = 96;
  var RUN_SPEED = 165;
  var JUMP_FWD_SPEED = 152;
  var WALK_TO_RUN_TIME = 0.22;
  var TURN_DURATION = 0.22;
  var STOP_DURATION = 0.24;
  var CAREFUL_STEP_DURATION = 0.44;
  var LAND_DURATION = 0.22;
  var CLIMB_DURATION = 0.4;
  var SWORD_DRAW_DURATION = 0.18;
  var SWORD_ATTACK_DURATION = 0.46;
  var SWORD_ATTACK_COOLDOWN = 0.52;
  var HERO_HURT_DURATION = 0.26;
  var HANG_HAND_OFFSET_X = 7;
  var HANG_HAND_OFFSET_Y = 46;
  function createInitialHero(spawnCol = HERO_SPAWN_COL, spawnFloorRow = HERO_SPAWN_FLOOR_ROW) {
    const startX = tileCenterX(spawnCol);
    const startY = tileTopY(spawnFloorRow);
    return {
      x: startX,
      y: startY,
      vx: 0,
      vy: 0,
      facing: 1,
      state: "idle",
      stateTimer: 0,
      grounded: true,
      jumpStartY: startY,
      maxJumpHeightPx: 0,
      carefulStartX: startX,
      carefulTargetX: startX,
      turnTargetFacing: 1,
      turnFlipped: false,
      stopTargetX: null,
      jumpIsForward: false,
      jumpKind: "none",
      stepSoundCooldown: 0,
      ledgeCol: spawnCol,
      ledgeRow: spawnFloorRow,
      hangX: startX,
      hangY: startY,
      climbStartX: startX,
      climbStartY: startY,
      climbTargetX: startX,
      climbTargetY: startY,
      ledgeGrabCooldown: 0,
      hp: HERO_MAX_HP,
      maxHp: HERO_MAX_HP,
      attackCooldown: 0,
      attackHitApplied: false,
      invulnTimer: 0
    };
  }
  function hasFloorSupport(x, y, isBlocked) {
    const belowRow = worldYToRow(y + 1);
    const leftCol = worldXToCol(x - HERO_HALF_W + 1);
    const rightCol = worldXToCol(x + HERO_HALF_W - 1);
    for (let c = leftCol; c <= rightCol; c++) {
      if (isBlocked(c, belowRow)) return true;
    }
    return false;
  }
  function canStandAtCenter(col, footY, isBlocked) {
    const floorRow = worldYToRow(footY + 1);
    const bodyRow = worldYToRow(footY - 4);
    const headRow = worldYToRow(footY - HERO_HEIGHT + 2);
    return isBlocked(col, floorRow) && !isBlocked(col, bodyRow) && !isBlocked(col, headRow);
  }
  function moveHorizontalSafe(hero, dx, isBlocked, preventPitDrop = false) {
    if (Math.abs(dx) < 1e-6) return false;
    const nextX = hero.x + dx;
    const topRow = worldYToRow(hero.y - HERO_HEIGHT + 2);
    const botRow = worldYToRow(hero.y - 2);
    if (dx > 0) {
      const checkCol = worldXToCol(nextX + HERO_HALF_W);
      for (let r = topRow; r <= botRow; r++) {
        if (isBlocked(checkCol, r)) {
          hero.x = checkCol * TILE_SIZE - HERO_HALF_W;
          hero.vx = 0;
          return true;
        }
      }
    } else {
      const checkCol = worldXToCol(nextX - HERO_HALF_W);
      for (let r = topRow; r <= botRow; r++) {
        if (isBlocked(checkCol, r)) {
          hero.x = (checkCol + 1) * TILE_SIZE + HERO_HALF_W;
          hero.vx = 0;
          return true;
        }
      }
    }
    if (preventPitDrop && hero.grounded) {
      if (!hasFloorSupport(nextX, hero.y, isBlocked)) {
        hero.vx = 0;
        return true;
      }
    }
    hero.x = nextX;
    return false;
  }
  function moveHorizontal(hero, dx, isBlocked) {
    return moveHorizontalSafe(hero, dx, isBlocked, false);
  }
  function moveVertical(hero, dy, isBlocked) {
    const nextY = hero.y + dy;
    const leftCol = worldXToCol(hero.x - HERO_HALF_W + 1);
    const rightCol = worldXToCol(hero.x + HERO_HALF_W - 1);
    if (dy >= 0) {
      const startRow = worldYToRow(hero.y);
      const endRow = worldYToRow(nextY);
      for (let r = Math.max(0, startRow); r <= endRow; r++) {
        const topOfRow = tileTopY(r);
        if (hero.y <= topOfRow + 1 && nextY >= topOfRow) {
          for (let c = leftCol; c <= rightCol; c++) {
            if (isBlocked(c, r)) {
              hero.y = topOfRow;
              hero.vy = 0;
              return { hitFloor: true, hitCeiling: false };
            }
          }
        }
      }
      hero.y = nextY;
      return { hitFloor: false, hitCeiling: false };
    } else {
      const headRow = worldYToRow(nextY - HERO_HEIGHT);
      for (let c = leftCol; c <= rightCol; c++) {
        if (isBlocked(c, headRow)) {
          hero.y = (headRow + 1) * TILE_SIZE + HERO_HEIGHT;
          hero.vy = 0;
          return { hitFloor: false, hitCeiling: true };
        }
      }
      hero.y = nextY;
      return { hitFloor: false, hitCeiling: false };
    }
  }
  function chooseNearestSafeTileCenter(hero, preferDir, isBlocked) {
    const curCol = worldXToCol(hero.x);
    const candidates = preferDir >= 0 ? [curCol, curCol + 1, curCol - 1] : [curCol, curCol - 1, curCol + 1];
    let best = null;
    let bestDist = Infinity;
    for (const c of candidates) {
      if (!canStandAtCenter(c, hero.y, isBlocked)) continue;
      const cx = tileCenterX(c);
      const d = Math.abs(cx - hero.x);
      if (d < bestDist && d <= TILE_SIZE * 0.75) {
        bestDist = d;
        best = cx;
      }
    }
    return best;
  }
  function enterIdleCentered(hero, isBlocked) {
    hero.state = "idle";
    hero.stateTimer = 0;
    hero.vx = 0;
    const col = worldXToCol(hero.x);
    if (canStandAtCenter(col, hero.y, isBlocked)) {
      const center = tileCenterX(col);
      if (Math.abs(hero.x - center) <= 6) {
        hero.x = center;
      }
    }
  }
  function isValidLedgeCorner(ledgeCol, ledgeRow, wallSide, isBlocked) {
    if (!isBlocked(ledgeCol, ledgeRow)) return false;
    if (isBlocked(ledgeCol, ledgeRow - 1)) return false;
    const airCol = ledgeCol - wallSide;
    if (isBlocked(airCol, ledgeRow)) return false;
    if (isBlocked(airCol, ledgeRow - 1)) return false;
    return true;
  }
  function makeLedgeTarget(ledgeCol, ledgeRow, wallSide) {
    const cornerX = wallSide === 1 ? ledgeCol * TILE_SIZE : (ledgeCol + 1) * TILE_SIZE;
    const cornerY = tileTopY(ledgeRow);
    return {
      col: ledgeCol,
      row: ledgeRow,
      wallSide,
      cornerX,
      cornerY,
      hangX: cornerX - wallSide * HANG_HAND_OFFSET_X,
      hangY: cornerY + HANG_HAND_OFFSET_Y
    };
  }
  function findAirborneLedge(hero, isBlocked) {
    const minRow = worldYToRow(hero.y - 72);
    const maxRow = worldYToRow(hero.y - 4);
    const curCol = worldXToCol(hero.x);
    let best = null;
    let bestScore = Infinity;
    for (let r = minRow; r <= maxRow; r++) {
      const cornerY = tileTopY(r);
      if (cornerY < hero.y - 72 || cornerY > hero.y - 4) continue;
      for (let c = curCol - 1; c <= curCol + 1; c++) {
        for (const wallSide of [1, -1]) {
          if (!isValidLedgeCorner(c, r, wallSide, isBlocked)) continue;
          const cornerX = wallSide === 1 ? c * TILE_SIZE : (c + 1) * TILE_SIZE;
          const dx = Math.abs(hero.x - cornerX);
          if (dx > 28) continue;
          const dy = Math.abs(cornerY - (hero.y - 42));
          const facingPenalty = wallSide === hero.facing ? 0 : 8;
          const score = dx + dy * 0.7 + facingPenalty;
          if (score < bestScore) {
            bestScore = score;
            best = makeLedgeTarget(c, r, wallSide);
          }
        }
      }
    }
    return best;
  }
  function findGroundedEdgeLedge(hero, isBlocked) {
    const floorRow = worldYToRow(hero.y + 1);
    const curCol = worldXToCol(hero.x);
    const dirs = [hero.facing, hero.facing === 1 ? -1 : 1];
    let best = null;
    let bestDist = Infinity;
    for (const stepDir of dirs) {
      const wallSide = -stepDir;
      for (const c of [curCol, curCol + stepDir, curCol - stepDir]) {
        if (!isValidLedgeCorner(c, floorRow, wallSide, isBlocked)) continue;
        const cornerX = wallSide === 1 ? c * TILE_SIZE : (c + 1) * TILE_SIZE;
        const dx = Math.abs(hero.x - cornerX);
        if (dx <= 26 && dx < bestDist) {
          bestDist = dx;
          best = makeLedgeTarget(c, floorRow, wallSide);
        }
      }
    }
    return best;
  }
  function findStepOffLedge(hero, isBlocked) {
    const floorRow = worldYToRow(hero.y + 1);
    const curCol = worldXToCol(hero.x);
    let best = null;
    let bestDist = Infinity;
    for (let c = curCol - 1; c <= curCol + 1; c++) {
      for (const wallSide of [1, -1]) {
        if (!isValidLedgeCorner(c, floorRow, wallSide, isBlocked)) continue;
        const cornerX = wallSide === 1 ? c * TILE_SIZE : (c + 1) * TILE_SIZE;
        const dx = Math.abs(hero.x - cornerX);
        if (dx <= 24 && dx < bestDist) {
          bestDist = dx;
          best = makeLedgeTarget(c, floorRow, wallSide);
        }
      }
    }
    return best;
  }
  function hasGrabbableLedgeNear(hero, isBlocked = isSolidTile) {
    if (hero.state === "hang" || hero.state === "climb") return false;
    if (hero.ledgeGrabCooldown > 0) return false;
    if (hero.grounded) {
      return findGroundedEdgeLedge(hero, isBlocked) !== null;
    }
    return hero.vy >= -120 && findAirborneLedge(hero, isBlocked) !== null;
  }
  function enterHang(hero, target, events) {
    hero.state = "hang";
    hero.stateTimer = 0;
    hero.grounded = false;
    hero.jumpKind = "none";
    hero.vx = 0;
    hero.vy = 0;
    hero.facing = target.wallSide;
    hero.ledgeCol = target.col;
    hero.ledgeRow = target.row;
    hero.hangX = target.hangX;
    hero.hangY = target.hangY;
    hero.x = target.hangX;
    hero.y = target.hangY;
    events.onLedgeGrab?.();
  }
  function smoothstep(t) {
    const c = Math.max(0, Math.min(1, t));
    return c * c * (3 - 2 * c);
  }
  function stepHeroPhysics(hero, input, dt, events = {}, isBlocked = isSolidTile) {
    const dir = input.left === input.right ? 0 : input.right ? 1 : -1;
    const grabHeld = input.grab || input.careful;
    hero.stateTimer += dt;
    if (hero.stepSoundCooldown > 0) {
      hero.stepSoundCooldown = Math.max(0, hero.stepSoundCooldown - dt);
    }
    if (hero.ledgeGrabCooldown > 0) {
      hero.ledgeGrabCooldown = Math.max(0, hero.ledgeGrabCooldown - dt);
    }
    if (hero.attackCooldown > 0) {
      hero.attackCooldown = Math.max(0, hero.attackCooldown - dt);
    }
    if (hero.invulnTimer > 0) {
      hero.invulnTimer = Math.max(0, hero.invulnTimer - dt);
    }
    if (hero.grounded && !hasFloorSupport(hero.x, hero.y, isBlocked)) {
      if (grabHeld && hero.ledgeGrabCooldown <= 0) {
        const ledge = findStepOffLedge(hero, isBlocked);
        if (ledge) {
          enterHang(hero, ledge, events);
          return;
        }
      }
      hero.grounded = false;
      hero.jumpKind = "none";
      hero.state = "fall";
      hero.stateTimer = 0;
      hero.vy = 10;
      events.onFallStart?.();
    }
    const canStartCombatAction = hero.grounded && (hero.state === "idle" || hero.state === "walk" || hero.state === "run" || hero.state === "stop" || hero.state === "careful_step" || hero.state === "sword_defend");
    if (canStartCombatAction && input.attackJustPressed && hero.attackCooldown <= 0) {
      if (dir !== 0) {
        hero.facing = dir;
      }
      hero.state = "sword_attack";
      hero.stateTimer = 0;
      hero.vx = 0;
      hero.attackCooldown = SWORD_ATTACK_COOLDOWN;
      hero.attackHitApplied = false;
      events.onSwordSwing?.();
      return;
    }
    if (canStartCombatAction && hero.state !== "sword_defend" && input.defend) {
      if (dir !== 0) {
        hero.facing = dir;
      }
      hero.state = "sword_defend";
      hero.stateTimer = 0;
      hero.vx = 0;
      return;
    }
    if (hero.grounded && input.grabJustPressed && hero.ledgeGrabCooldown <= 0 && (hero.state === "idle" || hero.state === "walk" || hero.state === "run" || hero.state === "stop" || hero.state === "careful_step")) {
      const ledge = findGroundedEdgeLedge(hero, isBlocked);
      if (ledge) {
        enterHang(hero, ledge, events);
        return;
      }
    }
    if (hero.grounded && input.jumpJustPressed && (hero.state === "idle" || hero.state === "walk" || hero.state === "run" || hero.state === "stop" || hero.state === "careful_step")) {
      const isMoving = hero.state === "walk" || hero.state === "run" || dir !== 0;
      if (dir !== 0) {
        hero.facing = dir;
      }
      hero.grounded = false;
      hero.state = "jump";
      hero.stateTimer = 0;
      hero.jumpStartY = hero.y;
      hero.vy = JUMP_VELOCITY;
      hero.jumpIsForward = isMoving;
      hero.jumpKind = isMoving ? "fwd" : "up";
      hero.vx = isMoving ? hero.facing * JUMP_FWD_SPEED : 0;
      hero.ledgeGrabCooldown = 0.1;
      events.onJump?.();
    }
    switch (hero.state) {
      case "sword_attack": {
        if (hero.stateTimer >= SWORD_DRAW_DURATION + 0.04 && hero.stateTimer <= SWORD_DRAW_DURATION + 0.14) {
          moveHorizontalSafe(hero, hero.facing * 42 * dt, isBlocked, true);
        }
        hero.vx = 0;
        if (hero.stateTimer >= SWORD_ATTACK_DURATION) {
          if (input.defend) {
            hero.state = "sword_defend";
            hero.stateTimer = 0;
          } else {
            enterIdleCentered(hero, isBlocked);
          }
        }
        break;
      }
      case "sword_defend": {
        hero.vx = 0;
        if (dir !== 0) {
          hero.facing = dir;
        }
        if (!input.defend) {
          enterIdleCentered(hero, isBlocked);
        }
        break;
      }
      case "hurt": {
        if (hero.stateTimer < 0.14) {
          moveHorizontalSafe(hero, hero.vx * dt, isBlocked, true);
        } else {
          hero.vx = 0;
        }
        if (hero.stateTimer >= HERO_HURT_DURATION) {
          enterIdleCentered(hero, isBlocked);
        }
        break;
      }
      case "idle": {
        hero.vx = 0;
        if (dir !== 0) {
          if (dir !== hero.facing) {
            hero.state = "turn";
            hero.stateTimer = 0;
            hero.turnTargetFacing = dir;
            hero.turnFlipped = false;
          } else if (input.careful) {
            hero.state = "careful_step";
            hero.stateTimer = 0;
            hero.carefulStartX = hero.x;
            const nextCol = worldXToCol(hero.x) + hero.facing;
            hero.carefulTargetX = tileCenterX(nextCol);
            events.onCarefulStep?.();
          } else {
            hero.state = "walk";
            hero.stateTimer = 0;
            hero.vx = hero.facing * WALK_SPEED;
            events.onStep?.();
            hero.stepSoundCooldown = 0.22;
          }
        }
        break;
      }
      case "turn": {
        hero.vx = 0;
        if (!hero.turnFlipped && hero.stateTimer >= TURN_DURATION * 0.5) {
          hero.facing = hero.turnTargetFacing;
          hero.turnFlipped = true;
        }
        if (hero.stateTimer >= TURN_DURATION) {
          hero.facing = hero.turnTargetFacing;
          if (dir === hero.facing) {
            if (input.careful) {
              hero.state = "careful_step";
              hero.stateTimer = 0;
              hero.carefulStartX = hero.x;
              hero.carefulTargetX = tileCenterX(worldXToCol(hero.x) + hero.facing);
              events.onCarefulStep?.();
            } else {
              hero.state = "walk";
              hero.stateTimer = 0;
              hero.vx = hero.facing * WALK_SPEED;
            }
          } else {
            enterIdleCentered(hero, isBlocked);
          }
        }
        break;
      }
      case "careful_step": {
        const t0 = 0.1;
        const t1 = 0.34;
        if (hero.stateTimer >= t0 && hero.stateTimer <= t1) {
          const span = t1 - t0;
          const speed = (hero.carefulTargetX - hero.carefulStartX) / span;
          hero.vx = speed;
          const hitWall = moveHorizontal(hero, speed * dt, isBlocked);
          if (hitWall) {
            hero.carefulTargetX = hero.x;
          }
        } else {
          hero.vx = 0;
        }
        if (!hasFloorSupport(hero.x, hero.y, isBlocked)) {
          if (grabHeld && hero.ledgeGrabCooldown <= 0) {
            const ledge = findStepOffLedge(hero, isBlocked);
            if (ledge) {
              enterHang(hero, ledge, events);
              break;
            }
          }
          hero.grounded = false;
          hero.jumpKind = "none";
          hero.state = "fall";
          hero.stateTimer = 0;
          hero.vx = hero.facing * 45;
          hero.vy = 10;
          events.onFallStart?.();
          break;
        }
        if (hero.stateTimer >= CAREFUL_STEP_DURATION) {
          if (canStandAtCenter(worldXToCol(hero.carefulTargetX), hero.y, isBlocked) && Math.abs(hero.x - hero.carefulTargetX) <= 6) {
            hero.x = hero.carefulTargetX;
          }
          if (dir === hero.facing && input.careful) {
            hero.stateTimer = 0;
            hero.carefulStartX = hero.x;
            hero.carefulTargetX = tileCenterX(worldXToCol(hero.x) + hero.facing);
            events.onCarefulStep?.();
          } else {
            enterIdleCentered(hero, isBlocked);
          }
        }
        break;
      }
      case "walk": {
        if (dir === 0) {
          hero.state = "stop";
          hero.stateTimer = 0;
          hero.stopTargetX = chooseNearestSafeTileCenter(hero, hero.facing, isBlocked);
          break;
        }
        if (dir !== hero.facing) {
          hero.state = "turn";
          hero.stateTimer = 0;
          hero.turnTargetFacing = dir;
          hero.turnFlipped = false;
          hero.vx = 0;
          break;
        }
        if (input.careful) {
          hero.state = "careful_step";
          hero.stateTimer = 0;
          hero.carefulStartX = hero.x;
          hero.carefulTargetX = tileCenterX(worldXToCol(hero.x) + hero.facing);
          events.onCarefulStep?.();
          break;
        }
        hero.vx = hero.facing * WALK_SPEED;
        const hitWall = moveHorizontal(hero, hero.vx * dt, isBlocked);
        if (hitWall) {
          enterIdleCentered(hero, isBlocked);
          break;
        }
        if (hero.stepSoundCooldown <= 0) {
          events.onStep?.();
          hero.stepSoundCooldown = 0.24;
        }
        if (hero.stateTimer >= WALK_TO_RUN_TIME) {
          hero.state = "run";
          hero.stateTimer = 0;
        }
        break;
      }
      case "run": {
        if (dir === 0 || dir !== hero.facing) {
          hero.state = "stop";
          hero.stateTimer = 0;
          hero.stopTargetX = chooseNearestSafeTileCenter(hero, hero.facing, isBlocked);
          events.onSkid?.();
          break;
        }
        if (input.careful) {
          hero.state = "walk";
          hero.stateTimer = 0;
          break;
        }
        hero.vx = hero.facing * RUN_SPEED;
        const hitWall = moveHorizontal(hero, hero.vx * dt, isBlocked);
        if (hitWall) {
          enterIdleCentered(hero, isBlocked);
          break;
        }
        if (hero.stepSoundCooldown <= 0) {
          events.onStep?.();
          hero.stepSoundCooldown = 0.21;
        }
        break;
      }
      case "stop": {
        const remaining = Math.max(0.01, STOP_DURATION - hero.stateTimer);
        if (hero.stopTargetX !== null) {
          const diff = hero.stopTargetX - hero.x;
          const stepDx = Math.sign(diff) * Math.min(Math.abs(diff), Math.max(40, Math.abs(diff) / remaining) * dt);
          hero.vx = stepDx / Math.max(dt, 1e-3);
          const hitWall = moveHorizontal(hero, stepDx, isBlocked);
          if (hitWall) {
            hero.stopTargetX = null;
          }
        } else {
          hero.vx *= Math.max(0, 1 - dt * 12);
          moveHorizontal(hero, hero.vx * dt, isBlocked);
        }
        if (!hasFloorSupport(hero.x, hero.y, isBlocked)) {
          if (grabHeld && hero.ledgeGrabCooldown <= 0) {
            const ledge = findStepOffLedge(hero, isBlocked);
            if (ledge) {
              enterHang(hero, ledge, events);
              break;
            }
          }
          hero.grounded = false;
          hero.jumpKind = "none";
          hero.state = "fall";
          hero.stateTimer = 0;
          hero.vy = 10;
          events.onFallStart?.();
          break;
        }
        if (hero.stateTimer >= STOP_DURATION) {
          if (hero.stopTargetX !== null && Math.abs(hero.x - hero.stopTargetX) <= 3) {
            hero.x = hero.stopTargetX;
          }
          hero.vx = 0;
          if (dir !== 0 && dir !== hero.facing) {
            hero.state = "turn";
            hero.stateTimer = 0;
            hero.turnTargetFacing = dir;
            hero.turnFlipped = false;
          } else {
            enterIdleCentered(hero, isBlocked);
          }
        }
        break;
      }
      case "jump":
      case "fall": {
        hero.vy = Math.min(MAX_FALL_SPEED, hero.vy + GRAVITY * dt);
        if (hero.state === "jump" && !hero.jumpIsForward && dir !== 0 && Math.abs(hero.vx) < 10) {
          hero.facing = dir;
          hero.vx = dir * 65;
        }
        moveHorizontal(hero, hero.vx * dt, isBlocked);
        const { hitFloor } = moveVertical(hero, hero.vy * dt, isBlocked);
        if (hero.state === "jump") {
          const h = hero.jumpStartY - hero.y;
          if (h > hero.maxJumpHeightPx) {
            hero.maxJumpHeightPx = Math.round(h * 100) / 100;
          }
        }
        if (hitFloor) {
          hero.grounded = true;
          hero.jumpKind = "none";
          hero.vx = 0;
          hero.vy = 0;
          hero.state = "land";
          hero.stateTimer = 0;
          hero.stopTargetX = chooseNearestSafeTileCenter(hero, hero.facing, isBlocked);
          events.onLand?.();
        } else {
          if ((grabHeld || input.up || input.jump) && hero.ledgeGrabCooldown <= 0 && hero.vy >= -120) {
            const ledge = findAirborneLedge(hero, isBlocked);
            if (ledge) {
              enterHang(hero, ledge, events);
              break;
            }
          }
          if (hero.state === "jump" && hero.vy > 35) {
            hero.state = "fall";
            hero.stateTimer = 0;
          }
        }
        break;
      }
      case "hang": {
        hero.x = hero.hangX;
        hero.y = hero.hangY;
        hero.vx = 0;
        hero.vy = 0;
        hero.grounded = false;
        if (hero.stateTimer >= 0.08 && (input.up || input.jumpJustPressed)) {
          hero.state = "climb";
          hero.stateTimer = 0;
          hero.climbStartX = hero.x;
          hero.climbStartY = hero.y;
          hero.climbTargetX = tileCenterX(hero.ledgeCol);
          hero.climbTargetY = tileTopY(hero.ledgeRow);
          events.onClimb?.();
        } else if (hero.stateTimer >= 0.14 && input.down) {
          hero.state = "fall";
          hero.jumpKind = "none";
          hero.stateTimer = 0;
          hero.vy = 20;
          hero.vx = 0;
          hero.ledgeGrabCooldown = 0.38;
          events.onFallStart?.();
        }
        break;
      }
      case "climb": {
        const p = Math.min(1, hero.stateTimer / CLIMB_DURATION);
        const yEase = smoothstep(Math.min(1, p / 0.68));
        const xEase = p < 0.42 ? 0.22 * smoothstep(p / 0.42) : 0.22 + 0.78 * smoothstep((p - 0.42) / 0.58);
        hero.x = hero.climbStartX + (hero.climbTargetX - hero.climbStartX) * xEase;
        hero.y = hero.climbStartY + (hero.climbTargetY - hero.climbStartY) * yEase;
        hero.vx = 0;
        hero.vy = 0;
        hero.grounded = false;
        if (p >= 1) {
          hero.x = hero.climbTargetX;
          hero.y = hero.climbTargetY;
          hero.vx = 0;
          hero.vy = 0;
          hero.grounded = true;
          enterIdleCentered(hero, isBlocked);
          events.onLand?.();
        }
        break;
      }
      case "land": {
        if (hero.stopTargetX !== null && hero.stateTimer >= LAND_DURATION * 0.45) {
          const diff = hero.stopTargetX - hero.x;
          const stepDx = Math.sign(diff) * Math.min(Math.abs(diff), 90 * dt);
          moveHorizontal(hero, stepDx, isBlocked);
        }
        hero.vx = 0;
        if (hero.stateTimer >= LAND_DURATION) {
          if (hero.stopTargetX !== null && Math.abs(hero.x - hero.stopTargetX) <= 4) {
            hero.x = hero.stopTargetX;
          }
          enterIdleCentered(hero, isBlocked);
        }
        break;
      }
    }
  }

  // src/types.ts
  var HERO_STATE_LABELS_FA = {
    idle: "\u0627\u06CC\u0633\u062A\u0627\u062F\u0647",
    walk: "\u0631\u0627\u0647\u200C\u0631\u0641\u062A\u0646",
    run: "\u062F\u0648\u06CC\u062F\u0646",
    turn: "\u0686\u0631\u062E\u0634",
    stop: "\u062A\u0648\u0642\u0641",
    careful_step: "\u06AF\u0627\u0645 \u0622\u0631\u0627\u0645",
    jump: "\u067E\u0631\u0634",
    fall: "\u0633\u0642\u0648\u0637",
    land: "\u0641\u0631\u0648\u062F",
    hang: "\u0622\u0648\u06CC\u0632\u0627\u0646",
    climb: "\u0628\u0627\u0644\u0627\u0631\u0641\u062A\u0646",
    sword_attack: "\u0636\u0631\u0628\u0647 \u0634\u0645\u0634\u06CC\u0631",
    sword_defend: "\u062F\u0641\u0627\u0639",
    hurt: "\u0622\u0633\u06CC\u0628"
  };

  // src/scenes/TestRoomScene.ts
  var FIXED_DT = 1 / 60;
  var GATE_OPEN_DURATION = 0.55;
  var GATE_RAISE_PX = 82;
  var GUARD_WALK_SPEED = 76;
  var GUARD_LEAVE_SPEED = 86;
  var TestRoomScene = class extends import_phaser.default.Scene {
    currentLevel = LEVELS[0];
    levelObjects = [];
    hero;
    heroSprite;
    heroHpBg;
    heroHpFill;
    gates = [];
    guard;
    interactHint;
    interactHintText;
    exitGlow;
    torchGlows = [];
    dustParticles = [];
    cursors;
    keyA;
    keyD;
    keyW;
    keyS;
    keyC;
    keyE;
    keyF;
    keyJ;
    keyK;
    keyZ;
    keyX;
    keyCtrl;
    keySpace;
    keyShift;
    keyR;
    prevJumpDown = false;
    prevGrabDown = false;
    prevInteractDown = false;
    prevAttackDown = false;
    queuedInteract = false;
    queuedAttack = false;
    forcedDefend = false;
    screen = "title";
    paused = false;
    score = 0;
    wrongAnswerCount = 0;
    activeQuestion = null;
    nearbyGateId = null;
    exitReached = false;
    lastSafePos = { x: 0, y: 0 };
    pitRespawnTimer = 0;
    accumulator = 0;
    lastAnimKey = "";
    lastHudKey = "";
    callbacks;
    resizeHandler;
    constructor() {
      super({ key: "TestRoomScene" });
    }
    configure(callbacks) {
      this.callbacks = callbacks;
    }
    init() {
      this.currentLevel = LEVELS[0];
      this.levelObjects = [];
      this.hero = createInitialHero(this.currentLevel.spawnCol, this.currentLevel.spawnFloorRow);
      this.lastSafePos = { x: this.hero.x, y: this.hero.y };
      this.gates = [];
      this.torchGlows = [];
      this.dustParticles = [];
      this.prevJumpDown = false;
      this.prevGrabDown = false;
      this.prevInteractDown = false;
      this.prevAttackDown = false;
      this.queuedInteract = false;
      this.queuedAttack = false;
      this.forcedDefend = false;
      this.score = 0;
      this.wrongAnswerCount = 0;
      this.activeQuestion = null;
      this.nearbyGateId = null;
      this.exitReached = false;
      this.pitRespawnTimer = 0;
      this.accumulator = 0;
      this.lastAnimKey = "";
      this.lastHudKey = "";
    }
    preload() {
      if (!this.textures.exists("hero_sheet")) {
        this.load.spritesheet("hero_sheet", "assets/sprites/hero_sheet.png", {
          frameWidth: 64,
          frameHeight: 64
        });
      }
      if (!this.textures.exists("hero_attack_sheet")) {
        this.load.spritesheet("hero_attack_sheet", "assets/sprites/hero_attack_sheet.png", {
          frameWidth: 96,
          frameHeight: 64
        });
      }
      if (!this.textures.exists("hero_jump_sheet")) {
        this.load.spritesheet("hero_jump_sheet", "assets/sprites/hero_jump_sheet.png", {
          frameWidth: 64,
          frameHeight: 64
        });
      }
      if (!this.textures.exists("hero_idle_sheet")) {
        this.load.spritesheet("hero_idle_sheet", "assets/sprites/hero_idle_sheet.png", {
          frameWidth: 64,
          frameHeight: 64
        });
      }
      if (!this.textures.exists("hero_gap_jump_sheet")) {
        this.load.spritesheet("hero_gap_jump_sheet", "assets/sprites/hero_gap_jump_sheet.png", {
          frameWidth: 64,
          frameHeight: 64
        });
      }
      if (!this.textures.exists("hero_ledge_jump_sheet")) {
        this.load.spritesheet("hero_ledge_jump_sheet", "assets/sprites/hero_ledge_jump_sheet.png", {
          frameWidth: 64,
          frameHeight: 64
        });
      }
      if (!this.textures.exists("hero_sword_draw_sheet")) {
        this.load.spritesheet("hero_sword_draw_sheet", "assets/sprites/hero_sword_draw_sheet.png", {
          frameWidth: 64,
          frameHeight: 64
        });
      }
      if (!this.textures.exists("hero_hang_sheet")) {
        this.load.spritesheet("hero_hang_sheet", "assets/sprites/hero_hang_sheet.png", {
          frameWidth: 64,
          frameHeight: 64
        });
      }
      if (!this.textures.exists("dungeon_tiles")) {
        this.load.spritesheet("dungeon_tiles", "assets/sprites/dungeon_tiles.png", {
          frameWidth: TILE_SIZE,
          frameHeight: TILE_SIZE
        });
      }
      if (!this.textures.exists("guard_sheet")) {
        this.load.spritesheet("guard_sheet", "assets/sprites/guard_sheet.png", {
          frameWidth: 64,
          frameHeight: 64
        });
      }
      if (!this.textures.exists("iron_gate_bars")) {
        this.load.image("iron_gate_bars", "assets/sprites/iron_gate_bars.png");
      }
      for (let t = 1; t <= 5; t++) {
        const key = `tiles_theme_${t}`;
        if (!this.textures.exists(key)) {
          this.load.spritesheet(key, `assets/sprites/tiles_theme_${t}.png`, {
            frameWidth: TILE_SIZE,
            frameHeight: TILE_SIZE
          });
        }
      }
    }
    create() {
      this.cameras.main.setBackgroundColor("#18100c");
      this.createExitDoorTexture();
      this.createAnimations();
      this.createHeroSprite();
      this.createGuardVisuals();
      this.createInteractHint();
      this.setupKeyboard();
      this.buildCurrentLevelGeometry();
      this.updateCameraLayout();
      this.resizeHandler = () => this.updateCameraLayout();
      this.scale.on("resize", this.resizeHandler);
      this.events.once("shutdown", () => {
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
        }
      });
      this.syncHeroVisual();
      this.syncGatesVisual();
      this.syncGuardVisual(0);
      this.pushHudUpdate();
    }
    createExitDoorTexture() {
      if (this.textures.exists("exit_door")) return;
      const canvasTex = this.textures.createCanvas("exit_door", TILE_SIZE, TILE_SIZE * 2);
      if (!canvasTex) return;
      const ctx = canvasTex.getContext();
      ctx.imageSmoothingEnabled = false;
      const w = TILE_SIZE;
      const h = TILE_SIZE * 2;
      const cx = w / 2;
      ctx.fillStyle = "#5c3a22";
      ctx.fillRect(2, 4, w - 4, h - 4);
      ctx.fillStyle = "#a87642";
      ctx.fillRect(4, 6, w - 8, h - 6);
      ctx.fillStyle = "#e0b472";
      ctx.fillRect(4, 6, w - 8, 2);
      ctx.fillRect(4, 6, 2, h - 6);
      for (let y = 10; y < h - 3; y++) {
        const half = y < 28 ? Math.floor(3 + (y - 10) * 0.78) : 17;
        ctx.fillStyle = "#e5b44c";
        ctx.fillRect(cx - half - 1, y, (half + 1) * 2, 1);
        ctx.fillStyle = "#145a44";
        ctx.fillRect(cx - half + 1, y, Math.max(2, (half - 1) * 2), 1);
        if (half > 4) {
          ctx.fillStyle = "#228765";
          ctx.fillRect(cx - half + 3, y, Math.max(2, (half - 3) * 2), 1);
        }
      }
      ctx.fillStyle = "#0d3b2c";
      ctx.fillRect(cx - 1, 16, 2, h - 19);
      ctx.fillStyle = "#38b88a";
      ctx.fillRect(12, 34, 9, 22);
      ctx.fillRect(27, 34, 9, 22);
      ctx.fillRect(12, 62, 9, 24);
      ctx.fillRect(27, 62, 9, 24);
      ctx.strokeStyle = "#ffd87a";
      ctx.lineWidth = 1;
      ctx.strokeRect(12.5, 34.5, 8, 21);
      ctx.strokeRect(27.5, 34.5, 8, 21);
      ctx.strokeRect(12.5, 62.5, 8, 23);
      ctx.strokeRect(27.5, 62.5, 8, 23);
      ctx.fillStyle = "#ffd87a";
      ctx.fillRect(cx - 3, 7, 6, 6);
      ctx.fillStyle = "#4ad4c6";
      ctx.fillRect(cx - 2, 8, 4, 4);
      ctx.fillStyle = "#ffcf5c";
      ctx.fillRect(17, 57, 4, 5);
      ctx.fillRect(27, 57, 4, 5);
      ctx.fillStyle = "#fff3c4";
      ctx.fillRect(18, 58, 2, 2);
      ctx.fillRect(28, 58, 2, 2);
      ctx.fillStyle = "#c49252";
      ctx.fillRect(2, h - 3, w - 4, 3);
      ctx.fillStyle = "#ffe3a3";
      ctx.fillRect(2, h - 3, w - 4, 1);
      canvasTex.refresh();
    }
    createAnimations() {
      const heroDefs = [
        { key: "hero_idle", texture: "hero_idle_sheet", start: 0, end: 0, frameRate: 1, repeat: -1 },
        { key: "hero_walk", start: 1, end: 6, frameRate: 11, repeat: -1 },
        { key: "hero_run", start: 7, end: 14, frameRate: 14, repeat: -1 },
        { key: "hero_careful_step", start: 15, end: 22, frameRate: 18, repeat: 0 },
        { key: "hero_turn", start: 23, end: 28, frameRate: 26, repeat: 0 },
        { key: "hero_stop", start: 29, end: 35, frameRate: 26, repeat: 0 },
        { key: "hero_jump_up", texture: "hero_ledge_jump_sheet", start: 0, end: 11, frameRate: 22, repeat: 0 },
        { key: "hero_jump_fwd", texture: "hero_gap_jump_sheet", start: 0, end: 14, frameRate: 26, repeat: 0 },
        { key: "hero_fall", texture: "hero_jump_sheet", start: 6, end: 7, frameRate: 10, repeat: 0 },
        { key: "hero_land", texture: "hero_jump_sheet", start: 8, end: 9, frameRate: 10, repeat: 0 },
        { key: "hero_hang", texture: "hero_hang_sheet", start: 0, end: 12, frameRate: 11, repeat: -1 },
        { key: "hero_climb", start: 68, end: 71, frameRate: 10, repeat: 0 },
        { key: "hero_sword_idle", start: 72, end: 73, frameRate: 4, repeat: -1 },
        { key: "hero_sword_draw", texture: "hero_sword_draw_sheet", start: 0, end: 4, frameRate: 28, repeat: 0 },
        { key: "hero_sword_attack", texture: "hero_attack_sheet", start: 0, end: 7, frameRate: 28, repeat: 0 },
        { key: "hero_sword_defend", start: 78, end: 79, frameRate: 8, repeat: -1 },
        { key: "hero_hurt", start: 80, end: 81, frameRate: 10, repeat: 0 }
      ];
      for (const d of heroDefs) {
        if (!this.anims.exists(d.key)) {
          const tex = d.texture ?? "hero_sheet";
          const animFrames = d.frames ? this.anims.generateFrameNumbers(tex, { frames: d.frames }) : this.anims.generateFrameNumbers(tex, { start: d.start ?? 0, end: d.end ?? 0 });
          this.anims.create({
            key: d.key,
            frames: animFrames,
            frameRate: d.frameRate,
            repeat: d.repeat
          });
        }
      }
      const guardDefs = [
        { key: "guard_walk", start: 0, end: 3, frameRate: 8, repeat: -1 },
        { key: "guard_idle", start: 4, end: 4, frameRate: 1, repeat: -1 },
        { key: "guard_challenge", start: 5, end: 5, frameRate: 1, repeat: 0 },
        { key: "guard_attack", start: 5, end: 6, frameRate: 10, repeat: 0 },
        { key: "guard_defend", start: 8, end: 8, frameRate: 1, repeat: -1 },
        { key: "guard_hurt", start: 9, end: 9, frameRate: 1, repeat: 0 },
        { key: "guard_defeat", start: 10, end: 11, frameRate: 5, repeat: 0 }
      ];
      for (const d of guardDefs) {
        if (!this.anims.exists(d.key)) {
          this.anims.create({
            key: d.key,
            frames: this.anims.generateFrameNumbers("guard_sheet", { start: d.start, end: d.end }),
            frameRate: d.frameRate,
            repeat: d.repeat
          });
        }
      }
      if (!this.anims.exists("torch_flicker")) {
        this.anims.create({
          key: "torch_flicker",
          frames: this.anims.generateFrameNumbers("dungeon_tiles", { start: 7, end: 10 }),
          frameRate: 8,
          repeat: -1
        });
      }
    }
    trackLevelObj(obj) {
      this.levelObjects.push(obj);
      return obj;
    }
    clearLevelGeometry() {
      for (const obj of this.levelObjects) {
        obj.destroy();
      }
      this.levelObjects = [];
      this.gates = [];
      this.torchGlows = [];
      this.exitGlow = void 0;
      for (const p of this.dustParticles) {
        p.rect.destroy();
      }
      this.dustParticles = [];
    }
    buildCurrentLevelGeometry() {
      this.clearLevelGeometry();
      this.buildUniformTileGrid();
      this.buildExitDoor();
      this.buildIronGates();
    }
    buildUniformTileGrid() {
      const level = this.currentLevel;
      const themeKey = `tiles_theme_${level.themeId}`;
      this.cameras.main.setBackgroundColor(level.themeBgHex);
      for (let r = 0; r < level.rows; r++) {
        for (let c = 0; c < level.cols; c++) {
          const ch = tileCharAt(level, c, r);
          const x = c * TILE_SIZE;
          const y = r * TILE_SIZE;
          if (ch === "#") {
            this.trackLevelObj(this.add.image(x, y, themeKey, 2).setOrigin(0, 0).setDepth(2));
          } else if (ch === "C") {
            this.trackLevelObj(this.add.image(x, y, themeKey, 3).setOrigin(0, 0).setDepth(2));
          } else if (ch === "F") {
            const frame = (c + r) % 2 === 0 ? 4 : 1;
            this.trackLevelObj(this.add.image(x, y, themeKey, frame).setOrigin(0, 0).setDepth(2));
          } else if (ch === "P") {
            this.trackLevelObj(this.add.image(x, y, themeKey, 5).setOrigin(0, 0).setDepth(0));
          } else if (ch === "A") {
            this.trackLevelObj(this.add.image(x, y, themeKey, 7).setOrigin(0, 0).setDepth(0));
          } else if (ch === "B") {
            this.trackLevelObj(this.add.image(x, y, themeKey, 8).setOrigin(0, 0).setDepth(0));
          } else {
            const isDeepPit = level.pitRespawnRow !== null && r >= level.pitRespawnRow - 1 && ch === ".";
            const bgFrame = isDeepPit ? 6 : 0;
            this.trackLevelObj(this.add.image(x, y, themeKey, bgFrame).setOrigin(0, 0).setDepth(0));
            if (ch === "T") {
              const glow = this.trackLevelObj(
                this.add.circle(x + TILE_SIZE * 0.5, y + TILE_SIZE * 0.52, 40, 16755256, 0.17).setDepth(1)
              );
              this.torchGlows.push(glow);
              const lantern = this.trackLevelObj(
                this.add.sprite(x, y, "dungeon_tiles", 7).setOrigin(0, 0).setDepth(1)
              );
              lantern.play("torch_flicker");
            }
          }
        }
      }
      const gfx = this.trackLevelObj(this.add.graphics().setDepth(3));
      gfx.lineStyle(1, level.themeRimColor, 0.42);
      for (let r = 0; r < level.rows; r++) {
        for (let c = 0; c < level.cols; c++) {
          if (tileCharAt(level, c, r) === "F") {
            gfx.lineBetween(c * TILE_SIZE, r * TILE_SIZE, (c + 1) * TILE_SIZE, r * TILE_SIZE);
          }
        }
      }
    }
    buildExitDoor() {
      const level = this.currentLevel;
      const x = level.exitCol * TILE_SIZE;
      const topY = level.exitTopRow * TILE_SIZE;
      this.exitGlow = this.trackLevelObj(
        this.add.circle(x + TILE_SIZE * 0.5, topY + TILE_SIZE * 1.05, 42, 4118682, 0.2).setDepth(1.5)
      );
      this.trackLevelObj(this.add.image(x, topY, "exit_door").setOrigin(0, 0).setDepth(2.5));
      const label = this.trackLevelObj(
        this.add.text(x + TILE_SIZE * 0.5, topY + 2, "\u062E\u0631\u0648\u062C", {
          fontFamily: "Vazirmatn, Tahoma, sans-serif",
          fontSize: "10px",
          fontStyle: "bold",
          color: "#b8ffdf",
          backgroundColor: "#172e26",
          padding: { x: 4, y: 1 }
        }).setOrigin(0.5, 1).setDepth(6.5)
      );
      label.setAlpha(0.95);
    }
    buildIronGates() {
      const housingGfx = this.trackLevelObj(this.add.graphics().setDepth(6));
      for (const def of this.currentLevel.gates) {
        const x = def.col * TILE_SIZE;
        const topY = def.topRow * TILE_SIZE;
        const barsSprite = this.trackLevelObj(
          this.add.image(x, topY, "iron_gate_bars").setOrigin(0, 0).setDepth(4)
        );
        housingGfx.fillStyle(3810328, 1);
        housingGfx.fillRect(x, topY - 4, TILE_SIZE, 6);
        housingGfx.lineStyle(1, 14263361, 0.95);
        housingGfx.strokeRect(x + 0.5, topY - 3.5, TILE_SIZE - 1, 5);
        let plateBody;
        let plateRim;
        if (def.plateCol !== null) {
          const px = def.plateCol * TILE_SIZE + TILE_SIZE * 0.5;
          const py = tileTopY(def.floorRow);
          plateBody = this.trackLevelObj(
            this.add.rectangle(px, py - 2, 34, 4, 2919557, 1).setOrigin(0.5, 0.5).setDepth(3.5)
          );
          plateRim = this.trackLevelObj(
            this.add.rectangle(px, py - 3.5, 26, 2, 16765038, 0.92).setOrigin(0.5, 0.5).setDepth(3.6)
          );
        }
        this.gates.push({
          def,
          status: "closed",
          openProgress: 0,
          puzzleTriggered: false,
          puzzleSolved: false,
          platePressed: false,
          barsSprite,
          plateBody,
          plateRim
        });
      }
    }
    createHeroSprite() {
      this.heroSprite = this.add.sprite(this.hero.x, this.hero.y, "hero_idle_sheet", 0).setOrigin(0.5, 1).setDepth(5);
      this.heroHpBg = this.add.rectangle(0, 0, 28, 5, 1708044, 0.9).setStrokeStyle(1, 14263361, 0.9).setDepth(7).setVisible(false);
      this.heroHpFill = this.add.rectangle(0, 0, 26, 3, 4118682, 1).setOrigin(0, 0.5).setDepth(7.1).setVisible(false);
    }
    createGuardVisuals() {
      const sprite = this.add.sprite(0, 0, "guard_sheet", 4).setOrigin(0.5, 1).setDepth(5).setVisible(false);
      const bg = this.add.rectangle(0, 0, 18, 18, 2758672, 0.95).setStrokeStyle(1.5, 16762460, 1);
      const qBadgeText = this.add.text(0, 0, "?", {
        fontFamily: "monospace, sans-serif",
        fontSize: "13px",
        fontStyle: "bold",
        color: "#ffe082"
      }).setOrigin(0.5, 0.52);
      const qBadge = this.add.container(0, 0, [bg, qBadgeText]).setDepth(7).setVisible(false);
      const hpBarBg = this.add.rectangle(0, 0, 28, 5, 1708044, 0.9).setStrokeStyle(1, 14263361, 0.9).setDepth(7).setVisible(false);
      const hpBarFill = this.add.rectangle(0, 0, 26, 3, 15223370, 1).setOrigin(0, 0.5).setDepth(7.1).setVisible(false);
      this.guard = {
        phase: "hidden",
        combatAction: "approach",
        gateId: null,
        x: 0,
        y: 0,
        facing: -1,
        targetX: 0,
        exitX: 0,
        timer: 0,
        hp: 3,
        maxHp: 3,
        strikeHitApplied: false,
        sprite,
        qBadge,
        qBadgeText,
        hpBarBg,
        hpBarFill,
        lastAnimKey: ""
      };
    }
    createInteractHint() {
      const label = isCoarsePointer() ? "\u0628\u0627\u0632 \u06A9\u0631\u062F\u0646 \u062F\u0631\u0648\u0627\u0632\u0647" : "E \u2014 \u0628\u0627\u0632 \u06A9\u0631\u062F\u0646";
      this.interactHintText = this.add.text(0, 0, label, {
        fontFamily: "Vazirmatn, Tahoma, sans-serif",
        fontSize: "11px",
        fontStyle: "bold",
        color: "#fff4d4",
        backgroundColor: "#2c1a12",
        padding: { x: 6, y: 3 }
      }).setOrigin(0.5, 0.5);
      const border = this.add.rectangle(0, 0, this.interactHintText.width + 4, this.interactHintText.height + 4).setStrokeStyle(1.5, 15053900, 0.95).setFillStyle(0, 0);
      this.interactHint = this.add.container(0, 0, [this.interactHintText, border]).setDepth(8).setVisible(false);
    }
    setupKeyboard() {
      const kb = this.input.keyboard;
      if (!kb) return;
      this.cursors = kb.createCursorKeys();
      this.keyA = kb.addKey(import_phaser.default.Input.Keyboard.KeyCodes.A);
      this.keyD = kb.addKey(import_phaser.default.Input.Keyboard.KeyCodes.D);
      this.keyW = kb.addKey(import_phaser.default.Input.Keyboard.KeyCodes.W);
      this.keyS = kb.addKey(import_phaser.default.Input.Keyboard.KeyCodes.S);
      this.keyC = kb.addKey(import_phaser.default.Input.Keyboard.KeyCodes.C);
      this.keyE = kb.addKey(import_phaser.default.Input.Keyboard.KeyCodes.E);
      this.keyF = kb.addKey(import_phaser.default.Input.Keyboard.KeyCodes.F);
      this.keyJ = kb.addKey(import_phaser.default.Input.Keyboard.KeyCodes.J);
      this.keyK = kb.addKey(import_phaser.default.Input.Keyboard.KeyCodes.K);
      this.keyZ = kb.addKey(import_phaser.default.Input.Keyboard.KeyCodes.Z);
      this.keyX = kb.addKey(import_phaser.default.Input.Keyboard.KeyCodes.X);
      this.keyCtrl = kb.addKey(import_phaser.default.Input.Keyboard.KeyCodes.CTRL);
      this.keySpace = kb.addKey(import_phaser.default.Input.Keyboard.KeyCodes.SPACE);
      this.keyShift = kb.addKey(import_phaser.default.Input.Keyboard.KeyCodes.SHIFT);
      this.keyR = kb.addKey(import_phaser.default.Input.Keyboard.KeyCodes.R);
    }
    updateCameraLayout() {
      const cam = this.cameras.main;
      if (!cam) return;
      const vw = this.scale.width;
      const vh = this.scale.height;
      const worldW = this.currentLevel.cols * TILE_SIZE;
      const worldH = this.currentLevel.rows * TILE_SIZE;
      const refW = Math.min(worldW, 16 * TILE_SIZE);
      const refH = Math.min(worldH, 10 * TILE_SIZE);
      const scaleX = vw / refW;
      const scaleY = vh / refH;
      const rawZoom = Math.min(scaleX, scaleY);
      const zoom = Math.max(0.85, Math.min(2.4, rawZoom * 0.96));
      cam.setZoom(zoom);
      const visibleWorldW = vw / zoom;
      const visibleWorldH = vh / zoom;
      if (worldW > visibleWorldW + 2 || worldH > visibleWorldH + 2) {
        cam.setBounds(0, 0, worldW, worldH);
        cam.startFollow(this.heroSprite, true, 0.14, 0.14);
        cam.centerOn(this.hero.x, this.hero.y - 20);
      } else {
        cam.stopFollow();
        cam.removeBounds();
        cam.centerOn(worldW * 0.5, worldH * 0.5);
      }
    }
    isTileBlocked = (col, row) => {
      if (isSolidTileAt(this.currentLevel, col, row)) return true;
      for (const g of this.gates) {
        if (g.def.col === col && row >= g.def.topRow && row <= g.def.bottomRow) {
          if (g.openProgress < 0.72) {
            return true;
          }
        }
      }
      return false;
    };
    loadLevel(levelId, preserveScore = false) {
      this.currentLevel = getLevelById(levelId);
      if (!preserveScore) {
        this.score = 0;
      }
      this.hero = createInitialHero(this.currentLevel.spawnCol, this.currentLevel.spawnFloorRow);
      this.lastSafePos = { x: this.hero.x, y: this.hero.y };
      this.wrongAnswerCount = 0;
      this.activeQuestion = null;
      this.nearbyGateId = null;
      this.exitReached = false;
      this.pitRespawnTimer = 0;
      this.queuedInteract = false;
      this.queuedAttack = false;
      this.forcedDefend = false;
      this.lastAnimKey = "";
      this.lastHudKey = "";
      this.guard.phase = "hidden";
      this.guard.combatAction = "approach";
      this.guard.gateId = null;
      this.guard.timer = 0;
      this.guard.hp = this.currentLevel.guardHp;
      this.guard.maxHp = this.currentLevel.guardHp;
      this.guard.lastAnimKey = "";
      this.guard.sprite.setVisible(false).setAlpha(1);
      this.guard.qBadge.setVisible(false);
      this.guard.hpBarBg.setVisible(false);
      this.guard.hpBarFill.setVisible(false);
      this.buildCurrentLevelGeometry();
      this.syncHeroVisual();
      this.syncGatesVisual();
      this.syncGuardVisual(0);
      this.updateCameraLayout();
      if (this.screen !== "title") {
        this.screen = "playing";
      }
      this.callbacks?.onMathPuzzleClose();
      this.pushHudUpdate();
    }
    getCurrentLevel() {
      return this.currentLevel;
    }
    isExitReached() {
      return this.exitReached;
    }
    isInCombat() {
      return this.guard.phase === "combat";
    }
    setScreen(screen) {
      this.screen = screen;
      if (screen === "playing") {
        this.prevJumpDown = true;
        this.prevGrabDown = true;
        this.prevInteractDown = true;
        this.prevAttackDown = true;
      }
    }
    isNearGrabbableLedge() {
      return hasGrabbableLedgeNear(this.hero, this.isTileBlocked);
    }
    getScreen() {
      return this.screen;
    }
    setPaused(p) {
      this.paused = p;
    }
    getScore() {
      return this.score;
    }
    getWrongAnswerCount() {
      return this.wrongAnswerCount;
    }
    getSolvedGatesCount() {
      return this.gates.filter((g) => g.puzzleSolved).length;
    }
    getTotalGatesCount() {
      return this.gates.length;
    }
    getNearbyGateId() {
      return this.nearbyGateId;
    }
    getActiveQuestion() {
      return this.activeQuestion;
    }
    getGateSnapshots() {
      return this.gates.map((g) => ({
        id: g.def.id,
        col: g.def.col,
        status: g.status,
        openProgress: Math.round(g.openProgress * 1e3) / 1e3,
        puzzleTriggered: g.puzzleTriggered,
        puzzleSolved: g.puzzleSolved,
        platePressed: g.platePressed
      }));
    }
    getGuardSnapshot() {
      return {
        active: this.guard.phase !== "hidden",
        gateId: this.guard.gateId,
        phase: this.guard.phase,
        combatAction: this.guard.combatAction,
        hp: this.guard.hp,
        maxHp: this.guard.maxHp,
        x: Math.round(this.guard.x * 100) / 100,
        y: Math.round(this.guard.y * 100) / 100,
        facing: this.guard.facing
      };
    }
    triggerInteract() {
      this.queuedInteract = true;
    }
    triggerAttack() {
      this.queuedAttack = true;
    }
    setForcedDefend(active) {
      this.forcedDefend = active;
    }
    resetHero() {
      this.resetRoom();
    }
    resetRoom() {
      this.hero = createInitialHero(this.currentLevel.spawnCol, this.currentLevel.spawnFloorRow);
      this.lastSafePos = { x: this.hero.x, y: this.hero.y };
      this.score = 0;
      this.wrongAnswerCount = 0;
      this.activeQuestion = null;
      this.nearbyGateId = null;
      this.exitReached = false;
      this.pitRespawnTimer = 0;
      this.queuedInteract = false;
      this.queuedAttack = false;
      this.forcedDefend = false;
      this.lastAnimKey = "";
      this.lastHudKey = "";
      for (const g of this.gates) {
        g.status = "closed";
        g.openProgress = 0;
        g.puzzleTriggered = false;
        g.puzzleSolved = false;
        g.platePressed = false;
      }
      this.guard.phase = "hidden";
      this.guard.combatAction = "approach";
      this.guard.gateId = null;
      this.guard.timer = 0;
      this.guard.hp = this.currentLevel.guardHp;
      this.guard.maxHp = this.currentLevel.guardHp;
      this.guard.lastAnimKey = "";
      this.guard.sprite.setVisible(false).setAlpha(1);
      this.guard.qBadge.setVisible(false);
      this.guard.hpBarBg.setVisible(false);
      this.guard.hpBarFill.setVisible(false);
      if (this.screen === "gameover" || this.screen === "levelcomplete" || this.screen === "victory") {
        this.screen = "playing";
      }
      this.callbacks?.onMathPuzzleClose();
      this.syncHeroVisual();
      this.syncGatesVisual();
      this.syncGuardVisual(0);
      this.updateCameraLayout();
      this.pushHudUpdate();
    }
    getHeroState() {
      return this.hero;
    }
    simulateSeconds(seconds) {
      const steps = Math.max(1, Math.round(seconds / FIXED_DT));
      for (let i = 0; i < steps; i++) {
        this.stepSimulation(FIXED_DT);
      }
      this.syncHeroVisual();
      this.syncGatesVisual();
      this.syncGuardVisual(0);
      this.pushHudUpdate();
    }
    startSwordDuel(toastMsg) {
      const gate = this.gates.find((g) => g.def.id === this.guard.gateId);
      const guardMaxHp = gate?.def.guardHp ?? this.currentLevel.guardHp;
      this.guard.phase = "combat";
      this.guard.combatAction = "approach";
      this.guard.timer = 0;
      this.guard.hp = guardMaxHp;
      this.guard.maxHp = guardMaxHp;
      this.guard.strikeHitApplied = false;
      this.guard.facing = this.hero.x < this.guard.x ? -1 : 1;
      this.hero.facing = this.guard.x >= this.hero.x ? 1 : -1;
      this.hero.invulnTimer = 0.35;
      this.callbacks?.audio?.playSfx("sword_swing", 0.65);
      this.callbacks?.onCombatToast?.(toastMsg, "danger");
      this.cameras.main.shake(180, 6e-3);
      vibrate(28);
      this.pushHudUpdate();
    }
    submitMathAnswer(raw) {
      if (!this.activeQuestion || this.guard.phase !== "question") return false;
      const cleaned = normalizeDigitsToAscii(String(raw));
      if (!/^-?\d+$/.test(cleaned)) {
        return false;
      }
      const numeric = parseInt(cleaned, 10);
      const question = this.activeQuestion;
      const gate = this.gates.find((g) => g.def.id === question.gateId);
      this.activeQuestion = null;
      this.callbacks?.onMathPuzzleClose();
      if (numeric === question.answer) {
        this.score += 100 + this.currentLevel.id * 25;
        if (gate) {
          gate.puzzleSolved = true;
        }
        this.callbacks?.audio?.playSfx("math_correct", 0.6);
        vibrate(18);
        this.guard.phase = "leaving";
        this.guard.timer = 0;
        this.guard.facing = this.guard.exitX >= this.guard.x ? 1 : -1;
        this.guard.qBadge.setVisible(false);
        this.callbacks?.onCombatToast?.("\u067E\u0627\u0633\u062E \u062F\u0631\u0633\u062A! \u0646\u06AF\u0647\u0628\u0627\u0646 \u0631\u0627\u0647 \u0631\u0627 \u06AF\u0634\u0648\u062F.", "success");
        this.pushHudUpdate();
        return true;
      } else {
        this.wrongAnswerCount += 1;
        this.callbacks?.audio?.playSfx("math_wrong", 0.62);
        if (this.wrongAnswerCount === 1) {
          const msg = `\u067E\u0627\u0633\u062E \u0627\u0634\u062A\u0628\u0627\u0647 \u0627\u0648\u0644 (\u062F\u0631\u0633\u062A: ${toPersianDigits(question.answer)}) \u2014 \u0646\u0628\u0631\u062F \u0628\u0627 \u0646\u06AF\u0647\u0628\u0627\u0646 \u0622\u063A\u0627\u0632 \u0634\u062F!`;
          this.startSwordDuel(msg);
          return true;
        } else {
          this.hero.hp = Math.max(0, this.hero.hp - 1);
          this.hero.invulnTimer = 0.55;
          this.hero.state = "hurt";
          this.hero.stateTimer = 0;
          this.hero.vx = 0;
          this.callbacks?.audio?.playSfx("hero_hurt", 0.78);
          this.spawnSparks(this.hero.x, this.hero.y - 22, 16732754, 12);
          this.cameras.main.shake(200, 9e-3);
          this.cameras.main.flash(200, 170, 28, 28, false);
          vibrate(35);
          if (this.hero.hp <= 0) {
            this.guard.phase = "hidden";
            this.guard.gateId = null;
            this.guard.sprite.setVisible(false).setAlpha(1);
            this.guard.qBadge.setVisible(false);
            this.guard.hpBarBg.setVisible(false);
            this.guard.hpBarFill.setVisible(false);
            this.screen = "gameover";
            this.pushHudUpdate();
            this.callbacks?.onGameOver(
              `\u067E\u0627\u0633\u062E \u0627\u0634\u062A\u0628\u0627\u0647 (\u062F\u0631\u0633\u062A: ${toPersianDigits(question.answer)}) \u2014 \u062C\u0627\u0646 \u062A\u0648 \u0628\u0647 \u067E\u0627\u06CC\u0627\u0646 \u0631\u0633\u06CC\u062F! \u062F\u0648\u0628\u0627\u0631\u0647 \u062A\u0644\u0627\u0634 \u06A9\u0646.`
            );
            return true;
          }
          this.guard.phase = "leaving";
          this.guard.timer = 0;
          this.guard.facing = this.guard.exitX >= this.guard.x ? 1 : -1;
          this.guard.qBadge.setVisible(false);
          this.guard.hpBarBg.setVisible(false);
          this.guard.hpBarFill.setVisible(false);
          this.callbacks?.onCombatToast?.(
            `\u067E\u0627\u0633\u062E \u0627\u0634\u062A\u0628\u0627\u0647 (\u062F\u0631\u0633\u062A: ${toPersianDigits(question.answer)}) \u2014 \u06F1 \u062C\u0627\u0646 \u06A9\u0645 \u0634\u062F!`,
            "danger"
          );
          this.pushHudUpdate();
          return true;
        }
      }
    }
    openGate(gate) {
      if (gate.status !== "closed") return;
      gate.status = "opening";
      this.callbacks?.audio?.playSfx("gate_open", 0.6);
      vibrate(14);
    }
    spawnMathGuardForGate(gate) {
      gate.puzzleTriggered = true;
      const floorY = tileTopY(gate.def.floorRow);
      const spawnX = gate.def.guardSpawnCol * TILE_SIZE;
      const stopX = gate.def.guardStopCol * TILE_SIZE;
      const exitX = gate.def.guardExitCol * TILE_SIZE;
      this.guard.phase = "approaching";
      this.guard.combatAction = "approach";
      this.guard.gateId = gate.def.id;
      this.guard.x = spawnX;
      this.guard.y = floorY;
      this.guard.targetX = stopX;
      this.guard.exitX = exitX;
      this.guard.facing = this.hero.x < spawnX ? -1 : 1;
      this.guard.timer = 0;
      this.guard.hp = gate.def.guardHp ?? this.currentLevel.guardHp;
      this.guard.maxHp = this.guard.hp;
      this.guard.lastAnimKey = "";
      this.guard.sprite.setVisible(true).setAlpha(1);
      this.guard.qBadgeText.setText("?").setColor("#ffe082");
      this.guard.qBadge.setVisible(true);
      this.hero.vx = 0;
      if (this.hero.grounded) {
        this.hero.state = "idle";
        this.hero.stateTimer = 0;
        this.hero.facing = spawnX >= this.hero.x ? 1 : -1;
      }
    }
    readInput() {
      const touch = this.callbacks?.getTouchInput() ?? {
        left: false,
        right: false,
        jump: false,
        careful: false,
        grab: false,
        defend: false
      };
      const touchJumpJust = this.callbacks?.consumeTouchJump() ?? false;
      const touchGrabJust = this.callbacks?.consumeTouchGrab() ?? false;
      const touchInteractJust = this.callbacks?.consumeTouchInteract() ?? false;
      const touchAttackJust = this.callbacks?.consumeTouchAttack() ?? false;
      const kbLeft = Boolean(this.cursors?.left?.isDown || this.keyA?.isDown);
      const kbRight = Boolean(this.cursors?.right?.isDown || this.keyD?.isDown);
      const kbUp = Boolean(this.cursors?.up?.isDown || this.keyW?.isDown);
      const kbDown = Boolean(this.cursors?.down?.isDown || this.keyS?.isDown);
      const kbJump = Boolean(kbUp || this.keySpace?.isDown);
      const kbCareful = Boolean(this.keyShift?.isDown);
      const kbGrab = Boolean(this.keyC?.isDown);
      const kbInteract = Boolean(this.keyE?.isDown || this.keyF?.isDown);
      const kbAttack = Boolean(this.keyJ?.isDown || this.keyZ?.isDown || this.keyX?.isDown);
      const kbDefend = Boolean(
        this.keyK?.isDown || this.keyCtrl?.isDown || this.guard.phase === "combat" && kbDown
      );
      let gpLeft = false;
      let gpRight = false;
      let gpUp = false;
      let gpDown = false;
      let gpJump = false;
      let gpCareful = false;
      let gpGrab = false;
      let gpInteract = false;
      let gpAttack = false;
      let gpDefend = false;
      const pads = navigator.getGamepads?.();
      if (pads) {
        for (const pad of pads) {
          if (!pad) continue;
          if (pad.axes[0] < -0.35 || pad.buttons[14]?.pressed) gpLeft = true;
          if (pad.axes[0] > 0.35 || pad.buttons[15]?.pressed) gpRight = true;
          if (pad.axes[1] < -0.45 || pad.buttons[12]?.pressed) gpUp = true;
          if (pad.axes[1] > 0.45 || pad.buttons[13]?.pressed) gpDown = true;
          if (pad.buttons[0]?.pressed || pad.buttons[12]?.pressed) gpJump = true;
          if (pad.buttons[4]?.pressed) {
            gpCareful = true;
            gpGrab = true;
          }
          if (pad.buttons[3]?.pressed) gpInteract = true;
          if (pad.buttons[2]?.pressed) gpAttack = true;
          if (pad.buttons[1]?.pressed || pad.buttons[5]?.pressed) gpDefend = true;
        }
      }
      const jumpDown = kbJump || touch.jump || gpJump;
      const jumpJustPressed = jumpDown && !this.prevJumpDown || touchJumpJust;
      this.prevJumpDown = jumpDown;
      const grabDown = kbGrab || touch.grab || gpGrab;
      const grabJustPressed = grabDown && !this.prevGrabDown || touchGrabJust;
      this.prevGrabDown = grabDown;
      const touchDropWhileHanging = this.hero.state === "hang" && touchGrabJust;
      const interactDown = kbInteract || gpInteract;
      const interactJustPressed = interactDown && !this.prevInteractDown || touchInteractJust || this.queuedInteract;
      this.prevInteractDown = interactDown;
      this.queuedInteract = false;
      const attackDown = kbAttack || gpAttack;
      const attackJustPressed = attackDown && !this.prevAttackDown || touchAttackJust || this.queuedAttack;
      this.prevAttackDown = attackDown;
      this.queuedAttack = false;
      return {
        left: kbLeft || touch.left || gpLeft,
        right: kbRight || touch.right || gpRight,
        up: kbUp || gpUp,
        down: kbDown || gpDown || touchDropWhileHanging,
        jump: jumpDown,
        jumpJustPressed,
        careful: kbCareful || touch.careful || gpCareful,
        grab: grabDown,
        grabJustPressed,
        interactJustPressed,
        attackJustPressed,
        defend: kbDefend || touch.defend || gpDefend || this.forcedDefend
      };
    }
    spawnSparks(x, y, color, count = 8) {
      for (let i = 0; i < count; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 35 + Math.random() * 65;
        const rect = this.add.rectangle(x, y, 2, 2, color, 1).setDepth(7.5);
        this.dustParticles.push({
          rect,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 20,
          life: 0.24,
          maxLife: 0.24
        });
      }
    }
    spawnLandingDust(x, y) {
      for (let i = 0; i < 6; i++) {
        const dir = i % 2 === 0 ? -1 : 1;
        const rect = this.add.rectangle(x + dir * (2 + Math.random() * 4), y - 1, 2, 2, 15256736, 0.85).setDepth(6);
        this.dustParticles.push({
          rect,
          vx: dir * (18 + Math.random() * 28),
          vy: -(12 + Math.random() * 22),
          life: 0.28,
          maxLife: 0.28
        });
      }
    }
    moveGuardHorizontal(dx) {
      if (Math.abs(dx) < 1e-6) return false;
      const nextX = this.guard.x + dx;
      const topRow = worldYToRow(this.guard.y - HERO_HEIGHT + 2);
      const botRow = worldYToRow(this.guard.y - 2);
      const checkCol = dx > 0 ? worldXToCol(nextX + HERO_HALF_W + 2) : worldXToCol(nextX - HERO_HALF_W - 2);
      for (let r = topRow; r <= botRow; r++) {
        if (this.isTileBlocked(checkCol, r)) {
          return true;
        }
      }
      if (!hasFloorSupport(nextX, this.guard.y, this.isTileBlocked)) {
        return true;
      }
      this.guard.x = nextX;
      return false;
    }
    stepGuardCombat(dt) {
      const g = this.guard;
      const h = this.hero;
      g.timer += dt;
      const dxToHero = h.x - g.x;
      const dist = Math.abs(dxToHero);
      const sameFloor = Math.abs(h.y - g.y) < 20;
      const dirToHero = dxToHero >= 0 ? 1 : -1;
      if (h.state === "sword_attack" && !h.attackHitApplied && h.stateTimer >= SWORD_DRAW_DURATION + 0.04 && h.stateTimer <= SWORD_DRAW_DURATION + 0.22) {
        const heroFacingGuard = h.facing === 1 && g.x >= h.x - 6 || h.facing === -1 && g.x <= h.x + 6;
        if (sameFloor && dist <= 56 && heroFacingGuard) {
          h.attackHitApplied = true;
          if (g.combatAction === "defend") {
            this.callbacks?.audio?.playSfx("sword_block", 0.65);
            this.spawnSparks((h.x + g.x) * 0.5, g.y - 26, 16770180, 10);
            this.moveGuardHorizontal(h.facing * 8);
            vibrate(14);
          } else {
            g.hp = Math.max(0, g.hp - 1);
            this.callbacks?.audio?.playSfx("sword_hit", 0.7);
            this.spawnSparks(g.x, g.y - 24, 16744528, 12);
            this.cameras.main.shake(110, 45e-4);
            vibrate(20);
            this.moveGuardHorizontal(h.facing * 14);
            if (g.hp <= 0) {
              g.phase = "defeated";
              g.timer = 0;
              g.qBadge.setVisible(false);
              g.hpBarBg.setVisible(false);
              g.hpBarFill.setVisible(false);
              const gate = this.gates.find((gt) => gt.def.id === g.gateId);
              if (gate) {
                gate.puzzleSolved = true;
              }
              this.score += 80 + this.currentLevel.id * 10;
              this.hero.hp = Math.min(this.hero.maxHp, this.hero.hp + 1);
              this.callbacks?.audio?.playSfx("guard_defeat", 0.72);
              this.callbacks?.onCombatToast?.("\u0646\u06AF\u0647\u0628\u0627\u0646 \u0634\u06A9\u0633\u062A \u062E\u0648\u0631\u062F! \u0631\u0627\u0647 \u0628\u0647 \u0633\u0648\u06CC \u062F\u0631\u0648\u0627\u0632\u0647 \u0628\u0639\u062F\u06CC \u0628\u0627\u0632 \u0634\u062F!", "success");
              this.pushHudUpdate();
              return;
            } else {
              g.combatAction = "hurt";
              g.timer = 0;
              return;
            }
          }
        }
      }
      const walkSpd = 68 + this.currentLevel.id * 2.6;
      const windupTime = Math.max(0.26, 0.42 - this.currentLevel.id * 0.015);
      switch (g.combatAction) {
        case "approach": {
          g.facing = dirToHero;
          if (dist > 38) {
            this.moveGuardHorizontal(dirToHero * walkSpd * dt);
          }
          if (dist <= 44 && sameFloor && g.timer >= 0.24) {
            if (Math.random() < 0.28) {
              g.combatAction = "defend";
              g.timer = 0;
            } else {
              g.combatAction = "windup";
              g.timer = 0;
              g.strikeHitApplied = false;
            }
          }
          break;
        }
        case "windup": {
          g.facing = dirToHero;
          if (g.timer >= windupTime) {
            g.combatAction = "strike";
            g.timer = 0;
            g.strikeHitApplied = false;
            this.callbacks?.audio?.playSfx("sword_swing", 0.52);
          }
          break;
        }
        case "strike": {
          if (g.timer < 0.14) {
            this.moveGuardHorizontal(g.facing * 44 * dt);
          }
          if (!g.strikeHitApplied && g.timer >= 0.06 && g.timer <= 0.18) {
            if (sameFloor && dist <= 52) {
              g.strikeHitApplied = true;
              const heroDefending = h.state === "sword_defend" && h.facing === -g.facing;
              if (heroDefending) {
                this.callbacks?.audio?.playSfx("sword_block", 0.75);
                this.spawnSparks((h.x + g.x) * 0.5, h.y - 26, 10287080, 12);
                this.moveGuardHorizontal(-g.facing * 12);
                vibrate(16);
                g.combatAction = "recover";
                g.timer = 0;
                return;
              } else if (h.invulnTimer <= 0) {
                h.hp = Math.max(0, h.hp - 1);
                h.invulnTimer = 0.62;
                h.state = "hurt";
                h.stateTimer = 0;
                h.vx = g.facing * 115;
                this.callbacks?.audio?.playSfx("hero_hurt", 0.75);
                this.spawnSparks(h.x, h.y - 22, 16732754, 10);
                this.cameras.main.shake(180, 8e-3);
                this.cameras.main.flash(180, 160, 28, 28, false);
                vibrate(32);
                this.pushHudUpdate();
                if (h.hp <= 0) {
                  this.screen = "gameover";
                  this.callbacks?.onGameOver("\u062F\u0631 \u0646\u0628\u0631\u062F \u0628\u0627 \u0646\u06AF\u0647\u0628\u0627\u0646 \u06A9\u0627\u062E \u0634\u06A9\u0633\u062A \u062E\u0648\u0631\u062F\u06CC! \u062F\u0648\u0628\u0627\u0631\u0647 \u062A\u0644\u0627\u0634 \u06A9\u0646.");
                  return;
                }
              }
            }
          }
          if (g.timer >= 0.3) {
            g.combatAction = "recover";
            g.timer = 0;
          }
          break;
        }
        case "defend": {
          g.facing = dirToHero;
          if (g.timer >= 0.55) {
            g.combatAction = "approach";
            g.timer = 0;
          }
          break;
        }
        case "recover": {
          g.facing = dirToHero;
          if (g.timer >= 0.52) {
            g.combatAction = "approach";
            g.timer = 0;
          }
          break;
        }
        case "hurt": {
          if (g.timer >= 0.28) {
            g.combatAction = "approach";
            g.timer = 0;
          }
          break;
        }
      }
    }
    stepCheckpointsAndPit(dt) {
      const level = this.currentLevel;
      const pitY = level.pitRespawnRow !== null ? tileTopY(level.pitRespawnRow) : Infinity;
      if (this.hero.grounded && this.hero.y < pitY - 4) {
        const col = worldXToCol(this.hero.x);
        const belowRow = worldYToRow(this.hero.y + 1);
        if (this.isTileBlocked(col, belowRow) && !this.isTileBlocked(col, belowRow - 1)) {
          this.lastSafePos = { x: tileCenterX(col), y: this.hero.y };
        }
      }
      if (level.pitRespawnRow === null) return;
      if (this.pitRespawnTimer > 0) {
        this.pitRespawnTimer -= dt;
        if (this.pitRespawnTimer <= 0) {
          const savedHp = this.hero.hp;
          const respawnCol = worldXToCol(this.lastSafePos.x);
          const respawnRow = worldYToRow(this.lastSafePos.y + 1);
          this.hero = createInitialHero(respawnCol, respawnRow);
          this.hero.hp = savedHp;
          this.lastAnimKey = "";
          this.spawnLandingDust(this.hero.x, this.hero.y);
        }
      } else if (this.hero.grounded && this.hero.y >= pitY - 1) {
        this.pitRespawnTimer = 0.36;
        this.hero.vx = 0;
        this.callbacks?.audio?.playSfx("fall", 0.55);
        vibrate(25);
        this.cameras.main.flash(220, 140, 32, 32, false);
        this.callbacks?.onPitRespawn?.();
      }
    }
    stepGatesAndGuard(dt, interactJustPressed) {
      let foundNearby = null;
      const heroCol = worldXToCol(this.hero.x);
      for (const gate of this.gates) {
        const floorY = tileTopY(gate.def.floorRow);
        const onGateFloor = this.hero.grounded && Math.abs(this.hero.y - floorY) < 2;
        if (gate.def.plateCol !== null) {
          const standingOnPlate = onGateFloor && heroCol === gate.def.plateCol;
          if (standingOnPlate && !gate.platePressed) {
            gate.platePressed = true;
            this.callbacks?.audio?.playSfx("plate_click", 0.55);
            if (gate.status === "closed") {
              this.openGate(gate);
            }
          }
        }
        if (gate.status === "closed" && onGateFloor) {
          const dist = Math.abs(this.hero.x - tileCenterX(gate.def.col));
          if (dist <= TILE_SIZE * 1.45) {
            foundNearby = gate;
          }
        }
      }
      this.nearbyGateId = foundNearby ? foundNearby.def.id : null;
      if (interactJustPressed && foundNearby && this.guard.phase === "hidden") {
        this.openGate(foundNearby);
      }
      for (const gate of this.gates) {
        if (gate.status === "opening") {
          gate.openProgress = Math.min(1, gate.openProgress + dt / GATE_OPEN_DURATION);
          if (gate.openProgress >= 1) {
            gate.status = "open";
          }
        }
        if (!gate.puzzleTriggered && gate.openProgress >= 0.65 && this.guard.phase === "hidden") {
          this.spawnMathGuardForGate(gate);
        }
      }
      if (this.guard.phase === "approaching") {
        this.guard.timer += dt;
        const diff = this.guard.targetX - this.guard.x;
        const step = Math.sign(diff) * Math.min(Math.abs(diff), GUARD_WALK_SPEED * dt);
        this.guard.x += step;
        if (Math.abs(this.guard.targetX - this.guard.x) <= 1.5) {
          this.guard.x = this.guard.targetX;
          this.guard.facing = this.hero.x < this.guard.x ? -1 : 1;
          this.guard.phase = "question";
          this.guard.timer = 0;
          const question = generateMathQuestion(this.guard.gateId ?? 1, this.currentLevel.id);
          this.activeQuestion = question;
          this.callbacks?.onMathPuzzleOpen(question);
        }
      } else if (this.guard.phase === "leaving") {
        this.guard.timer += dt;
        const diff = this.guard.exitX - this.guard.x;
        const step = Math.sign(diff) * Math.min(Math.abs(diff), GUARD_LEAVE_SPEED * dt);
        this.guard.x += step;
        const remaining = Math.abs(this.guard.exitX - this.guard.x);
        if (remaining < 22) {
          this.guard.sprite.setAlpha(Math.max(0, remaining / 22));
        }
        if (remaining <= 1.5) {
          this.guard.phase = "hidden";
          this.guard.gateId = null;
          this.guard.sprite.setVisible(false).setAlpha(1);
          this.guard.qBadge.setVisible(false);
        }
      } else if (this.guard.phase === "combat") {
        this.stepGuardCombat(dt);
      } else if (this.guard.phase === "defeated") {
        this.guard.timer += dt;
        if (this.guard.timer > 0.5) {
          this.guard.sprite.setAlpha(Math.max(0, 1 - (this.guard.timer - 0.5) / 0.45));
        }
        if (this.guard.timer >= 0.95) {
          this.guard.phase = "hidden";
          this.guard.gateId = null;
          this.guard.sprite.setVisible(false).setAlpha(1);
          this.guard.qBadge.setVisible(false);
        }
      }
      if (!this.exitReached && this.guard.phase === "hidden" && this.activeQuestion === null) {
        const exitX = tileCenterX(this.currentLevel.exitCol);
        const exitFloorY = tileTopY(this.currentLevel.exitFloorRow);
        if (this.hero.grounded && Math.abs(this.hero.y - exitFloorY) < 2 && Math.abs(this.hero.x - exitX) <= TILE_SIZE * 0.55) {
          this.exitReached = true;
          this.hero.vx = 0;
          this.hero.state = "idle";
          this.hero.stateTimer = 0;
          this.score += 150 + this.currentLevel.id * 30;
          this.callbacks?.audio?.playSfx("math_correct", 0.68);
          vibrate(24);
          const solved = this.getSolvedGatesCount();
          const total = this.getTotalGatesCount();
          if (this.currentLevel.id < LEVELS.length) {
            this.screen = "levelcomplete";
            this.callbacks?.onLevelComplete(this.currentLevel.id, this.score, solved, total);
          } else {
            this.screen = "victory";
            this.callbacks?.onVictory(this.score, solved, total);
          }
        }
      }
    }
    stepSimulation(dt) {
      if (this.screen !== "playing" || this.paused) return;
      if (this.activeQuestion !== null || this.guard.phase === "question") {
        return;
      }
      if (this.keyR && import_phaser.default.Input.Keyboard.JustDown(this.keyR)) {
        this.resetRoom();
        return;
      }
      const input = this.readInput();
      const audio = this.callbacks?.audio;
      const heroLocked = this.guard.phase === "approaching" || this.pitRespawnTimer > 0;
      const effectiveInput = heroLocked ? {
        left: false,
        right: false,
        up: false,
        down: false,
        jump: false,
        jumpJustPressed: false,
        careful: false,
        grab: false,
        grabJustPressed: false,
        interactJustPressed: false,
        attackJustPressed: false,
        defend: false
      } : input;
      stepHeroPhysics(
        this.hero,
        effectiveInput,
        dt,
        {
          onStep: () => audio?.playSfx("step", 0.42),
          onCarefulStep: () => audio?.playSfx("careful_step", 0.36),
          onJump: () => {
            audio?.playSfx("jump", 0.5);
            vibrate(10);
          },
          onLand: () => {
            audio?.playSfx("land", 0.58);
            this.spawnLandingDust(this.hero.x, this.hero.y);
            vibrate(14);
          },
          onSkid: () => audio?.playSfx("skid", 0.42),
          onFallStart: () => audio?.playSfx("fall", 0.4),
          onLedgeGrab: () => {
            audio?.playSfx("careful_step", 0.55);
            this.spawnLandingDust(this.hero.x + this.hero.facing * 6, this.hero.y - 44);
            vibrate(12);
          },
          onClimb: () => {
            audio?.playSfx("step", 0.48);
            vibrate(10);
          },
          onSwordSwing: () => {
            audio?.playSfx("sword_swing", 0.6);
            vibrate(8);
          }
        },
        this.isTileBlocked
      );
      this.stepCheckpointsAndPit(dt);
      this.stepGatesAndGuard(dt, input.interactJustPressed);
    }
    chooseAnimKey(state) {
      switch (state) {
        case "idle":
          return this.guard.phase === "combat" ? "hero_sword_idle" : "hero_idle";
        case "walk":
          return "hero_walk";
        case "run":
          return "hero_run";
        case "careful_step":
          return "hero_careful_step";
        case "turn":
          return "hero_turn";
        case "stop":
          return "hero_stop";
        case "jump":
          return this.hero.jumpIsForward ? "hero_jump_fwd" : "hero_jump_up";
        case "fall":
          if (this.hero.jumpKind === "fwd" && this.hero.y <= this.hero.jumpStartY + 12) {
            return "hero_jump_fwd";
          }
          if (this.hero.jumpKind === "up" && this.hero.y <= this.hero.jumpStartY + 8) {
            return "hero_jump_up";
          }
          return "hero_fall";
        case "land":
          return "hero_land";
        case "hang":
          return "hero_hang";
        case "climb":
          return "hero_climb";
        case "sword_attack":
          return this.hero.stateTimer < SWORD_DRAW_DURATION ? "hero_sword_draw" : "hero_sword_attack";
        case "sword_defend":
          return "hero_sword_defend";
        case "hurt":
          return "hero_hurt";
      }
    }
    syncHeroVisual() {
      this.heroSprite.setPosition(Math.round(this.hero.x), Math.round(this.hero.y));
      this.heroSprite.setFlipX(this.hero.facing < 0);
      if (this.hero.invulnTimer > 0 && this.hero.state !== "hurt") {
        this.heroSprite.setAlpha(Math.floor(this.hero.invulnTimer * 18) % 2 === 0 ? 0.55 : 1);
      } else {
        this.heroSprite.setAlpha(1);
      }
      const animKey = this.chooseAnimKey(this.hero.state);
      if (animKey !== this.lastAnimKey) {
        this.lastAnimKey = animKey;
        this.heroSprite.play(animKey, true);
      }
      const showHp = this.guard.phase === "combat";
      this.heroHpBg.setVisible(showHp);
      this.heroHpFill.setVisible(showHp);
      if (showHp) {
        const bx = Math.round(this.hero.x);
        const by = Math.round(this.hero.y - 46);
        this.heroHpBg.setPosition(bx, by);
        const ratio = Math.max(0, this.hero.hp / Math.max(1, this.hero.maxHp));
        this.heroHpFill.setPosition(bx - 13, by).setSize(Math.round(26 * ratio), 3);
        this.heroHpFill.setFillStyle(ratio > 0.5 ? 4118682 : ratio > 0.25 ? 16762460 : 16734810, 1);
      }
    }
    syncGatesVisual() {
      for (const gate of this.gates) {
        const topY = gate.def.topRow * TILE_SIZE;
        const raisePx = Math.round(gate.openProgress * GATE_RAISE_PX);
        gate.barsSprite.setY(topY - raisePx);
        gate.barsSprite.setCrop(0, raisePx, TILE_SIZE, TILE_SIZE * 2 - raisePx);
        if (gate.plateBody && gate.plateRim) {
          const baseY = tileTopY(gate.def.floorRow);
          const pressOffset = gate.platePressed ? 2 : 0;
          gate.plateBody.setY(baseY - 2 + pressOffset);
          gate.plateRim.setY(baseY - 3.5 + pressOffset);
          gate.plateRim.setFillStyle(gate.platePressed ? 7137436 : 16765038, 0.92);
        }
      }
    }
    syncGuardVisual(time) {
      const g = this.guard;
      if (g.phase === "hidden") {
        g.sprite.setVisible(false);
        g.qBadge.setVisible(false);
        g.hpBarBg.setVisible(false);
        g.hpBarFill.setVisible(false);
      } else {
        g.sprite.setVisible(true);
        g.sprite.setPosition(Math.round(g.x), Math.round(g.y));
        g.sprite.setFlipX(g.facing < 0);
        let animKey = "guard_idle";
        if (g.phase === "approaching" || g.phase === "leaving") {
          animKey = "guard_walk";
        } else if (g.phase === "question") {
          animKey = "guard_challenge";
        } else if (g.phase === "defeated") {
          animKey = "guard_defeat";
        } else if (g.phase === "combat") {
          if (g.combatAction === "approach") {
            animKey = Math.abs(this.hero.x - g.x) > 40 ? "guard_walk" : "guard_idle";
          } else if (g.combatAction === "windup") {
            animKey = "guard_challenge";
          } else if (g.combatAction === "strike") {
            animKey = "guard_attack";
          } else if (g.combatAction === "defend") {
            animKey = "guard_defend";
          } else if (g.combatAction === "hurt") {
            animKey = "guard_hurt";
          } else {
            animKey = "guard_idle";
          }
        }
        if (animKey !== g.lastAnimKey) {
          g.lastAnimKey = animKey;
          g.sprite.play(animKey, true);
        }
        const showQ = g.phase === "approaching" || g.phase === "question";
        const showTelegraph = g.phase === "combat" && g.combatAction === "windup";
        g.qBadge.setVisible(showQ || showTelegraph);
        if (showQ) {
          g.qBadgeText.setText("?").setColor("#ffe082");
          const bob = Math.sin(time * 8e-3) * 2.5;
          g.qBadge.setPosition(Math.round(g.x), Math.round(g.y - 54 + bob));
        } else if (showTelegraph) {
          g.qBadgeText.setText("!").setColor("#ff6e6e");
          g.qBadge.setPosition(Math.round(g.x), Math.round(g.y - 58));
        }
        const showHp = g.phase === "combat";
        g.hpBarBg.setVisible(showHp);
        g.hpBarFill.setVisible(showHp);
        if (showHp) {
          const bx = Math.round(g.x);
          const by = Math.round(g.y - 46);
          g.hpBarBg.setPosition(bx, by);
          const ratio = Math.max(0, g.hp / Math.max(1, g.maxHp));
          g.hpBarFill.setPosition(bx - 13, by).setSize(Math.round(26 * ratio), 3);
        }
      }
      if (this.nearbyGateId !== null && this.screen === "playing" && !this.activeQuestion && g.phase === "hidden") {
        const gate = this.gates.find((gt) => gt.def.id === this.nearbyGateId);
        if (gate && gate.status === "closed") {
          const bob = Math.sin(time * 7e-3) * 2;
          this.interactHint.setPosition(
            Math.round(tileCenterX(gate.def.col)),
            Math.round(gate.def.topRow * TILE_SIZE + 14 + bob)
          );
          this.interactHint.setVisible(true);
        } else {
          this.interactHint.setVisible(false);
        }
      } else {
        this.interactHint.setVisible(false);
      }
    }
    pushHudUpdate() {
      if (!this.callbacks) return;
      const col = worldXToCol(this.hero.x);
      const row = worldYToRow(this.hero.y - 2);
      const label = HERO_STATE_LABELS_FA[this.hero.state];
      const solved = this.getSolvedGatesCount();
      const total = this.getTotalGatesCount();
      const nearLedge = this.isNearGrabbableLedge();
      const isHanging = this.hero.state === "hang";
      const inCombat = this.guard.phase === "combat";
      const key = `${this.currentLevel.id}|${label}|${col},${row}|${solved}/${total}|${this.nearbyGateId ?? "none"}|${nearLedge ? 1 : 0}|${isHanging ? 1 : 0}|${this.hero.hp}/${this.hero.maxHp}|${inCombat ? 1 : 0}`;
      if (key !== this.lastHudKey) {
        this.lastHudKey = key;
        this.callbacks.onHudUpdate(
          label,
          col,
          row,
          solved,
          total,
          this.nearbyGateId,
          this.currentLevel.id,
          LEVELS.length,
          this.currentLevel.nameFa,
          nearLedge,
          isHanging,
          this.hero.hp,
          this.hero.maxHp,
          inCombat
        );
      }
    }
    update(time, delta) {
      const dt = Math.min(0.05, delta / 1e3);
      for (let i = 0; i < this.torchGlows.length; i++) {
        const glow = this.torchGlows[i];
        const wave = Math.sin(time * 0.011 + i * 2.1) * 0.035 + Math.cos(time * 0.019 + i) * 0.02;
        glow.setAlpha(0.17 + wave);
        glow.setScale(1 + wave * 1.4);
      }
      if (this.exitGlow) {
        const pulse = Math.sin(time * 6e-3) * 0.05;
        this.exitGlow.setAlpha(0.2 + pulse);
        this.exitGlow.setScale(1 + pulse * 1.6);
      }
      for (let i = this.dustParticles.length - 1; i >= 0; i--) {
        const p = this.dustParticles[i];
        p.life -= dt;
        if (p.life <= 0) {
          p.rect.destroy();
          this.dustParticles.splice(i, 1);
        } else {
          p.rect.x += p.vx * dt;
          p.rect.y += p.vy * dt;
          p.vy += 90 * dt;
          p.rect.setAlpha(Math.max(0, p.life / p.maxLife));
        }
      }
      this.accumulator += dt;
      while (this.accumulator >= FIXED_DT) {
        this.stepSimulation(FIXED_DT);
        this.accumulator -= FIXED_DT;
      }
      this.syncHeroVisual();
      this.syncGatesVisual();
      this.syncGuardVisual(time);
      this.pushHudUpdate();
    }
  };
  function formatTileFa(col, row) {
    return `${toPersianDigits(col)} \u060C ${toPersianDigits(row)}`;
  }

  // src/main.ts
  var PROGRESS_KEY = "eastern_math_dungeon_completed_v1";
  function bootstrap() {
    const audio = new DungeonAudio();
    const scene = new TestRoomScene();
    const completedLevels = /* @__PURE__ */ new Set();
    const touchState = { left: false, right: false, jump: false, careful: false, grab: false, defend: false };
    let touchJumpPending = false;
    let touchGrabPending = false;
    let touchInteractPending = false;
    let touchAttackPending = false;
    let mathModalVisible = false;
    let levelSelectVisible = false;
    let toastTimer = null;
    const titleOverlay = document.getElementById("title-overlay");
    const titleCopy = document.getElementById("title-controls-copy");
    const btnStart = document.getElementById("btn-start");
    const btnOpenLevelsTitle = document.getElementById("btn-open-levels-title");
    const touchControls = document.getElementById("touch-controls");
    const hudLevel = document.getElementById("hud-level");
    const hudHp = document.getElementById("hud-hp");
    const hudGates = document.getElementById("hud-gates");
    const hudState = document.getElementById("hud-state");
    const hudTile = document.getElementById("hud-tile");
    const btnLevels = document.getElementById("btn-levels");
    const btnReset = document.getElementById("btn-reset");
    const btnMute = document.getElementById("btn-mute");
    const tcInteract = document.getElementById("tc-interact");
    const tcGrab = document.getElementById("tc-grab");
    const tcJump = document.getElementById("tc-jump");
    const tcAttack = document.getElementById("tc-attack");
    const tcDefend = document.getElementById("tc-defend");
    const statusToast = document.getElementById("pit-toast");
    const levelSelectModal = document.getElementById("level-select-modal");
    const levelGrid = document.getElementById("level-grid");
    const btnCloseLevels = document.getElementById("btn-close-levels");
    const mathModal = document.getElementById("math-modal");
    const mathEquation = document.getElementById("math-equation");
    const mathInput = document.getElementById("math-input");
    const mathFeedback = document.getElementById("math-feedback");
    const btnMathSubmit = document.getElementById("btn-math-submit");
    const btnMathClear = document.getElementById("btn-math-clear");
    const btnMathBack = document.getElementById("btn-math-back");
    const numpadBtns = document.querySelectorAll(".numpad-digit");
    const levelCompleteOverlay = document.getElementById("level-complete-overlay");
    const levelCompleteBadge = document.getElementById("level-complete-badge");
    const levelCompleteDetail = document.getElementById("level-complete-detail");
    const btnNextLevel = document.getElementById("btn-next-level");
    const victoryOverlay = document.getElementById("victory-overlay");
    const victoryDetail = document.getElementById("victory-detail");
    const btnVictoryL1 = document.getElementById("btn-victory-l1");
    const btnVictoryLevels = document.getElementById("btn-victory-levels");
    const gameoverOverlay = document.getElementById("gameover-overlay");
    const gameoverDetail = document.getElementById("gameover-detail");
    const btnRestart = document.getElementById("btn-restart");
    if (isCoarsePointer() && titleCopy) {
      titleCopy.innerHTML = "\u062F\u0631 \u06F1\u06F0 \u062A\u0627\u0644\u0627\u0631 \u0647\u0632\u0627\u0631\u062A\u0648\u06CC \u06A9\u0627\u062E \u0634\u0631\u0642\u06CC \u0631\u0627\u0647 \u062E\u0631\u0648\u062C \u0631\u0627 \u0628\u06CC\u0627\u0628! \u0645\u0639\u0645\u0627\u06CC \u0646\u06AF\u0647\u0628\u0627\u0646\u0627\u0646 \u0631\u0627 \u062D\u0644 \u06A9\u0646 \u2014 \u062F\u0631 \u0627\u0648\u0644\u06CC\u0646 \u067E\u0627\u0633\u062E \u0627\u0634\u062A\u0628\u0627\u0647 \u0646\u0628\u0631\u062F \u0634\u0645\u0634\u06CC\u0631 \u0622\u063A\u0627\u0632 \u0645\u06CC\u200C\u0634\u0648\u062F \u0648 \u0627\u0632 \u062F\u0648\u0645\u06CC\u0646 \u0627\u0634\u062A\u0628\u0627\u0647 \u0645\u0633\u062A\u0642\u06CC\u0645 \u0627\u0632 \u062C\u0627\u0646\u062A \u06A9\u0645 \u062E\u0648\u0627\u0647\u062F \u0634\u062F!";
    }
    loadSetting(PROGRESS_KEY).then((raw) => {
      if (!raw) return;
      const arr = JSON.parse(raw);
      if (Array.isArray(arr)) {
        for (const id of arr) {
          if (typeof id === "number") completedLevels.add(id);
        }
        renderLevelGrid();
      }
    }).catch(() => {
    });
    const persistProgress = () => {
      saveSetting(PROGRESS_KEY, JSON.stringify(Array.from(completedLevels))).catch(() => {
      });
    };
    const clearTouchInputs = () => {
      touchState.left = false;
      touchState.right = false;
      touchState.jump = false;
      touchState.careful = false;
      touchState.grab = false;
      touchState.defend = false;
    };
    const hideAllResultOverlays = () => {
      gameoverOverlay?.classList.add("hidden");
      levelCompleteOverlay?.classList.add("hidden");
      victoryOverlay?.classList.add("hidden");
    };
    const showToast = (msg, tone = "danger") => {
      if (!statusToast) return;
      statusToast.textContent = msg;
      statusToast.classList.remove("tone-danger", "tone-success", "tone-info");
      statusToast.classList.add(`tone-${tone}`, "visible");
      if (toastTimer !== null) {
        window.clearTimeout(toastTimer);
      }
      toastTimer = window.setTimeout(() => {
        statusToast.classList.remove("visible");
        toastTimer = null;
      }, 2400);
    };
    const renderLevelGrid = () => {
      if (!levelGrid) return;
      const currentId = scene.getCurrentLevel().id;
      levelGrid.innerHTML = "";
      for (const lvl of LEVELS) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "stone-btn level-card-btn";
        if (lvl.id === currentId) btn.classList.add("current");
        if (completedLevels.has(lvl.id)) btn.classList.add("completed");
        const star = completedLevels.has(lvl.id) ? " \u2605" : "";
        btn.innerHTML = `<span class="lvl-num">\u0645\u0631\u062D\u0644\u0647 ${toPersianDigits(lvl.id)}${star}</span><span class="lvl-name">${lvl.nameFa}</span>`;
        btn.addEventListener("click", () => {
          closeLevelSelect();
          goToLevel(lvl.id, false);
        });
        levelGrid.appendChild(btn);
      }
    };
    const openLevelSelect = () => {
      levelSelectVisible = true;
      clearTouchInputs();
      renderLevelGrid();
      scene.setPaused(true);
      levelSelectModal?.classList.remove("hidden");
    };
    const closeLevelSelect = () => {
      levelSelectVisible = false;
      levelSelectModal?.classList.add("hidden");
      scene.setPaused(false);
    };
    const openMathModal = (question) => {
      mathModalVisible = true;
      clearTouchInputs();
      if (mathEquation) {
        mathEquation.textContent = question.expression;
      }
      if (mathInput) {
        mathInput.value = "";
      }
      if (mathFeedback) {
        mathFeedback.textContent = "";
      }
      mathModal?.classList.remove("hidden");
      if (!isCoarsePointer()) {
        setTimeout(() => mathInput?.focus(), 30);
      }
    };
    const closeMathModal = () => {
      mathModalVisible = false;
      mathModal?.classList.add("hidden");
      mathInput?.blur();
    };
    const submitCurrentMathInput = () => {
      if (!mathModalVisible || !mathInput) return;
      const raw = normalizeDigitsToAscii(mathInput.value);
      if (!raw) {
        if (mathFeedback) {
          mathFeedback.textContent = "\u0644\u0637\u0641\u0627\u064B \u06CC\u06A9 \u0639\u062F\u062F \u0648\u0627\u0631\u062F \u06A9\u0646!";
        }
        return;
      }
      scene.submitMathAnswer(raw);
    };
    const showGameOver = (reasonFa) => {
      clearTouchInputs();
      closeMathModal();
      hideAllResultOverlays();
      if (gameoverDetail) {
        gameoverDetail.textContent = reasonFa;
      }
      gameoverOverlay?.classList.remove("hidden");
    };
    const showLevelComplete = (completedLevelId, score, solvedGates, totalGates) => {
      clearTouchInputs();
      closeMathModal();
      hideAllResultOverlays();
      completedLevels.add(completedLevelId);
      persistProgress();
      const nextLvl = LEVELS.find((l) => l.id === completedLevelId + 1);
      if (levelCompleteBadge) {
        levelCompleteBadge.textContent = `\u0645\u0631\u062D\u0644\u0647 ${toPersianDigits(completedLevelId)} \u062A\u06A9\u0645\u06CC\u0644 \u0634\u062F`;
      }
      if (levelCompleteDetail) {
        levelCompleteDetail.innerHTML = `\u0628\u0627 \u0639\u0628\u0648\u0631 \u0627\u0632 <strong>${toPersianDigits(solvedGates)} \u0627\u0632 ${toPersianDigits(totalGates)}</strong> \u062F\u0631\u0648\u0627\u0632\u0647 \u0648 \u0627\u0645\u062A\u06CC\u0627\u0632 <strong>${toPersianDigits(score)}</strong> \u067E\u06CC\u0631\u0648\u0632 \u0634\u062F\u06CC!<br>${nextLvl ? `\u0645\u0631\u062D\u0644\u0647 \u0628\u0639\u062F\u06CC: <strong>${toPersianDigits(nextLvl.id)} \u2014 ${nextLvl.nameFa}</strong> (${nextLvl.subtitleFa})` : ""}`;
      }
      if (btnNextLevel && nextLvl) {
        btnNextLevel.textContent = `\u0648\u0631\u0648\u062F \u0628\u0647 \u0645\u0631\u062D\u0644\u0647 ${toPersianDigits(nextLvl.id)}`;
      }
      levelCompleteOverlay?.classList.remove("hidden");
    };
    const showVictory = (score, solvedGates, totalGates) => {
      clearTouchInputs();
      closeMathModal();
      hideAllResultOverlays();
      completedLevels.add(LEVELS.length);
      persistProgress();
      if (victoryDetail) {
        victoryDetail.innerHTML = `\u062A\u0645\u0627\u0645 \u06F1\u06F0 \u0645\u0631\u062D\u0644\u0647\u0654 \u06A9\u0627\u062E \u0634\u0631\u0642\u06CC \u0631\u0627 \u0641\u062A\u062D \u06A9\u0631\u062F\u06CC \u0648 \u062F\u0631 \u062A\u0627\u0644\u0627\u0631 \u062A\u0627\u062C \u0648 \u062A\u062E\u062A <strong>${toPersianDigits(solvedGates)} \u0627\u0632 ${toPersianDigits(totalGates)}</strong> \u062F\u0631\u0648\u0627\u0632\u0647 \u0631\u0627 \u067E\u0634\u062A \u0633\u0631 \u06AF\u0630\u0627\u0634\u062A\u06CC!<br>\u0627\u0645\u062A\u06CC\u0627\u0632 \u0646\u0647\u0627\u06CC\u06CC: <strong>${toPersianDigits(score)}</strong>`;
      }
      victoryOverlay?.classList.remove("hidden");
    };
    const hideGameOverAndRestart = () => {
      hideAllResultOverlays();
      scene.resetRoom();
    };
    scene.configure({
      getTouchInput: () => touchState,
      consumeTouchJump: () => {
        const v = touchJumpPending;
        touchJumpPending = false;
        return v;
      },
      consumeTouchGrab: () => {
        const v = touchGrabPending;
        touchGrabPending = false;
        return v;
      },
      consumeTouchInteract: () => {
        const v = touchInteractPending;
        touchInteractPending = false;
        return v;
      },
      consumeTouchAttack: () => {
        const v = touchAttackPending;
        touchAttackPending = false;
        return v;
      },
      onHudUpdate: (stateLabel, col, row, solvedGates, totalGates, nearbyGateId, levelId, totalLevels, levelName, nearLedge, isHanging, hp, maxHp, inCombat) => {
        if (hudLevel) {
          hudLevel.innerHTML = `\u0645\u0631\u062D\u0644\u0647 <strong>${toPersianDigits(levelId)}/${toPersianDigits(totalLevels)}</strong>: ${levelName}`;
        }
        if (hudHp) {
          const hearts = "\u2665".repeat(Math.max(0, hp)) + "\u2661".repeat(Math.max(0, maxHp - hp));
          hudHp.innerHTML = `\u062C\u0627\u0646: <strong class="hp-hearts">${hearts}</strong>`;
        }
        if (hudState) {
          hudState.innerHTML = `\u0648\u0636\u0639\u06CC\u062A: <strong>${inCombat ? "\u2694\uFE0F \u0646\u0628\u0631\u062F" : stateLabel}</strong>`;
        }
        if (hudTile) {
          hudTile.innerHTML = `\u06A9\u0627\u0634\u06CC: <strong>${formatTileFa(col, row)}</strong>`;
        }
        if (hudGates) {
          hudGates.innerHTML = `\u062F\u0631\u0648\u0627\u0632\u0647\u200C\u0647\u0627: <strong>${toPersianDigits(solvedGates)} / ${toPersianDigits(totalGates)}</strong>`;
        }
        if (tcInteract) {
          tcInteract.classList.toggle("highlight", nearbyGateId !== null);
        }
        if (tcGrab) {
          tcGrab.classList.toggle("highlight", nearLedge && !isHanging);
          tcGrab.classList.toggle("hanging", isHanging);
          tcGrab.textContent = isHanging ? "\u0631\u0647\u0627 \u06A9\u0631\u062F\u0646" : "\u0644\u0628\u0647";
        }
        if (tcJump) {
          tcJump.textContent = isHanging ? "\u0628\u0627\u0644\u0627" : "\u067E\u0631\u0634";
        }
        if (tcAttack) {
          tcAttack.classList.toggle("combat-active", inCombat);
        }
        if (tcDefend) {
          tcDefend.classList.toggle("combat-active", inCombat);
        }
      },
      onMathPuzzleOpen: openMathModal,
      onMathPuzzleClose: closeMathModal,
      onCombatToast: showToast,
      onGameOver: showGameOver,
      onLevelComplete: showLevelComplete,
      onVictory: showVictory,
      onPitRespawn: () => showToast("\u0633\u0642\u0648\u0637 \u062F\u0631 \u062F\u0631\u0647! \u0628\u0627\u0632\u06AF\u0634\u062A \u0628\u0647 \u0633\u06A9\u0648\u06CC \u0627\u0645\u0646", "danger"),
      audio
    });
    const config = {
      type: import_phaser2.default.AUTO,
      parent: "game-root",
      width: window.innerWidth || 1280,
      height: window.innerHeight || 720,
      backgroundColor: "#18100c",
      pixelArt: true,
      antialias: false,
      roundPixels: true,
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        autoCenter: import_phaser2.default.Scale.NO_CENTER
      },
      scene: [scene]
    };
    const game = new import_phaser2.default.Game(config);
    game.events.once("ready", () => {
      const canvas = game.canvas;
      if (canvas) {
        canvas.addEventListener("webglcontextlost", (e) => {
          e.preventDefault();
          scene.setPaused(true);
        });
        canvas.addEventListener("webglcontextrestored", () => {
          scene.setPaused(false);
        });
      }
    });
    let started = false;
    const startGame = (initialLevel = 1) => {
      if (!started) {
        started = true;
        audio.unlockAndStartBgm();
        titleOverlay?.classList.add("hidden");
        touchControls?.classList.remove("hidden");
      }
      hideAllResultOverlays();
      if (initialLevel !== scene.getCurrentLevel().id) {
        scene.loadLevel(initialLevel, false);
      }
      scene.setScreen("playing");
    };
    const goToLevel = (levelId, preserveScore = false) => {
      audio.unlockAndStartBgm();
      if (!started) {
        started = true;
        titleOverlay?.classList.add("hidden");
        touchControls?.classList.remove("hidden");
      }
      hideAllResultOverlays();
      scene.loadLevel(levelId, preserveScore);
      scene.setScreen("playing");
    };
    btnStart?.addEventListener("click", (e) => {
      e.stopPropagation();
      startGame(1);
    });
    btnOpenLevelsTitle?.addEventListener("click", (e) => {
      e.stopPropagation();
      audio.unlockAndStartBgm();
      openLevelSelect();
    });
    titleOverlay?.addEventListener("pointerdown", (e) => {
      const target = e.target;
      if (target?.closest("button")) return;
      startGame(1);
    });
    btnLevels?.addEventListener("click", () => {
      audio.unlockAndStartBgm();
      openLevelSelect();
    });
    btnCloseLevels?.addEventListener("click", () => {
      closeLevelSelect();
    });
    btnNextLevel?.addEventListener("click", () => {
      goToLevel(scene.getCurrentLevel().id + 1, true);
    });
    btnVictoryL1?.addEventListener("click", () => {
      goToLevel(1, false);
    });
    btnVictoryLevels?.addEventListener("click", () => {
      hideAllResultOverlays();
      openLevelSelect();
    });
    numpadBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        if (!mathModalVisible || !mathInput) return;
        const digit = btn.dataset.digit ?? "";
        if (mathInput.value.length < 4) {
          mathInput.value += digit;
          if (mathFeedback) mathFeedback.textContent = "";
        }
      });
    });
    btnMathClear?.addEventListener("click", () => {
      if (!mathInput) return;
      mathInput.value = "";
      if (mathFeedback) mathFeedback.textContent = "";
    });
    btnMathBack?.addEventListener("click", () => {
      if (!mathInput) return;
      mathInput.value = mathInput.value.slice(0, -1);
      if (mathFeedback) mathFeedback.textContent = "";
    });
    btnMathSubmit?.addEventListener("click", submitCurrentMathInput);
    mathInput?.addEventListener("keydown", (e) => {
      e.stopPropagation();
      if (e.key === "Enter") {
        e.preventDefault();
        submitCurrentMathInput();
      }
    });
    window.addEventListener("keydown", (e) => {
      if (levelSelectVisible) {
        if (e.code === "Escape") {
          e.preventDefault();
          closeLevelSelect();
        }
        return;
      }
      if (!started && (e.code === "Space" || e.code === "Enter")) {
        e.preventDefault();
        startGame(1);
        return;
      }
      if (mathModalVisible) {
        if (document.activeElement !== mathInput && mathInput) {
          const normalized = normalizeDigitsToAscii(e.key);
          if (/^\d$/.test(normalized)) {
            e.preventDefault();
            if (mathInput.value.length < 4) {
              mathInput.value += normalized;
              if (mathFeedback) mathFeedback.textContent = "";
            }
            return;
          }
          if (e.key === "Backspace") {
            e.preventDefault();
            mathInput.value = mathInput.value.slice(0, -1);
            return;
          }
          if (e.key === "Enter") {
            e.preventDefault();
            submitCurrentMathInput();
            return;
          }
        }
        return;
      }
      const scr = scene.getScreen();
      if (scr === "gameover" && (e.code === "Enter" || e.code === "Space" || e.code === "KeyR")) {
        e.preventDefault();
        hideGameOverAndRestart();
      } else if (scr === "levelcomplete" && (e.code === "Enter" || e.code === "Space")) {
        e.preventDefault();
        goToLevel(scene.getCurrentLevel().id + 1, true);
      } else if (scr === "victory" && (e.code === "Enter" || e.code === "Space")) {
        e.preventDefault();
        goToLevel(1, false);
      }
    });
    btnReset?.addEventListener("click", () => {
      audio.unlockAndStartBgm();
      hideGameOverAndRestart();
    });
    btnRestart?.addEventListener("click", () => {
      audio.unlockAndStartBgm();
      hideGameOverAndRestart();
    });
    btnMute?.addEventListener("click", () => {
      audio.unlockAndStartBgm();
      const muted = audio.toggleMute();
      if (btnMute) {
        btnMute.textContent = muted ? "\u0628\u06CC\u200C\u0635\u062F\u0627 \u{1F507}" : "\u0635\u062F\u0627 \u{1F50A}";
      }
    });
    const bindHoldButton = (id, key, onPress) => {
      const el = document.getElementById(id);
      if (!el) return;
      const activePointers = /* @__PURE__ */ new Set();
      const update = () => {
        const pressed = activePointers.size > 0;
        touchState[key] = pressed;
        el.classList.toggle("pressed", pressed);
      };
      el.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        audio.unlockAndStartBgm();
        if (!started) startGame(1);
        el.setPointerCapture?.(e.pointerId);
        activePointers.add(e.pointerId);
        update();
        onPress?.();
      });
      const release = (e) => {
        activePointers.delete(e.pointerId);
        update();
      };
      el.addEventListener("pointerup", release);
      el.addEventListener("pointercancel", release);
      el.addEventListener("lostpointercapture", release);
    };
    bindHoldButton("tc-left", "left");
    bindHoldButton("tc-right", "right");
    bindHoldButton("tc-grab", "grab", () => {
      touchGrabPending = true;
    });
    bindHoldButton("tc-jump", "jump", () => {
      touchJumpPending = true;
    });
    bindHoldButton("tc-defend", "defend");
    const bindTapButton = (el, onTap) => {
      if (!el) return;
      el.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        audio.unlockAndStartBgm();
        if (!started) startGame(1);
        el.classList.add("pressed");
        onTap();
      });
      const rel = () => el.classList.remove("pressed");
      el.addEventListener("pointerup", rel);
      el.addEventListener("pointercancel", rel);
    };
    bindTapButton(tcInteract, () => {
      touchInteractPending = true;
    });
    bindTapButton(tcAttack, () => {
      touchAttackPending = true;
    });
    const handle = {
      get state() {
        const h = scene.getHeroState();
        const q = scene.getActiveQuestion();
        const lvl = scene.getCurrentLevel();
        return {
          screen: scene.getScreen(),
          score: scene.getScore(),
          lives: h.hp,
          wrongAnswers: scene.getWrongAnswerCount(),
          inCombat: scene.isInCombat(),
          step: 3,
          level: lvl.id,
          levelName: lvl.nameFa,
          totalLevels: LEVELS.length,
          solvedGates: scene.getSolvedGatesCount(),
          totalGates: scene.getTotalGatesCount(),
          nearbyGateId: scene.getNearbyGateId(),
          exitDoor: {
            col: lvl.exitCol,
            floorRow: lvl.exitFloorRow,
            reached: scene.isExitReached()
          },
          gates: scene.getGateSnapshots(),
          guard: scene.getGuardSnapshot(),
          mathPuzzle: {
            open: q !== null,
            gateId: q?.gateId ?? null,
            expression: q?.expression ?? null,
            answer: q?.answer ?? null
          },
          player: {
            x: Math.round(h.x * 100) / 100,
            y: Math.round(h.y * 100) / 100,
            vx: Math.round(h.vx * 100) / 100,
            vy: Math.round(h.vy * 100) / 100,
            hp: h.hp,
            maxHp: h.maxHp,
            tileCol: worldXToCol(h.x),
            tileRow: worldYToRow(h.y - 2),
            facing: h.facing,
            state: h.state,
            grounded: h.grounded,
            nearLedge: scene.isNearGrabbableLedge(),
            maxJumpHeightPx: h.maxJumpHeightPx
          }
        };
      },
      sim(seconds) {
        scene.simulateSeconds(seconds);
      },
      pause() {
        scene.setPaused(true);
      },
      resume() {
        scene.setPaused(false);
      },
      resetHero() {
        hideGameOverAndRestart();
      },
      interact() {
        scene.triggerInteract();
      },
      attack() {
        scene.triggerAttack();
      },
      defend(active) {
        scene.setForcedDefend(active);
      },
      submitMathAnswer(answer) {
        return scene.submitMathAnswer(answer);
      },
      loadLevel(levelId) {
        goToLevel(levelId, false);
      }
    };
    window.game = handle;
  }
  if (document.readyState === "loading") {
    window.addEventListener("DOMContentLoaded", bootstrap, { once: true });
  } else {
    bootstrap();
  }
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLWRvN1drUi9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvbGV2ZWwudHMiLCAiLi4vc3JjL3BsYXRmb3JtLnRzIiwgIi4uL3NyYy9zY2VuZXMvVGVzdFJvb21TY2VuZS50cyIsICIuLi9zcmMvcGh5c2ljcy50cyIsICIuLi9zcmMvdHlwZXMudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIm1vZHVsZS5leHBvcnRzID0gZ2xvYmFsVGhpcy5QaGFzZXI7XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgRHVuZ2VvbkF1ZGlvIH0gZnJvbSAnLi9hdWRpbyc7XG5pbXBvcnQgeyBMRVZFTFMsIG5vcm1hbGl6ZURpZ2l0c1RvQXNjaWksIHRvUGVyc2lhbkRpZ2l0cywgd29ybGRYVG9Db2wsIHdvcmxkWVRvUm93IH0gZnJvbSAnLi9sZXZlbCc7XG5pbXBvcnQgeyBpc0NvYXJzZVBvaW50ZXIsIGxvYWRTZXR0aW5nLCBzYXZlU2V0dGluZyB9IGZyb20gJy4vcGxhdGZvcm0nO1xuaW1wb3J0IHsgVGVzdFJvb21TY2VuZSwgZm9ybWF0VGlsZUZhIH0gZnJvbSAnLi9zY2VuZXMvVGVzdFJvb21TY2VuZSc7XG5pbXBvcnQgdHlwZSB7IEdhbWVIYW5kbGUsIE1hdGhRdWVzdGlvbiB9IGZyb20gJy4vdHlwZXMnO1xuXG5jb25zdCBQUk9HUkVTU19LRVkgPSAnZWFzdGVybl9tYXRoX2R1bmdlb25fY29tcGxldGVkX3YxJztcblxuZnVuY3Rpb24gYm9vdHN0cmFwKCk6IHZvaWQge1xuICBjb25zdCBhdWRpbyA9IG5ldyBEdW5nZW9uQXVkaW8oKTtcbiAgY29uc3Qgc2NlbmUgPSBuZXcgVGVzdFJvb21TY2VuZSgpO1xuXG4gIGNvbnN0IGNvbXBsZXRlZExldmVscyA9IG5ldyBTZXQ8bnVtYmVyPigpO1xuXG4gIC8vIFRvdWNoIGlucHV0IHN0YXRlXG4gIGNvbnN0IHRvdWNoU3RhdGUgPSB7IGxlZnQ6IGZhbHNlLCByaWdodDogZmFsc2UsIGp1bXA6IGZhbHNlLCBjYXJlZnVsOiBmYWxzZSwgZ3JhYjogZmFsc2UsIGRlZmVuZDogZmFsc2UgfTtcbiAgbGV0IHRvdWNoSnVtcFBlbmRpbmcgPSBmYWxzZTtcbiAgbGV0IHRvdWNoR3JhYlBlbmRpbmcgPSBmYWxzZTtcbiAgbGV0IHRvdWNoSW50ZXJhY3RQZW5kaW5nID0gZmFsc2U7XG4gIGxldCB0b3VjaEF0dGFja1BlbmRpbmcgPSBmYWxzZTtcbiAgbGV0IG1hdGhNb2RhbFZpc2libGUgPSBmYWxzZTtcbiAgbGV0IGxldmVsU2VsZWN0VmlzaWJsZSA9IGZhbHNlO1xuICBsZXQgdG9hc3RUaW1lcjogbnVtYmVyIHwgbnVsbCA9IG51bGw7XG5cbiAgLy8gRE9NIGVsZW1lbnRzXG4gIGNvbnN0IHRpdGxlT3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1vdmVybGF5JykgYXMgSFRNTERpdkVsZW1lbnQgfCBudWxsO1xuICBjb25zdCB0aXRsZUNvcHkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtY29udHJvbHMtY29weScpIGFzIEhUTUxQYXJhZ3JhcGhFbGVtZW50IHwgbnVsbDtcbiAgY29uc3QgYnRuU3RhcnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXN0YXJ0JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQgfCBudWxsO1xuICBjb25zdCBidG5PcGVuTGV2ZWxzVGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW9wZW4tbGV2ZWxzLXRpdGxlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQgfCBudWxsO1xuICBjb25zdCB0b3VjaENvbnRyb2xzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RvdWNoLWNvbnRyb2xzJykgYXMgSFRNTERpdkVsZW1lbnQgfCBudWxsO1xuICBjb25zdCBodWRMZXZlbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtbGV2ZWwnKSBhcyBIVE1MRGl2RWxlbWVudCB8IG51bGw7XG4gIGNvbnN0IGh1ZEhwID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1ocCcpIGFzIEhUTUxEaXZFbGVtZW50IHwgbnVsbDtcbiAgY29uc3QgaHVkR2F0ZXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWdhdGVzJykgYXMgSFRNTERpdkVsZW1lbnQgfCBudWxsO1xuICBjb25zdCBodWRTdGF0ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtc3RhdGUnKSBhcyBIVE1MRGl2RWxlbWVudCB8IG51bGw7XG4gIGNvbnN0IGh1ZFRpbGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXRpbGUnKSBhcyBIVE1MRGl2RWxlbWVudCB8IG51bGw7XG4gIGNvbnN0IGJ0bkxldmVscyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbGV2ZWxzJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQgfCBudWxsO1xuICBjb25zdCBidG5SZXNldCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcmVzZXQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudCB8IG51bGw7XG4gIGNvbnN0IGJ0bk11dGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW11dGUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudCB8IG51bGw7XG4gIGNvbnN0IHRjSW50ZXJhY3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGMtaW50ZXJhY3QnKSBhcyBIVE1MQnV0dG9uRWxlbWVudCB8IG51bGw7XG4gIGNvbnN0IHRjR3JhYiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0Yy1ncmFiJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQgfCBudWxsO1xuICBjb25zdCB0Y0p1bXAgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGMtanVtcCcpIGFzIEhUTUxCdXR0b25FbGVtZW50IHwgbnVsbDtcbiAgY29uc3QgdGNBdHRhY2sgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGMtYXR0YWNrJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQgfCBudWxsO1xuICBjb25zdCB0Y0RlZmVuZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0Yy1kZWZlbmQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudCB8IG51bGw7XG4gIGNvbnN0IHN0YXR1c1RvYXN0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3BpdC10b2FzdCcpIGFzIEhUTUxEaXZFbGVtZW50IHwgbnVsbDtcblxuICAvLyBMZXZlbCBTZWxlY3QgTW9kYWwgZWxlbWVudHNcbiAgY29uc3QgbGV2ZWxTZWxlY3RNb2RhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdsZXZlbC1zZWxlY3QtbW9kYWwnKSBhcyBIVE1MRGl2RWxlbWVudCB8IG51bGw7XG4gIGNvbnN0IGxldmVsR3JpZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdsZXZlbC1ncmlkJykgYXMgSFRNTERpdkVsZW1lbnQgfCBudWxsO1xuICBjb25zdCBidG5DbG9zZUxldmVscyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tY2xvc2UtbGV2ZWxzJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQgfCBudWxsO1xuXG4gIC8vIE1hdGggUHV6emxlIE1vZGFsIGVsZW1lbnRzXG4gIGNvbnN0IG1hdGhNb2RhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtYXRoLW1vZGFsJykgYXMgSFRNTERpdkVsZW1lbnQgfCBudWxsO1xuICBjb25zdCBtYXRoRXF1YXRpb24gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbWF0aC1lcXVhdGlvbicpIGFzIEhUTUxEaXZFbGVtZW50IHwgbnVsbDtcbiAgY29uc3QgbWF0aElucHV0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21hdGgtaW5wdXQnKSBhcyBIVE1MSW5wdXRFbGVtZW50IHwgbnVsbDtcbiAgY29uc3QgbWF0aEZlZWRiYWNrID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21hdGgtZmVlZGJhY2snKSBhcyBIVE1MRGl2RWxlbWVudCB8IG51bGw7XG4gIGNvbnN0IGJ0bk1hdGhTdWJtaXQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW1hdGgtc3VibWl0JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQgfCBudWxsO1xuICBjb25zdCBidG5NYXRoQ2xlYXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW1hdGgtY2xlYXInKSBhcyBIVE1MQnV0dG9uRWxlbWVudCB8IG51bGw7XG4gIGNvbnN0IGJ0bk1hdGhCYWNrID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1tYXRoLWJhY2snKSBhcyBIVE1MQnV0dG9uRWxlbWVudCB8IG51bGw7XG4gIGNvbnN0IG51bXBhZEJ0bnMgPSBkb2N1bWVudC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxCdXR0b25FbGVtZW50PignLm51bXBhZC1kaWdpdCcpO1xuXG4gIC8vIExldmVsIENvbXBsZXRlLCBWaWN0b3J5ICYgR2FtZSBPdmVyIE1vZGFsIGVsZW1lbnRzXG4gIGNvbnN0IGxldmVsQ29tcGxldGVPdmVybGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2xldmVsLWNvbXBsZXRlLW92ZXJsYXknKSBhcyBIVE1MRGl2RWxlbWVudCB8IG51bGw7XG4gIGNvbnN0IGxldmVsQ29tcGxldGVCYWRnZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdsZXZlbC1jb21wbGV0ZS1iYWRnZScpIGFzIEhUTUxEaXZFbGVtZW50IHwgbnVsbDtcbiAgY29uc3QgbGV2ZWxDb21wbGV0ZURldGFpbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdsZXZlbC1jb21wbGV0ZS1kZXRhaWwnKSBhcyBIVE1MUGFyYWdyYXBoRWxlbWVudCB8IG51bGw7XG4gIGNvbnN0IGJ0bk5leHRMZXZlbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbmV4dC1sZXZlbCcpIGFzIEhUTUxCdXR0b25FbGVtZW50IHwgbnVsbDtcblxuICBjb25zdCB2aWN0b3J5T3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2aWN0b3J5LW92ZXJsYXknKSBhcyBIVE1MRGl2RWxlbWVudCB8IG51bGw7XG4gIGNvbnN0IHZpY3RvcnlEZXRhaWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmljdG9yeS1kZXRhaWwnKSBhcyBIVE1MUGFyYWdyYXBoRWxlbWVudCB8IG51bGw7XG4gIGNvbnN0IGJ0blZpY3RvcnlMMSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tdmljdG9yeS1sMScpIGFzIEhUTUxCdXR0b25FbGVtZW50IHwgbnVsbDtcbiAgY29uc3QgYnRuVmljdG9yeUxldmVscyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tdmljdG9yeS1sZXZlbHMnKSBhcyBIVE1MQnV0dG9uRWxlbWVudCB8IG51bGw7XG5cbiAgY29uc3QgZ2FtZW92ZXJPdmVybGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dhbWVvdmVyLW92ZXJsYXknKSBhcyBIVE1MRGl2RWxlbWVudCB8IG51bGw7XG4gIGNvbnN0IGdhbWVvdmVyRGV0YWlsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dhbWVvdmVyLWRldGFpbCcpIGFzIEhUTUxQYXJhZ3JhcGhFbGVtZW50IHwgbnVsbDtcbiAgY29uc3QgYnRuUmVzdGFydCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcmVzdGFydCcpIGFzIEhUTUxCdXR0b25FbGVtZW50IHwgbnVsbDtcblxuICBpZiAoaXNDb2Fyc2VQb2ludGVyKCkgJiYgdGl0bGVDb3B5KSB7XG4gICAgdGl0bGVDb3B5LmlubmVySFRNTCA9XG4gICAgICAnXHUwNjJGXHUwNjMxIFx1MDZGMVx1MDZGMCBcdTA2MkFcdTA2MjdcdTA2NDRcdTA2MjdcdTA2MzEgXHUwNjQ3XHUwNjMyXHUwNjI3XHUwNjMxXHUwNjJBXHUwNjQ4XHUwNkNDIFx1MDZBOVx1MDYyN1x1MDYyRSBcdTA2MzRcdTA2MzFcdTA2NDJcdTA2Q0MgXHUwNjMxXHUwNjI3XHUwNjQ3IFx1MDYyRVx1MDYzMVx1MDY0OFx1MDYyQyBcdTA2MzFcdTA2MjcgXHUwNjI4XHUwNkNDXHUwNjI3XHUwNjI4ISBcdTA2NDVcdTA2MzlcdTA2NDVcdTA2MjdcdTA2Q0MgXHUwNjQ2XHUwNkFGXHUwNjQ3XHUwNjI4XHUwNjI3XHUwNjQ2XHUwNjI3XHUwNjQ2IFx1MDYzMVx1MDYyNyBcdTA2MkRcdTA2NDQgXHUwNkE5XHUwNjQ2IFx1MjAxNCBcdTA2MkZcdTA2MzEgXHUwNjI3XHUwNjQ4XHUwNjQ0XHUwNkNDXHUwNjQ2IFx1MDY3RVx1MDYyN1x1MDYzM1x1MDYyRSBcdTA2MjdcdTA2MzRcdTA2MkFcdTA2MjhcdTA2MjdcdTA2NDcgXHUwNjQ2XHUwNjI4XHUwNjMxXHUwNjJGIFx1MDYzNFx1MDY0NVx1MDYzNFx1MDZDQ1x1MDYzMSBcdTA2MjJcdTA2M0FcdTA2MjdcdTA2MzIgXHUwNjQ1XHUwNkNDXHUyMDBDXHUwNjM0XHUwNjQ4XHUwNjJGIFx1MDY0OCBcdTA2MjdcdTA2MzIgXHUwNjJGXHUwNjQ4XHUwNjQ1XHUwNkNDXHUwNjQ2IFx1MDYyN1x1MDYzNFx1MDYyQVx1MDYyOFx1MDYyN1x1MDY0NyBcdTA2NDVcdTA2MzNcdTA2MkFcdTA2NDJcdTA2Q0NcdTA2NDUgXHUwNjI3XHUwNjMyIFx1MDYyQ1x1MDYyN1x1MDY0Nlx1MDYyQSBcdTA2QTlcdTA2NDUgXHUwNjJFXHUwNjQ4XHUwNjI3XHUwNjQ3XHUwNjJGIFx1MDYzNFx1MDYyRiEnO1xuICB9XG5cbiAgLy8gSHlkcmF0ZSBjb21wbGV0ZWQgbGV2ZWxzIGFzeW5jaHJvbm91c2x5IHdpdGhvdXQgYmxvY2tpbmcgYm9vdFxuICBsb2FkU2V0dGluZyhQUk9HUkVTU19LRVkpXG4gICAgLnRoZW4oKHJhdykgPT4ge1xuICAgICAgaWYgKCFyYXcpIHJldHVybjtcbiAgICAgIGNvbnN0IGFyciA9IEpTT04ucGFyc2UocmF3KTtcbiAgICAgIGlmIChBcnJheS5pc0FycmF5KGFycikpIHtcbiAgICAgICAgZm9yIChjb25zdCBpZCBvZiBhcnIpIHtcbiAgICAgICAgICBpZiAodHlwZW9mIGlkID09PSAnbnVtYmVyJykgY29tcGxldGVkTGV2ZWxzLmFkZChpZCk7XG4gICAgICAgIH1cbiAgICAgICAgcmVuZGVyTGV2ZWxHcmlkKCk7XG4gICAgICB9XG4gICAgfSlcbiAgICAuY2F0Y2goKCkgPT4ge30pO1xuXG4gIGNvbnN0IHBlcnNpc3RQcm9ncmVzcyA9ICgpID0+IHtcbiAgICBzYXZlU2V0dGluZyhQUk9HUkVTU19LRVksIEpTT04uc3RyaW5naWZ5KEFycmF5LmZyb20oY29tcGxldGVkTGV2ZWxzKSkpLmNhdGNoKCgpID0+IHt9KTtcbiAgfTtcblxuICBjb25zdCBjbGVhclRvdWNoSW5wdXRzID0gKCkgPT4ge1xuICAgIHRvdWNoU3RhdGUubGVmdCA9IGZhbHNlO1xuICAgIHRvdWNoU3RhdGUucmlnaHQgPSBmYWxzZTtcbiAgICB0b3VjaFN0YXRlLmp1bXAgPSBmYWxzZTtcbiAgICB0b3VjaFN0YXRlLmNhcmVmdWwgPSBmYWxzZTtcbiAgICB0b3VjaFN0YXRlLmdyYWIgPSBmYWxzZTtcbiAgICB0b3VjaFN0YXRlLmRlZmVuZCA9IGZhbHNlO1xuICB9O1xuXG4gIGNvbnN0IGhpZGVBbGxSZXN1bHRPdmVybGF5cyA9ICgpID0+IHtcbiAgICBnYW1lb3Zlck92ZXJsYXk/LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIGxldmVsQ29tcGxldGVPdmVybGF5Py5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB2aWN0b3J5T3ZlcmxheT8uY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gIH07XG5cbiAgY29uc3Qgc2hvd1RvYXN0ID0gKG1zZzogc3RyaW5nLCB0b25lOiAnZGFuZ2VyJyB8ICdzdWNjZXNzJyB8ICdpbmZvJyA9ICdkYW5nZXInKSA9PiB7XG4gICAgaWYgKCFzdGF0dXNUb2FzdCkgcmV0dXJuO1xuICAgIHN0YXR1c1RvYXN0LnRleHRDb250ZW50ID0gbXNnO1xuICAgIHN0YXR1c1RvYXN0LmNsYXNzTGlzdC5yZW1vdmUoJ3RvbmUtZGFuZ2VyJywgJ3RvbmUtc3VjY2VzcycsICd0b25lLWluZm8nKTtcbiAgICBzdGF0dXNUb2FzdC5jbGFzc0xpc3QuYWRkKGB0b25lLSR7dG9uZX1gLCAndmlzaWJsZScpO1xuICAgIGlmICh0b2FzdFRpbWVyICE9PSBudWxsKSB7XG4gICAgICB3aW5kb3cuY2xlYXJUaW1lb3V0KHRvYXN0VGltZXIpO1xuICAgIH1cbiAgICB0b2FzdFRpbWVyID0gd2luZG93LnNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgc3RhdHVzVG9hc3QuY2xhc3NMaXN0LnJlbW92ZSgndmlzaWJsZScpO1xuICAgICAgdG9hc3RUaW1lciA9IG51bGw7XG4gICAgfSwgMjQwMCk7XG4gIH07XG5cbiAgY29uc3QgcmVuZGVyTGV2ZWxHcmlkID0gKCkgPT4ge1xuICAgIGlmICghbGV2ZWxHcmlkKSByZXR1cm47XG4gICAgY29uc3QgY3VycmVudElkID0gc2NlbmUuZ2V0Q3VycmVudExldmVsKCkuaWQ7XG4gICAgbGV2ZWxHcmlkLmlubmVySFRNTCA9ICcnO1xuICAgIGZvciAoY29uc3QgbHZsIG9mIExFVkVMUykge1xuICAgICAgY29uc3QgYnRuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICBidG4udHlwZSA9ICdidXR0b24nO1xuICAgICAgYnRuLmNsYXNzTmFtZSA9ICdzdG9uZS1idG4gbGV2ZWwtY2FyZC1idG4nO1xuICAgICAgaWYgKGx2bC5pZCA9PT0gY3VycmVudElkKSBidG4uY2xhc3NMaXN0LmFkZCgnY3VycmVudCcpO1xuICAgICAgaWYgKGNvbXBsZXRlZExldmVscy5oYXMobHZsLmlkKSkgYnRuLmNsYXNzTGlzdC5hZGQoJ2NvbXBsZXRlZCcpO1xuICAgICAgY29uc3Qgc3RhciA9IGNvbXBsZXRlZExldmVscy5oYXMobHZsLmlkKSA/ICcgXHUyNjA1JyA6ICcnO1xuICAgICAgYnRuLmlubmVySFRNTCA9IGA8c3BhbiBjbGFzcz1cImx2bC1udW1cIj5cdTA2NDVcdTA2MzFcdTA2MkRcdTA2NDRcdTA2NDcgJHt0b1BlcnNpYW5EaWdpdHMobHZsLmlkKX0ke3N0YXJ9PC9zcGFuPjxzcGFuIGNsYXNzPVwibHZsLW5hbWVcIj4ke2x2bC5uYW1lRmF9PC9zcGFuPmA7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIGNsb3NlTGV2ZWxTZWxlY3QoKTtcbiAgICAgICAgZ29Ub0xldmVsKGx2bC5pZCwgZmFsc2UpO1xuICAgICAgfSk7XG4gICAgICBsZXZlbEdyaWQuYXBwZW5kQ2hpbGQoYnRuKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3Qgb3BlbkxldmVsU2VsZWN0ID0gKCkgPT4ge1xuICAgIGxldmVsU2VsZWN0VmlzaWJsZSA9IHRydWU7XG4gICAgY2xlYXJUb3VjaElucHV0cygpO1xuICAgIHJlbmRlckxldmVsR3JpZCgpO1xuICAgIHNjZW5lLnNldFBhdXNlZCh0cnVlKTtcbiAgICBsZXZlbFNlbGVjdE1vZGFsPy5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgfTtcblxuICBjb25zdCBjbG9zZUxldmVsU2VsZWN0ID0gKCkgPT4ge1xuICAgIGxldmVsU2VsZWN0VmlzaWJsZSA9IGZhbHNlO1xuICAgIGxldmVsU2VsZWN0TW9kYWw/LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHNjZW5lLnNldFBhdXNlZChmYWxzZSk7XG4gIH07XG5cbiAgY29uc3Qgb3Blbk1hdGhNb2RhbCA9IChxdWVzdGlvbjogTWF0aFF1ZXN0aW9uKSA9PiB7XG4gICAgbWF0aE1vZGFsVmlzaWJsZSA9IHRydWU7XG4gICAgY2xlYXJUb3VjaElucHV0cygpO1xuICAgIGlmIChtYXRoRXF1YXRpb24pIHtcbiAgICAgIG1hdGhFcXVhdGlvbi50ZXh0Q29udGVudCA9IHF1ZXN0aW9uLmV4cHJlc3Npb247XG4gICAgfVxuICAgIGlmIChtYXRoSW5wdXQpIHtcbiAgICAgIG1hdGhJbnB1dC52YWx1ZSA9ICcnO1xuICAgIH1cbiAgICBpZiAobWF0aEZlZWRiYWNrKSB7XG4gICAgICBtYXRoRmVlZGJhY2sudGV4dENvbnRlbnQgPSAnJztcbiAgICB9XG4gICAgbWF0aE1vZGFsPy5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICBpZiAoIWlzQ29hcnNlUG9pbnRlcigpKSB7XG4gICAgICBzZXRUaW1lb3V0KCgpID0+IG1hdGhJbnB1dD8uZm9jdXMoKSwgMzApO1xuICAgIH1cbiAgfTtcblxuICBjb25zdCBjbG9zZU1hdGhNb2RhbCA9ICgpID0+IHtcbiAgICBtYXRoTW9kYWxWaXNpYmxlID0gZmFsc2U7XG4gICAgbWF0aE1vZGFsPy5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICBtYXRoSW5wdXQ/LmJsdXIoKTtcbiAgfTtcblxuICBjb25zdCBzdWJtaXRDdXJyZW50TWF0aElucHV0ID0gKCkgPT4ge1xuICAgIGlmICghbWF0aE1vZGFsVmlzaWJsZSB8fCAhbWF0aElucHV0KSByZXR1cm47XG4gICAgY29uc3QgcmF3ID0gbm9ybWFsaXplRGlnaXRzVG9Bc2NpaShtYXRoSW5wdXQudmFsdWUpO1xuICAgIGlmICghcmF3KSB7XG4gICAgICBpZiAobWF0aEZlZWRiYWNrKSB7XG4gICAgICAgIG1hdGhGZWVkYmFjay50ZXh0Q29udGVudCA9ICdcdTA2NDRcdTA2MzdcdTA2NDFcdTA2MjdcdTA2NEIgXHUwNkNDXHUwNkE5IFx1MDYzOVx1MDYyRlx1MDYyRiBcdTA2NDhcdTA2MjdcdTA2MzFcdTA2MkYgXHUwNkE5XHUwNjQ2ISc7XG4gICAgICB9XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHNjZW5lLnN1Ym1pdE1hdGhBbnN3ZXIocmF3KTtcbiAgfTtcblxuICBjb25zdCBzaG93R2FtZU92ZXIgPSAocmVhc29uRmE6IHN0cmluZykgPT4ge1xuICAgIGNsZWFyVG91Y2hJbnB1dHMoKTtcbiAgICBjbG9zZU1hdGhNb2RhbCgpO1xuICAgIGhpZGVBbGxSZXN1bHRPdmVybGF5cygpO1xuICAgIGlmIChnYW1lb3ZlckRldGFpbCkge1xuICAgICAgZ2FtZW92ZXJEZXRhaWwudGV4dENvbnRlbnQgPSByZWFzb25GYTtcbiAgICB9XG4gICAgZ2FtZW92ZXJPdmVybGF5Py5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgfTtcblxuICBjb25zdCBzaG93TGV2ZWxDb21wbGV0ZSA9IChjb21wbGV0ZWRMZXZlbElkOiBudW1iZXIsIHNjb3JlOiBudW1iZXIsIHNvbHZlZEdhdGVzOiBudW1iZXIsIHRvdGFsR2F0ZXM6IG51bWJlcikgPT4ge1xuICAgIGNsZWFyVG91Y2hJbnB1dHMoKTtcbiAgICBjbG9zZU1hdGhNb2RhbCgpO1xuICAgIGhpZGVBbGxSZXN1bHRPdmVybGF5cygpO1xuICAgIGNvbXBsZXRlZExldmVscy5hZGQoY29tcGxldGVkTGV2ZWxJZCk7XG4gICAgcGVyc2lzdFByb2dyZXNzKCk7XG4gICAgY29uc3QgbmV4dEx2bCA9IExFVkVMUy5maW5kKChsKSA9PiBsLmlkID09PSBjb21wbGV0ZWRMZXZlbElkICsgMSk7XG4gICAgaWYgKGxldmVsQ29tcGxldGVCYWRnZSkge1xuICAgICAgbGV2ZWxDb21wbGV0ZUJhZGdlLnRleHRDb250ZW50ID0gYFx1MDY0NVx1MDYzMVx1MDYyRFx1MDY0NFx1MDY0NyAke3RvUGVyc2lhbkRpZ2l0cyhjb21wbGV0ZWRMZXZlbElkKX0gXHUwNjJBXHUwNkE5XHUwNjQ1XHUwNkNDXHUwNjQ0IFx1MDYzNFx1MDYyRmA7XG4gICAgfVxuICAgIGlmIChsZXZlbENvbXBsZXRlRGV0YWlsKSB7XG4gICAgICBsZXZlbENvbXBsZXRlRGV0YWlsLmlubmVySFRNTCA9IGBcdTA2MjhcdTA2MjcgXHUwNjM5XHUwNjI4XHUwNjQ4XHUwNjMxIFx1MDYyN1x1MDYzMiA8c3Ryb25nPiR7dG9QZXJzaWFuRGlnaXRzKHNvbHZlZEdhdGVzKX0gXHUwNjI3XHUwNjMyICR7dG9QZXJzaWFuRGlnaXRzKHRvdGFsR2F0ZXMpfTwvc3Ryb25nPiBcdTA2MkZcdTA2MzFcdTA2NDhcdTA2MjdcdTA2MzJcdTA2NDcgXHUwNjQ4IFx1MDYyN1x1MDY0NVx1MDYyQVx1MDZDQ1x1MDYyN1x1MDYzMiA8c3Ryb25nPiR7dG9QZXJzaWFuRGlnaXRzKHNjb3JlKX08L3N0cm9uZz4gXHUwNjdFXHUwNkNDXHUwNjMxXHUwNjQ4XHUwNjMyIFx1MDYzNFx1MDYyRlx1MDZDQyE8YnI+JHtuZXh0THZsID8gYFx1MDY0NVx1MDYzMVx1MDYyRFx1MDY0NFx1MDY0NyBcdTA2MjhcdTA2MzlcdTA2MkZcdTA2Q0M6IDxzdHJvbmc+JHt0b1BlcnNpYW5EaWdpdHMobmV4dEx2bC5pZCl9IFx1MjAxNCAke25leHRMdmwubmFtZUZhfTwvc3Ryb25nPiAoJHtuZXh0THZsLnN1YnRpdGxlRmF9KWAgOiAnJ31gO1xuICAgIH1cbiAgICBpZiAoYnRuTmV4dExldmVsICYmIG5leHRMdmwpIHtcbiAgICAgIGJ0bk5leHRMZXZlbC50ZXh0Q29udGVudCA9IGBcdTA2NDhcdTA2MzFcdTA2NDhcdTA2MkYgXHUwNjI4XHUwNjQ3IFx1MDY0NVx1MDYzMVx1MDYyRFx1MDY0NFx1MDY0NyAke3RvUGVyc2lhbkRpZ2l0cyhuZXh0THZsLmlkKX1gO1xuICAgIH1cbiAgICBsZXZlbENvbXBsZXRlT3ZlcmxheT8uY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gIH07XG5cbiAgY29uc3Qgc2hvd1ZpY3RvcnkgPSAoc2NvcmU6IG51bWJlciwgc29sdmVkR2F0ZXM6IG51bWJlciwgdG90YWxHYXRlczogbnVtYmVyKSA9PiB7XG4gICAgY2xlYXJUb3VjaElucHV0cygpO1xuICAgIGNsb3NlTWF0aE1vZGFsKCk7XG4gICAgaGlkZUFsbFJlc3VsdE92ZXJsYXlzKCk7XG4gICAgY29tcGxldGVkTGV2ZWxzLmFkZChMRVZFTFMubGVuZ3RoKTtcbiAgICBwZXJzaXN0UHJvZ3Jlc3MoKTtcbiAgICBpZiAodmljdG9yeURldGFpbCkge1xuICAgICAgdmljdG9yeURldGFpbC5pbm5lckhUTUwgPSBgXHUwNjJBXHUwNjQ1XHUwNjI3XHUwNjQ1IFx1MDZGMVx1MDZGMCBcdTA2NDVcdTA2MzFcdTA2MkRcdTA2NDRcdTA2NDdcdTA2NTQgXHUwNkE5XHUwNjI3XHUwNjJFIFx1MDYzNFx1MDYzMVx1MDY0Mlx1MDZDQyBcdTA2MzFcdTA2MjcgXHUwNjQxXHUwNjJBXHUwNjJEIFx1MDZBOVx1MDYzMVx1MDYyRlx1MDZDQyBcdTA2NDggXHUwNjJGXHUwNjMxIFx1MDYyQVx1MDYyN1x1MDY0NFx1MDYyN1x1MDYzMSBcdTA2MkFcdTA2MjdcdTA2MkMgXHUwNjQ4IFx1MDYyQVx1MDYyRVx1MDYyQSA8c3Ryb25nPiR7dG9QZXJzaWFuRGlnaXRzKHNvbHZlZEdhdGVzKX0gXHUwNjI3XHUwNjMyICR7dG9QZXJzaWFuRGlnaXRzKHRvdGFsR2F0ZXMpfTwvc3Ryb25nPiBcdTA2MkZcdTA2MzFcdTA2NDhcdTA2MjdcdTA2MzJcdTA2NDcgXHUwNjMxXHUwNjI3IFx1MDY3RVx1MDYzNFx1MDYyQSBcdTA2MzNcdTA2MzEgXHUwNkFGXHUwNjMwXHUwNjI3XHUwNjM0XHUwNjJBXHUwNkNDITxicj5cdTA2MjdcdTA2NDVcdTA2MkFcdTA2Q0NcdTA2MjdcdTA2MzIgXHUwNjQ2XHUwNjQ3XHUwNjI3XHUwNkNDXHUwNkNDOiA8c3Ryb25nPiR7dG9QZXJzaWFuRGlnaXRzKHNjb3JlKX08L3N0cm9uZz5gO1xuICAgIH1cbiAgICB2aWN0b3J5T3ZlcmxheT8uY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gIH07XG5cbiAgY29uc3QgaGlkZUdhbWVPdmVyQW5kUmVzdGFydCA9ICgpID0+IHtcbiAgICBoaWRlQWxsUmVzdWx0T3ZlcmxheXMoKTtcbiAgICBzY2VuZS5yZXNldFJvb20oKTtcbiAgfTtcblxuICBzY2VuZS5jb25maWd1cmUoe1xuICAgIGdldFRvdWNoSW5wdXQ6ICgpID0+IHRvdWNoU3RhdGUsXG4gICAgY29uc3VtZVRvdWNoSnVtcDogKCkgPT4ge1xuICAgICAgY29uc3QgdiA9IHRvdWNoSnVtcFBlbmRpbmc7XG4gICAgICB0b3VjaEp1bXBQZW5kaW5nID0gZmFsc2U7XG4gICAgICByZXR1cm4gdjtcbiAgICB9LFxuICAgIGNvbnN1bWVUb3VjaEdyYWI6ICgpID0+IHtcbiAgICAgIGNvbnN0IHYgPSB0b3VjaEdyYWJQZW5kaW5nO1xuICAgICAgdG91Y2hHcmFiUGVuZGluZyA9IGZhbHNlO1xuICAgICAgcmV0dXJuIHY7XG4gICAgfSxcbiAgICBjb25zdW1lVG91Y2hJbnRlcmFjdDogKCkgPT4ge1xuICAgICAgY29uc3QgdiA9IHRvdWNoSW50ZXJhY3RQZW5kaW5nO1xuICAgICAgdG91Y2hJbnRlcmFjdFBlbmRpbmcgPSBmYWxzZTtcbiAgICAgIHJldHVybiB2O1xuICAgIH0sXG4gICAgY29uc3VtZVRvdWNoQXR0YWNrOiAoKSA9PiB7XG4gICAgICBjb25zdCB2ID0gdG91Y2hBdHRhY2tQZW5kaW5nO1xuICAgICAgdG91Y2hBdHRhY2tQZW5kaW5nID0gZmFsc2U7XG4gICAgICByZXR1cm4gdjtcbiAgICB9LFxuICAgIG9uSHVkVXBkYXRlOiAoXG4gICAgICBzdGF0ZUxhYmVsLFxuICAgICAgY29sLFxuICAgICAgcm93LFxuICAgICAgc29sdmVkR2F0ZXMsXG4gICAgICB0b3RhbEdhdGVzLFxuICAgICAgbmVhcmJ5R2F0ZUlkLFxuICAgICAgbGV2ZWxJZCxcbiAgICAgIHRvdGFsTGV2ZWxzLFxuICAgICAgbGV2ZWxOYW1lLFxuICAgICAgbmVhckxlZGdlLFxuICAgICAgaXNIYW5naW5nLFxuICAgICAgaHAsXG4gICAgICBtYXhIcCxcbiAgICAgIGluQ29tYmF0LFxuICAgICkgPT4ge1xuICAgICAgaWYgKGh1ZExldmVsKSB7XG4gICAgICAgIGh1ZExldmVsLmlubmVySFRNTCA9IGBcdTA2NDVcdTA2MzFcdTA2MkRcdTA2NDRcdTA2NDcgPHN0cm9uZz4ke3RvUGVyc2lhbkRpZ2l0cyhsZXZlbElkKX0vJHt0b1BlcnNpYW5EaWdpdHModG90YWxMZXZlbHMpfTwvc3Ryb25nPjogJHtsZXZlbE5hbWV9YDtcbiAgICAgIH1cbiAgICAgIGlmIChodWRIcCkge1xuICAgICAgICBjb25zdCBoZWFydHMgPSAnXHUyNjY1Jy5yZXBlYXQoTWF0aC5tYXgoMCwgaHApKSArICdcdTI2NjEnLnJlcGVhdChNYXRoLm1heCgwLCBtYXhIcCAtIGhwKSk7XG4gICAgICAgIGh1ZEhwLmlubmVySFRNTCA9IGBcdTA2MkNcdTA2MjdcdTA2NDY6IDxzdHJvbmcgY2xhc3M9XCJocC1oZWFydHNcIj4ke2hlYXJ0c308L3N0cm9uZz5gO1xuICAgICAgfVxuICAgICAgaWYgKGh1ZFN0YXRlKSB7XG4gICAgICAgIGh1ZFN0YXRlLmlubmVySFRNTCA9IGBcdTA2NDhcdTA2MzZcdTA2MzlcdTA2Q0NcdTA2MkE6IDxzdHJvbmc+JHtpbkNvbWJhdCA/ICdcdTI2OTRcdUZFMEYgXHUwNjQ2XHUwNjI4XHUwNjMxXHUwNjJGJyA6IHN0YXRlTGFiZWx9PC9zdHJvbmc+YDtcbiAgICAgIH1cbiAgICAgIGlmIChodWRUaWxlKSB7XG4gICAgICAgIGh1ZFRpbGUuaW5uZXJIVE1MID0gYFx1MDZBOVx1MDYyN1x1MDYzNFx1MDZDQzogPHN0cm9uZz4ke2Zvcm1hdFRpbGVGYShjb2wsIHJvdyl9PC9zdHJvbmc+YDtcbiAgICAgIH1cbiAgICAgIGlmIChodWRHYXRlcykge1xuICAgICAgICBodWRHYXRlcy5pbm5lckhUTUwgPSBgXHUwNjJGXHUwNjMxXHUwNjQ4XHUwNjI3XHUwNjMyXHUwNjQ3XHUyMDBDXHUwNjQ3XHUwNjI3OiA8c3Ryb25nPiR7dG9QZXJzaWFuRGlnaXRzKHNvbHZlZEdhdGVzKX0gLyAke3RvUGVyc2lhbkRpZ2l0cyh0b3RhbEdhdGVzKX08L3N0cm9uZz5gO1xuICAgICAgfVxuICAgICAgaWYgKHRjSW50ZXJhY3QpIHtcbiAgICAgICAgdGNJbnRlcmFjdC5jbGFzc0xpc3QudG9nZ2xlKCdoaWdobGlnaHQnLCBuZWFyYnlHYXRlSWQgIT09IG51bGwpO1xuICAgICAgfVxuICAgICAgaWYgKHRjR3JhYikge1xuICAgICAgICB0Y0dyYWIuY2xhc3NMaXN0LnRvZ2dsZSgnaGlnaGxpZ2h0JywgbmVhckxlZGdlICYmICFpc0hhbmdpbmcpO1xuICAgICAgICB0Y0dyYWIuY2xhc3NMaXN0LnRvZ2dsZSgnaGFuZ2luZycsIGlzSGFuZ2luZyk7XG4gICAgICAgIHRjR3JhYi50ZXh0Q29udGVudCA9IGlzSGFuZ2luZyA/ICdcdTA2MzFcdTA2NDdcdTA2MjcgXHUwNkE5XHUwNjMxXHUwNjJGXHUwNjQ2JyA6ICdcdTA2NDRcdTA2MjhcdTA2NDcnO1xuICAgICAgfVxuICAgICAgaWYgKHRjSnVtcCkge1xuICAgICAgICB0Y0p1bXAudGV4dENvbnRlbnQgPSBpc0hhbmdpbmcgPyAnXHUwNjI4XHUwNjI3XHUwNjQ0XHUwNjI3JyA6ICdcdTA2N0VcdTA2MzFcdTA2MzQnO1xuICAgICAgfVxuICAgICAgaWYgKHRjQXR0YWNrKSB7XG4gICAgICAgIHRjQXR0YWNrLmNsYXNzTGlzdC50b2dnbGUoJ2NvbWJhdC1hY3RpdmUnLCBpbkNvbWJhdCk7XG4gICAgICB9XG4gICAgICBpZiAodGNEZWZlbmQpIHtcbiAgICAgICAgdGNEZWZlbmQuY2xhc3NMaXN0LnRvZ2dsZSgnY29tYmF0LWFjdGl2ZScsIGluQ29tYmF0KTtcbiAgICAgIH1cbiAgICB9LFxuICAgIG9uTWF0aFB1enpsZU9wZW46IG9wZW5NYXRoTW9kYWwsXG4gICAgb25NYXRoUHV6emxlQ2xvc2U6IGNsb3NlTWF0aE1vZGFsLFxuICAgIG9uQ29tYmF0VG9hc3Q6IHNob3dUb2FzdCxcbiAgICBvbkdhbWVPdmVyOiBzaG93R2FtZU92ZXIsXG4gICAgb25MZXZlbENvbXBsZXRlOiBzaG93TGV2ZWxDb21wbGV0ZSxcbiAgICBvblZpY3Rvcnk6IHNob3dWaWN0b3J5LFxuICAgIG9uUGl0UmVzcGF3bjogKCkgPT4gc2hvd1RvYXN0KCdcdTA2MzNcdTA2NDJcdTA2NDhcdTA2MzcgXHUwNjJGXHUwNjMxIFx1MDYyRlx1MDYzMVx1MDY0NyEgXHUwNjI4XHUwNjI3XHUwNjMyXHUwNkFGXHUwNjM0XHUwNjJBIFx1MDYyOFx1MDY0NyBcdTA2MzNcdTA2QTlcdTA2NDhcdTA2Q0MgXHUwNjI3XHUwNjQ1XHUwNjQ2JywgJ2RhbmdlcicpLFxuICAgIGF1ZGlvLFxuICB9KTtcblxuICBjb25zdCBjb25maWc6IFBoYXNlci5UeXBlcy5Db3JlLkdhbWVDb25maWcgPSB7XG4gICAgdHlwZTogUGhhc2VyLkFVVE8sXG4gICAgcGFyZW50OiAnZ2FtZS1yb290JyxcbiAgICB3aWR0aDogd2luZG93LmlubmVyV2lkdGggfHwgMTI4MCxcbiAgICBoZWlnaHQ6IHdpbmRvdy5pbm5lckhlaWdodCB8fCA3MjAsXG4gICAgYmFja2dyb3VuZENvbG9yOiAnIzE4MTAwYycsXG4gICAgcGl4ZWxBcnQ6IHRydWUsXG4gICAgYW50aWFsaWFzOiBmYWxzZSxcbiAgICByb3VuZFBpeGVsczogdHJ1ZSxcbiAgICBzY2FsZToge1xuICAgICAgbW9kZTogUGhhc2VyLlNjYWxlLlJFU0laRSxcbiAgICAgIGF1dG9DZW50ZXI6IFBoYXNlci5TY2FsZS5OT19DRU5URVIsXG4gICAgfSxcbiAgICBzY2VuZTogW3NjZW5lXSxcbiAgfTtcblxuICBjb25zdCBnYW1lID0gbmV3IFBoYXNlci5HYW1lKGNvbmZpZyk7XG5cbiAgZ2FtZS5ldmVudHMub25jZSgncmVhZHknLCAoKSA9PiB7XG4gICAgY29uc3QgY2FudmFzID0gZ2FtZS5jYW52YXM7XG4gICAgaWYgKGNhbnZhcykge1xuICAgICAgY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZSkgPT4ge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHNjZW5lLnNldFBhdXNlZCh0cnVlKTtcbiAgICAgIH0pO1xuICAgICAgY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dHJlc3RvcmVkJywgKCkgPT4ge1xuICAgICAgICBzY2VuZS5zZXRQYXVzZWQoZmFsc2UpO1xuICAgICAgfSk7XG4gICAgfVxuICB9KTtcblxuICBsZXQgc3RhcnRlZCA9IGZhbHNlO1xuICBjb25zdCBzdGFydEdhbWUgPSAoaW5pdGlhbExldmVsID0gMSkgPT4ge1xuICAgIGlmICghc3RhcnRlZCkge1xuICAgICAgc3RhcnRlZCA9IHRydWU7XG4gICAgICBhdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGl0bGVPdmVybGF5Py5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRvdWNoQ29udHJvbHM/LmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIH1cbiAgICBoaWRlQWxsUmVzdWx0T3ZlcmxheXMoKTtcbiAgICBpZiAoaW5pdGlhbExldmVsICE9PSBzY2VuZS5nZXRDdXJyZW50TGV2ZWwoKS5pZCkge1xuICAgICAgc2NlbmUubG9hZExldmVsKGluaXRpYWxMZXZlbCwgZmFsc2UpO1xuICAgIH1cbiAgICBzY2VuZS5zZXRTY3JlZW4oJ3BsYXlpbmcnKTtcbiAgfTtcblxuICBjb25zdCBnb1RvTGV2ZWwgPSAobGV2ZWxJZDogbnVtYmVyLCBwcmVzZXJ2ZVNjb3JlID0gZmFsc2UpID0+IHtcbiAgICBhdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIGlmICghc3RhcnRlZCkge1xuICAgICAgc3RhcnRlZCA9IHRydWU7XG4gICAgICB0aXRsZU92ZXJsYXk/LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdG91Y2hDb250cm9scz8uY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgfVxuICAgIGhpZGVBbGxSZXN1bHRPdmVybGF5cygpO1xuICAgIHNjZW5lLmxvYWRMZXZlbChsZXZlbElkLCBwcmVzZXJ2ZVNjb3JlKTtcbiAgICBzY2VuZS5zZXRTY3JlZW4oJ3BsYXlpbmcnKTtcbiAgfTtcblxuICBidG5TdGFydD8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoZSkgPT4ge1xuICAgIGUuc3RvcFByb3BhZ2F0aW9uKCk7XG4gICAgc3RhcnRHYW1lKDEpO1xuICB9KTtcblxuICBidG5PcGVuTGV2ZWxzVGl0bGU/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKGUpID0+IHtcbiAgICBlLnN0b3BQcm9wYWdhdGlvbigpO1xuICAgIGF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgb3BlbkxldmVsU2VsZWN0KCk7XG4gIH0pO1xuXG4gIHRpdGxlT3ZlcmxheT8uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCAoZSkgPT4ge1xuICAgIGNvbnN0IHRhcmdldCA9IGUudGFyZ2V0IGFzIEhUTUxFbGVtZW50IHwgbnVsbDtcbiAgICBpZiAodGFyZ2V0Py5jbG9zZXN0KCdidXR0b24nKSkgcmV0dXJuO1xuICAgIHN0YXJ0R2FtZSgxKTtcbiAgfSk7XG5cbiAgYnRuTGV2ZWxzPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICBhdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIG9wZW5MZXZlbFNlbGVjdCgpO1xuICB9KTtcblxuICBidG5DbG9zZUxldmVscz8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgY2xvc2VMZXZlbFNlbGVjdCgpO1xuICB9KTtcblxuICBidG5OZXh0TGV2ZWw/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgIGdvVG9MZXZlbChzY2VuZS5nZXRDdXJyZW50TGV2ZWwoKS5pZCArIDEsIHRydWUpO1xuICB9KTtcblxuICBidG5WaWN0b3J5TDE/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgIGdvVG9MZXZlbCgxLCBmYWxzZSk7XG4gIH0pO1xuXG4gIGJ0blZpY3RvcnlMZXZlbHM/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgIGhpZGVBbGxSZXN1bHRPdmVybGF5cygpO1xuICAgIG9wZW5MZXZlbFNlbGVjdCgpO1xuICB9KTtcblxuICAvLyBNYXRoIE1vZGFsIGludGVyYWN0aXZlIGNvbnRyb2xzXG4gIG51bXBhZEJ0bnMuZm9yRWFjaCgoYnRuKSA9PiB7XG4gICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgaWYgKCFtYXRoTW9kYWxWaXNpYmxlIHx8ICFtYXRoSW5wdXQpIHJldHVybjtcbiAgICAgIGNvbnN0IGRpZ2l0ID0gYnRuLmRhdGFzZXQuZGlnaXQgPz8gJyc7XG4gICAgICBpZiAobWF0aElucHV0LnZhbHVlLmxlbmd0aCA8IDQpIHtcbiAgICAgICAgbWF0aElucHV0LnZhbHVlICs9IGRpZ2l0O1xuICAgICAgICBpZiAobWF0aEZlZWRiYWNrKSBtYXRoRmVlZGJhY2sudGV4dENvbnRlbnQgPSAnJztcbiAgICAgIH1cbiAgICB9KTtcbiAgfSk7XG5cbiAgYnRuTWF0aENsZWFyPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICBpZiAoIW1hdGhJbnB1dCkgcmV0dXJuO1xuICAgIG1hdGhJbnB1dC52YWx1ZSA9ICcnO1xuICAgIGlmIChtYXRoRmVlZGJhY2spIG1hdGhGZWVkYmFjay50ZXh0Q29udGVudCA9ICcnO1xuICB9KTtcblxuICBidG5NYXRoQmFjaz8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgaWYgKCFtYXRoSW5wdXQpIHJldHVybjtcbiAgICBtYXRoSW5wdXQudmFsdWUgPSBtYXRoSW5wdXQudmFsdWUuc2xpY2UoMCwgLTEpO1xuICAgIGlmIChtYXRoRmVlZGJhY2spIG1hdGhGZWVkYmFjay50ZXh0Q29udGVudCA9ICcnO1xuICB9KTtcblxuICBidG5NYXRoU3VibWl0Py5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIHN1Ym1pdEN1cnJlbnRNYXRoSW5wdXQpO1xuXG4gIG1hdGhJbnB1dD8uYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIChlKSA9PiB7XG4gICAgZS5zdG9wUHJvcGFnYXRpb24oKTtcbiAgICBpZiAoZS5rZXkgPT09ICdFbnRlcicpIHtcbiAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgIHN1Ym1pdEN1cnJlbnRNYXRoSW5wdXQoKTtcbiAgICB9XG4gIH0pO1xuXG4gIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgKGUpID0+IHtcbiAgICBpZiAobGV2ZWxTZWxlY3RWaXNpYmxlKSB7XG4gICAgICBpZiAoZS5jb2RlID09PSAnRXNjYXBlJykge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIGNsb3NlTGV2ZWxTZWxlY3QoKTtcbiAgICAgIH1cbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAoIXN0YXJ0ZWQgJiYgKGUuY29kZSA9PT0gJ1NwYWNlJyB8fCBlLmNvZGUgPT09ICdFbnRlcicpKSB7XG4gICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICBzdGFydEdhbWUoMSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKG1hdGhNb2RhbFZpc2libGUpIHtcbiAgICAgIGlmIChkb2N1bWVudC5hY3RpdmVFbGVtZW50ICE9PSBtYXRoSW5wdXQgJiYgbWF0aElucHV0KSB7XG4gICAgICAgIGNvbnN0IG5vcm1hbGl6ZWQgPSBub3JtYWxpemVEaWdpdHNUb0FzY2lpKGUua2V5KTtcbiAgICAgICAgaWYgKC9eXFxkJC8udGVzdChub3JtYWxpemVkKSkge1xuICAgICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgICBpZiAobWF0aElucHV0LnZhbHVlLmxlbmd0aCA8IDQpIHtcbiAgICAgICAgICAgIG1hdGhJbnB1dC52YWx1ZSArPSBub3JtYWxpemVkO1xuICAgICAgICAgICAgaWYgKG1hdGhGZWVkYmFjaykgbWF0aEZlZWRiYWNrLnRleHRDb250ZW50ID0gJyc7XG4gICAgICAgICAgfVxuICAgICAgICAgIHJldHVybjtcbiAgICAgICAgfVxuICAgICAgICBpZiAoZS5rZXkgPT09ICdCYWNrc3BhY2UnKSB7XG4gICAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICAgIG1hdGhJbnB1dC52YWx1ZSA9IG1hdGhJbnB1dC52YWx1ZS5zbGljZSgwLCAtMSk7XG4gICAgICAgICAgcmV0dXJuO1xuICAgICAgICB9XG4gICAgICAgIGlmIChlLmtleSA9PT0gJ0VudGVyJykge1xuICAgICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgICBzdWJtaXRDdXJyZW50TWF0aElucHV0KCk7XG4gICAgICAgICAgcmV0dXJuO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgY29uc3Qgc2NyID0gc2NlbmUuZ2V0U2NyZWVuKCk7XG4gICAgaWYgKHNjciA9PT0gJ2dhbWVvdmVyJyAmJiAoZS5jb2RlID09PSAnRW50ZXInIHx8IGUuY29kZSA9PT0gJ1NwYWNlJyB8fCBlLmNvZGUgPT09ICdLZXlSJykpIHtcbiAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgIGhpZGVHYW1lT3ZlckFuZFJlc3RhcnQoKTtcbiAgICB9IGVsc2UgaWYgKHNjciA9PT0gJ2xldmVsY29tcGxldGUnICYmIChlLmNvZGUgPT09ICdFbnRlcicgfHwgZS5jb2RlID09PSAnU3BhY2UnKSkge1xuICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgZ29Ub0xldmVsKHNjZW5lLmdldEN1cnJlbnRMZXZlbCgpLmlkICsgMSwgdHJ1ZSk7XG4gICAgfSBlbHNlIGlmIChzY3IgPT09ICd2aWN0b3J5JyAmJiAoZS5jb2RlID09PSAnRW50ZXInIHx8IGUuY29kZSA9PT0gJ1NwYWNlJykpIHtcbiAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgIGdvVG9MZXZlbCgxLCBmYWxzZSk7XG4gICAgfVxuICB9KTtcblxuICBidG5SZXNldD8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICBoaWRlR2FtZU92ZXJBbmRSZXN0YXJ0KCk7XG4gIH0pO1xuXG4gIGJ0blJlc3RhcnQ/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgIGF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgaGlkZUdhbWVPdmVyQW5kUmVzdGFydCgpO1xuICB9KTtcblxuICBidG5NdXRlPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICBhdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIGNvbnN0IG11dGVkID0gYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgIGlmIChidG5NdXRlKSB7XG4gICAgICBidG5NdXRlLnRleHRDb250ZW50ID0gbXV0ZWQgPyAnXHUwNjI4XHUwNkNDXHUyMDBDXHUwNjM1XHUwNjJGXHUwNjI3IFx1RDgzRFx1REQwNycgOiAnXHUwNjM1XHUwNjJGXHUwNjI3IFx1RDgzRFx1REQwQSc7XG4gICAgfVxuICB9KTtcblxuICBjb25zdCBiaW5kSG9sZEJ1dHRvbiA9IChcbiAgICBpZDogc3RyaW5nLFxuICAgIGtleTogJ2xlZnQnIHwgJ3JpZ2h0JyB8ICdqdW1wJyB8ICdjYXJlZnVsJyB8ICdncmFiJyB8ICdkZWZlbmQnLFxuICAgIG9uUHJlc3M/OiAoKSA9PiB2b2lkLFxuICApID0+IHtcbiAgICBjb25zdCBlbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKGlkKTtcbiAgICBpZiAoIWVsKSByZXR1cm47XG4gICAgY29uc3QgYWN0aXZlUG9pbnRlcnMgPSBuZXcgU2V0PG51bWJlcj4oKTtcblxuICAgIGNvbnN0IHVwZGF0ZSA9ICgpID0+IHtcbiAgICAgIGNvbnN0IHByZXNzZWQgPSBhY3RpdmVQb2ludGVycy5zaXplID4gMDtcbiAgICAgIHRvdWNoU3RhdGVba2V5XSA9IHByZXNzZWQ7XG4gICAgICBlbC5jbGFzc0xpc3QudG9nZ2xlKCdwcmVzc2VkJywgcHJlc3NlZCk7XG4gICAgfTtcblxuICAgIGVsLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgKGUpID0+IHtcbiAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgIGF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICBpZiAoIXN0YXJ0ZWQpIHN0YXJ0R2FtZSgxKTtcbiAgICAgIGVsLnNldFBvaW50ZXJDYXB0dXJlPy4oZS5wb2ludGVySWQpO1xuICAgICAgYWN0aXZlUG9pbnRlcnMuYWRkKGUucG9pbnRlcklkKTtcbiAgICAgIHVwZGF0ZSgpO1xuICAgICAgb25QcmVzcz8uKCk7XG4gICAgfSk7XG5cbiAgICBjb25zdCByZWxlYXNlID0gKGU6IFBvaW50ZXJFdmVudCkgPT4ge1xuICAgICAgYWN0aXZlUG9pbnRlcnMuZGVsZXRlKGUucG9pbnRlcklkKTtcbiAgICAgIHVwZGF0ZSgpO1xuICAgIH07XG4gICAgZWwuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcnVwJywgcmVsZWFzZSk7XG4gICAgZWwuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmNhbmNlbCcsIHJlbGVhc2UpO1xuICAgIGVsLmFkZEV2ZW50TGlzdGVuZXIoJ2xvc3Rwb2ludGVyY2FwdHVyZScsIHJlbGVhc2UpO1xuICB9O1xuXG4gIGJpbmRIb2xkQnV0dG9uKCd0Yy1sZWZ0JywgJ2xlZnQnKTtcbiAgYmluZEhvbGRCdXR0b24oJ3RjLXJpZ2h0JywgJ3JpZ2h0Jyk7XG4gIGJpbmRIb2xkQnV0dG9uKCd0Yy1ncmFiJywgJ2dyYWInLCAoKSA9PiB7XG4gICAgdG91Y2hHcmFiUGVuZGluZyA9IHRydWU7XG4gIH0pO1xuICBiaW5kSG9sZEJ1dHRvbigndGMtanVtcCcsICdqdW1wJywgKCkgPT4ge1xuICAgIHRvdWNoSnVtcFBlbmRpbmcgPSB0cnVlO1xuICB9KTtcbiAgYmluZEhvbGRCdXR0b24oJ3RjLWRlZmVuZCcsICdkZWZlbmQnKTtcblxuICBjb25zdCBiaW5kVGFwQnV0dG9uID0gKGVsOiBIVE1MQnV0dG9uRWxlbWVudCB8IG51bGwsIG9uVGFwOiAoKSA9PiB2b2lkKSA9PiB7XG4gICAgaWYgKCFlbCkgcmV0dXJuO1xuICAgIGVsLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgKGUpID0+IHtcbiAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgIGF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICBpZiAoIXN0YXJ0ZWQpIHN0YXJ0R2FtZSgxKTtcbiAgICAgIGVsLmNsYXNzTGlzdC5hZGQoJ3ByZXNzZWQnKTtcbiAgICAgIG9uVGFwKCk7XG4gICAgfSk7XG4gICAgY29uc3QgcmVsID0gKCkgPT4gZWwuY2xhc3NMaXN0LnJlbW92ZSgncHJlc3NlZCcpO1xuICAgIGVsLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJ1cCcsIHJlbCk7XG4gICAgZWwuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmNhbmNlbCcsIHJlbCk7XG4gIH07XG5cbiAgYmluZFRhcEJ1dHRvbih0Y0ludGVyYWN0LCAoKSA9PiB7XG4gICAgdG91Y2hJbnRlcmFjdFBlbmRpbmcgPSB0cnVlO1xuICB9KTtcbiAgYmluZFRhcEJ1dHRvbih0Y0F0dGFjaywgKCkgPT4ge1xuICAgIHRvdWNoQXR0YWNrUGVuZGluZyA9IHRydWU7XG4gIH0pO1xuXG4gIGNvbnN0IGhhbmRsZTogR2FtZUhhbmRsZSA9IHtcbiAgICBnZXQgc3RhdGUoKSB7XG4gICAgICBjb25zdCBoID0gc2NlbmUuZ2V0SGVyb1N0YXRlKCk7XG4gICAgICBjb25zdCBxID0gc2NlbmUuZ2V0QWN0aXZlUXVlc3Rpb24oKTtcbiAgICAgIGNvbnN0IGx2bCA9IHNjZW5lLmdldEN1cnJlbnRMZXZlbCgpO1xuICAgICAgcmV0dXJuIHtcbiAgICAgICAgc2NyZWVuOiBzY2VuZS5nZXRTY3JlZW4oKSxcbiAgICAgICAgc2NvcmU6IHNjZW5lLmdldFNjb3JlKCksXG4gICAgICAgIGxpdmVzOiBoLmhwLFxuICAgICAgICB3cm9uZ0Fuc3dlcnM6IHNjZW5lLmdldFdyb25nQW5zd2VyQ291bnQoKSxcbiAgICAgICAgaW5Db21iYXQ6IHNjZW5lLmlzSW5Db21iYXQoKSxcbiAgICAgICAgc3RlcDogMyxcbiAgICAgICAgbGV2ZWw6IGx2bC5pZCxcbiAgICAgICAgbGV2ZWxOYW1lOiBsdmwubmFtZUZhLFxuICAgICAgICB0b3RhbExldmVsczogTEVWRUxTLmxlbmd0aCxcbiAgICAgICAgc29sdmVkR2F0ZXM6IHNjZW5lLmdldFNvbHZlZEdhdGVzQ291bnQoKSxcbiAgICAgICAgdG90YWxHYXRlczogc2NlbmUuZ2V0VG90YWxHYXRlc0NvdW50KCksXG4gICAgICAgIG5lYXJieUdhdGVJZDogc2NlbmUuZ2V0TmVhcmJ5R2F0ZUlkKCksXG4gICAgICAgIGV4aXREb29yOiB7XG4gICAgICAgICAgY29sOiBsdmwuZXhpdENvbCxcbiAgICAgICAgICBmbG9vclJvdzogbHZsLmV4aXRGbG9vclJvdyxcbiAgICAgICAgICByZWFjaGVkOiBzY2VuZS5pc0V4aXRSZWFjaGVkKCksXG4gICAgICAgIH0sXG4gICAgICAgIGdhdGVzOiBzY2VuZS5nZXRHYXRlU25hcHNob3RzKCksXG4gICAgICAgIGd1YXJkOiBzY2VuZS5nZXRHdWFyZFNuYXBzaG90KCksXG4gICAgICAgIG1hdGhQdXp6bGU6IHtcbiAgICAgICAgICBvcGVuOiBxICE9PSBudWxsLFxuICAgICAgICAgIGdhdGVJZDogcT8uZ2F0ZUlkID8/IG51bGwsXG4gICAgICAgICAgZXhwcmVzc2lvbjogcT8uZXhwcmVzc2lvbiA/PyBudWxsLFxuICAgICAgICAgIGFuc3dlcjogcT8uYW5zd2VyID8/IG51bGwsXG4gICAgICAgIH0sXG4gICAgICAgIHBsYXllcjoge1xuICAgICAgICAgIHg6IE1hdGgucm91bmQoaC54ICogMTAwKSAvIDEwMCxcbiAgICAgICAgICB5OiBNYXRoLnJvdW5kKGgueSAqIDEwMCkgLyAxMDAsXG4gICAgICAgICAgdng6IE1hdGgucm91bmQoaC52eCAqIDEwMCkgLyAxMDAsXG4gICAgICAgICAgdnk6IE1hdGgucm91bmQoaC52eSAqIDEwMCkgLyAxMDAsXG4gICAgICAgICAgaHA6IGguaHAsXG4gICAgICAgICAgbWF4SHA6IGgubWF4SHAsXG4gICAgICAgICAgdGlsZUNvbDogd29ybGRYVG9Db2woaC54KSxcbiAgICAgICAgICB0aWxlUm93OiB3b3JsZFlUb1JvdyhoLnkgLSAyKSxcbiAgICAgICAgICBmYWNpbmc6IGguZmFjaW5nLFxuICAgICAgICAgIHN0YXRlOiBoLnN0YXRlLFxuICAgICAgICAgIGdyb3VuZGVkOiBoLmdyb3VuZGVkLFxuICAgICAgICAgIG5lYXJMZWRnZTogc2NlbmUuaXNOZWFyR3JhYmJhYmxlTGVkZ2UoKSxcbiAgICAgICAgICBtYXhKdW1wSGVpZ2h0UHg6IGgubWF4SnVtcEhlaWdodFB4LFxuICAgICAgICB9LFxuICAgICAgfTtcbiAgICB9LFxuICAgIHNpbShzZWNvbmRzOiBudW1iZXIpIHtcbiAgICAgIHNjZW5lLnNpbXVsYXRlU2Vjb25kcyhzZWNvbmRzKTtcbiAgICB9LFxuICAgIHBhdXNlKCkge1xuICAgICAgc2NlbmUuc2V0UGF1c2VkKHRydWUpO1xuICAgIH0sXG4gICAgcmVzdW1lKCkge1xuICAgICAgc2NlbmUuc2V0UGF1c2VkKGZhbHNlKTtcbiAgICB9LFxuICAgIHJlc2V0SGVybygpIHtcbiAgICAgIGhpZGVHYW1lT3ZlckFuZFJlc3RhcnQoKTtcbiAgICB9LFxuICAgIGludGVyYWN0KCkge1xuICAgICAgc2NlbmUudHJpZ2dlckludGVyYWN0KCk7XG4gICAgfSxcbiAgICBhdHRhY2soKSB7XG4gICAgICBzY2VuZS50cmlnZ2VyQXR0YWNrKCk7XG4gICAgfSxcbiAgICBkZWZlbmQoYWN0aXZlOiBib29sZWFuKSB7XG4gICAgICBzY2VuZS5zZXRGb3JjZWREZWZlbmQoYWN0aXZlKTtcbiAgICB9LFxuICAgIHN1Ym1pdE1hdGhBbnN3ZXIoYW5zd2VyOiBudW1iZXIgfCBzdHJpbmcpIHtcbiAgICAgIHJldHVybiBzY2VuZS5zdWJtaXRNYXRoQW5zd2VyKGFuc3dlcik7XG4gICAgfSxcbiAgICBsb2FkTGV2ZWwobGV2ZWxJZDogbnVtYmVyKSB7XG4gICAgICBnb1RvTGV2ZWwobGV2ZWxJZCwgZmFsc2UpO1xuICAgIH0sXG4gIH07XG5cbiAgd2luZG93LmdhbWUgPSBoYW5kbGU7XG59XG5cbmlmIChkb2N1bWVudC5yZWFkeVN0YXRlID09PSAnbG9hZGluZycpIHtcbiAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ0RPTUNvbnRlbnRMb2FkZWQnLCBib290c3RyYXAsIHsgb25jZTogdHJ1ZSB9KTtcbn0gZWxzZSB7XG4gIGJvb3RzdHJhcCgpO1xufVxuIiwgImV4cG9ydCB0eXBlIFNmeEtleSA9XG4gIHwgJ3N0ZXAnXG4gIHwgJ2NhcmVmdWxfc3RlcCdcbiAgfCAnanVtcCdcbiAgfCAnbGFuZCdcbiAgfCAnc2tpZCdcbiAgfCAnZmFsbCdcbiAgfCAnZ2F0ZV9vcGVuJ1xuICB8ICdwbGF0ZV9jbGljaydcbiAgfCAnbWF0aF9jb3JyZWN0J1xuICB8ICdtYXRoX3dyb25nJ1xuICB8ICdzd29yZF9zd2luZydcbiAgfCAnc3dvcmRfaGl0J1xuICB8ICdzd29yZF9ibG9jaydcbiAgfCAnaGVyb19odXJ0J1xuICB8ICdndWFyZF9kZWZlYXQnO1xuXG5leHBvcnQgY2xhc3MgRHVuZ2VvbkF1ZGlvIHtcbiAgcHJpdmF0ZSBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGJ1ZmZlcnMgPSBuZXcgTWFwPFNmeEtleSwgQXVkaW9CdWZmZXI+KCk7XG4gIHByaXZhdGUgYmdtOiBIVE1MQXVkaW9FbGVtZW50IHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgdW5sb2NrZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBtdXRlZCA9IGZhbHNlO1xuICBwcml2YXRlIGxvYWRpbmdTdGFydGVkID0gZmFsc2U7XG5cbiAgcHVibGljIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMubXV0ZWQ7XG4gIH1cblxuICBwdWJsaWMgdW5sb2NrQW5kU3RhcnRCZ20oKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmN0eCkge1xuICAgICAgY29uc3QgQXVkaW9DdHggPSB3aW5kb3cuQXVkaW9Db250ZXh0IHx8ICh3aW5kb3cgYXMgdW5rbm93biBhcyB7IHdlYmtpdEF1ZGlvQ29udGV4dDogdHlwZW9mIEF1ZGlvQ29udGV4dCB9KS53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICBpZiAoQXVkaW9DdHgpIHtcbiAgICAgICAgdGhpcy5jdHggPSBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKHRoaXMuY3R4ICYmIHRoaXMuY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdGhpcy5jdHgucmVzdW1lKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH1cblxuICAgIGlmICghdGhpcy5sb2FkaW5nU3RhcnRlZCkge1xuICAgICAgdGhpcy5sb2FkaW5nU3RhcnRlZCA9IHRydWU7XG4gICAgICB0aGlzLmxvYWRBbGxTZngoKTtcbiAgICB9XG5cbiAgICBpZiAoIXRoaXMuYmdtKSB7XG4gICAgICB0aGlzLmJnbSA9IG5ldyBBdWRpbygnYXNzZXRzL2F1ZGlvL2R1bmdlb25fYmdtLm1wMycpO1xuICAgICAgdGhpcy5iZ20ubG9vcCA9IHRydWU7XG4gICAgICB0aGlzLmJnbS52b2x1bWUgPSAwLjM0O1xuICAgIH1cblxuICAgIHRoaXMudW5sb2NrZWQgPSB0cnVlO1xuICAgIHRoaXMuYmdtLm11dGVkID0gdGhpcy5tdXRlZDtcbiAgICBpZiAoIXRoaXMubXV0ZWQpIHtcbiAgICAgIHRoaXMuYmdtLnBsYXkoKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgdGhpcy5tdXRlZCA9ICF0aGlzLm11dGVkO1xuICAgIGlmICh0aGlzLmJnbSkge1xuICAgICAgdGhpcy5iZ20ubXV0ZWQgPSB0aGlzLm11dGVkO1xuICAgICAgaWYgKCF0aGlzLm11dGVkICYmIHRoaXMudW5sb2NrZWQpIHtcbiAgICAgICAgdGhpcy5iZ20ucGxheSgpLmNhdGNoKCgpID0+IHt9KTtcbiAgICAgIH1cbiAgICB9XG4gICAgcmV0dXJuIHRoaXMubXV0ZWQ7XG4gIH1cblxuICBwdWJsaWMgcGxheVNmeChrZXk6IFNmeEtleSwgdm9sdW1lID0gMC41NSk6IHZvaWQge1xuICAgIGlmICh0aGlzLm11dGVkIHx8ICF0aGlzLnVubG9ja2VkIHx8ICF0aGlzLmN0eCkgcmV0dXJuO1xuICAgIGNvbnN0IGJ1ZiA9IHRoaXMuYnVmZmVycy5nZXQoa2V5KTtcbiAgICBpZiAoIWJ1ZikgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBzcmMgPSB0aGlzLmN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSB0aGlzLmN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzcmMuYnVmZmVyID0gYnVmO1xuICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gdm9sdW1lO1xuICAgICAgc3JjLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QodGhpcy5jdHguZGVzdGluYXRpb24pO1xuICAgICAgc3JjLnN0YXJ0KCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBJZ25vcmUgdHJhbnNpZW50IHBsYXliYWNrIGVycm9yc1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYXN5bmMgbG9hZEFsbFNmeCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoIXRoaXMuY3R4KSByZXR1cm47XG4gICAgY29uc3Qga2V5czogU2Z4S2V5W10gPSBbXG4gICAgICAnc3RlcCcsXG4gICAgICAnY2FyZWZ1bF9zdGVwJyxcbiAgICAgICdqdW1wJyxcbiAgICAgICdsYW5kJyxcbiAgICAgICdza2lkJyxcbiAgICAgICdmYWxsJyxcbiAgICAgICdnYXRlX29wZW4nLFxuICAgICAgJ3BsYXRlX2NsaWNrJyxcbiAgICAgICdtYXRoX2NvcnJlY3QnLFxuICAgICAgJ21hdGhfd3JvbmcnLFxuICAgICAgJ3N3b3JkX3N3aW5nJyxcbiAgICAgICdzd29yZF9oaXQnLFxuICAgICAgJ3N3b3JkX2Jsb2NrJyxcbiAgICAgICdoZXJvX2h1cnQnLFxuICAgICAgJ2d1YXJkX2RlZmVhdCcsXG4gICAgXTtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgIGtleXMubWFwKGFzeW5jIChrKSA9PiB7XG4gICAgICAgIHRyeSB7XG4gICAgICAgICAgY29uc3QgcmVzID0gYXdhaXQgZmV0Y2goYGFzc2V0cy9hdWRpby8ke2t9LndhdmApO1xuICAgICAgICAgIGlmICghcmVzLm9rKSByZXR1cm47XG4gICAgICAgICAgY29uc3QgYXJyID0gYXdhaXQgcmVzLmFycmF5QnVmZmVyKCk7XG4gICAgICAgICAgaWYgKCF0aGlzLmN0eCkgcmV0dXJuO1xuICAgICAgICAgIGNvbnN0IGRlY29kZWQgPSBhd2FpdCB0aGlzLmN0eC5kZWNvZGVBdWRpb0RhdGEoYXJyKTtcbiAgICAgICAgICB0aGlzLmJ1ZmZlcnMuc2V0KGssIGRlY29kZWQpO1xuICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAvLyBOb24tZmF0YWwgaWYgYW4gYXVkaW8gZmlsZSBmYWlscyB0byBkZWNvZGVcbiAgICAgICAgfVxuICAgICAgfSksXG4gICAgKTtcbiAgfVxufVxuIiwgImltcG9ydCB0eXBlIHsgTWF0aFF1ZXN0aW9uIH0gZnJvbSAnLi90eXBlcyc7XG5cbi8vIFVuaWZvcm0gVGlsZSBHcmlkIGZvciBCT1RIIEFydCBhbmQgQ29sbGlzaW9uXG5leHBvcnQgY29uc3QgVElMRV9TSVpFID0gNDg7XG5leHBvcnQgY29uc3QgR1JJRF9DT0xTID0gMTg7XG5leHBvcnQgY29uc3QgR1JJRF9ST1dTID0gOTtcbmV4cG9ydCBjb25zdCBXT1JMRF9XSURUSCA9IEdSSURfQ09MUyAqIFRJTEVfU0laRTtcbmV4cG9ydCBjb25zdCBXT1JMRF9IRUlHSFQgPSBHUklEX1JPV1MgKiBUSUxFX1NJWkU7XG5cbmV4cG9ydCBpbnRlcmZhY2UgR2F0ZURlZmluaXRpb24ge1xuICBpZDogbnVtYmVyO1xuICBjb2w6IG51bWJlcjtcbiAgdG9wUm93OiBudW1iZXI7XG4gIGJvdHRvbVJvdzogbnVtYmVyO1xuICBmbG9vclJvdzogbnVtYmVyO1xuICBwbGF0ZUNvbDogbnVtYmVyIHwgbnVsbDsgLy8gT3B0aW9uYWwgZmxvb3IgcHJlc3N1cmUgcGxhdGUgdGlsZSBjb2xcbiAgZ3VhcmRTcGF3bkNvbDogbnVtYmVyO1xuICBndWFyZFN0b3BDb2w6IG51bWJlcjtcbiAgZ3VhcmRFeGl0Q29sOiBudW1iZXI7XG4gIGd1YXJkSHA/OiBudW1iZXI7XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgQ2hlY2twb2ludERlZmluaXRpb24ge1xuICBtaW5Db2w6IG51bWJlcjtcbiAgY29sOiBudW1iZXI7XG4gIGZsb29yUm93OiBudW1iZXI7XG59XG5cbmV4cG9ydCB0eXBlIFRpbGVUaGVtZUlkID0gMSB8IDIgfCAzIHwgNCB8IDU7XG5cbmV4cG9ydCBpbnRlcmZhY2UgTGV2ZWxEZWZpbml0aW9uIHtcbiAgaWQ6IG51bWJlcjtcbiAgbmFtZUZhOiBzdHJpbmc7XG4gIHN1YnRpdGxlRmE6IHN0cmluZztcbiAgdGhlbWVJZDogVGlsZVRoZW1lSWQ7XG4gIHRoZW1lQmdIZXg6IHN0cmluZztcbiAgdGhlbWVSaW1Db2xvcjogbnVtYmVyO1xuICBjb2xzOiBudW1iZXI7XG4gIHJvd3M6IG51bWJlcjtcbiAgbGF5b3V0OiByZWFkb25seSBzdHJpbmdbXTtcbiAgc3Bhd25Db2w6IG51bWJlcjtcbiAgc3Bhd25GbG9vclJvdzogbnVtYmVyO1xuICBleGl0Q29sOiBudW1iZXI7XG4gIGV4aXRUb3BSb3c6IG51bWJlcjtcbiAgZXhpdEZsb29yUm93OiBudW1iZXI7XG4gIHBpdFJlc3Bhd25Sb3c6IG51bWJlciB8IG51bGw7XG4gIGd1YXJkSHA6IG51bWJlcjtcbiAgY2hlY2twb2ludHM6IHJlYWRvbmx5IENoZWNrcG9pbnREZWZpbml0aW9uW107XG4gIGdhdGVzOiByZWFkb25seSBHYXRlRGVmaW5pdGlvbltdO1xufVxuXG4vLyBUaWxlIGxlZ2VuZDpcbi8vICcjJyA9IFNvbGlkIG9ybmF0ZSBwYXR0ZXJuZWQgd2FsbCAodGhlbWVkIGZyb20gdXBsb2FkZWQgRWFzdGVybiBjYXJwZXQvbGF0dGljZSBhcnQpXG4vLyAnQycgPSBTb2xpZCBjYXJ2ZWQgY2VpbGluZyBib3JkZXJcbi8vICdGJyA9IFNvbGlkIHdhbGthYmxlIGZsb29yIHNsYWIgKGV4YWN0IHdhbGthYmxlIHN1cmZhY2UgYXQgeSA9IHJvdyAqIFRJTEVfU0laRSlcbi8vICcuJyA9IE9wZW4gcmVjZXNzZWQgcGFzc2FnZSBhaXIgKG5vbi1zb2xpZClcbi8vICdQJyA9IFJlY2Vzc2VkIHZlcnRpY2FsIHBhdHRlcm5lZCBwaWxsYXIgKG5vbi1zb2xpZCBiYWNrZ3JvdW5kKVxuLy8gJ1QnID0gSGFuZ2luZyBicmFzcyBQZXJzaWFuIGxhbnRlcm4gKG5vbi1zb2xpZCBhbmltYXRlZCBiYWNrZ3JvdW5kKVxuLy8gJ0EnID0gUmVjZXNzZWQgb3JuYXRlIHBvaW50ZWQtYXJjaCAvIGRvbWUgYWxjb3ZlIGZyb20gdXBsb2FkZWQgYXJ0IChub24tc29saWQgYmFja2dyb3VuZClcbi8vICdCJyA9IFJlY2Vzc2VkIG9ybmF0ZSBnZW9tZXRyaWMvZmxvcmFsIG1lZGFsbGlvbiB0YXBlc3RyeSAobm9uLXNvbGlkIGJhY2tncm91bmQpXG4vLyAnRycgPSBPcm5hdGUgRWFzdGVybiB3cm91Z2h0LWlyb24gJiBicm9uemUgZ2F0ZSAoMiB0aWxlcyB0YWxsOyBzb2xpZCB3aGlsZSBjbG9zZWQpXG4vLyAnRScgPSBUYWxsIHBvaW50ZWQtYXJjaCBlbWVyYWxkIFBlcnNpYW4gZXhpdCBkb29yICgyIHRpbGVzIHRhbGw7IGNvbXBsZXRlcyBsZXZlbClcblxuZnVuY3Rpb24gbm9ybWFsaXplTGF5b3V0KHJvd3M6IHJlYWRvbmx5IHN0cmluZ1tdLCBleHBlY3RlZENvbHM6IG51bWJlcik6IHJlYWRvbmx5IHN0cmluZ1tdIHtcbiAgcmV0dXJuIHJvd3MubWFwKChyKSA9PiB7XG4gICAgaWYgKHIubGVuZ3RoID09PSBleHBlY3RlZENvbHMpIHJldHVybiByO1xuICAgIGlmIChyLmxlbmd0aCA8IGV4cGVjdGVkQ29scykgcmV0dXJuIHIucGFkRW5kKGV4cGVjdGVkQ29scywgJyMnKTtcbiAgICByZXR1cm4gci5zbGljZSgwLCBleHBlY3RlZENvbHMpO1xuICB9KTtcbn1cblxuLy8gPT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PVxuLy8gTEVWRUwgMTogXHUwNjJBXHUwNjI3XHUwNjQ0XHUwNjI3XHUwNjMxIFx1MDY0NFx1MDYyN1x1MDYyQ1x1MDY0OFx1MDYzMVx1MDYyRiAoMjR4MTEpIFx1MjAxNCBUaGVtZSAxIChOYXZ5ICYgR29sZCBNZWFuZGVyKSBcdTIwMTQgMiBHYXRlc1xuLy8gQnJhbmNoaW5nIDItdGllciBtZWFuZGVyIG1hemU6XG4vLyBUb3A6IFN0YXJ0IChjb2wgMikgLT4gR2F0ZSAxIChjb2wgNikgLT4gZm9yayEgRWFzdCBkZWNveSBhbGNvdmUgKGNvbHMgMTIuLjE0KVxuLy8gICBibG9ja2VkIGJ5IHdhbGwgKGNvbCAxNSkgdnMgRHJvcCBzaGFmdCAoY29scyA5Li4xMCkuXG4vLyBCb3R0b206IEZvcmshIFdlc3QgZGVhZC1lbmQgaGFsbCAoY29scyAxLi44KSB2cyBFYXN0IC0+IEdhdGUgMiAoY29sIDE1KSAtPlxuLy8gICBFYXN0IGNsaW1iIHNoYWZ0IChjb2xzIDIwLi4yMSkgLT4gVG9wLXJpZ2h0IEV4aXQgY2hhbWJlciAoY29sIDIyLCByb3cgNCkhXG4vLyA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09XG5jb25zdCBMRVZFTF8xX0xBWU9VVCA9IG5vcm1hbGl6ZUxheW91dChcbiAgW1xuICAgICcjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMnLCAvLyAwXG4gICAgJyNDQ0NDQ0NDQ0NDQ0NDQ0NDQ0NDQ0NDIycsIC8vIDFcbiAgICAnIy5BVC5QRy4uQi4uQS5UI0EuQi5UUEUjJywgLy8gMjogR2F0ZSAxICg2KSwgZGVjb3kgYWxjb3ZlICgxMi4uMTQpLCB3YWxsICgxNSksIEV4aXQgKDIyKVxuICAgICcjLi4uLlBHLi4uLi4uLi4jLi4uLi5QRSMnLCAvLyAzXG4gICAgJyNGRkZGRkZGRi4uRkZGRiNGRkZGLi5GIycsIC8vIDQ6IERyb3Agc2hhZnQgOS4uMTAsIEVhc3QgY2xpbWIgc2hhZnQgMjAuLjIxIChsZWRnZSBhdCAyMiEpXG4gICAgJyMjIyMjIyMjIy4uIyMjIyMjIyMjLi4jIycsIC8vIDVcbiAgICAnIy5CLi5BLi5ULi5QLi5QRy5BLkJGLkEjJywgLy8gNjogV2VzdCBkZWFkLWVuZCAoMS4uOCksIEdhdGUgMiAoMTUpLCBTdGVwIGxlZGdlIGNvbCAyMCAtPiBjbGltYiB0byAyMi8xOSFcbiAgICAnIy4uLi4uLi5QLi4uLi5QRy4uLi4uLlAjJywgLy8gN1xuICAgICcjRkZGRkZGRkZGRkZGRkZGRkZGRkZGRiMnLCAvLyA4OiBTb2xpZCBsb3dlciBmbG9vclxuICAgICcjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMnLCAvLyA5XG4gICAgJyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIycsIC8vIDEwXG4gIF0sXG4gIDI0LFxuKTtcblxuLy8gPT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PVxuLy8gTEVWRUwgMjogXHUwNjJGXHUwNjQ3XHUwNjQ0XHUwNkNDXHUwNjMyIFx1MDYzNFx1MDYyOFx1MjAwQ1x1MDYzN1x1MDY0NFx1MDYyN1x1MDZDQ1x1MDZDQyAoMjZ4MTQpIFx1MjAxNCBUaGVtZSAyIChCbGFjayAmIEdvbGQgQXJhYmVzcXVlKSBcdTIwMTQgMiBHYXRlc1xuLy8gMy10aWVyIGJyYW5jaGluZyBhcmFiZXNxdWUgbWF6ZSB3aXRoIHdhbGxlZC1vZmYgRXhpdCB0ZWFzZSFcbi8vIFRvcCAocm93IDQpOiBTdGFydCAoMikgLT4gR2F0ZSAxICg2KSAtPiB3YWxsICgxMykgaGlkaW5nIEV4aXQgYXQgY29sIDE1IC0+IGRyb3AgMTAuLjExXG4vLyBNaWQgKHJvdyA4KTogRm9yayEgV2VzdCBkZWFkLWVuZCAoMS4uOCkgdnMgRWFzdCAtPiBkcm9wIDE3Li4xOCBPUiBmYXItZWFzdCBkZWFkLWVuZCAoMjAuLjI0KVxuLy8gQm90dG9tIChyb3cgMTIpOiBXZXN0IGRlYWQtZW5kICgxLi45KSB2cyBFYXN0IC0+IEdhdGUgMiAoMTQpIC0+IGNsaW1iIGZhci1lYXN0IHNoYWZ0XG4vLyAgIChjb2xzIDIyLi4yMykgdXAgdG8gTWlkLWVhc3QgKGlzb2xhdGVkIGJ5IHdhbGwgMTkhKSAtPiBjbGltYiB1cCB0byBUb3AtZWFzdCAtPiBFeGl0ICgxNSkhXG4vLyA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09XG5jb25zdCBMRVZFTF8yX0xBWU9VVCA9IG5vcm1hbGl6ZUxheW91dChcbiAgW1xuICAgICcjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIycsIC8vIDBcbiAgICAnI0NDQ0NDQ0NDQ0NDQ0NDQ0NDQ0NDQ0NDQyMnLCAvLyAxXG4gICAgJyMuQVQuUEcuLkIuLkEjQS5FLlAuLlQuQkEjJywgLy8gMjogVG9wOiBHYXRlIDEgKDYpLCB3YWxsICgxMyksIEV4aXQgKDE2KVxuICAgICcjLi4uLlBHLi4uLi4uIy4uRS5QLi4uLi5QIycsIC8vIDNcbiAgICAnI0ZGRkZGRkZGRi4uRiNGRkZGRkZGRi4uRiMnLCAvLyA0OiBXZXN0IGRyb3AgMTAuLjExLCBFYXN0IGNsaW1iIDIyLi4yM1xuICAgICcjIyMjIyMjIyMjLi4jIyMjIyMjIyMjLi4jIycsIC8vIDVcbiAgICAnIy5CLi5ULi5BLi4uLlQuLkEuI0EuQkYuQSMnLCAvLyA2OiBNaWQ6IFdlc3QgZGVhZC1lbmQsIGRyb3AgMTYuLjE3LCB3YWxsICgxOCksIEVhc3Qgc2hhZnQgc3RlcCBjb2wgMjIhXG4gICAgJyMuLi4uLi4uUC4uLi4uLi4uLiMuLi4uLlAjJywgLy8gN1xuICAgICcjRkZGRkZGRkZGRkZGRkZGLi4jRkZGLkZGIycsIC8vIDg6IE1pZCBkcm9wIDE2Li4xNzsgRWFzdCBzaGFmdCBvcGVuIDIyLCBsZWRnZSAyMyFcbiAgICAnIyMjIyMjIyMjIyMjIyMjIy4uIyMjIy4uIyMnLCAvLyA5XG4gICAgJyMuQS5ULi5CLi5QLi4uUEcuLkEuLlRGLkIjJywgLy8gMTA6IEJvdHRvbTogR2F0ZSAyICgxNSksIHN0ZXAgY29sIDIyIC0+IGNsaW1iIHJpZ2h0IHRvIDIzIChyb3cgOCkhXG4gICAgJyMuLi4uLi4uLi5QLi4uUEcuLi4uLi4uLlAjJywgLy8gMTFcbiAgICAnI0ZGRkZGRkZGRkZGRkZGRkZGRkZGRkZGRiMnLCAvLyAxMjogU29saWQgYm90dG9tIGZsb29yXG4gICAgJyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjJywgLy8gMTNcbiAgXSxcbiAgMjYsXG4pO1xuXG4vLyA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09XG4vLyBMRVZFTCAzOiBcdTA2MjhcdTA2MjdcdTA2M0EgXHUwNjMyXHUwNjQ1XHUwNjMxXHUwNjJGICgyOHgxNCkgXHUyMDE0IFRoZW1lIDMgKEVtZXJhbGQgJiBHb2xkIE1vc3F1ZSkgXHUyMDE0IDMgR2F0ZXNcbi8vIDMtdGllciBTLWN1cnZlIG1hemUgd2l0aCBicmFuY2hpbmcgZGVjb3kgc2hhZnRzICYgZ2FyZGVucyFcbi8vIFRvcCAocm93IDQpOiBTdGFydCAoMikgLT4gR2F0ZSAxICg3KSAtPiBmb3JrISBEZWNveSBhbGNvdmUgKDE0Li4xNikgYmxvY2tlZCBieSB3YWxsICgxNylcbi8vICAgdnMgRHJvcCBzaGFmdCAxMS4uMTIuIChCZWhpbmQgd2FsbCAxNyBpcyBhIHNlYWxlZCBnYXJkZW4gZG9tZSByb29tISlcbi8vIE1pZCAocm93IDgpOiBGb3JrISBXZXN0IGRlYWQtZW5kICgxLi44KSB2cyBFYXN0IC0+IEdhdGUgMiAoMTgpIC0+IEVhc3QgZHJvcCAyNC4uMjVcbi8vIEJvdHRvbSAocm93IDEyKTogR28gTEVGVCAtPiBkZWNveSBjZW50ZXItbGVmdCBzaGFmdCBvciBjb250aW51ZSAtPiBHYXRlIDMgKDEwKSAtPiBFeGl0ICgyKSFcbi8vID09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT1cbmNvbnN0IExFVkVMXzNfTEFZT1VUID0gbm9ybWFsaXplTGF5b3V0KFxuICBbXG4gICAgJyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMnLCAvLyAwXG4gICAgJyNDQ0NDQ0NDQ0NDQ0NDQ0NDQ0NDQ0NDQ0NDQyMnLCAvLyAxXG4gICAgJyMuVC5BLlBHLi5CLi5BLlQjQS5CLi5ULi5BQiMnLCAvLyAyOiBUb3A6IEdhdGUgMSAoNyksIGRlY295IGVhc3QgKDEzLi4xNSksIHdhbGwgKDE2KVxuICAgICcjLi4uLi5QRy4uLi4uLi4uIy4uLi4uLi4uLlAjJywgLy8gM1xuICAgICcjRkZGRkZGRkZGRi4uRkZGI0ZGRkZGRkZGRkYjJywgLy8gNDogRHJvcCBzaGFmdCAxMS4uMTJcbiAgICAnIyMjIyMjIyMjIyMuLiMjIyMjIyMjIyMjIyMjIycsIC8vIDVcbiAgICAnIy5BLkIuLlQuLi4uQS4uVC5QRy4uQS5ULi5CIycsIC8vIDY6IE1pZDogV2VzdCBkZWFkLWVuZCwgR2F0ZSAyICgxOClcbiAgICAnIy4uLi4uLi4uLi5QLi4uLi5QRy4uLi4uLi5QIycsIC8vIDdcbiAgICAnI0ZGRkZGRkZGRkZGRkZGRkZGRkZGRkZGLi5GIycsIC8vIDg6IEVhc3QgZHJvcCBzaGFmdCAyNC4uMjVcbiAgICAnIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjLi4jIycsIC8vIDlcbiAgICAnIy5FLlAuVC4uUEcuLkIuLkEuLlQuLkIuLkEuIycsIC8vIDEwOiBCb3R0b206IEV4aXQgKDIpLCBHYXRlIDMgKDEwKVxuICAgICcjLkUuUC4uLi5QRy4uLi4uLi4uLi4uLi4uLlAjJywgLy8gMTFcbiAgICAnI0ZGRkZGRkZGRkZGRkZGRkZGRkZGRkZGRkZGIycsIC8vIDEyOiBTb2xpZCBib3R0b20gZmxvb3JcbiAgICAnIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIycsIC8vIDEzXG4gIF0sXG4gIDI4LFxuKTtcblxuLy8gPT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PVxuLy8gTEVWRUwgNDogXHUwNjI4XHUwNjMxXHUwNjJDIFx1MDYzNFx1MDYzNFx1MjAwQ1x1MDYzNlx1MDY0NFx1MDYzOVx1MDZDQyAoMjh4MTQpIFx1MjAxNCBUaGVtZSA0IChCbGFjayAmIEdvbGQgSGV4YWdvbmFsIExhdHRpY2UpIFx1MjAxNCAzIEdhdGVzXG4vLyAzLXN0b3J5IHZlcnRpY2FsIHppZy16YWcgdG93ZXIgd2l0aCBicmFuY2hpbmcgZGVhZC1lbmQgYmFsY29uaWVzIVxuLy8gQm90dG9tIChyb3cgMTIpOiBTdGFydCAoMikgLT4gR2F0ZSAxICg4KSAtPiBmb3JrISBGYXItZWFzdCBkZWFkLWVuZCAoMjMuLjI2KSB2c1xuLy8gICBDbGltYiBzaGFmdCAyMC4uMjEgdXAgdG8gTWlkIGZsb29yLlxuLy8gTWlkIChyb3cgOCk6IEZvcmshIEVhc3QgZGVhZC1lbmQgKDIzLi4yNikgdnMgZ28gTEVGVCAtPiBHYXRlIDIgKDEyKSAtPlxuLy8gICBDbGltYiBsZWZ0IHNoYWZ0IDMuLjQgdXAgdG8gVG9wIGZsb29yLlxuLy8gVG9wIChyb3cgNCk6IEdvIFJJR0hUIC0+IEdhdGUgMyAoMTYpIC0+IEV4aXQgKDI2KSFcbi8vID09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT1cbmNvbnN0IExFVkVMXzRfTEFZT1VUID0gbm9ybWFsaXplTGF5b3V0KFxuICBbXG4gICAgJyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMnLCAvLyAwXG4gICAgJyNDQ0NDQ0NDQ0NDQ0NDQ0NDQ0NDQ0NDQ0NDQyMnLCAvLyAxXG4gICAgJyMuVC4uQS5CLi5ULi4uLlBHLi5BLkJULi5QRSMnLCAvLyAyOiBUb3A6IEdhdGUgMyAoMTYpLCBFeGl0ICgyNilcbiAgICAnIy4uLi4uLi4uLi4uLi4uUEcuLi4uLi4uLlBFIycsIC8vIDNcbiAgICAnI0ZGLi5GRkZGRkZGRkZGRkZGRkZGRkZGRkZGIycsIC8vIDQ6IExlZnQgY2xpbWIgc2hhZnQgMy4uNFxuICAgICcjIyMuLiMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjJywgLy8gNVxuICAgICcjLkEuRi4uVC4uLlBHLi5CLi5BLi5ULi5CLkEjJywgLy8gNjogTWlkOiBTdGVwIGNvbCA0IC0+IGNsaW1iIHJpZ2h0IHRvIDUhIEdhdGUgMiAoMTIpXG4gICAgJyMuLi4uLi4uLi4uUEcuLi4uLi4uLi4uLi4uUCMnLCAvLyA3XG4gICAgJyNGRkZGRkZGRkZGRkZGRkZGRkZGLi5GRkZGRiMnLCAvLyA4OiBSaWdodCBjbGltYiBzaGFmdCAyMC4uMjEgKyBFYXN0IGRlYWQtZW5kICgyMi4uMjYpXG4gICAgJyMjIyMjIyMjIyMjIyMjIyMjIyMjLi4jIyMjIyMnLCAvLyA5XG4gICAgJyMuVC4uQS5QRy4uQi4uQS4uVC4uRi4uQi5BVCMnLCAvLyAxMDogQm90dG9tOiBHYXRlIDEgKDgpLCBTdGVwIGNvbCAyMCAtPiBjbGltYiBsZWZ0IHRvIDE5ISBFYXN0IGRlY295ICgyMi4uMjYpXG4gICAgJyMuLi4uLi5QRy4uLi4uLi4uLi4uLi4uLi4uUCMnLCAvLyAxMVxuICAgICcjRkZGRkZGRkZGRkZGRkZGRkZGRkZGRkZGRkYjJywgLy8gMTI6IFNvbGlkIGJvdHRvbSBmbG9vclxuICAgICcjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjJywgLy8gMTNcbiAgXSxcbiAgMjgsXG4pO1xuXG4vLyA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09XG4vLyBMRVZFTCA1OiBcdTA2MzRcdTA2MjhcdTA2MzNcdTA2MkFcdTA2MjdcdTA2NDYgXHUwNjM5XHUwNjQyXHUwNkNDXHUwNjQyICgzMHgxNCkgXHUyMDE0IFRoZW1lIDUgKFdhcm0gQnJvd24gJiBHb2xkIEZsb3JhbCkgXHUyMDE0IDMgR2F0ZXNcbi8vIEJyYW5jaGluZyBoeXBvc3R5bGUgbGFieXJpbnRoIHdpdGggZHVhbCByb3V0ZXMgKGhpZ2ggY2hhc20ganVtcCBPUiBsb3dlciBjcnlwdCBieXBhc3MpIVxuLy8gVG9wIChyb3cgNCk6IFN0YXJ0ICgyKSAtPiBHYXRlIDEgKDYpIC0+IHdhbGwgKDEzKSBoaWRpbmcgRXhpdCAoMTQpIC0+IGRyb3AgMTAuLjExXG4vLyBNaWQgKHJvdyA4KTogV2VzdCBkZWFkLWVuZCAoMS4uOCkgdnMgRWFzdCAtPiAyLXRpbGUgY2hhc20gKDE0Li4xNSkgT1IgZHJvcCBpbnRvXG4vLyAgIGxvd2VyIGNyeXB0ICYgY2xpbWIgYmFjayBhdCAyMi4uMjMgLT4gR2F0ZSAyICgxOCkgLT4gY2xpbWIgZWFzdCBzaGFmdCAyNi4uMjdcbi8vIFRvcC1yaWdodCAocm93IDQpOiBHbyBMRUZUIC0+IEdhdGUgMyAoMjIpIC0+IEV4aXQgKDE0KSFcbi8vID09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT1cbmNvbnN0IExFVkVMXzVfTEFZT1VUID0gbm9ybWFsaXplTGF5b3V0KFxuICBbXG4gICAgJyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIycsIC8vIDBcbiAgICAnI0NDQ0NDQ0NDQ0NDQ0NDQ0NDQ0NDQ0NDQ0NDQ0MjJywgLy8gMVxuICAgICcjLkFULlBHLi5CLi5BI0UuUC4uVC5QRy4uQS5CVCMnLCAvLyAyOiBUb3A6IEdhdGUgMSAoNiksIHdhbGwgKDEzKSwgRXhpdCAoMTQpLCBHYXRlIDMgKDIyKVxuICAgICcjLi4uLlBHLi4uLi4uI0UuUC4uLi5QRy4uLi4uUCMnLCAvLyAzXG4gICAgJyNGRkZGRkZGRkYuLkYjRkZGRkZGRkZGRkZGLi5GIycsIC8vIDQ6IFdlc3QgZHJvcCAxMC4uMTEsIEVhc3QgY2xpbWIgMjYuLjI3XG4gICAgJyMjIyMjIyMjIyMuLiMjIyMjIyMjIyMjIyMjLi4jIycsIC8vIDVcbiAgICAnIy5CLi5ULi5BLi4uLlQuLi5QRy4uQS4uQi5GLkEjJywgLy8gNjogTWlkOiBHYXRlIDIgKDE4KSwgU3RlcCBjb2wgMjYgLT4gY2xpbWIgbGVmdCB0byAyNSFcbiAgICAnIy4uLi4uLi5QLi4uLi4uLi5QRy4uLi4uLi4uLlAjJywgLy8gN1xuICAgICcjRkZGRkZGRkZGRkZGRi4uRkZGRkZGLi5GRkZGRiMnLCAvLyA4OiAyLXRpbGUgY2hhc20gMTQuLjE1ICYgY3J5cHQgY2xpbWItb3V0IDIyLi4yM1xuICAgICcjIyMjIyMjIyMjIyMjIy4uIyMjIyMjLi4jIyMjIyMnLCAvLyA5XG4gICAgJyMuVC4uQS4uQi4uUC4uLi4uVC4uQS5GLi5CLi5UIycsIC8vIDEwOiBMb3dlciBjcnlwdCBieXBhc3MhIFN0ZXAgY29sIDIyIC0+IGNsaW1iIGxlZnQgdG8gMjEhXG4gICAgJyMuLi4uLi4uLi4uUC4uLi4uLi4uLi4uLi4uLi5QIycsIC8vIDExXG4gICAgJyNGRkZGRkZGRkZGRkZGRkZGRkZGRkZGRkZGRkZGIycsIC8vIDEyOiBTb2xpZCBsb3dlciBjcnlwdCBmbG9vclxuICAgICcjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMnLCAvLyAxM1xuICBdLFxuICAzMCxcbik7XG5cbi8vID09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT1cbi8vIExFVkVMIDY6IFx1MDY3RVx1MDY0NFx1MjAwQ1x1MDY0N1x1MDYyN1x1MDZDQyBcdTA2NDRcdTA2MjdcdTA2MkNcdTA2NDhcdTA2MzFcdTA2MkZcdTA2Q0MgKDMyeDE0KSBcdTIwMTQgVGhlbWUgMSAoTmF2eSAmIEdvbGQgTWVhbmRlcikgXHUyMDE0IDMgR2F0ZXNcbi8vIEFyY2hlZCBicmlkZ2VzICYgc3VidGVycmFuZWFuIG1hemUgd2l0aCBmYWxzZSBiYWxjb255ICYgdW5kZXItYnJpZGdlIGxvb3AhXG4vLyBUb3AgKHJvdyA0KTogU3RhcnQgKDIpIC0+IEdhdGUgMSAoNSkgLT4gYXJjaGVkIHBpZXJzIChnYXBzIDEwLi4xMSwgMTUuLjE2KSAtPlxuLy8gICBkcm9wIDIyLi4yMyAob3IgZXhwbG9yZSBmYXItZWFzdCBkZWNveSBiYWxjb255IDI0Li4zMClcbi8vIE1pZCAocm93IDgpOiBHbyBMRUZUIHVuZGVyIGJyaWRnZSAtPiBHYXRlIDIgKDE1KSAtPiBkcm9wIHdlc3Qgc2hhZnQgNS4uNlxuLy8gICAob3IgZmFsbCB0aHJvdWdoIGJyaWRnZSBnYXBzIGRpcmVjdGx5IG9udG8gTWlkIGZsb29yIGFzIGEgcmlza3kgc2hvcnRjdXQhKVxuLy8gQm90dG9tIChyb3cgMTIpOiBHbyBSSUdIVCAtPiBHYXRlIDMgKDIyKSAtPiBFeGl0ICgzMCkhXG4vLyA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09XG5jb25zdCBMRVZFTF82X0xBWU9VVCA9IG5vcm1hbGl6ZUxheW91dChcbiAgW1xuICAgICcjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIycsIC8vIDBcbiAgICAnI0NDQ0NDQ0NDQ0NDQ0NDQ0NDQ0NDQ0NDQ0NDQ0NDQyMnLCAvLyAxXG4gICAgJyMuVC5QRy4uQS4uVC4uQi4uLkEuLlQuLkIuLkEuLlQjJywgLy8gMjogVG9wOiBHYXRlIDEgKDUpICsgZGVjb3kgZmFyLWVhc3QgYmFsY29ueVxuICAgICcjLi4uUEcuLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi5QIycsIC8vIDNcbiAgICAnI0ZGRkZGRkZGRi4uRkZGLi5GRkZGRi4uRkZGRkZGRiMnLCAvLyA0OiBCcmlkZ2UgZ2FwcyAxMC4uMTEsIDE1Li4xNjsgZHJvcCBzaGFmdCAyMi4uMjNcbiAgICAnIyMjIyMjIyMjIy4uIyMjLi4jIyMjIy4uIyMjIyMjIyMnLCAvLyA1XG4gICAgJyMuQS5CLi4uVC4uLi4uUEcuLkIuLkEuLlQuRi4uQi4jJywgLy8gNjogTWlkOiBHYXRlIDIgKDE1KSwgc3RlcCBjb2wgMjYgKGRlY295cylcbiAgICAnIy4uLi4uLi4uLi4uLi5QRy4uLi4uLi4uLi4uLi4uLiMnLCAvLyA3XG4gICAgJyNGRkZGLi5GRkZGRkZGRkZGRkZGRkZGRkZGRkZGRkYjJywgLy8gODogV2VzdCBkcm9wIHNoYWZ0IGF0IDUuLjZcbiAgICAnIyMjIyMuLiMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMnLCAvLyA5XG4gICAgJyMuVC4uLi5CLi5BLi5ULi5CLi5BLlBHLi5ULkEuUEUjJywgLy8gMTA6IEJvdHRvbTogR2F0ZSAzICgyMiksIEV4aXQgKDMwKVxuICAgICcjLi4uLi4uLi4uLi4uLi4uLi4uLi5QRy4uLi4uLlBFIycsIC8vIDExXG4gICAgJyNGRkZGRkZGRkZGRkZGRkZGRkZGRkZGRkZGRkZGRkYjJywgLy8gMTI6IFNvbGlkIGJvdHRvbSBmbG9vclxuICAgICcjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIycsIC8vIDEzXG4gIF0sXG4gIDMyLFxuKTtcblxuLy8gPT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PVxuLy8gTEVWRUwgNzogXHUwNjJBXHUwNjI3XHUwNjQ0XHUwNjI3XHUwNjMxIFx1MDYyMlx1MDZDQ1x1MDY0Nlx1MDY0NyBcdTA2NDggXHUwNjMzXHUwNjI3XHUwNkNDXHUwNjQ3ICgzMngxNSkgXHUyMDE0IFRoZW1lIDIgKEJsYWNrICYgR29sZCBBcmFiZXNxdWUpIFx1MjAxNCA0IEdhdGVzXG4vLyBUd2luLXdpbmcgMy10aWVyIG1pcnJvciBtYXplOlxuLy8gVG9wLWxlZnQgLT4gR2F0ZSAxICg2KSAtPiB3YWxsICgxMykgLT4gZHJvcCAxMC4uMTEgLT4gTWlkIGZsb29yIC0+IEdhdGUgMiAoMTQpIC0+XG4vLyB3YWxsICgyMikgLT4gZHJvcCAxOS4uMjAgLT4gQm90dG9tIGZsb29yIC0+IGdvIFJJR0hUIC0+IEdhdGUgMyAoMjMpIC0+IGNsaW1iXG4vLyBmYXItcmlnaHQgemlnLXphZyBzaGFmdCAoMjcuLjI4KSB1cCB0byBUb3AtcmlnaHQgLT4gZ28gTEVGVCAtPiBHYXRlIDQgKDI0KSAtPiBFeGl0ICgxNikhXG4vLyA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09XG5jb25zdCBMRVZFTF83X0xBWU9VVCA9IG5vcm1hbGl6ZUxheW91dChcbiAgW1xuICAgICcjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIycsIC8vIDBcbiAgICAnI0NDQ0NDQ0NDQ0NDQ0NDQ0NDQ0NDQ0NDQ0NDQ0NDQyMnLCAvLyAxXG4gICAgJyMuQVQuUEcuLkIuLkEjQS5FLlAuLlQuUEcuLkIuQVQjJywgLy8gMjogVG9wOiBHYXRlIDEgKDYpLCB3YWxsICgxMyksIEV4aXQgKDE2KSwgR2F0ZSA0ICgyNClcbiAgICAnIy4uLi5QRy4uLi4uLiMuLkUuUC4uLi5QRy4uLi4uLiMnLCAvLyAzXG4gICAgJyNGRkZGRkZGRkYuLkYjRkZGRkZGRkZGRkZGRi4uRkYjJywgLy8gNDogV2VzdCBkcm9wIDEwLi4xMSwgRmFyLWVhc3QgY2xpbWIgMjcuLjI4XG4gICAgJyMjIyMjIyMjIyMuLiMjIyMjIyMjIyMjIyMjIy4uIyMjJywgLy8gNVxuICAgICcjLkIuVC4uLkEuLi4uUEcuLkEuLlQuI0EuQi5GLi5BIycsIC8vIDY6IE1pZDogR2F0ZSAyICgxNCksIHdhbGwgKDIyKSwgc3RlcCBjb2wgMjcgLT4gY2xpbWIgbGVmdCB0byAyNiAocm93IDQpIVxuICAgICcjLi4uLi4uLi4uLi4uUEcuLi4uLi4uIy4uLi4uLi5QIycsIC8vIDdcbiAgICAnI0ZGRkZGRkZGRkZGRkZGRkZGRi4uRiNGRkZGLkZGRiMnLCAvLyA4OiBNaWQgZHJvcCAxOS4uMjA7IGVhc3Qgc2hhZnQgb3BlbiBhdCAyNywgc3RlcCBsZWRnZSBhdCAyOCFcbiAgICAnIyMjIyMjIyMjIyMjIyMjIyMjIy4uIyMjIyMjLi4jIyMnLCAvLyA5XG4gICAgJyMuQS5ULi5CLi5QLi4uLlQuLi4uQi5QRy4uQUYuLkIjJywgLy8gMTA6IEJvdHRvbTogR2F0ZSAzICgyMyksIHN0ZXAgY29sIDI3IC0+IGNsaW1iIHJpZ2h0IHRvIDI4IChyb3cgOCkhXG4gICAgJyMuLi4uLi4uLi5QLi4uLi4uLi4uLi5QRy4uLi4uLi4jJywgLy8gMTFcbiAgICAnI0ZGRkZGRkZGRkZGRkZGRkZGRkZGRkZGRkZGRkZGRiMnLCAvLyAxMjogU29saWQgYm90dG9tIGZsb29yXG4gICAgJyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjJywgLy8gMTNcbiAgICAnIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMnLCAvLyAxNFxuICBdLFxuICAzMixcbik7XG5cbi8vID09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT1cbi8vIExFVkVMIDg6IFx1MDYyRlx1MDY5OCBcdTA2MjdcdTA2MzFcdTA2QUYgXHUwNjMyXHUwNjQ1XHUwNjMxXHUwNjJGICgzNHgxNSkgXHUyMDE0IFRoZW1lIDMgKEVtZXJhbGQgJiBHb2xkIE1vc3F1ZSkgXHUyMDE0IDQgR2F0ZXNcbi8vIDMtc3RvcnkgYW5jaWVudCBjaXRhZGVsIGxhYnlyaW50aCB3aXRoIGlzb2xhdGVkIE1pZC1sZWZ0IHNhbmN0dW0hXG4vLyBCb3R0b20tbGVmdCAtPiBHYXRlIDEgKDcpIC0+IGNsaW1iIG1pZC1lYXN0IHNoYWZ0ICgxNi4uMTcpIChvciBleHBsb3JlIGVhc3QgZGVhZC1lbmQhKSAtPlxuLy8gTWlkLXJpZ2h0IC0+IEdhdGUgMiAoMjIpIC0+IGNsaW1iIGZhci1lYXN0IHNoYWZ0ICgyOS4uMzApIC0+IFRvcCBmbG9vciBnbyBMRUZUIC0+XG4vLyBHYXRlIDMgKDIwKSAtPiBkcm9wIGNlbnRyYWwtd2VzdCBzaGFmdCAoMTAuLjExKSAtPiBpc29sYXRlZCBNaWQtbGVmdCBzYW5jdHVtICh3YWxsIDEzISkgLT5cbi8vIGdvIExFRlQgLT4gR2F0ZSA0ICg3KSAtPiBFeGl0ICgyKSFcbi8vID09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT1cbmNvbnN0IExFVkVMXzhfTEFZT1VUID0gbm9ybWFsaXplTGF5b3V0KFxuICBbXG4gICAgJyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMnLCAvLyAwXG4gICAgJyNDQ0NDQ0NDQ0NDQ0NDQ0NDQ0NDQ0NDQ0NDQ0NDQ0NDQyMnLCAvLyAxXG4gICAgJyMuQS5ULi5CLi5ULi5BLi5CLi5QRy4uQS4uVC4uQi4uQSMnLCAvLyAyOiBUb3A6IEdhdGUgMyAoMjApXG4gICAgJyMuLi4uLi4uLi4uLi4uLi4uLi5QRy4uLi4uLi4uLi4uUCMnLCAvLyAzXG4gICAgJyNGRkZGRkZGRkYuLkZGRkZGRkZGRkZGRkZGRkZGLi5GRiMnLCAvLyA0OiBXZXN0IGRyb3AgMTAuLjExLCBFYXN0IGNsaW1iIDI5Li4zMFxuICAgICcjIyMjIyMjIyMjLi4jIyMjIyMjIyMjIyMjIyMjIy4uIyMjJywgLy8gNVxuICAgICcjLkUuUC5QRy4uVC4uIy4uQS4uVC5QRy4uQS5CLkYuLkEjJywgLy8gNjogTWlkLWxlZnQ6IEV4aXQgKDIpLCBHYXRlIDQgKDcpLCB3YWxsICgxMykgfCBNaWQtcmlnaHQ6IEdhdGUgMiAoMjIpLCBzdGVwIGNvbCAyOSFcbiAgICAnIy5FLlAuUEcuLi4uLiMuLi4uLi4uUEcuLi4uLi4uLi5QIycsIC8vIDdcbiAgICAnI0ZGRkZGRkZGRkZGRiNGRi4uRkZGRkZGRkZGRkZGRkZGIycsIC8vIDg6IE1pZC1lYXN0IGNsaW1iIG9wZW5pbmcgMTYuLjE3XG4gICAgJyMjIyMjIyMjIyMjIyMjIyMuLiMjIyMjIyMjIyMjIyMjIyMnLCAvLyA5XG4gICAgJyMuVC5BLlBHLi5CLi5BLi5GLi5ULi5BLi5CLi5ULi5BLiMnLCAvLyAxMDogQm90dG9tOiBHYXRlIDEgKDcpLCBzdGVwIGNvbCAxNiArIGVhc3QgZGVhZC1lbmQgKDE5Li4zMilcbiAgICAnIy4uLi4uUEcuLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uIycsIC8vIDExXG4gICAgJyNGRkZGRkZGRkZGRkZGRkZGRkZGRkZGRkZGRkZGRkZGRiMnLCAvLyAxMjogU29saWQgYm90dG9tIGZsb29yXG4gICAgJyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMnLCAvLyAxM1xuICAgICcjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjJywgLy8gMTRcbiAgXSxcbiAgMzQsXG4pO1xuXG4vLyA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09XG4vLyBMRVZFTCA5OiBcdTA2NDdcdTA2MzJcdTA2MjdcdTA2MzFcdTA2MkFcdTA2NDhcdTA2Q0MgXHUwNjMzXHUwNjQ0XHUwNjM3XHUwNjI3XHUwNjQ2ICgzNngxOCkgXHUyMDE0IFRoZW1lIDQgKEJsYWNrICYgR29sZCBIZXhhZ29uYWwgTGF0dGljZSkgXHUyMDE0IDQgR2F0ZXNcbi8vIFN1bHRhbidzIDQtdGllciBncmFuZCBnZW9tZXRyaWMgbGFieXJpbnRoIVxuLy8gRmxvb3IgMSAocm93IDQpOiBzdGFydCAtPiBHYXRlIDEgKDYpIC0+IHdhbGwgKDEzKSAtPiBkcm9wIDEwLi4xMVxuLy8gRmxvb3IgMiAocm93IDgpOiBnbyBSSUdIVCAtPiBHYXRlIDIgKDE2KSAtPiB3YWxsICgyMykgLT4gZHJvcCAyMC4uMjFcbi8vIEZsb29yIDMgKHJvdyAxMik6IGdvIExFRlQgLT4gZHJvcCAxMS4uMTIgKG9yIGV4cGxvcmUgd2VzdCBkZWFkLWVuZCAxLi45ISlcbi8vIEZsb29yIDQgKHJvdyAxNik6IGdvIFJJR0hUIGFjcm9zcyBkZWVwIHZhdWx0IC0+IEdhdGUgMyAoMjEpIC0+IGNsaW1iIGZhci1yaWdodFxuLy8gICB0YWxsIHppZy16YWcgc2hhZnQgKDMxLi4zMikgdXAgdG8gRmxvb3IgMSBlYXN0IC0+IGdvIExFRlQgLT4gR2F0ZSA0ICgyNSkgLT4gRXhpdCAoMTYpIVxuLy8gPT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PVxuY29uc3QgTEVWRUxfOV9MQVlPVVQgPSBub3JtYWxpemVMYXlvdXQoXG4gIFtcbiAgICAnIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjJywgLy8gMFxuICAgICcjQ0NDQ0NDQ0NDQ0NDQ0NDQ0NDQ0NDQ0NDQ0NDQ0NDQ0NDQyMnLCAvLyAxXG4gICAgJyMuQVQuUEcuLkIuLkEjQS5FLlAuLlQuLlBHLi5CLi5BLi5UIycsIC8vIDI6IEYxOiBHYXRlIDEgKDYpLCB3YWxsICgxMyksIEV4aXQgKDE2KSwgR2F0ZSA0ICgyNSlcbiAgICAnIy4uLi5QRy4uLi4uLiMuLkUuUC4uLi4uUEcuLi4uLi4uLlAjJywgLy8gM1xuICAgICcjRkZGRkZGRkZGLi5GI0ZGRkZGRkZGRkZGRkZGRkZGLi5GRiMnLCAvLyA0OiBEcm9wIDEwLi4xMSwgRmFyLWVhc3QgY2xpbWIgMzEuLjMyXG4gICAgJyMjIyMjIyMjIyMuLiMjIyMjIyMjIyMjIyMjIyMjIyMuLiMjIycsIC8vIDVcbiAgICAnIy5CLlQuLkEuLi4uVC4uUEcuLkIuLkEjQS5CLlQuLkYuLkEjJywgLy8gNjogRjI6IEdhdGUgMiAoMTYpLCB3YWxsICgyMyksIHN0ZXAgY29sIDMxIC0+IGNsaW1iIGxlZnQgdG8gMzAgKHJvdyA0KSFcbiAgICAnIy4uLi4uLi4uLi4uLi4uUEcuLi4uLi4jLi4uLi4uLi4uLlAjJywgLy8gN1xuICAgICcjRkZGRkZGRkZGRkZGRkZGRkZGRi4uRiNGRkZGRkZGLkZGRiMnLCAvLyA4OiBEcm9wIDIwLi4yMTsgRWFzdCBzaGFmdCBvcGVuIDMxLCBzdGVwIGxlZGdlIDMyIVxuICAgICcjIyMjIyMjIyMjIyMjIyMjIyMjIy4uIyMjIyMjIyMjLi4jIyMnLCAvLyA5XG4gICAgJyMuVC4uQS4uQi4uLi5ULi5BLi5CLi4uQS4uVC4uQi5GLi5BIycsIC8vIDEwOiBGMzogV2luZGluZyBnYWxsZXJ5LCBzdGVwIGNvbCAzMSAtPiBjbGltYiByaWdodCB0byAzMiAocm93IDgpIVxuICAgICcjLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uUCMnLCAvLyAxMVxuICAgICcjRkZGRkZGRkZGRi4uRkZGRkZGRkZGRkZGRkZGRkZGLkZGRiMnLCAvLyAxMjogRHJvcCAxMS4uMTI7IEVhc3Qgc2hhZnQgb3BlbiAzMSwgc3RlcCBsZWRnZSAzMiFcbiAgICAnIyMjIyMjIyMjIyMuLiMjIyMjIyMjIyMjIyMjIyMjIy4uIyMjJywgLy8gMTNcbiAgICAnIy5BLkIuLlQuLi4uLi5BLi5ULi5QRy4uQi4uQS4uVEYuLkIjJywgLy8gMTQ6IEY0OiBHYXRlIDMgKDIxKSwgc3RlcCBjb2wgMzEgLT4gY2xpbWIgcmlnaHQgdG8gMzIgKHJvdyAxMikhXG4gICAgJyMuLi4uLi4uLi4uLi4uLi4uLi4uUEcuLi4uLi4uLi4uLi5QIycsIC8vIDE1XG4gICAgJyNGRkZGRkZGRkZGRkZGRkZGRkZGRkZGRkZGRkZGRkZGRkZGIycsIC8vIDE2OiBTb2xpZCBkZWVwIHZhdWx0IGZsb29yXG4gICAgJyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIycsIC8vIDE3XG4gIF0sXG4gIDM2LFxuKTtcblxuLy8gPT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PVxuLy8gTEVWRUwgMTA6IFx1MDYyQVx1MDYyN1x1MDY0NFx1MDYyN1x1MDYzMSBcdTA2MkFcdTA2MjdcdTA2MkMgXHUwNjQ4IFx1MDYyQVx1MDYyRVx1MDYyQSAoMzh4MTgpIFx1MjAxNCBUaGVtZSA1IChXYXJtIEJyb3duICYgR29sZCBGbG9yYWwpIFx1MjAxNCA1IEdhdGVzIVxuLy8gRmluYWwgNC10aWVyIHBhbGFjZSBsYWJ5cmludGggd2l0aCA1IHJveWFsIGdhdGVzICYgZ3JhbmQgemlnLXphZyB0b3dlciBjbGltYiFcbi8vIEZsb29yIDEgKHJvdyA0KTogc3RhcnQgLT4gR2F0ZSAxICg1KSAtPiB3YWxsICgxMykgLT4gZHJvcCAxMC4uMTFcbi8vIEZsb29yIDIgKHJvdyA4KTogZ28gUklHSFQgLT4gR2F0ZSAyICgxNikgLT4gd2FsbCAoMjQpIC0+IGRyb3AgMjEuLjIyXG4vLyBGbG9vciAzIChyb3cgMTIpOiBnbyBMRUZUIC0+IEdhdGUgMyAoMTIpIC0+IGRyb3AgNS4uNlxuLy8gRmxvb3IgNCAocm93IDE2KTogZ28gUklHSFQgYWNyb3NzIGdyYW5kIHJveWFsIGNyeXB0IC0+IEdhdGUgNCAoMTgpIC0+IGNsaW1iXG4vLyAgIGZhci1yaWdodCBncmFuZCB6aWctemFnIHNoYWZ0ICgzMy4uMzQpIHVwIHRvIEZsb29yIDEgZWFzdCAtPiBnbyBMRUZUIC0+IEdhdGUgNSAoMjYpIC0+IEV4aXQgKDE2KSFcbi8vID09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT1cbmNvbnN0IExFVkVMXzEwX0xBWU9VVCA9IG5vcm1hbGl6ZUxheW91dChcbiAgW1xuICAgICcjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIycsIC8vIDBcbiAgICAnI0NDQ0NDQ0NDQ0NDQ0NDQ0NDQ0NDQ0NDQ0NDQ0NDQ0NDQ0NDQyMnLCAvLyAxXG4gICAgJyMuVC5QRy4uQS5CLkEjQS5FLlAuLlQuLi5QRy4uQi4uQS4uVC4jJywgLy8gMjogRjE6IEdhdGUgMSAoNSksIHdhbGwgKDEzKSwgRXhpdCAoMTYpLCBHYXRlIDUgKDI2KVxuICAgICcjLi4uUEcuLi4uLi4uIy4uRS5QLi4uLi4uUEcuLi4uLi4uLi5QIycsIC8vIDNcbiAgICAnI0ZGRkZGRkZGRi4uRiNGRkZGRkZGRkZGRkZGRkZGRkZGLi5GRiMnLCAvLyA0OiBEcm9wIDEwLi4xMSwgR3JhbmQgZWFzdCBjbGltYiAzMy4uMzRcbiAgICAnIyMjIyMjIyMjIy4uIyMjIyMjIyMjIyMjIyMjIyMjIyMjLi4jIyMnLCAvLyA1XG4gICAgJyMuQS5CLi5ULi4uLkEuLlBHLi5CLi5BLiNBLkIuLlQuLkYuLkEjJywgLy8gNjogRjI6IEdhdGUgMiAoMTYpLCB3YWxsICgyNCksIHN0ZXAgY29sIDMzIC0+IGNsaW1iIGxlZnQgdG8gMzIgKHJvdyA0KSFcbiAgICAnIy4uLi4uLi4uLi4uLi4uUEcuLi4uLi4uIy4uLi4uLi4uLi4uUCMnLCAvLyA3XG4gICAgJyNGRkZGRkZGRkZGRkZGRkZGRkZGRi4uRiNGRkZGRkZGRi5GRkYjJywgLy8gODogRHJvcCAyMS4uMjI7IEVhc3Qgc2hhZnQgb3BlbiAzMywgc3RlcCBsZWRnZSAzNCFcbiAgICAnIyMjIyMjIyMjIyMjIyMjIyMjIyMjLi4jIyMjIyMjIyMjLi4jIyMnLCAvLyA5XG4gICAgJyMuQi4uVC4uLkEuUEcuLlQuLkIuLkEuLi5ULi5BLi5CLkYuLkEjJywgLy8gMTA6IEYzOiBHYXRlIDMgKDEyKSwgc3RlcCBjb2wgMzMgLT4gY2xpbWIgcmlnaHQgdG8gMzQgKHJvdyA4KSFcbiAgICAnIy4uLi4uLi4uLi5QRy4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uUCMnLCAvLyAxMVxuICAgICcjRkZGRi4uRkZGRkZGRkZGRkZGRkZGRkZGRkZGRkZGRkYuRkZGIycsIC8vIDEyOiBXZXN0IGRyb3AgNS4uNjsgRWFzdCBzaGFmdCBvcGVuIDMzLCBzdGVwIGxlZGdlIDM0IVxuICAgICcjIyMjIy4uIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMuLiMjIycsIC8vIDEzXG4gICAgJyMuVC4uLi5CLi5BLi5ULi4uUEcuLkIuLkEuLlQuLkEuLkYuLkIjJywgLy8gMTQ6IEY0OiBHYXRlIDQgKDE4KSwgc3RlcCBjb2wgMzMgLT4gY2xpbWIgcmlnaHQgdG8gMzQgKHJvdyAxMikhXG4gICAgJyMuLi4uLi4uLi4uLi4uLi4uUEcuLi4uLi4uLi4uLi4uLi4uLlAjJywgLy8gMTVcbiAgICAnI0ZGRkZGRkZGRkZGRkZGRkZGRkZGRkZGRkZGRkZGRkZGRkZGRiMnLCAvLyAxNjogU29saWQgcm95YWwgY3J5cHQgZmxvb3JcbiAgICAnIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMnLCAvLyAxN1xuICBdLFxuICAzOCxcbik7XG5cbmV4cG9ydCBjb25zdCBIRVJPX1NQQVdOX0NPTCA9IDI7XG5leHBvcnQgY29uc3QgSEVST19TUEFXTl9GTE9PUl9ST1cgPSA0O1xuXG5leHBvcnQgY29uc3QgTEVWRUxTOiByZWFkb25seSBMZXZlbERlZmluaXRpb25bXSA9IFtcbiAge1xuICAgIGlkOiAxLFxuICAgIG5hbWVGYTogJ1x1MDYyQVx1MDYyN1x1MDY0NFx1MDYyN1x1MDYzMSBcdTA2NDRcdTA2MjdcdTA2MkNcdTA2NDhcdTA2MzFcdTA2MkYnLFxuICAgIHN1YnRpdGxlRmE6ICdcdTA2NDdcdTA2MzJcdTA2MjdcdTA2MzFcdTA2MkFcdTA2NDhcdTA2Q0MgXHUwNjg2XHUwNjMxXHUwNjJFXHUwNjM0XHUwNkNDIFx1MDYyRlx1MDY0OFx1MDYzN1x1MDYyOFx1MDY0Mlx1MDY0NyBcdTA2MjhcdTA2MjcgXHUwNjQ2XHUwNjQyXHUwNjM0IFx1MDY0N1x1MDY0Nlx1MDYyRlx1MDYzM1x1MDZDQyBcdTA2NDRcdTA2MjdcdTA2MkNcdTA2NDhcdTA2MzFcdTA2MkZcdTA2Q0MnLFxuICAgIHRoZW1lSWQ6IDEsXG4gICAgdGhlbWVCZ0hleDogJyMwODEwMjQnLFxuICAgIHRoZW1lUmltQ29sb3I6IDB4ZmZlZWI5LFxuICAgIGNvbHM6IDI0LFxuICAgIHJvd3M6IDExLFxuICAgIGxheW91dDogTEVWRUxfMV9MQVlPVVQsXG4gICAgc3Bhd25Db2w6IDIsXG4gICAgc3Bhd25GbG9vclJvdzogNCxcbiAgICBleGl0Q29sOiAyMixcbiAgICBleGl0VG9wUm93OiAyLFxuICAgIGV4aXRGbG9vclJvdzogNCxcbiAgICBwaXRSZXNwYXduUm93OiBudWxsLFxuICAgIGd1YXJkSHA6IDMsXG4gICAgY2hlY2twb2ludHM6IFtcbiAgICAgIHsgbWluQ29sOiAwLCBjb2w6IDIsIGZsb29yUm93OiA0IH0sXG4gICAgICB7IG1pbkNvbDogOSwgY29sOiA5LCBmbG9vclJvdzogOCB9LFxuICAgIF0sXG4gICAgZ2F0ZXM6IFtcbiAgICAgIHsgaWQ6IDEsIGNvbDogNiwgdG9wUm93OiAyLCBib3R0b21Sb3c6IDMsIGZsb29yUm93OiA0LCBwbGF0ZUNvbDogbnVsbCwgZ3VhcmRTcGF3bkNvbDogOC41LCBndWFyZFN0b3BDb2w6IDcuNCwgZ3VhcmRFeGl0Q29sOiA4LjggfSxcbiAgICAgIHsgaWQ6IDIsIGNvbDogMTUsIHRvcFJvdzogNiwgYm90dG9tUm93OiA3LCBmbG9vclJvdzogOCwgcGxhdGVDb2w6IDE0LCBndWFyZFNwYXduQ29sOiAxOC4yLCBndWFyZFN0b3BDb2w6IDE2LjUsIGd1YXJkRXhpdENvbDogMTkuMCB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogMixcbiAgICBuYW1lRmE6ICdcdTA2MkZcdTA2NDdcdTA2NDRcdTA2Q0NcdTA2MzIgXHUwNjM0XHUwNjI4XHUyMDBDXHUwNjM3XHUwNjQ0XHUwNjI3XHUwNkNDXHUwNkNDJyxcbiAgICBzdWJ0aXRsZUZhOiAnXHUwNjQ3XHUwNjMyXHUwNjI3XHUwNjMxXHUwNjJBXHUwNjQ4XHUwNkNDIFx1MDYyN1x1MDYzM1x1MDY0NFx1MDZDQ1x1MDY0NVx1MDZDQyBcdTA2RjMgXHUwNjM3XHUwNjI4XHUwNjQyXHUwNjQ3IFx1MDYyOFx1MDYyNyBcdTA2MjhcdTA2NDZcdTIwMENcdTA2MjhcdTA2MzNcdTA2MkFcdTIwMENcdTA2NDdcdTA2MjcgXHUwNjQ4IFx1MDYzNVx1MDYzOVx1MDY0OFx1MDYyRiBcdTA2MzRcdTA2MzFcdTA2NDJcdTA2Q0MnLFxuICAgIHRoZW1lSWQ6IDIsXG4gICAgdGhlbWVCZ0hleDogJyMwYjA5MDgnLFxuICAgIHRoZW1lUmltQ29sb3I6IDB4ZmZlODhhLFxuICAgIGNvbHM6IDI2LFxuICAgIHJvd3M6IDE0LFxuICAgIGxheW91dDogTEVWRUxfMl9MQVlPVVQsXG4gICAgc3Bhd25Db2w6IDIsXG4gICAgc3Bhd25GbG9vclJvdzogNCxcbiAgICBleGl0Q29sOiAxNixcbiAgICBleGl0VG9wUm93OiAyLFxuICAgIGV4aXRGbG9vclJvdzogNCxcbiAgICBwaXRSZXNwYXduUm93OiBudWxsLFxuICAgIGd1YXJkSHA6IDMsXG4gICAgY2hlY2twb2ludHM6IFtcbiAgICAgIHsgbWluQ29sOiAwLCBjb2w6IDIsIGZsb29yUm93OiA0IH0sXG4gICAgICB7IG1pbkNvbDogMTAsIGNvbDogMTAsIGZsb29yUm93OiA4IH0sXG4gICAgICB7IG1pbkNvbDogMTYsIGNvbDogMTYsIGZsb29yUm93OiAxMiB9LFxuICAgIF0sXG4gICAgZ2F0ZXM6IFtcbiAgICAgIHsgaWQ6IDEsIGNvbDogNiwgdG9wUm93OiAyLCBib3R0b21Sb3c6IDMsIGZsb29yUm93OiA0LCBwbGF0ZUNvbDogbnVsbCwgZ3VhcmRTcGF3bkNvbDogOC42LCBndWFyZFN0b3BDb2w6IDcuNCwgZ3VhcmRFeGl0Q29sOiA5LjAgfSxcbiAgICAgIHsgaWQ6IDIsIGNvbDogMTUsIHRvcFJvdzogMTAsIGJvdHRvbVJvdzogMTEsIGZsb29yUm93OiAxMiwgcGxhdGVDb2w6IDE0LCBndWFyZFNwYXduQ29sOiAxOC44LCBndWFyZFN0b3BDb2w6IDE2LjgsIGd1YXJkRXhpdENvbDogMTkuNiB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogMyxcbiAgICBuYW1lRmE6ICdcdTA2MjhcdTA2MjdcdTA2M0EgXHUwNjMyXHUwNjQ1XHUwNjMxXHUwNjJGJyxcbiAgICBzdWJ0aXRsZUZhOiAnXHUwNjQ3XHUwNjMyXHUwNjI3XHUwNjMxXHUwNjJBXHUwNjQ4XHUwNkNDIFx1MDYzMlx1MDY0NVx1MDYzMVx1MDYyRlx1MDZDQ1x1MDY0NiBcdTA2RjMgXHUwNjM3XHUwNjI4XHUwNjQyXHUwNjQ3IFx1MDYyOFx1MDYyNyBcdTA2NDVcdTA2MzNcdTA2Q0NcdTA2MzEgXHUwNjQ1XHUwNjI3XHUwNjMxXHUwNjdFXHUwNkNDXHUwNjg2IFx1MDY0OCBcdTA2RjMgXHUwNjJGXHUwNjMxXHUwNjQ4XHUwNjI3XHUwNjMyXHUwNjQ3JyxcbiAgICB0aGVtZUlkOiAzLFxuICAgIHRoZW1lQmdIZXg6ICcjMDUxYTEzJyxcbiAgICB0aGVtZVJpbUNvbG9yOiAweGZmZWM5YyxcbiAgICBjb2xzOiAyOCxcbiAgICByb3dzOiAxNCxcbiAgICBsYXlvdXQ6IExFVkVMXzNfTEFZT1VULFxuICAgIHNwYXduQ29sOiAyLFxuICAgIHNwYXduRmxvb3JSb3c6IDQsXG4gICAgZXhpdENvbDogMixcbiAgICBleGl0VG9wUm93OiAxMCxcbiAgICBleGl0Rmxvb3JSb3c6IDEyLFxuICAgIHBpdFJlc3Bhd25Sb3c6IG51bGwsXG4gICAgZ3VhcmRIcDogMyxcbiAgICBjaGVja3BvaW50czogW1xuICAgICAgeyBtaW5Db2w6IDAsIGNvbDogMiwgZmxvb3JSb3c6IDQgfSxcbiAgICAgIHsgbWluQ29sOiAxMSwgY29sOiAxMSwgZmxvb3JSb3c6IDggfSxcbiAgICAgIHsgbWluQ29sOiAxOCwgY29sOiAyMiwgZmxvb3JSb3c6IDEyIH0sXG4gICAgXSxcbiAgICBnYXRlczogW1xuICAgICAgeyBpZDogMSwgY29sOiA3LCB0b3BSb3c6IDIsIGJvdHRvbVJvdzogMywgZmxvb3JSb3c6IDQsIHBsYXRlQ29sOiBudWxsLCBndWFyZFNwYXduQ29sOiA5LjgsIGd1YXJkU3RvcENvbDogOC40LCBndWFyZEV4aXRDb2w6IDEwLjMgfSxcbiAgICAgIHsgaWQ6IDIsIGNvbDogMTgsIHRvcFJvdzogNiwgYm90dG9tUm93OiA3LCBmbG9vclJvdzogOCwgcGxhdGVDb2w6IDE3LCBndWFyZFNwYXduQ29sOiAyMS40LCBndWFyZFN0b3BDb2w6IDE5LjYsIGd1YXJkRXhpdENvbDogMjIuMCB9LFxuICAgICAgeyBpZDogMywgY29sOiAxMCwgdG9wUm93OiAxMCwgYm90dG9tUm93OiAxMSwgZmxvb3JSb3c6IDEyLCBwbGF0ZUNvbDogMTEsIGd1YXJkU3Bhd25Db2w6IDYuNSwgZ3VhcmRTdG9wQ29sOiA4LjUsIGd1YXJkRXhpdENvbDogNS41IH0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIGlkOiA0LFxuICAgIG5hbWVGYTogJ1x1MDYyOFx1MDYzMVx1MDYyQyBcdTA2MzRcdTA2MzRcdTIwMENcdTA2MzZcdTA2NDRcdTA2MzlcdTA2Q0MnLFxuICAgIHN1YnRpdGxlRmE6ICdcdTA2MzVcdTA2MzlcdTA2NDhcdTA2MkYgXHUwNjMyXHUwNkNDXHUwNkFGXHUwNjMyXHUwNjI3XHUwNkFGXHUwNkNDIFx1MDYyN1x1MDYzMiBcdTA2RjMgXHUwNjM3XHUwNjI4XHUwNjQyXHUwNjQ3IFx1MDYyOFx1MDYyNyBcdTA2MzRcdTA2MjhcdTA2QTlcdTA2NDdcdTA2NTQgXHUwNjM3XHUwNjQ0XHUwNjI3XHUwNkNDXHUwNkNDIFx1MDY0OCBcdTA2QUZcdTA2MzFcdTA2NDFcdTA2MkFcdTA2NDYgXHUwNjQ0XHUwNjI4XHUwNjQ3JyxcbiAgICB0aGVtZUlkOiA0LFxuICAgIHRoZW1lQmdIZXg6ICcjMGQwYzBiJyxcbiAgICB0aGVtZVJpbUNvbG9yOiAweGZmZTg5OCxcbiAgICBjb2xzOiAyOCxcbiAgICByb3dzOiAxNCxcbiAgICBsYXlvdXQ6IExFVkVMXzRfTEFZT1VULFxuICAgIHNwYXduQ29sOiAyLFxuICAgIHNwYXduRmxvb3JSb3c6IDEyLFxuICAgIGV4aXRDb2w6IDI2LFxuICAgIGV4aXRUb3BSb3c6IDIsXG4gICAgZXhpdEZsb29yUm93OiA0LFxuICAgIHBpdFJlc3Bhd25Sb3c6IG51bGwsXG4gICAgZ3VhcmRIcDogNCxcbiAgICBjaGVja3BvaW50czogW1xuICAgICAgeyBtaW5Db2w6IDAsIGNvbDogMiwgZmxvb3JSb3c6IDEyIH0sXG4gICAgICB7IG1pbkNvbDogMTAsIGNvbDogMTgsIGZsb29yUm93OiA4IH0sXG4gICAgICB7IG1pbkNvbDogNiwgY29sOiA2LCBmbG9vclJvdzogNCB9LFxuICAgIF0sXG4gICAgZ2F0ZXM6IFtcbiAgICAgIHsgaWQ6IDEsIGNvbDogOCwgdG9wUm93OiAxMCwgYm90dG9tUm93OiAxMSwgZmxvb3JSb3c6IDEyLCBwbGF0ZUNvbDogbnVsbCwgZ3VhcmRTcGF3bkNvbDogMTEuNCwgZ3VhcmRTdG9wQ29sOiA5LjUsIGd1YXJkRXhpdENvbDogMTIuMiB9LFxuICAgICAgeyBpZDogMiwgY29sOiAxMiwgdG9wUm93OiA2LCBib3R0b21Sb3c6IDcsIGZsb29yUm93OiA4LCBwbGF0ZUNvbDogMTMsIGd1YXJkU3Bhd25Db2w6IDguNCwgZ3VhcmRTdG9wQ29sOiAxMC40LCBndWFyZEV4aXRDb2w6IDcuNCB9LFxuICAgICAgeyBpZDogMywgY29sOiAxNiwgdG9wUm93OiAyLCBib3R0b21Sb3c6IDMsIGZsb29yUm93OiA0LCBwbGF0ZUNvbDogMTUsIGd1YXJkU3Bhd25Db2w6IDE5LjgsIGd1YXJkU3RvcENvbDogMTcuNiwgZ3VhcmRFeGl0Q29sOiAyMS4wIH0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIGlkOiA1LFxuICAgIG5hbWVGYTogJ1x1MDYzNFx1MDYyOFx1MDYzM1x1MDYyQVx1MDYyN1x1MDY0NiBcdTA2MzlcdTA2NDJcdTA2Q0NcdTA2NDInLFxuICAgIHN1YnRpdGxlRmE6ICdcdTA2NDdcdTA2MzJcdTA2MjdcdTA2MzFcdTA2MkFcdTA2NDhcdTA2Q0MgXHUwNjM0XHUwNjI3XHUwNjJFXHUwNjQ3XHUyMDBDXHUwNjJGXHUwNjI3XHUwNjMxIFx1MDZBRlx1MDY0NFx1MjAwQ1x1MDY0OFx1MDYyOFx1MDY0OFx1MDYyQVx1MDY0NyBcdTA2MjhcdTA2MjcgXHUwNjMzXHUwNjMxXHUwNjJGXHUwNjI3XHUwNjI4IFx1MDYzMlx1MDZDQ1x1MDYzMVx1MDYzMlx1MDY0NVx1MDZDQ1x1MDY0Nlx1MDZDQyBcdTA2NDggXHUwNjQ1XHUwNjMzXHUwNkNDXHUwNjMxIFx1MDYyOFx1MDYzMVx1MDZBRlx1MDYzNFx1MDYyQScsXG4gICAgdGhlbWVJZDogNSxcbiAgICB0aGVtZUJnSGV4OiAnIzE3MGUwOScsXG4gICAgdGhlbWVSaW1Db2xvcjogMHhmZmYyYmUsXG4gICAgY29sczogMzAsXG4gICAgcm93czogMTQsXG4gICAgbGF5b3V0OiBMRVZFTF81X0xBWU9VVCxcbiAgICBzcGF3bkNvbDogMixcbiAgICBzcGF3bkZsb29yUm93OiA0LFxuICAgIGV4aXRDb2w6IDE0LFxuICAgIGV4aXRUb3BSb3c6IDIsXG4gICAgZXhpdEZsb29yUm93OiA0LFxuICAgIHBpdFJlc3Bhd25Sb3c6IG51bGwsXG4gICAgZ3VhcmRIcDogNCxcbiAgICBjaGVja3BvaW50czogW1xuICAgICAgeyBtaW5Db2w6IDAsIGNvbDogMiwgZmxvb3JSb3c6IDQgfSxcbiAgICAgIHsgbWluQ29sOiAxMCwgY29sOiAxMCwgZmxvb3JSb3c6IDggfSxcbiAgICAgIHsgbWluQ29sOiAyMCwgY29sOiAyNCwgZmxvb3JSb3c6IDQgfSxcbiAgICBdLFxuICAgIGdhdGVzOiBbXG4gICAgICB7IGlkOiAxLCBjb2w6IDYsIHRvcFJvdzogMiwgYm90dG9tUm93OiAzLCBmbG9vclJvdzogNCwgcGxhdGVDb2w6IG51bGwsIGd1YXJkU3Bhd25Db2w6IDguNiwgZ3VhcmRTdG9wQ29sOiA3LjQsIGd1YXJkRXhpdENvbDogOS4wIH0sXG4gICAgICB7IGlkOiAyLCBjb2w6IDE4LCB0b3BSb3c6IDYsIGJvdHRvbVJvdzogNywgZmxvb3JSb3c6IDgsIHBsYXRlQ29sOiAxNywgZ3VhcmRTcGF3bkNvbDogMjEuMiwgZ3VhcmRTdG9wQ29sOiAxOS41LCBndWFyZEV4aXRDb2w6IDIxLjYgfSxcbiAgICAgIHsgaWQ6IDMsIGNvbDogMjIsIHRvcFJvdzogMiwgYm90dG9tUm93OiAzLCBmbG9vclJvdzogNCwgcGxhdGVDb2w6IDIzLCBndWFyZFNwYXduQ29sOiAxOC42LCBndWFyZFN0b3BDb2w6IDIwLjUsIGd1YXJkRXhpdENvbDogMTcuNSB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogNixcbiAgICBuYW1lRmE6ICdcdTA2N0VcdTA2NDRcdTIwMENcdTA2NDdcdTA2MjdcdTA2Q0MgXHUwNjQ0XHUwNjI3XHUwNjJDXHUwNjQ4XHUwNjMxXHUwNjJGXHUwNkNDJyxcbiAgICBzdWJ0aXRsZUZhOiAnXHUwNjdFXHUwNjQ0XHUyMDBDXHUwNjQ3XHUwNjI3XHUwNkNDIFx1MDY0Mlx1MDY0OFx1MDYzM1x1MDZDQyBcdTA2NDggXHUwNjdFXHUwNkNDXHUwNjg2XHUyMDBDXHUwNjQ4XHUwNjJFXHUwNjQ1IFx1MDYzMlx1MDZDQ1x1MDYzMVx1MDYzMlx1MDY0NVx1MDZDQ1x1MDY0Nlx1MDZDQyBcdTA2RjMgXHUwNjM3XHUwNjI4XHUwNjQyXHUwNjQ3JyxcbiAgICB0aGVtZUlkOiAxLFxuICAgIHRoZW1lQmdIZXg6ICcjMDgxMDI0JyxcbiAgICB0aGVtZVJpbUNvbG9yOiAweGZmZWViOSxcbiAgICBjb2xzOiAzMixcbiAgICByb3dzOiAxNCxcbiAgICBsYXlvdXQ6IExFVkVMXzZfTEFZT1VULFxuICAgIHNwYXduQ29sOiAyLFxuICAgIHNwYXduRmxvb3JSb3c6IDQsXG4gICAgZXhpdENvbDogMzAsXG4gICAgZXhpdFRvcFJvdzogMTAsXG4gICAgZXhpdEZsb29yUm93OiAxMixcbiAgICBwaXRSZXNwYXduUm93OiBudWxsLFxuICAgIGd1YXJkSHA6IDQsXG4gICAgY2hlY2twb2ludHM6IFtcbiAgICAgIHsgbWluQ29sOiAwLCBjb2w6IDIsIGZsb29yUm93OiA0IH0sXG4gICAgICB7IG1pbkNvbDogMTgsIGNvbDogMjEsIGZsb29yUm93OiA4IH0sXG4gICAgICB7IG1pbkNvbDogNSwgY29sOiA3LCBmbG9vclJvdzogMTIgfSxcbiAgICBdLFxuICAgIGdhdGVzOiBbXG4gICAgICB7IGlkOiAxLCBjb2w6IDUsIHRvcFJvdzogMiwgYm90dG9tUm93OiAzLCBmbG9vclJvdzogNCwgcGxhdGVDb2w6IG51bGwsIGd1YXJkU3Bhd25Db2w6IDguMiwgZ3VhcmRTdG9wQ29sOiA2LjQsIGd1YXJkRXhpdENvbDogOC44IH0sXG4gICAgICB7IGlkOiAyLCBjb2w6IDE1LCB0b3BSb3c6IDYsIGJvdHRvbVJvdzogNywgZmxvb3JSb3c6IDgsIHBsYXRlQ29sOiAxNiwgZ3VhcmRTcGF3bkNvbDogMTEuNCwgZ3VhcmRTdG9wQ29sOiAxMy40LCBndWFyZEV4aXRDb2w6IDEwLjQgfSxcbiAgICAgIHsgaWQ6IDMsIGNvbDogMjIsIHRvcFJvdzogMTAsIGJvdHRvbVJvdzogMTEsIGZsb29yUm93OiAxMiwgcGxhdGVDb2w6IDIxLCBndWFyZFNwYXduQ29sOiAyNS44LCBndWFyZFN0b3BDb2w6IDIzLjYsIGd1YXJkRXhpdENvbDogMjYuOCB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogNyxcbiAgICBuYW1lRmE6ICdcdTA2MkFcdTA2MjdcdTA2NDRcdTA2MjdcdTA2MzEgXHUwNjIyXHUwNkNDXHUwNjQ2XHUwNjQ3IFx1MDY0OCBcdTA2MzNcdTA2MjdcdTA2Q0NcdTA2NDcnLFxuICAgIHN1YnRpdGxlRmE6ICdcdTA2NDdcdTA2MzJcdTA2MjdcdTA2MzFcdTA2MkFcdTA2NDhcdTA2Q0MgXHUwNjI3XHUwNjMzXHUwNjQ0XHUwNkNDXHUwNjQ1XHUwNkNDIFx1MDYyRlx1MDY0OCBcdTA2MjhcdTA2MjdcdTA2NDQgXHUwNjI4XHUwNjI3IFx1MDZGNCBcdTA2MkZcdTA2MzFcdTA2NDhcdTA2MjdcdTA2MzJcdTA2NDcgXHUwNjQ4IFx1MDYzNVx1MDYzOVx1MDY0OFx1MDYyRiBcdTA2MjdcdTA2MzIgXHUwNjI4XHUwNjMxXHUwNjJDIFx1MDYzNFx1MDYzMVx1MDY0Mlx1MDZDQycsXG4gICAgdGhlbWVJZDogMixcbiAgICB0aGVtZUJnSGV4OiAnIzBiMDkwOCcsXG4gICAgdGhlbWVSaW1Db2xvcjogMHhmZmU4OGEsXG4gICAgY29sczogMzIsXG4gICAgcm93czogMTUsXG4gICAgbGF5b3V0OiBMRVZFTF83X0xBWU9VVCxcbiAgICBzcGF3bkNvbDogMixcbiAgICBzcGF3bkZsb29yUm93OiA0LFxuICAgIGV4aXRDb2w6IDE2LFxuICAgIGV4aXRUb3BSb3c6IDIsXG4gICAgZXhpdEZsb29yUm93OiA0LFxuICAgIHBpdFJlc3Bhd25Sb3c6IG51bGwsXG4gICAgZ3VhcmRIcDogNCxcbiAgICBjaGVja3BvaW50czogW1xuICAgICAgeyBtaW5Db2w6IDAsIGNvbDogMiwgZmxvb3JSb3c6IDQgfSxcbiAgICAgIHsgbWluQ29sOiAxMCwgY29sOiAxMCwgZmxvb3JSb3c6IDggfSxcbiAgICAgIHsgbWluQ29sOiAxOSwgY29sOiAxOSwgZmxvb3JSb3c6IDEyIH0sXG4gICAgXSxcbiAgICBnYXRlczogW1xuICAgICAgeyBpZDogMSwgY29sOiA2LCB0b3BSb3c6IDIsIGJvdHRvbVJvdzogMywgZmxvb3JSb3c6IDQsIHBsYXRlQ29sOiBudWxsLCBndWFyZFNwYXduQ29sOiA4LjYsIGd1YXJkU3RvcENvbDogNy40LCBndWFyZEV4aXRDb2w6IDkuMCB9LFxuICAgICAgeyBpZDogMiwgY29sOiAxNCwgdG9wUm93OiA2LCBib3R0b21Sb3c6IDcsIGZsb29yUm93OiA4LCBwbGF0ZUNvbDogMTMsIGd1YXJkU3Bhd25Db2w6IDE3LjQsIGd1YXJkU3RvcENvbDogMTUuNSwgZ3VhcmRFeGl0Q29sOiAxOC4wIH0sXG4gICAgICB7IGlkOiAzLCBjb2w6IDIzLCB0b3BSb3c6IDEwLCBib3R0b21Sb3c6IDExLCBmbG9vclJvdzogMTIsIHBsYXRlQ29sOiAyMiwgZ3VhcmRTcGF3bkNvbDogMjYuMiwgZ3VhcmRTdG9wQ29sOiAyNC41LCBndWFyZEV4aXRDb2w6IDI2LjYgfSxcbiAgICAgIHsgaWQ6IDQsIGNvbDogMjQsIHRvcFJvdzogMiwgYm90dG9tUm93OiAzLCBmbG9vclJvdzogNCwgcGxhdGVDb2w6IDI1LCBndWFyZFNwYXduQ29sOiAyMC40LCBndWFyZFN0b3BDb2w6IDIyLjQsIGd1YXJkRXhpdENvbDogMTkuNiB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogOCxcbiAgICBuYW1lRmE6ICdcdTA2MkZcdTA2OTggXHUwNjI3XHUwNjMxXHUwNkFGIFx1MDYzMlx1MDY0NVx1MDYzMVx1MDYyRicsXG4gICAgc3VidGl0bGVGYTogJ1x1MDY0Mlx1MDY0NFx1MDYzOVx1MDY0N1x1MDY1NCBcdTA2MzJcdTA2NDVcdTA2MzFcdTA2MkZcdTA2Q0NcdTA2NDYgXHUwNkYzIFx1MDYzN1x1MDYyOFx1MDY0Mlx1MDY0NyBcdTA2MjhcdTA2MjcgXHUwNjJBXHUwNjI3XHUwNjQ0XHUwNjI3XHUwNjMxIFx1MDY0NVx1MDYyRVx1MDY0MVx1MDZDQyBcdTA2M0FcdTA2MzFcdTA2MjhcdTA2Q0MgXHUwNjQ4IFx1MDZGNCBcdTA2MkZcdTA2MzFcdTA2NDhcdTA2MjdcdTA2MzJcdTA2NDcnLFxuICAgIHRoZW1lSWQ6IDMsXG4gICAgdGhlbWVCZ0hleDogJyMwNTFhMTMnLFxuICAgIHRoZW1lUmltQ29sb3I6IDB4ZmZlYzljLFxuICAgIGNvbHM6IDM0LFxuICAgIHJvd3M6IDE1LFxuICAgIGxheW91dDogTEVWRUxfOF9MQVlPVVQsXG4gICAgc3Bhd25Db2w6IDIsXG4gICAgc3Bhd25GbG9vclJvdzogMTIsXG4gICAgZXhpdENvbDogMixcbiAgICBleGl0VG9wUm93OiA2LFxuICAgIGV4aXRGbG9vclJvdzogOCxcbiAgICBwaXRSZXNwYXduUm93OiBudWxsLFxuICAgIGd1YXJkSHA6IDUsXG4gICAgY2hlY2twb2ludHM6IFtcbiAgICAgIHsgbWluQ29sOiAwLCBjb2w6IDIsIGZsb29yUm93OiAxMiB9LFxuICAgICAgeyBtaW5Db2w6IDE4LCBjb2w6IDE4LCBmbG9vclJvdzogOCB9LFxuICAgICAgeyBtaW5Db2w6IDI0LCBjb2w6IDI2LCBmbG9vclJvdzogNCB9LFxuICAgIF0sXG4gICAgZ2F0ZXM6IFtcbiAgICAgIHsgaWQ6IDEsIGNvbDogNywgdG9wUm93OiAxMCwgYm90dG9tUm93OiAxMSwgZmxvb3JSb3c6IDEyLCBwbGF0ZUNvbDogbnVsbCwgZ3VhcmRTcGF3bkNvbDogMTAuNiwgZ3VhcmRTdG9wQ29sOiA4LjUsIGd1YXJkRXhpdENvbDogMTEuNCB9LFxuICAgICAgeyBpZDogMiwgY29sOiAyMiwgdG9wUm93OiA2LCBib3R0b21Sb3c6IDcsIGZsb29yUm93OiA4LCBwbGF0ZUNvbDogMjEsIGd1YXJkU3Bhd25Db2w6IDI1LjYsIGd1YXJkU3RvcENvbDogMjMuNiwgZ3VhcmRFeGl0Q29sOiAyNi40IH0sXG4gICAgICB7IGlkOiAzLCBjb2w6IDIwLCB0b3BSb3c6IDIsIGJvdHRvbVJvdzogMywgZmxvb3JSb3c6IDQsIHBsYXRlQ29sOiAyMSwgZ3VhcmRTcGF3bkNvbDogMTYuNCwgZ3VhcmRTdG9wQ29sOiAxOC40LCBndWFyZEV4aXRDb2w6IDE1LjQgfSxcbiAgICAgIHsgaWQ6IDQsIGNvbDogNywgdG9wUm93OiA2LCBib3R0b21Sb3c6IDcsIGZsb29yUm93OiA4LCBwbGF0ZUNvbDogOCwgZ3VhcmRTcGF3bkNvbDogNC41LCBndWFyZFN0b3BDb2w6IDUuNywgZ3VhcmRFeGl0Q29sOiA0LjAgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6IDksXG4gICAgbmFtZUZhOiAnXHUwNjQ3XHUwNjMyXHUwNjI3XHUwNjMxXHUwNjJBXHUwNjQ4XHUwNkNDIFx1MDYzM1x1MDY0NFx1MDYzN1x1MDYyN1x1MDY0NicsXG4gICAgc3VidGl0bGVGYTogJ1x1MDY0N1x1MDYzMlx1MDYyN1x1MDYzMVx1MDYyQVx1MDY0OFx1MDZDQyBcdTA2MjhcdTA2MzJcdTA2MzFcdTA2QUYgXHUwNkY0IFx1MDYzN1x1MDYyOFx1MDY0Mlx1MDY0NyBcdTA2MjhcdTA2MjcgXHUwNjM0XHUwNjI4XHUwNkE5XHUwNjQ3XHUwNjU0IFx1MDYzN1x1MDY0NFx1MDYyN1x1MDZDQ1x1MDZDQyBcdTA2NDggXHUwNjQ2XHUwNkFGXHUwNjQ3XHUwNjI4XHUwNjI3XHUwNjQ2XHUwNjI3XHUwNjQ2IFx1MDYzM1x1MDYzMVx1MDYzM1x1MDYyRVx1MDYyQScsXG4gICAgdGhlbWVJZDogNCxcbiAgICB0aGVtZUJnSGV4OiAnIzBkMGMwYicsXG4gICAgdGhlbWVSaW1Db2xvcjogMHhmZmU4OTgsXG4gICAgY29sczogMzYsXG4gICAgcm93czogMTgsXG4gICAgbGF5b3V0OiBMRVZFTF85X0xBWU9VVCxcbiAgICBzcGF3bkNvbDogMixcbiAgICBzcGF3bkZsb29yUm93OiA0LFxuICAgIGV4aXRDb2w6IDE2LFxuICAgIGV4aXRUb3BSb3c6IDIsXG4gICAgZXhpdEZsb29yUm93OiA0LFxuICAgIHBpdFJlc3Bhd25Sb3c6IG51bGwsXG4gICAgZ3VhcmRIcDogNSxcbiAgICBjaGVja3BvaW50czogW1xuICAgICAgeyBtaW5Db2w6IDAsIGNvbDogMiwgZmxvb3JSb3c6IDQgfSxcbiAgICAgIHsgbWluQ29sOiAxMCwgY29sOiAxMCwgZmxvb3JSb3c6IDggfSxcbiAgICAgIHsgbWluQ29sOiAxMSwgY29sOiAxMSwgZmxvb3JSb3c6IDE2IH0sXG4gICAgXSxcbiAgICBnYXRlczogW1xuICAgICAgeyBpZDogMSwgY29sOiA2LCB0b3BSb3c6IDIsIGJvdHRvbVJvdzogMywgZmxvb3JSb3c6IDQsIHBsYXRlQ29sOiBudWxsLCBndWFyZFNwYXduQ29sOiA4LjYsIGd1YXJkU3RvcENvbDogNy40LCBndWFyZEV4aXRDb2w6IDkuMCB9LFxuICAgICAgeyBpZDogMiwgY29sOiAxNiwgdG9wUm93OiA2LCBib3R0b21Sb3c6IDcsIGZsb29yUm93OiA4LCBwbGF0ZUNvbDogMTUsIGd1YXJkU3Bhd25Db2w6IDE5LjIsIGd1YXJkU3RvcENvbDogMTcuNCwgZ3VhcmRFeGl0Q29sOiAxOS42IH0sXG4gICAgICB7IGlkOiAzLCBjb2w6IDIxLCB0b3BSb3c6IDE0LCBib3R0b21Sb3c6IDE1LCBmbG9vclJvdzogMTYsIHBsYXRlQ29sOiAyMCwgZ3VhcmRTcGF3bkNvbDogMjQuOCwgZ3VhcmRTdG9wQ29sOiAyMi42LCBndWFyZEV4aXRDb2w6IDI1LjYgfSxcbiAgICAgIHsgaWQ6IDQsIGNvbDogMjUsIHRvcFJvdzogMiwgYm90dG9tUm93OiAzLCBmbG9vclJvdzogNCwgcGxhdGVDb2w6IDI2LCBndWFyZFNwYXduQ29sOiAyMS40LCBndWFyZFN0b3BDb2w6IDIzLjQsIGd1YXJkRXhpdENvbDogMjAuNCB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogMTAsXG4gICAgbmFtZUZhOiAnXHUwNjJBXHUwNjI3XHUwNjQ0XHUwNjI3XHUwNjMxIFx1MDYyQVx1MDYyN1x1MDYyQyBcdTA2NDggXHUwNjJBXHUwNjJFXHUwNjJBJyxcbiAgICBzdWJ0aXRsZUZhOiAnXHUwNjQ1XHUwNjMxXHUwNjJEXHUwNjQ0XHUwNjQ3XHUwNjU0IFx1MDY0Nlx1MDY0N1x1MDYyN1x1MDZDQ1x1MDZDQyBcdTIwMTQgXHUwNjQ3XHUwNjMyXHUwNjI3XHUwNjMxXHUwNjJBXHUwNjQ4XHUwNkNDIFx1MDZGNCBcdTA2MzdcdTA2MjhcdTA2NDJcdTA2NDcgXHUwNjQ4IFx1MDZGNSBcdTA2MkZcdTA2MzFcdTA2NDhcdTA2MjdcdTA2MzJcdTA2NDdcdTA2NTQgXHUwNjMzXHUwNjQ0XHUwNjM3XHUwNjQ2XHUwNjJBXHUwNkNDJyxcbiAgICB0aGVtZUlkOiA1LFxuICAgIHRoZW1lQmdIZXg6ICcjMTcwZTA5JyxcbiAgICB0aGVtZVJpbUNvbG9yOiAweGZmZjJiZSxcbiAgICBjb2xzOiAzOCxcbiAgICByb3dzOiAxOCxcbiAgICBsYXlvdXQ6IExFVkVMXzEwX0xBWU9VVCxcbiAgICBzcGF3bkNvbDogMixcbiAgICBzcGF3bkZsb29yUm93OiA0LFxuICAgIGV4aXRDb2w6IDE2LFxuICAgIGV4aXRUb3BSb3c6IDIsXG4gICAgZXhpdEZsb29yUm93OiA0LFxuICAgIHBpdFJlc3Bhd25Sb3c6IG51bGwsXG4gICAgZ3VhcmRIcDogNSxcbiAgICBjaGVja3BvaW50czogW1xuICAgICAgeyBtaW5Db2w6IDAsIGNvbDogMiwgZmxvb3JSb3c6IDQgfSxcbiAgICAgIHsgbWluQ29sOiAxMCwgY29sOiAxMCwgZmxvb3JSb3c6IDggfSxcbiAgICAgIHsgbWluQ29sOiA1LCBjb2w6IDcsIGZsb29yUm93OiAxNiB9LFxuICAgIF0sXG4gICAgZ2F0ZXM6IFtcbiAgICAgIHsgaWQ6IDEsIGNvbDogNSwgdG9wUm93OiAyLCBib3R0b21Sb3c6IDMsIGZsb29yUm93OiA0LCBwbGF0ZUNvbDogbnVsbCwgZ3VhcmRTcGF3bkNvbDogOC4yLCBndWFyZFN0b3BDb2w6IDYuNCwgZ3VhcmRFeGl0Q29sOiA4LjggfSxcbiAgICAgIHsgaWQ6IDIsIGNvbDogMTYsIHRvcFJvdzogNiwgYm90dG9tUm93OiA3LCBmbG9vclJvdzogOCwgcGxhdGVDb2w6IDE1LCBndWFyZFNwYXduQ29sOiAxOS40LCBndWFyZFN0b3BDb2w6IDE3LjUsIGd1YXJkRXhpdENvbDogMjAuMCB9LFxuICAgICAgeyBpZDogMywgY29sOiAxMiwgdG9wUm93OiAxMCwgYm90dG9tUm93OiAxMSwgZmxvb3JSb3c6IDEyLCBwbGF0ZUNvbDogMTMsIGd1YXJkU3Bhd25Db2w6IDguNiwgZ3VhcmRTdG9wQ29sOiAxMC41LCBndWFyZEV4aXRDb2w6IDcuOCB9LFxuICAgICAgeyBpZDogNCwgY29sOiAxOCwgdG9wUm93OiAxNCwgYm90dG9tUm93OiAxNSwgZmxvb3JSb3c6IDE2LCBwbGF0ZUNvbDogMTcsIGd1YXJkU3Bhd25Db2w6IDIxLjgsIGd1YXJkU3RvcENvbDogMTkuNiwgZ3VhcmRFeGl0Q29sOiAyMi44IH0sXG4gICAgICB7IGlkOiA1LCBjb2w6IDI2LCB0b3BSb3c6IDIsIGJvdHRvbVJvdzogMywgZmxvb3JSb3c6IDQsIHBsYXRlQ29sOiAyNywgZ3VhcmRTcGF3bkNvbDogMjIuMiwgZ3VhcmRTdG9wQ29sOiAyNC40LCBndWFyZEV4aXRDb2w6IDIxLjIgfSxcbiAgICBdLFxuICB9LFxuXTtcblxuZXhwb3J0IGZ1bmN0aW9uIGdldExldmVsQnlJZChsZXZlbElkOiBudW1iZXIpOiBMZXZlbERlZmluaXRpb24ge1xuICByZXR1cm4gTEVWRUxTLmZpbmQoKGx2bCkgPT4gbHZsLmlkID09PSBsZXZlbElkKSA/PyBMRVZFTFNbMF07XG59XG5cbmV4cG9ydCBmdW5jdGlvbiB0aWxlQ2hhckF0KGxldmVsOiBMZXZlbERlZmluaXRpb24sIGNvbDogbnVtYmVyLCByb3c6IG51bWJlcik6IHN0cmluZyB7XG4gIGlmIChyb3cgPCAwIHx8IHJvdyA+PSBsZXZlbC5yb3dzIHx8IGNvbCA8IDAgfHwgY29sID49IGxldmVsLmNvbHMpIHtcbiAgICByZXR1cm4gJyMnOyAvLyBPdXQtb2YtYm91bmRzIGlzIHNvbGlkIHdhbGxcbiAgfVxuICByZXR1cm4gbGV2ZWwubGF5b3V0W3Jvd11bY29sXTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGlzU29saWRUaWxlQXQobGV2ZWw6IExldmVsRGVmaW5pdGlvbiwgY29sOiBudW1iZXIsIHJvdzogbnVtYmVyKTogYm9vbGVhbiB7XG4gIGNvbnN0IGNoID0gdGlsZUNoYXJBdChsZXZlbCwgY29sLCByb3cpO1xuICByZXR1cm4gY2ggPT09ICcjJyB8fCBjaCA9PT0gJ0MnIHx8IGNoID09PSAnRic7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiB0aWxlQ2hhcihjb2w6IG51bWJlciwgcm93OiBudW1iZXIpOiBzdHJpbmcge1xuICByZXR1cm4gdGlsZUNoYXJBdChMRVZFTFNbMF0sIGNvbCwgcm93KTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGlzU29saWRUaWxlKGNvbDogbnVtYmVyLCByb3c6IG51bWJlcik6IGJvb2xlYW4ge1xuICByZXR1cm4gaXNTb2xpZFRpbGVBdChMRVZFTFNbMF0sIGNvbCwgcm93KTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHRpbGVDZW50ZXJYKGNvbDogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIGNvbCAqIFRJTEVfU0laRSArIFRJTEVfU0laRSAqIDAuNTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHRpbGVUb3BZKHJvdzogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIHJvdyAqIFRJTEVfU0laRTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHdvcmxkWFRvQ29sKHg6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBNYXRoLmZsb29yKHggLyBUSUxFX1NJWkUpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gd29ybGRZVG9Sb3coeTogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE1hdGguZmxvb3IoeSAvIFRJTEVfU0laRSk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiB0b1BlcnNpYW5EaWdpdHModmFsdWU6IG51bWJlciB8IHN0cmluZyk6IHN0cmluZyB7XG4gIGNvbnN0IG1hcCA9IFsnXHUwNkYwJywgJ1x1MDZGMScsICdcdTA2RjInLCAnXHUwNkYzJywgJ1x1MDZGNCcsICdcdTA2RjUnLCAnXHUwNkY2JywgJ1x1MDZGNycsICdcdTA2RjgnLCAnXHUwNkY5J107XG4gIHJldHVybiBTdHJpbmcodmFsdWUpLnJlcGxhY2UoL1xcZC9nLCAoZCkgPT4gbWFwW051bWJlcihkKV0pO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gbm9ybWFsaXplRGlnaXRzVG9Bc2NpaShyYXc6IHN0cmluZyk6IHN0cmluZyB7XG4gIGNvbnN0IHBlcnNpYW4gPSAnXHUwNkYwXHUwNkYxXHUwNkYyXHUwNkYzXHUwNkY0XHUwNkY1XHUwNkY2XHUwNkY3XHUwNkY4XHUwNkY5JztcbiAgY29uc3QgYXJhYmljID0gJ1x1MDY2MFx1MDY2MVx1MDY2Mlx1MDY2M1x1MDY2NFx1MDY2NVx1MDY2Nlx1MDY2N1x1MDY2OFx1MDY2OSc7XG4gIHJldHVybiByYXdcbiAgICAucmVwbGFjZSgvW1x1MDZGMC1cdTA2RjldL2csIChjaCkgPT4gU3RyaW5nKHBlcnNpYW4uaW5kZXhPZihjaCkpKVxuICAgIC5yZXBsYWNlKC9bXHUwNjYwLVx1MDY2OV0vZywgKGNoKSA9PiBTdHJpbmcoYXJhYmljLmluZGV4T2YoY2gpKSlcbiAgICAudHJpbSgpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZ2VuZXJhdGVNYXRoUXVlc3Rpb24oZ2F0ZUlkOiBudW1iZXIsIGxldmVsSWQgPSAxKTogTWF0aFF1ZXN0aW9uIHtcbiAgbGV0IGE6IG51bWJlcjtcbiAgbGV0IGI6IG51bWJlcjtcbiAgbGV0IG9wOiAnKycgfCAnLScgfCAnXHUwMEQ3JztcbiAgbGV0IGFuc3dlcjogbnVtYmVyO1xuXG4gIGlmIChsZXZlbElkIDw9IDEpIHtcbiAgICBpZiAoTWF0aC5yYW5kb20oKSA8IDAuNTUpIHtcbiAgICAgIGEgPSA0ICsgTWF0aC5mbG9vcihNYXRoLnJhbmRvbSgpICogMTQpO1xuICAgICAgYiA9IDMgKyBNYXRoLmZsb29yKE1hdGgucmFuZG9tKCkgKiAxMSk7XG4gICAgICBvcCA9ICcrJztcbiAgICAgIGFuc3dlciA9IGEgKyBiO1xuICAgIH0gZWxzZSB7XG4gICAgICBhID0gMTAgKyBNYXRoLmZsb29yKE1hdGgucmFuZG9tKCkgKiAxNik7XG4gICAgICBiID0gMyArIE1hdGguZmxvb3IoTWF0aC5yYW5kb20oKSAqIE1hdGgubWluKDksIGEgLSAyKSk7XG4gICAgICBvcCA9ICctJztcbiAgICAgIGFuc3dlciA9IGEgLSBiO1xuICAgIH1cbiAgfSBlbHNlIGlmIChsZXZlbElkIDw9IDMpIHtcbiAgICBpZiAoZ2F0ZUlkID49IDMgJiYgTWF0aC5yYW5kb20oKSA8IDAuNSkge1xuICAgICAgYSA9IDQgKyBNYXRoLmZsb29yKE1hdGgucmFuZG9tKCkgKiA2KTtcbiAgICAgIGIgPSAzICsgTWF0aC5mbG9vcihNYXRoLnJhbmRvbSgpICogNik7XG4gICAgICBvcCA9ICdcdTAwRDcnO1xuICAgICAgYW5zd2VyID0gYSAqIGI7XG4gICAgfSBlbHNlIGlmIChNYXRoLnJhbmRvbSgpIDwgMC41KSB7XG4gICAgICBhID0gMTYgKyBNYXRoLmZsb29yKE1hdGgucmFuZG9tKCkgKiAyOCk7XG4gICAgICBiID0gMTEgKyBNYXRoLmZsb29yKE1hdGgucmFuZG9tKCkgKiAyNCk7XG4gICAgICBvcCA9ICcrJztcbiAgICAgIGFuc3dlciA9IGEgKyBiO1xuICAgIH0gZWxzZSB7XG4gICAgICBhID0gMzIgKyBNYXRoLmZsb29yKE1hdGgucmFuZG9tKCkgKiAzNSk7XG4gICAgICBiID0gMTIgKyBNYXRoLmZsb29yKE1hdGgucmFuZG9tKCkgKiAxOSk7XG4gICAgICBvcCA9ICctJztcbiAgICAgIGFuc3dlciA9IGEgLSBiO1xuICAgIH1cbiAgfSBlbHNlIGlmIChsZXZlbElkIDw9IDYpIHtcbiAgICBjb25zdCByID0gTWF0aC5yYW5kb20oKTtcbiAgICBpZiAociA8IDAuMzggfHwgZ2F0ZUlkID49IDMpIHtcbiAgICAgIGEgPSA2ICsgTWF0aC5mbG9vcihNYXRoLnJhbmRvbSgpICogOSk7XG4gICAgICBiID0gNCArIE1hdGguZmxvb3IoTWF0aC5yYW5kb20oKSAqIDYpO1xuICAgICAgb3AgPSAnXHUwMEQ3JztcbiAgICAgIGFuc3dlciA9IGEgKiBiO1xuICAgIH0gZWxzZSBpZiAociA8IDAuNykge1xuICAgICAgYSA9IDI4ICsgTWF0aC5mbG9vcihNYXRoLnJhbmRvbSgpICogNDgpO1xuICAgICAgYiA9IDE3ICsgTWF0aC5mbG9vcihNYXRoLnJhbmRvbSgpICogMzYpO1xuICAgICAgb3AgPSAnKyc7XG4gICAgICBhbnN3ZXIgPSBhICsgYjtcbiAgICB9IGVsc2Uge1xuICAgICAgYSA9IDU0ICsgTWF0aC5mbG9vcihNYXRoLnJhbmRvbSgpICogNDIpO1xuICAgICAgYiA9IDE4ICsgTWF0aC5mbG9vcihNYXRoLnJhbmRvbSgpICogMzQpO1xuICAgICAgb3AgPSAnLSc7XG4gICAgICBhbnN3ZXIgPSBhIC0gYjtcbiAgICB9XG4gIH0gZWxzZSBpZiAobGV2ZWxJZCA8PSA4KSB7XG4gICAgY29uc3QgciA9IE1hdGgucmFuZG9tKCk7XG4gICAgaWYgKHIgPCAwLjQ1KSB7XG4gICAgICBhID0gOSArIE1hdGguZmxvb3IoTWF0aC5yYW5kb20oKSAqIDEwKTtcbiAgICAgIGIgPSA2ICsgTWF0aC5mbG9vcihNYXRoLnJhbmRvbSgpICogNik7XG4gICAgICBvcCA9ICdcdTAwRDcnO1xuICAgICAgYW5zd2VyID0gYSAqIGI7XG4gICAgfSBlbHNlIGlmIChyIDwgMC43Mikge1xuICAgICAgYSA9IDQ1ICsgTWF0aC5mbG9vcihNYXRoLnJhbmRvbSgpICogNTIpO1xuICAgICAgYiA9IDI3ICsgTWF0aC5mbG9vcihNYXRoLnJhbmRvbSgpICogNDkpO1xuICAgICAgb3AgPSAnKyc7XG4gICAgICBhbnN3ZXIgPSBhICsgYjtcbiAgICB9IGVsc2Uge1xuICAgICAgYSA9IDcyICsgTWF0aC5mbG9vcihNYXRoLnJhbmRvbSgpICogNTYpO1xuICAgICAgYiA9IDI4ICsgTWF0aC5mbG9vcihNYXRoLnJhbmRvbSgpICogNDIpO1xuICAgICAgb3AgPSAnLSc7XG4gICAgICBhbnN3ZXIgPSBhIC0gYjtcbiAgICB9XG4gIH0gZWxzZSB7XG4gICAgY29uc3QgciA9IE1hdGgucmFuZG9tKCk7XG4gICAgaWYgKHIgPCAwLjUpIHtcbiAgICAgIGEgPSAxMiArIE1hdGguZmxvb3IoTWF0aC5yYW5kb20oKSAqIDEzKTtcbiAgICAgIGIgPSA2ICsgTWF0aC5mbG9vcihNYXRoLnJhbmRvbSgpICogOCk7XG4gICAgICBvcCA9ICdcdTAwRDcnO1xuICAgICAgYW5zd2VyID0gYSAqIGI7XG4gICAgfSBlbHNlIGlmIChyIDwgMC43NSkge1xuICAgICAgYSA9IDY4ICsgTWF0aC5mbG9vcihNYXRoLnJhbmRvbSgpICogNzUpO1xuICAgICAgYiA9IDQ3ICsgTWF0aC5mbG9vcihNYXRoLnJhbmRvbSgpICogNjgpO1xuICAgICAgb3AgPSAnKyc7XG4gICAgICBhbnN3ZXIgPSBhICsgYjtcbiAgICB9IGVsc2Uge1xuICAgICAgYSA9IDExNSArIE1hdGguZmxvb3IoTWF0aC5yYW5kb20oKSAqIDc1KTtcbiAgICAgIGIgPSA0OCArIE1hdGguZmxvb3IoTWF0aC5yYW5kb20oKSAqIDYyKTtcbiAgICAgIG9wID0gJy0nO1xuICAgICAgYW5zd2VyID0gYSAtIGI7XG4gICAgfVxuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBnYXRlSWQsXG4gICAgYSxcbiAgICBiLFxuICAgIG9wLFxuICAgIGFuc3dlcixcbiAgICBleHByZXNzaW9uOiBgJHthfSAke29wfSAke2J9ID0gP2AsXG4gIH07XG59XG4iLCAiY29uc3QgbWVtb3J5U3RvcmUgPSBuZXcgTWFwPHN0cmluZywgc3RyaW5nPigpO1xuXG5leHBvcnQgZnVuY3Rpb24gaXNDb2Fyc2VQb2ludGVyKCk6IGJvb2xlYW4ge1xuICB0cnkge1xuICAgIHJldHVybiB3aW5kb3cubWF0Y2hNZWRpYT8uKCcocG9pbnRlcjogY29hcnNlKScpPy5tYXRjaGVzID8/IGZhbHNlO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gZmFsc2U7XG4gIH1cbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHZpYnJhdGUobXMgPSAxMik6IHZvaWQge1xuICB0cnkge1xuICAgIG5hdmlnYXRvci52aWJyYXRlPy4obXMpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgb24gdW5zdXBwb3J0ZWQgYnJvd3NlcnNcbiAgfVxufVxuXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFNldHRpbmcoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHN0cmluZyB8IG51bGw+IHtcbiAgdHJ5IHtcbiAgICBpZiAod2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2UpIHtcbiAgICAgIHJldHVybiBhd2FpdCBQcm9taXNlLnJhY2UoW1xuICAgICAgICB3aW5kb3cucGlsbG93Zm9ydC5zdG9yYWdlLmdldChrZXkpLFxuICAgICAgICBuZXcgUHJvbWlzZTxudWxsPigocmVzb2x2ZSkgPT4gc2V0VGltZW91dCgoKSA9PiByZXNvbHZlKG51bGwpLCAyNTApKSxcbiAgICAgIF0pO1xuICAgIH1cbiAgICByZXR1cm4gd2luZG93LmxvY2FsU3RvcmFnZS5nZXRJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBtZW1vcnlTdG9yZS5nZXQoa2V5KSA/PyBudWxsO1xuICB9XG59XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlU2V0dGluZyhrZXk6IHN0cmluZywgdmFsdWU6IHN0cmluZyk6IFByb21pc2U8dm9pZD4ge1xuICBtZW1vcnlTdG9yZS5zZXQoa2V5LCB2YWx1ZSk7XG4gIHRyeSB7XG4gICAgaWYgKHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlKSB7XG4gICAgICBhd2FpdCB3aW5kb3cucGlsbG93Zm9ydC5zdG9yYWdlLnNldChrZXksIHZhbHVlKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgd2luZG93LmxvY2FsU3RvcmFnZS5zZXRJdGVtKGtleSwgdmFsdWUpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJbi1tZW1vcnkgZmFsbGJhY2sgYWxyZWFkeSB1cGRhdGVkXG4gIH1cbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBEdW5nZW9uQXVkaW8gfSBmcm9tICcuLi9hdWRpbyc7XG5pbXBvcnQge1xuICBMRVZFTFMsXG4gIFRJTEVfU0laRSxcbiAgZ2VuZXJhdGVNYXRoUXVlc3Rpb24sXG4gIGdldExldmVsQnlJZCxcbiAgaXNTb2xpZFRpbGVBdCxcbiAgbm9ybWFsaXplRGlnaXRzVG9Bc2NpaSxcbiAgdGlsZUNlbnRlclgsXG4gIHRpbGVDaGFyQXQsXG4gIHRpbGVUb3BZLFxuICB0b1BlcnNpYW5EaWdpdHMsXG4gIHdvcmxkWFRvQ29sLFxuICB3b3JsZFlUb1JvdyxcbiAgdHlwZSBHYXRlRGVmaW5pdGlvbixcbiAgdHlwZSBMZXZlbERlZmluaXRpb24sXG59IGZyb20gJy4uL2xldmVsJztcbmltcG9ydCB7XG4gIEhFUk9fSEFMRl9XLFxuICBIRVJPX0hFSUdIVCxcbiAgU1dPUkRfRFJBV19EVVJBVElPTixcbiAgY3JlYXRlSW5pdGlhbEhlcm8sXG4gIGhhc0Zsb29yU3VwcG9ydCxcbiAgaGFzR3JhYmJhYmxlTGVkZ2VOZWFyLFxuICBzdGVwSGVyb1BoeXNpY3MsXG59IGZyb20gJy4uL3BoeXNpY3MnO1xuaW1wb3J0IHsgaXNDb2Fyc2VQb2ludGVyLCB2aWJyYXRlIH0gZnJvbSAnLi4vcGxhdGZvcm0nO1xuaW1wb3J0IHtcbiAgSEVST19TVEFURV9MQUJFTFNfRkEsXG4gIHR5cGUgR2F0ZVNuYXBzaG90LFxuICB0eXBlIEdhdGVTdGF0dXMsXG4gIHR5cGUgR3VhcmRDb21iYXRBY3Rpb24sXG4gIHR5cGUgR3VhcmRQaGFzZSxcbiAgdHlwZSBHdWFyZFNuYXBzaG90LFxuICB0eXBlIEhlcm9QaHlzaWNzU3RhdGUsXG4gIHR5cGUgSGVyb1N0YXRlLFxuICB0eXBlIElucHV0U3RhdGUsXG4gIHR5cGUgTWF0aFF1ZXN0aW9uLFxuICB0eXBlIFNjcmVlblN0YXRlLFxufSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgU2NlbmVDYWxsYmFja3Mge1xuICBnZXRUb3VjaElucHV0OiAoKSA9PiB7XG4gICAgbGVmdDogYm9vbGVhbjtcbiAgICByaWdodDogYm9vbGVhbjtcbiAgICBqdW1wOiBib29sZWFuO1xuICAgIGNhcmVmdWw6IGJvb2xlYW47XG4gICAgZ3JhYjogYm9vbGVhbjtcbiAgICBkZWZlbmQ6IGJvb2xlYW47XG4gIH07XG4gIGNvbnN1bWVUb3VjaEp1bXA6ICgpID0+IGJvb2xlYW47XG4gIGNvbnN1bWVUb3VjaEdyYWI6ICgpID0+IGJvb2xlYW47XG4gIGNvbnN1bWVUb3VjaEludGVyYWN0OiAoKSA9PiBib29sZWFuO1xuICBjb25zdW1lVG91Y2hBdHRhY2s6ICgpID0+IGJvb2xlYW47XG4gIG9uSHVkVXBkYXRlOiAoXG4gICAgc3RhdGVMYWJlbDogc3RyaW5nLFxuICAgIGNvbDogbnVtYmVyLFxuICAgIHJvdzogbnVtYmVyLFxuICAgIHNvbHZlZEdhdGVzOiBudW1iZXIsXG4gICAgdG90YWxHYXRlczogbnVtYmVyLFxuICAgIG5lYXJieUdhdGVJZDogbnVtYmVyIHwgbnVsbCxcbiAgICBsZXZlbElkOiBudW1iZXIsXG4gICAgdG90YWxMZXZlbHM6IG51bWJlcixcbiAgICBsZXZlbE5hbWU6IHN0cmluZyxcbiAgICBuZWFyTGVkZ2U6IGJvb2xlYW4sXG4gICAgaXNIYW5naW5nOiBib29sZWFuLFxuICAgIGhwOiBudW1iZXIsXG4gICAgbWF4SHA6IG51bWJlcixcbiAgICBpbkNvbWJhdDogYm9vbGVhbixcbiAgKSA9PiB2b2lkO1xuICBvbk1hdGhQdXp6bGVPcGVuOiAocXVlc3Rpb246IE1hdGhRdWVzdGlvbikgPT4gdm9pZDtcbiAgb25NYXRoUHV6emxlQ2xvc2U6ICgpID0+IHZvaWQ7XG4gIG9uQ29tYmF0VG9hc3Q/OiAobWVzc2FnZTogc3RyaW5nLCB0b25lOiAnZGFuZ2VyJyB8ICdzdWNjZXNzJyB8ICdpbmZvJykgPT4gdm9pZDtcbiAgb25HYW1lT3ZlcjogKHJlYXNvbkZhOiBzdHJpbmcpID0+IHZvaWQ7XG4gIG9uTGV2ZWxDb21wbGV0ZTogKGNvbXBsZXRlZExldmVsSWQ6IG51bWJlciwgc2NvcmU6IG51bWJlciwgc29sdmVkR2F0ZXM6IG51bWJlciwgdG90YWxHYXRlczogbnVtYmVyKSA9PiB2b2lkO1xuICBvblZpY3Rvcnk6IChzY29yZTogbnVtYmVyLCBzb2x2ZWRHYXRlczogbnVtYmVyLCB0b3RhbEdhdGVzOiBudW1iZXIpID0+IHZvaWQ7XG4gIG9uUGl0UmVzcGF3bj86ICgpID0+IHZvaWQ7XG4gIGF1ZGlvOiBEdW5nZW9uQXVkaW87XG59XG5cbmludGVyZmFjZSBHYXRlUnVudGltZSB7XG4gIGRlZjogR2F0ZURlZmluaXRpb247XG4gIHN0YXR1czogR2F0ZVN0YXR1cztcbiAgb3BlblByb2dyZXNzOiBudW1iZXI7IC8vIDAgPSBmdWxseSBjbG9zZWQsIDEgPSBmdWxseSByYWlzZWRcbiAgcHV6emxlVHJpZ2dlcmVkOiBib29sZWFuO1xuICBwdXp6bGVTb2x2ZWQ6IGJvb2xlYW47XG4gIHBsYXRlUHJlc3NlZDogYm9vbGVhbjtcbiAgYmFyc1Nwcml0ZTogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwbGF0ZUJvZHk/OiBQaGFzZXIuR2FtZU9iamVjdHMuUmVjdGFuZ2xlO1xuICBwbGF0ZVJpbT86IFBoYXNlci5HYW1lT2JqZWN0cy5SZWN0YW5nbGU7XG59XG5cbmludGVyZmFjZSBHdWFyZFJ1bnRpbWUge1xuICBwaGFzZTogR3VhcmRQaGFzZTtcbiAgY29tYmF0QWN0aW9uOiBHdWFyZENvbWJhdEFjdGlvbjtcbiAgZ2F0ZUlkOiBudW1iZXIgfCBudWxsO1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgZmFjaW5nOiAxIHwgLTE7XG4gIHRhcmdldFg6IG51bWJlcjtcbiAgZXhpdFg6IG51bWJlcjtcbiAgdGltZXI6IG51bWJlcjtcbiAgaHA6IG51bWJlcjtcbiAgbWF4SHA6IG51bWJlcjtcbiAgc3RyaWtlSGl0QXBwbGllZDogYm9vbGVhbjtcbiAgc3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuU3ByaXRlO1xuICBxQmFkZ2U6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHFCYWRnZVRleHQ6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBocEJhckJnOiBQaGFzZXIuR2FtZU9iamVjdHMuUmVjdGFuZ2xlO1xuICBocEJhckZpbGw6IFBoYXNlci5HYW1lT2JqZWN0cy5SZWN0YW5nbGU7XG4gIGxhc3RBbmltS2V5OiBzdHJpbmc7XG59XG5cbmNvbnN0IEZJWEVEX0RUID0gMSAvIDYwO1xuY29uc3QgR0FURV9PUEVOX0RVUkFUSU9OID0gMC41NTtcbmNvbnN0IEdBVEVfUkFJU0VfUFggPSA4MjtcbmNvbnN0IEdVQVJEX1dBTEtfU1BFRUQgPSA3NjtcbmNvbnN0IEdVQVJEX0xFQVZFX1NQRUVEID0gODY7XG5cbmV4cG9ydCBjbGFzcyBUZXN0Um9vbVNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgcHJpdmF0ZSBjdXJyZW50TGV2ZWw6IExldmVsRGVmaW5pdGlvbiA9IExFVkVMU1swXTtcbiAgcHJpdmF0ZSBsZXZlbE9iamVjdHM6IFBoYXNlci5HYW1lT2JqZWN0cy5HYW1lT2JqZWN0W10gPSBbXTtcbiAgcHJpdmF0ZSBoZXJvITogSGVyb1BoeXNpY3NTdGF0ZTtcbiAgcHJpdmF0ZSBoZXJvU3ByaXRlITogUGhhc2VyLkdhbWVPYmplY3RzLlNwcml0ZTtcbiAgcHJpdmF0ZSBoZXJvSHBCZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5SZWN0YW5nbGU7XG4gIHByaXZhdGUgaGVyb0hwRmlsbCE6IFBoYXNlci5HYW1lT2JqZWN0cy5SZWN0YW5nbGU7XG4gIHByaXZhdGUgZ2F0ZXM6IEdhdGVSdW50aW1lW10gPSBbXTtcbiAgcHJpdmF0ZSBndWFyZCE6IEd1YXJkUnVudGltZTtcbiAgcHJpdmF0ZSBpbnRlcmFjdEhpbnQhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIGludGVyYWN0SGludFRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBleGl0R2xvdz86IFBoYXNlci5HYW1lT2JqZWN0cy5BcmM7XG4gIHByaXZhdGUgdG9yY2hHbG93czogUGhhc2VyLkdhbWVPYmplY3RzLkFyY1tdID0gW107XG4gIHByaXZhdGUgZHVzdFBhcnRpY2xlczogQXJyYXk8eyByZWN0OiBQaGFzZXIuR2FtZU9iamVjdHMuUmVjdGFuZ2xlOyB2eDogbnVtYmVyOyB2eTogbnVtYmVyOyBsaWZlOiBudW1iZXI7IG1heExpZmU6IG51bWJlciB9PiA9IFtdO1xuXG4gIHByaXZhdGUgY3Vyc29ycyE6IFBoYXNlci5UeXBlcy5JbnB1dC5LZXlib2FyZC5DdXJzb3JLZXlzO1xuICBwcml2YXRlIGtleUEhOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICBwcml2YXRlIGtleUQhOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICBwcml2YXRlIGtleVchOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICBwcml2YXRlIGtleVMhOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICBwcml2YXRlIGtleUMhOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICBwcml2YXRlIGtleUUhOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICBwcml2YXRlIGtleUYhOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICBwcml2YXRlIGtleUohOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICBwcml2YXRlIGtleUshOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICBwcml2YXRlIGtleVohOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICBwcml2YXRlIGtleVghOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICBwcml2YXRlIGtleUN0cmwhOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICBwcml2YXRlIGtleVNwYWNlITogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgcHJpdmF0ZSBrZXlTaGlmdCE6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gIHByaXZhdGUga2V5UiE6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG5cbiAgcHJpdmF0ZSBwcmV2SnVtcERvd24gPSBmYWxzZTtcbiAgcHJpdmF0ZSBwcmV2R3JhYkRvd24gPSBmYWxzZTtcbiAgcHJpdmF0ZSBwcmV2SW50ZXJhY3REb3duID0gZmFsc2U7XG4gIHByaXZhdGUgcHJldkF0dGFja0Rvd24gPSBmYWxzZTtcbiAgcHJpdmF0ZSBxdWV1ZWRJbnRlcmFjdCA9IGZhbHNlO1xuICBwcml2YXRlIHF1ZXVlZEF0dGFjayA9IGZhbHNlO1xuICBwcml2YXRlIGZvcmNlZERlZmVuZCA9IGZhbHNlO1xuICBwcml2YXRlIHNjcmVlbjogU2NyZWVuU3RhdGUgPSAndGl0bGUnO1xuICBwcml2YXRlIHBhdXNlZCA9IGZhbHNlO1xuICBwcml2YXRlIHNjb3JlID0gMDtcbiAgcHJpdmF0ZSB3cm9uZ0Fuc3dlckNvdW50ID0gMDtcbiAgcHJpdmF0ZSBhY3RpdmVRdWVzdGlvbjogTWF0aFF1ZXN0aW9uIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgbmVhcmJ5R2F0ZUlkOiBudW1iZXIgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBleGl0UmVhY2hlZCA9IGZhbHNlO1xuICBwcml2YXRlIGxhc3RTYWZlUG9zID0geyB4OiAwLCB5OiAwIH07XG4gIHByaXZhdGUgcGl0UmVzcGF3blRpbWVyID0gMDtcbiAgcHJpdmF0ZSBhY2N1bXVsYXRvciA9IDA7XG4gIHByaXZhdGUgbGFzdEFuaW1LZXkgPSAnJztcbiAgcHJpdmF0ZSBsYXN0SHVkS2V5ID0gJyc7XG4gIHByaXZhdGUgY2FsbGJhY2tzITogU2NlbmVDYWxsYmFja3M7XG4gIHByaXZhdGUgcmVzaXplSGFuZGxlcj86ICgpID0+IHZvaWQ7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoeyBrZXk6ICdUZXN0Um9vbVNjZW5lJyB9KTtcbiAgfVxuXG4gIHB1YmxpYyBjb25maWd1cmUoY2FsbGJhY2tzOiBTY2VuZUNhbGxiYWNrcyk6IHZvaWQge1xuICAgIHRoaXMuY2FsbGJhY2tzID0gY2FsbGJhY2tzO1xuICB9XG5cbiAgcHVibGljIGluaXQoKTogdm9pZCB7XG4gICAgdGhpcy5jdXJyZW50TGV2ZWwgPSBMRVZFTFNbMF07XG4gICAgdGhpcy5sZXZlbE9iamVjdHMgPSBbXTtcbiAgICB0aGlzLmhlcm8gPSBjcmVhdGVJbml0aWFsSGVybyh0aGlzLmN1cnJlbnRMZXZlbC5zcGF3bkNvbCwgdGhpcy5jdXJyZW50TGV2ZWwuc3Bhd25GbG9vclJvdyk7XG4gICAgdGhpcy5sYXN0U2FmZVBvcyA9IHsgeDogdGhpcy5oZXJvLngsIHk6IHRoaXMuaGVyby55IH07XG4gICAgdGhpcy5nYXRlcyA9IFtdO1xuICAgIHRoaXMudG9yY2hHbG93cyA9IFtdO1xuICAgIHRoaXMuZHVzdFBhcnRpY2xlcyA9IFtdO1xuICAgIHRoaXMucHJldkp1bXBEb3duID0gZmFsc2U7XG4gICAgdGhpcy5wcmV2R3JhYkRvd24gPSBmYWxzZTtcbiAgICB0aGlzLnByZXZJbnRlcmFjdERvd24gPSBmYWxzZTtcbiAgICB0aGlzLnByZXZBdHRhY2tEb3duID0gZmFsc2U7XG4gICAgdGhpcy5xdWV1ZWRJbnRlcmFjdCA9IGZhbHNlO1xuICAgIHRoaXMucXVldWVkQXR0YWNrID0gZmFsc2U7XG4gICAgdGhpcy5mb3JjZWREZWZlbmQgPSBmYWxzZTtcbiAgICB0aGlzLnNjb3JlID0gMDtcbiAgICB0aGlzLndyb25nQW5zd2VyQ291bnQgPSAwO1xuICAgIHRoaXMuYWN0aXZlUXVlc3Rpb24gPSBudWxsO1xuICAgIHRoaXMubmVhcmJ5R2F0ZUlkID0gbnVsbDtcbiAgICB0aGlzLmV4aXRSZWFjaGVkID0gZmFsc2U7XG4gICAgdGhpcy5waXRSZXNwYXduVGltZXIgPSAwO1xuICAgIHRoaXMuYWNjdW11bGF0b3IgPSAwO1xuICAgIHRoaXMubGFzdEFuaW1LZXkgPSAnJztcbiAgICB0aGlzLmxhc3RIdWRLZXkgPSAnJztcbiAgfVxuXG4gIHB1YmxpYyBwcmVsb2FkKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy50ZXh0dXJlcy5leGlzdHMoJ2hlcm9fc2hlZXQnKSkge1xuICAgICAgdGhpcy5sb2FkLnNwcml0ZXNoZWV0KCdoZXJvX3NoZWV0JywgJ2Fzc2V0cy9zcHJpdGVzL2hlcm9fc2hlZXQucG5nJywge1xuICAgICAgICBmcmFtZVdpZHRoOiA2NCxcbiAgICAgICAgZnJhbWVIZWlnaHQ6IDY0LFxuICAgICAgfSk7XG4gICAgfVxuICAgIGlmICghdGhpcy50ZXh0dXJlcy5leGlzdHMoJ2hlcm9fYXR0YWNrX3NoZWV0JykpIHtcbiAgICAgIHRoaXMubG9hZC5zcHJpdGVzaGVldCgnaGVyb19hdHRhY2tfc2hlZXQnLCAnYXNzZXRzL3Nwcml0ZXMvaGVyb19hdHRhY2tfc2hlZXQucG5nJywge1xuICAgICAgICBmcmFtZVdpZHRoOiA5NixcbiAgICAgICAgZnJhbWVIZWlnaHQ6IDY0LFxuICAgICAgfSk7XG4gICAgfVxuICAgIGlmICghdGhpcy50ZXh0dXJlcy5leGlzdHMoJ2hlcm9fanVtcF9zaGVldCcpKSB7XG4gICAgICB0aGlzLmxvYWQuc3ByaXRlc2hlZXQoJ2hlcm9fanVtcF9zaGVldCcsICdhc3NldHMvc3ByaXRlcy9oZXJvX2p1bXBfc2hlZXQucG5nJywge1xuICAgICAgICBmcmFtZVdpZHRoOiA2NCxcbiAgICAgICAgZnJhbWVIZWlnaHQ6IDY0LFxuICAgICAgfSk7XG4gICAgfVxuICAgIGlmICghdGhpcy50ZXh0dXJlcy5leGlzdHMoJ2hlcm9faWRsZV9zaGVldCcpKSB7XG4gICAgICB0aGlzLmxvYWQuc3ByaXRlc2hlZXQoJ2hlcm9faWRsZV9zaGVldCcsICdhc3NldHMvc3ByaXRlcy9oZXJvX2lkbGVfc2hlZXQucG5nJywge1xuICAgICAgICBmcmFtZVdpZHRoOiA2NCxcbiAgICAgICAgZnJhbWVIZWlnaHQ6IDY0LFxuICAgICAgfSk7XG4gICAgfVxuICAgIGlmICghdGhpcy50ZXh0dXJlcy5leGlzdHMoJ2hlcm9fZ2FwX2p1bXBfc2hlZXQnKSkge1xuICAgICAgdGhpcy5sb2FkLnNwcml0ZXNoZWV0KCdoZXJvX2dhcF9qdW1wX3NoZWV0JywgJ2Fzc2V0cy9zcHJpdGVzL2hlcm9fZ2FwX2p1bXBfc2hlZXQucG5nJywge1xuICAgICAgICBmcmFtZVdpZHRoOiA2NCxcbiAgICAgICAgZnJhbWVIZWlnaHQ6IDY0LFxuICAgICAgfSk7XG4gICAgfVxuICAgIGlmICghdGhpcy50ZXh0dXJlcy5leGlzdHMoJ2hlcm9fbGVkZ2VfanVtcF9zaGVldCcpKSB7XG4gICAgICB0aGlzLmxvYWQuc3ByaXRlc2hlZXQoJ2hlcm9fbGVkZ2VfanVtcF9zaGVldCcsICdhc3NldHMvc3ByaXRlcy9oZXJvX2xlZGdlX2p1bXBfc2hlZXQucG5nJywge1xuICAgICAgICBmcmFtZVdpZHRoOiA2NCxcbiAgICAgICAgZnJhbWVIZWlnaHQ6IDY0LFxuICAgICAgfSk7XG4gICAgfVxuICAgIGlmICghdGhpcy50ZXh0dXJlcy5leGlzdHMoJ2hlcm9fc3dvcmRfZHJhd19zaGVldCcpKSB7XG4gICAgICB0aGlzLmxvYWQuc3ByaXRlc2hlZXQoJ2hlcm9fc3dvcmRfZHJhd19zaGVldCcsICdhc3NldHMvc3ByaXRlcy9oZXJvX3N3b3JkX2RyYXdfc2hlZXQucG5nJywge1xuICAgICAgICBmcmFtZVdpZHRoOiA2NCxcbiAgICAgICAgZnJhbWVIZWlnaHQ6IDY0LFxuICAgICAgfSk7XG4gICAgfVxuICAgIGlmICghdGhpcy50ZXh0dXJlcy5leGlzdHMoJ2hlcm9faGFuZ19zaGVldCcpKSB7XG4gICAgICB0aGlzLmxvYWQuc3ByaXRlc2hlZXQoJ2hlcm9faGFuZ19zaGVldCcsICdhc3NldHMvc3ByaXRlcy9oZXJvX2hhbmdfc2hlZXQucG5nJywge1xuICAgICAgICBmcmFtZVdpZHRoOiA2NCxcbiAgICAgICAgZnJhbWVIZWlnaHQ6IDY0LFxuICAgICAgfSk7XG4gICAgfVxuICAgIGlmICghdGhpcy50ZXh0dXJlcy5leGlzdHMoJ2R1bmdlb25fdGlsZXMnKSkge1xuICAgICAgdGhpcy5sb2FkLnNwcml0ZXNoZWV0KCdkdW5nZW9uX3RpbGVzJywgJ2Fzc2V0cy9zcHJpdGVzL2R1bmdlb25fdGlsZXMucG5nJywge1xuICAgICAgICBmcmFtZVdpZHRoOiBUSUxFX1NJWkUsXG4gICAgICAgIGZyYW1lSGVpZ2h0OiBUSUxFX1NJWkUsXG4gICAgICB9KTtcbiAgICB9XG4gICAgaWYgKCF0aGlzLnRleHR1cmVzLmV4aXN0cygnZ3VhcmRfc2hlZXQnKSkge1xuICAgICAgdGhpcy5sb2FkLnNwcml0ZXNoZWV0KCdndWFyZF9zaGVldCcsICdhc3NldHMvc3ByaXRlcy9ndWFyZF9zaGVldC5wbmcnLCB7XG4gICAgICAgIGZyYW1lV2lkdGg6IDY0LFxuICAgICAgICBmcmFtZUhlaWdodDogNjQsXG4gICAgICB9KTtcbiAgICB9XG4gICAgaWYgKCF0aGlzLnRleHR1cmVzLmV4aXN0cygnaXJvbl9nYXRlX2JhcnMnKSkge1xuICAgICAgdGhpcy5sb2FkLmltYWdlKCdpcm9uX2dhdGVfYmFycycsICdhc3NldHMvc3ByaXRlcy9pcm9uX2dhdGVfYmFycy5wbmcnKTtcbiAgICB9XG4gICAgZm9yIChsZXQgdCA9IDE7IHQgPD0gNTsgdCsrKSB7XG4gICAgICBjb25zdCBrZXkgPSBgdGlsZXNfdGhlbWVfJHt0fWA7XG4gICAgICBpZiAoIXRoaXMudGV4dHVyZXMuZXhpc3RzKGtleSkpIHtcbiAgICAgICAgdGhpcy5sb2FkLnNwcml0ZXNoZWV0KGtleSwgYGFzc2V0cy9zcHJpdGVzL3RpbGVzX3RoZW1lXyR7dH0ucG5nYCwge1xuICAgICAgICAgIGZyYW1lV2lkdGg6IFRJTEVfU0laRSxcbiAgICAgICAgICBmcmFtZUhlaWdodDogVElMRV9TSVpFLFxuICAgICAgICB9KTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwdWJsaWMgY3JlYXRlKCk6IHZvaWQge1xuICAgIHRoaXMuY2FtZXJhcy5tYWluLnNldEJhY2tncm91bmRDb2xvcignIzE4MTAwYycpO1xuXG4gICAgdGhpcy5jcmVhdGVFeGl0RG9vclRleHR1cmUoKTtcbiAgICB0aGlzLmNyZWF0ZUFuaW1hdGlvbnMoKTtcbiAgICB0aGlzLmNyZWF0ZUhlcm9TcHJpdGUoKTtcbiAgICB0aGlzLmNyZWF0ZUd1YXJkVmlzdWFscygpO1xuICAgIHRoaXMuY3JlYXRlSW50ZXJhY3RIaW50KCk7XG4gICAgdGhpcy5zZXR1cEtleWJvYXJkKCk7XG5cbiAgICB0aGlzLmJ1aWxkQ3VycmVudExldmVsR2VvbWV0cnkoKTtcbiAgICB0aGlzLnVwZGF0ZUNhbWVyYUxheW91dCgpO1xuXG4gICAgdGhpcy5yZXNpemVIYW5kbGVyID0gKCkgPT4gdGhpcy51cGRhdGVDYW1lcmFMYXlvdXQoKTtcbiAgICB0aGlzLnNjYWxlLm9uKCdyZXNpemUnLCB0aGlzLnJlc2l6ZUhhbmRsZXIpO1xuICAgIHRoaXMuZXZlbnRzLm9uY2UoJ3NodXRkb3duJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMucmVzaXplSGFuZGxlcikge1xuICAgICAgICB0aGlzLnNjYWxlLm9mZigncmVzaXplJywgdGhpcy5yZXNpemVIYW5kbGVyKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMuc3luY0hlcm9WaXN1YWwoKTtcbiAgICB0aGlzLnN5bmNHYXRlc1Zpc3VhbCgpO1xuICAgIHRoaXMuc3luY0d1YXJkVmlzdWFsKDApO1xuICAgIHRoaXMucHVzaEh1ZFVwZGF0ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVFeGl0RG9vclRleHR1cmUoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMudGV4dHVyZXMuZXhpc3RzKCdleGl0X2Rvb3InKSkgcmV0dXJuO1xuICAgIGNvbnN0IGNhbnZhc1RleCA9IHRoaXMudGV4dHVyZXMuY3JlYXRlQ2FudmFzKCdleGl0X2Rvb3InLCBUSUxFX1NJWkUsIFRJTEVfU0laRSAqIDIpO1xuICAgIGlmICghY2FudmFzVGV4KSByZXR1cm47XG4gICAgY29uc3QgY3R4ID0gY2FudmFzVGV4LmdldENvbnRleHQoKTtcbiAgICBjdHguaW1hZ2VTbW9vdGhpbmdFbmFibGVkID0gZmFsc2U7XG5cbiAgICBjb25zdCB3ID0gVElMRV9TSVpFO1xuICAgIGNvbnN0IGggPSBUSUxFX1NJWkUgKiAyO1xuICAgIGNvbnN0IGN4ID0gdyAvIDI7XG5cbiAgICAvLyBXYXJtIGNhcnZlZCBzYW5kc3RvbmUgb3V0ZXIgcG9ydGFsIGZyYW1lXG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjNWMzYTIyJztcbiAgICBjdHguZmlsbFJlY3QoMiwgNCwgdyAtIDQsIGggLSA0KTtcbiAgICBjdHguZmlsbFN0eWxlID0gJyNhODc2NDInO1xuICAgIGN0eC5maWxsUmVjdCg0LCA2LCB3IC0gOCwgaCAtIDYpO1xuICAgIGN0eC5maWxsU3R5bGUgPSAnI2UwYjQ3Mic7XG4gICAgY3R4LmZpbGxSZWN0KDQsIDYsIHcgLSA4LCAyKTtcbiAgICBjdHguZmlsbFJlY3QoNCwgNiwgMiwgaCAtIDYpO1xuXG4gICAgLy8gUG9pbnRlZCBQZXJzaWFuIGFyY2ggZW1lcmFsZC1ncmVlbiAmIGdvbGQgaW5uZXIgZG9vciFcbiAgICBmb3IgKGxldCB5ID0gMTA7IHkgPCBoIC0gMzsgeSsrKSB7XG4gICAgICBjb25zdCBoYWxmID0geSA8IDI4ID8gTWF0aC5mbG9vcigzICsgKHkgLSAxMCkgKiAwLjc4KSA6IDE3O1xuICAgICAgLy8gR29sZCBhcmNoIHRyaW1cbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2U1YjQ0Yyc7XG4gICAgICBjdHguZmlsbFJlY3QoY3ggLSBoYWxmIC0gMSwgeSwgKGhhbGYgKyAxKSAqIDIsIDEpO1xuICAgICAgLy8gRGVlcCBlbWVyYWxkLWphZGUgZG9vciBib2R5XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyMxNDVhNDQnO1xuICAgICAgY3R4LmZpbGxSZWN0KGN4IC0gaGFsZiArIDEsIHksIE1hdGgubWF4KDIsIChoYWxmIC0gMSkgKiAyKSwgMSk7XG4gICAgICAvLyBJbm5lciBsaWdodGVyIGVtZXJhbGQgc2hlZW5cbiAgICAgIGlmIChoYWxmID4gNCkge1xuICAgICAgICBjdHguZmlsbFN0eWxlID0gJyMyMjg3NjUnO1xuICAgICAgICBjdHguZmlsbFJlY3QoY3ggLSBoYWxmICsgMywgeSwgTWF0aC5tYXgoMiwgKGhhbGYgLSAzKSAqIDIpLCAxKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBDZW50ZXIgZG9vciBzZWFtICYgZ2lsZGVkIGdlb21ldHJpYyBwYW5lbHNcbiAgICBjdHguZmlsbFN0eWxlID0gJyMwZDNiMmMnO1xuICAgIGN0eC5maWxsUmVjdChjeCAtIDEsIDE2LCAyLCBoIC0gMTkpO1xuXG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjMzhiODhhJztcbiAgICBjdHguZmlsbFJlY3QoMTIsIDM0LCA5LCAyMik7XG4gICAgY3R4LmZpbGxSZWN0KDI3LCAzNCwgOSwgMjIpO1xuICAgIGN0eC5maWxsUmVjdCgxMiwgNjIsIDksIDI0KTtcbiAgICBjdHguZmlsbFJlY3QoMjcsIDYyLCA5LCAyNCk7XG5cbiAgICAvLyBHb2xkZW4gZ2VvbWV0cmljIGZpbGlncmVlIG91dGxpbmVzXG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJyNmZmQ4N2EnO1xuICAgIGN0eC5saW5lV2lkdGggPSAxO1xuICAgIGN0eC5zdHJva2VSZWN0KDEyLjUsIDM0LjUsIDgsIDIxKTtcbiAgICBjdHguc3Ryb2tlUmVjdCgyNy41LCAzNC41LCA4LCAyMSk7XG4gICAgY3R4LnN0cm9rZVJlY3QoMTIuNSwgNjIuNSwgOCwgMjMpO1xuICAgIGN0eC5zdHJva2VSZWN0KDI3LjUsIDYyLjUsIDgsIDIzKTtcblxuICAgIC8vIFR1cnF1b2lzZSAmIGdvbGQga2V5c3RvbmUgZGlhbW9uZCBhdCBwb2ludGVkIGFwZXhcbiAgICBjdHguZmlsbFN0eWxlID0gJyNmZmQ4N2EnO1xuICAgIGN0eC5maWxsUmVjdChjeCAtIDMsIDcsIDYsIDYpO1xuICAgIGN0eC5maWxsU3R5bGUgPSAnIzRhZDRjNic7XG4gICAgY3R4LmZpbGxSZWN0KGN4IC0gMiwgOCwgNCwgNCk7XG5cbiAgICAvLyBPcm5hdGUgYnJhc3MgcmluZyBrbm9ja2Vyc1xuICAgIGN0eC5maWxsU3R5bGUgPSAnI2ZmY2Y1Yyc7XG4gICAgY3R4LmZpbGxSZWN0KDE3LCA1NywgNCwgNSk7XG4gICAgY3R4LmZpbGxSZWN0KDI3LCA1NywgNCwgNSk7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjZmZmM2M0JztcbiAgICBjdHguZmlsbFJlY3QoMTgsIDU4LCAyLCAyKTtcbiAgICBjdHguZmlsbFJlY3QoMjgsIDU4LCAyLCAyKTtcblxuICAgIC8vIFNhbmRzdG9uZSAmIGdvbGQgdGhyZXNob2xkIGF0IGV4YWN0IGJvdHRvbVxuICAgIGN0eC5maWxsU3R5bGUgPSAnI2M0OTI1Mic7XG4gICAgY3R4LmZpbGxSZWN0KDIsIGggLSAzLCB3IC0gNCwgMyk7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjZmZlM2EzJztcbiAgICBjdHguZmlsbFJlY3QoMiwgaCAtIDMsIHcgLSA0LCAxKTtcblxuICAgIGNhbnZhc1RleC5yZWZyZXNoKCk7XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZUFuaW1hdGlvbnMoKTogdm9pZCB7XG4gICAgY29uc3QgaGVyb0RlZnM6IEFycmF5PHtcbiAgICAgIGtleTogc3RyaW5nO1xuICAgICAgdGV4dHVyZT86IHN0cmluZztcbiAgICAgIHN0YXJ0PzogbnVtYmVyO1xuICAgICAgZW5kPzogbnVtYmVyO1xuICAgICAgZnJhbWVzPzogbnVtYmVyW107XG4gICAgICBmcmFtZVJhdGU6IG51bWJlcjtcbiAgICAgIHJlcGVhdDogbnVtYmVyO1xuICAgIH0+ID0gW1xuICAgICAgeyBrZXk6ICdoZXJvX2lkbGUnLCB0ZXh0dXJlOiAnaGVyb19pZGxlX3NoZWV0Jywgc3RhcnQ6IDAsIGVuZDogMCwgZnJhbWVSYXRlOiAxLCByZXBlYXQ6IC0xIH0sXG4gICAgICB7IGtleTogJ2hlcm9fd2FsaycsIHN0YXJ0OiAxLCBlbmQ6IDYsIGZyYW1lUmF0ZTogMTEsIHJlcGVhdDogLTEgfSxcbiAgICAgIHsga2V5OiAnaGVyb19ydW4nLCBzdGFydDogNywgZW5kOiAxNCwgZnJhbWVSYXRlOiAxNCwgcmVwZWF0OiAtMSB9LFxuICAgICAgeyBrZXk6ICdoZXJvX2NhcmVmdWxfc3RlcCcsIHN0YXJ0OiAxNSwgZW5kOiAyMiwgZnJhbWVSYXRlOiAxOCwgcmVwZWF0OiAwIH0sXG4gICAgICB7IGtleTogJ2hlcm9fdHVybicsIHN0YXJ0OiAyMywgZW5kOiAyOCwgZnJhbWVSYXRlOiAyNiwgcmVwZWF0OiAwIH0sXG4gICAgICB7IGtleTogJ2hlcm9fc3RvcCcsIHN0YXJ0OiAyOSwgZW5kOiAzNSwgZnJhbWVSYXRlOiAyNiwgcmVwZWF0OiAwIH0sXG4gICAgICB7IGtleTogJ2hlcm9fanVtcF91cCcsIHRleHR1cmU6ICdoZXJvX2xlZGdlX2p1bXBfc2hlZXQnLCBzdGFydDogMCwgZW5kOiAxMSwgZnJhbWVSYXRlOiAyMiwgcmVwZWF0OiAwIH0sXG4gICAgICB7IGtleTogJ2hlcm9fanVtcF9md2QnLCB0ZXh0dXJlOiAnaGVyb19nYXBfanVtcF9zaGVldCcsIHN0YXJ0OiAwLCBlbmQ6IDE0LCBmcmFtZVJhdGU6IDI2LCByZXBlYXQ6IDAgfSxcbiAgICAgIHsga2V5OiAnaGVyb19mYWxsJywgdGV4dHVyZTogJ2hlcm9fanVtcF9zaGVldCcsIHN0YXJ0OiA2LCBlbmQ6IDcsIGZyYW1lUmF0ZTogMTAsIHJlcGVhdDogMCB9LFxuICAgICAgeyBrZXk6ICdoZXJvX2xhbmQnLCB0ZXh0dXJlOiAnaGVyb19qdW1wX3NoZWV0Jywgc3RhcnQ6IDgsIGVuZDogOSwgZnJhbWVSYXRlOiAxMCwgcmVwZWF0OiAwIH0sXG4gICAgICB7IGtleTogJ2hlcm9faGFuZycsIHRleHR1cmU6ICdoZXJvX2hhbmdfc2hlZXQnLCBzdGFydDogMCwgZW5kOiAxMiwgZnJhbWVSYXRlOiAxMSwgcmVwZWF0OiAtMSB9LFxuICAgICAgeyBrZXk6ICdoZXJvX2NsaW1iJywgc3RhcnQ6IDY4LCBlbmQ6IDcxLCBmcmFtZVJhdGU6IDEwLCByZXBlYXQ6IDAgfSxcbiAgICAgIHsga2V5OiAnaGVyb19zd29yZF9pZGxlJywgc3RhcnQ6IDcyLCBlbmQ6IDczLCBmcmFtZVJhdGU6IDQsIHJlcGVhdDogLTEgfSxcbiAgICAgIHsga2V5OiAnaGVyb19zd29yZF9kcmF3JywgdGV4dHVyZTogJ2hlcm9fc3dvcmRfZHJhd19zaGVldCcsIHN0YXJ0OiAwLCBlbmQ6IDQsIGZyYW1lUmF0ZTogMjgsIHJlcGVhdDogMCB9LFxuICAgICAgeyBrZXk6ICdoZXJvX3N3b3JkX2F0dGFjaycsIHRleHR1cmU6ICdoZXJvX2F0dGFja19zaGVldCcsIHN0YXJ0OiAwLCBlbmQ6IDcsIGZyYW1lUmF0ZTogMjgsIHJlcGVhdDogMCB9LFxuICAgICAgeyBrZXk6ICdoZXJvX3N3b3JkX2RlZmVuZCcsIHN0YXJ0OiA3OCwgZW5kOiA3OSwgZnJhbWVSYXRlOiA4LCByZXBlYXQ6IC0xIH0sXG4gICAgICB7IGtleTogJ2hlcm9faHVydCcsIHN0YXJ0OiA4MCwgZW5kOiA4MSwgZnJhbWVSYXRlOiAxMCwgcmVwZWF0OiAwIH0sXG4gICAgXTtcblxuICAgIGZvciAoY29uc3QgZCBvZiBoZXJvRGVmcykge1xuICAgICAgaWYgKCF0aGlzLmFuaW1zLmV4aXN0cyhkLmtleSkpIHtcbiAgICAgICAgY29uc3QgdGV4ID0gZC50ZXh0dXJlID8/ICdoZXJvX3NoZWV0JztcbiAgICAgICAgY29uc3QgYW5pbUZyYW1lcyA9IGQuZnJhbWVzXG4gICAgICAgICAgPyB0aGlzLmFuaW1zLmdlbmVyYXRlRnJhbWVOdW1iZXJzKHRleCwgeyBmcmFtZXM6IGQuZnJhbWVzIH0pXG4gICAgICAgICAgOiB0aGlzLmFuaW1zLmdlbmVyYXRlRnJhbWVOdW1iZXJzKHRleCwgeyBzdGFydDogZC5zdGFydCA/PyAwLCBlbmQ6IGQuZW5kID8/IDAgfSk7XG4gICAgICAgIHRoaXMuYW5pbXMuY3JlYXRlKHtcbiAgICAgICAgICBrZXk6IGQua2V5LFxuICAgICAgICAgIGZyYW1lczogYW5pbUZyYW1lcyxcbiAgICAgICAgICBmcmFtZVJhdGU6IGQuZnJhbWVSYXRlLFxuICAgICAgICAgIHJlcGVhdDogZC5yZXBlYXQsXG4gICAgICAgIH0pO1xuICAgICAgfVxuICAgIH1cblxuICAgIGNvbnN0IGd1YXJkRGVmczogQXJyYXk8eyBrZXk6IHN0cmluZzsgc3RhcnQ6IG51bWJlcjsgZW5kOiBudW1iZXI7IGZyYW1lUmF0ZTogbnVtYmVyOyByZXBlYXQ6IG51bWJlciB9PiA9IFtcbiAgICAgIHsga2V5OiAnZ3VhcmRfd2FsaycsIHN0YXJ0OiAwLCBlbmQ6IDMsIGZyYW1lUmF0ZTogOCwgcmVwZWF0OiAtMSB9LFxuICAgICAgeyBrZXk6ICdndWFyZF9pZGxlJywgc3RhcnQ6IDQsIGVuZDogNCwgZnJhbWVSYXRlOiAxLCByZXBlYXQ6IC0xIH0sXG4gICAgICB7IGtleTogJ2d1YXJkX2NoYWxsZW5nZScsIHN0YXJ0OiA1LCBlbmQ6IDUsIGZyYW1lUmF0ZTogMSwgcmVwZWF0OiAwIH0sXG4gICAgICB7IGtleTogJ2d1YXJkX2F0dGFjaycsIHN0YXJ0OiA1LCBlbmQ6IDYsIGZyYW1lUmF0ZTogMTAsIHJlcGVhdDogMCB9LFxuICAgICAgeyBrZXk6ICdndWFyZF9kZWZlbmQnLCBzdGFydDogOCwgZW5kOiA4LCBmcmFtZVJhdGU6IDEsIHJlcGVhdDogLTEgfSxcbiAgICAgIHsga2V5OiAnZ3VhcmRfaHVydCcsIHN0YXJ0OiA5LCBlbmQ6IDksIGZyYW1lUmF0ZTogMSwgcmVwZWF0OiAwIH0sXG4gICAgICB7IGtleTogJ2d1YXJkX2RlZmVhdCcsIHN0YXJ0OiAxMCwgZW5kOiAxMSwgZnJhbWVSYXRlOiA1LCByZXBlYXQ6IDAgfSxcbiAgICBdO1xuXG4gICAgZm9yIChjb25zdCBkIG9mIGd1YXJkRGVmcykge1xuICAgICAgaWYgKCF0aGlzLmFuaW1zLmV4aXN0cyhkLmtleSkpIHtcbiAgICAgICAgdGhpcy5hbmltcy5jcmVhdGUoe1xuICAgICAgICAgIGtleTogZC5rZXksXG4gICAgICAgICAgZnJhbWVzOiB0aGlzLmFuaW1zLmdlbmVyYXRlRnJhbWVOdW1iZXJzKCdndWFyZF9zaGVldCcsIHsgc3RhcnQ6IGQuc3RhcnQsIGVuZDogZC5lbmQgfSksXG4gICAgICAgICAgZnJhbWVSYXRlOiBkLmZyYW1lUmF0ZSxcbiAgICAgICAgICByZXBlYXQ6IGQucmVwZWF0LFxuICAgICAgICB9KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBpZiAoIXRoaXMuYW5pbXMuZXhpc3RzKCd0b3JjaF9mbGlja2VyJykpIHtcbiAgICAgIHRoaXMuYW5pbXMuY3JlYXRlKHtcbiAgICAgICAga2V5OiAndG9yY2hfZmxpY2tlcicsXG4gICAgICAgIGZyYW1lczogdGhpcy5hbmltcy5nZW5lcmF0ZUZyYW1lTnVtYmVycygnZHVuZ2Vvbl90aWxlcycsIHsgc3RhcnQ6IDcsIGVuZDogMTAgfSksXG4gICAgICAgIGZyYW1lUmF0ZTogOCxcbiAgICAgICAgcmVwZWF0OiAtMSxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdHJhY2tMZXZlbE9iajxUIGV4dGVuZHMgUGhhc2VyLkdhbWVPYmplY3RzLkdhbWVPYmplY3Q+KG9iajogVCk6IFQge1xuICAgIHRoaXMubGV2ZWxPYmplY3RzLnB1c2gob2JqKTtcbiAgICByZXR1cm4gb2JqO1xuICB9XG5cbiAgcHJpdmF0ZSBjbGVhckxldmVsR2VvbWV0cnkoKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCBvYmogb2YgdGhpcy5sZXZlbE9iamVjdHMpIHtcbiAgICAgIG9iai5kZXN0cm95KCk7XG4gICAgfVxuICAgIHRoaXMubGV2ZWxPYmplY3RzID0gW107XG4gICAgdGhpcy5nYXRlcyA9IFtdO1xuICAgIHRoaXMudG9yY2hHbG93cyA9IFtdO1xuICAgIHRoaXMuZXhpdEdsb3cgPSB1bmRlZmluZWQ7XG5cbiAgICBmb3IgKGNvbnN0IHAgb2YgdGhpcy5kdXN0UGFydGljbGVzKSB7XG4gICAgICBwLnJlY3QuZGVzdHJveSgpO1xuICAgIH1cbiAgICB0aGlzLmR1c3RQYXJ0aWNsZXMgPSBbXTtcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRDdXJyZW50TGV2ZWxHZW9tZXRyeSgpOiB2b2lkIHtcbiAgICB0aGlzLmNsZWFyTGV2ZWxHZW9tZXRyeSgpO1xuICAgIHRoaXMuYnVpbGRVbmlmb3JtVGlsZUdyaWQoKTtcbiAgICB0aGlzLmJ1aWxkRXhpdERvb3IoKTtcbiAgICB0aGlzLmJ1aWxkSXJvbkdhdGVzKCk7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkVW5pZm9ybVRpbGVHcmlkKCk6IHZvaWQge1xuICAgIGNvbnN0IGxldmVsID0gdGhpcy5jdXJyZW50TGV2ZWw7XG4gICAgY29uc3QgdGhlbWVLZXkgPSBgdGlsZXNfdGhlbWVfJHtsZXZlbC50aGVtZUlkfWA7XG4gICAgdGhpcy5jYW1lcmFzLm1haW4uc2V0QmFja2dyb3VuZENvbG9yKGxldmVsLnRoZW1lQmdIZXgpO1xuXG4gICAgZm9yIChsZXQgciA9IDA7IHIgPCBsZXZlbC5yb3dzOyByKyspIHtcbiAgICAgIGZvciAobGV0IGMgPSAwOyBjIDwgbGV2ZWwuY29sczsgYysrKSB7XG4gICAgICAgIGNvbnN0IGNoID0gdGlsZUNoYXJBdChsZXZlbCwgYywgcik7XG4gICAgICAgIGNvbnN0IHggPSBjICogVElMRV9TSVpFO1xuICAgICAgICBjb25zdCB5ID0gciAqIFRJTEVfU0laRTtcblxuICAgICAgICBpZiAoY2ggPT09ICcjJykge1xuICAgICAgICAgIHRoaXMudHJhY2tMZXZlbE9iaih0aGlzLmFkZC5pbWFnZSh4LCB5LCB0aGVtZUtleSwgMikuc2V0T3JpZ2luKDAsIDApLnNldERlcHRoKDIpKTtcbiAgICAgICAgfSBlbHNlIGlmIChjaCA9PT0gJ0MnKSB7XG4gICAgICAgICAgdGhpcy50cmFja0xldmVsT2JqKHRoaXMuYWRkLmltYWdlKHgsIHksIHRoZW1lS2V5LCAzKS5zZXRPcmlnaW4oMCwgMCkuc2V0RGVwdGgoMikpO1xuICAgICAgICB9IGVsc2UgaWYgKGNoID09PSAnRicpIHtcbiAgICAgICAgICAvLyBBbHRlcm5hdGUgd292ZW4vdGlsZWQgZ2VvbWV0cmljIGZsb29yIGZyaWV6ZSBmcm9tIHRoZSB1cGxvYWRlZCBwYXR0ZXJuXG4gICAgICAgICAgY29uc3QgZnJhbWUgPSAoYyArIHIpICUgMiA9PT0gMCA/IDQgOiAxO1xuICAgICAgICAgIHRoaXMudHJhY2tMZXZlbE9iaih0aGlzLmFkZC5pbWFnZSh4LCB5LCB0aGVtZUtleSwgZnJhbWUpLnNldE9yaWdpbigwLCAwKS5zZXREZXB0aCgyKSk7XG4gICAgICAgIH0gZWxzZSBpZiAoY2ggPT09ICdQJykge1xuICAgICAgICAgIHRoaXMudHJhY2tMZXZlbE9iaih0aGlzLmFkZC5pbWFnZSh4LCB5LCB0aGVtZUtleSwgNSkuc2V0T3JpZ2luKDAsIDApLnNldERlcHRoKDApKTtcbiAgICAgICAgfSBlbHNlIGlmIChjaCA9PT0gJ0EnKSB7XG4gICAgICAgICAgLy8gUmVjZXNzZWQgb3JuYXRlIGFyY2h3YXkgLyBkb21lIGFsY292ZSBmcm9tIHRoZSB1cGxvYWRlZCBwYXR0ZXJuXG4gICAgICAgICAgdGhpcy50cmFja0xldmVsT2JqKHRoaXMuYWRkLmltYWdlKHgsIHksIHRoZW1lS2V5LCA3KS5zZXRPcmlnaW4oMCwgMCkuc2V0RGVwdGgoMCkpO1xuICAgICAgICB9IGVsc2UgaWYgKGNoID09PSAnQicpIHtcbiAgICAgICAgICAvLyBSZWNlc3NlZCBvcm5hdGUgbWVkYWxsaW9uIC8gdGFwZXN0cnkgcGFuZWwgZnJvbSB0aGUgdXBsb2FkZWQgcGF0dGVyblxuICAgICAgICAgIHRoaXMudHJhY2tMZXZlbE9iaih0aGlzLmFkZC5pbWFnZSh4LCB5LCB0aGVtZUtleSwgOCkuc2V0T3JpZ2luKDAsIDApLnNldERlcHRoKDApKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBjb25zdCBpc0RlZXBQaXQgPSBsZXZlbC5waXRSZXNwYXduUm93ICE9PSBudWxsICYmIHIgPj0gbGV2ZWwucGl0UmVzcGF3blJvdyAtIDEgJiYgY2ggPT09ICcuJztcbiAgICAgICAgICBjb25zdCBiZ0ZyYW1lID0gaXNEZWVwUGl0ID8gNiA6IDA7XG4gICAgICAgICAgdGhpcy50cmFja0xldmVsT2JqKHRoaXMuYWRkLmltYWdlKHgsIHksIHRoZW1lS2V5LCBiZ0ZyYW1lKS5zZXRPcmlnaW4oMCwgMCkuc2V0RGVwdGgoMCkpO1xuXG4gICAgICAgICAgaWYgKGNoID09PSAnVCcpIHtcbiAgICAgICAgICAgIC8vIE9ybmF0ZSBoYW5naW5nIGJyYXNzIFBlcnNpYW4gbGFudGVybiB3aXRoIHdhcm0gYW1iZXItZ29sZCBnbG93XG4gICAgICAgICAgICBjb25zdCBnbG93ID0gdGhpcy50cmFja0xldmVsT2JqKFxuICAgICAgICAgICAgICB0aGlzLmFkZC5jaXJjbGUoeCArIFRJTEVfU0laRSAqIDAuNSwgeSArIFRJTEVfU0laRSAqIDAuNTIsIDQwLCAweGZmYWEzOCwgMC4xNykuc2V0RGVwdGgoMSksXG4gICAgICAgICAgICApO1xuICAgICAgICAgICAgdGhpcy50b3JjaEdsb3dzLnB1c2goZ2xvdyk7XG5cbiAgICAgICAgICAgIGNvbnN0IGxhbnRlcm4gPSB0aGlzLnRyYWNrTGV2ZWxPYmooXG4gICAgICAgICAgICAgIHRoaXMuYWRkLnNwcml0ZSh4LCB5LCAnZHVuZ2Vvbl90aWxlcycsIDcpLnNldE9yaWdpbigwLCAwKS5zZXREZXB0aCgxKSxcbiAgICAgICAgICAgICk7XG4gICAgICAgICAgICBsYW50ZXJuLnBsYXkoJ3RvcmNoX2ZsaWNrZXInKTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBDcmlzcCB0b3AtZWRnZSBmbG9vciByaW0gaW5kaWNhdG9yIHNvIHRoZSBleGFjdCB3YWxraW5nIHBsYW5lIHJlYWRzIGNsZWFubHkgYWdhaW5zdCBkYXJrIGNvcnJpZG9yc1xuICAgIGNvbnN0IGdmeCA9IHRoaXMudHJhY2tMZXZlbE9iaih0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDMpKTtcbiAgICBnZngubGluZVN0eWxlKDEsIGxldmVsLnRoZW1lUmltQ29sb3IsIDAuNDIpO1xuICAgIGZvciAobGV0IHIgPSAwOyByIDwgbGV2ZWwucm93czsgcisrKSB7XG4gICAgICBmb3IgKGxldCBjID0gMDsgYyA8IGxldmVsLmNvbHM7IGMrKykge1xuICAgICAgICBpZiAodGlsZUNoYXJBdChsZXZlbCwgYywgcikgPT09ICdGJykge1xuICAgICAgICAgIGdmeC5saW5lQmV0d2VlbihjICogVElMRV9TSVpFLCByICogVElMRV9TSVpFLCAoYyArIDEpICogVElMRV9TSVpFLCByICogVElMRV9TSVpFKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRFeGl0RG9vcigpOiB2b2lkIHtcbiAgICBjb25zdCBsZXZlbCA9IHRoaXMuY3VycmVudExldmVsO1xuICAgIGNvbnN0IHggPSBsZXZlbC5leGl0Q29sICogVElMRV9TSVpFO1xuICAgIGNvbnN0IHRvcFkgPSBsZXZlbC5leGl0VG9wUm93ICogVElMRV9TSVpFO1xuXG4gICAgdGhpcy5leGl0R2xvdyA9IHRoaXMudHJhY2tMZXZlbE9iaihcbiAgICAgIHRoaXMuYWRkXG4gICAgICAgIC5jaXJjbGUoeCArIFRJTEVfU0laRSAqIDAuNSwgdG9wWSArIFRJTEVfU0laRSAqIDEuMDUsIDQyLCAweDNlZDg5YSwgMC4yMClcbiAgICAgICAgLnNldERlcHRoKDEuNSksXG4gICAgKTtcblxuICAgIHRoaXMudHJhY2tMZXZlbE9iaih0aGlzLmFkZC5pbWFnZSh4LCB0b3BZLCAnZXhpdF9kb29yJykuc2V0T3JpZ2luKDAsIDApLnNldERlcHRoKDIuNSkpO1xuXG4gICAgY29uc3QgbGFiZWwgPSB0aGlzLnRyYWNrTGV2ZWxPYmooXG4gICAgICB0aGlzLmFkZFxuICAgICAgICAudGV4dCh4ICsgVElMRV9TSVpFICogMC41LCB0b3BZICsgMiwgJ1x1MDYyRVx1MDYzMVx1MDY0OFx1MDYyQycsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnVmF6aXJtYXRuLCBUYWhvbWEsIHNhbnMtc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTBweCcsXG4gICAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgICAgY29sb3I6ICcjYjhmZmRmJyxcbiAgICAgICAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjMTcyZTI2JyxcbiAgICAgICAgICBwYWRkaW5nOiB7IHg6IDQsIHk6IDEgfSxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUsIDEpXG4gICAgICAgIC5zZXREZXB0aCg2LjUpLFxuICAgICk7XG4gICAgbGFiZWwuc2V0QWxwaGEoMC45NSk7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkSXJvbkdhdGVzKCk6IHZvaWQge1xuICAgIGNvbnN0IGhvdXNpbmdHZnggPSB0aGlzLnRyYWNrTGV2ZWxPYmoodGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCg2KSk7XG5cbiAgICBmb3IgKGNvbnN0IGRlZiBvZiB0aGlzLmN1cnJlbnRMZXZlbC5nYXRlcykge1xuICAgICAgY29uc3QgeCA9IGRlZi5jb2wgKiBUSUxFX1NJWkU7XG4gICAgICBjb25zdCB0b3BZID0gZGVmLnRvcFJvdyAqIFRJTEVfU0laRTtcblxuICAgICAgY29uc3QgYmFyc1Nwcml0ZSA9IHRoaXMudHJhY2tMZXZlbE9iaihcbiAgICAgICAgdGhpcy5hZGQuaW1hZ2UoeCwgdG9wWSwgJ2lyb25fZ2F0ZV9iYXJzJykuc2V0T3JpZ2luKDAsIDApLnNldERlcHRoKDQpLFxuICAgICAgKTtcblxuICAgICAgLy8gT3JuYXRlIGJyb256ZSAmIGdvbGQgRWFzdGVybiBnYXRlIGxpbnRlbCBob3VzaW5nIGJvbHRlZCB0byBjZWlsaW5nXG4gICAgICBob3VzaW5nR2Z4LmZpbGxTdHlsZSgweDNhMjQxOCwgMSk7XG4gICAgICBob3VzaW5nR2Z4LmZpbGxSZWN0KHgsIHRvcFkgLSA0LCBUSUxFX1NJWkUsIDYpO1xuICAgICAgaG91c2luZ0dmeC5saW5lU3R5bGUoMSwgMHhkOWE0NDEsIDAuOTUpO1xuICAgICAgaG91c2luZ0dmeC5zdHJva2VSZWN0KHggKyAwLjUsIHRvcFkgLSAzLjUsIFRJTEVfU0laRSAtIDEsIDUpO1xuXG4gICAgICBsZXQgcGxhdGVCb2R5OiBQaGFzZXIuR2FtZU9iamVjdHMuUmVjdGFuZ2xlIHwgdW5kZWZpbmVkO1xuICAgICAgbGV0IHBsYXRlUmltOiBQaGFzZXIuR2FtZU9iamVjdHMuUmVjdGFuZ2xlIHwgdW5kZWZpbmVkO1xuXG4gICAgICBpZiAoZGVmLnBsYXRlQ29sICE9PSBudWxsKSB7XG4gICAgICAgIGNvbnN0IHB4ID0gZGVmLnBsYXRlQ29sICogVElMRV9TSVpFICsgVElMRV9TSVpFICogMC41O1xuICAgICAgICBjb25zdCBweSA9IHRpbGVUb3BZKGRlZi5mbG9vclJvdyk7XG4gICAgICAgIHBsYXRlQm9keSA9IHRoaXMudHJhY2tMZXZlbE9iaihcbiAgICAgICAgICB0aGlzLmFkZC5yZWN0YW5nbGUocHgsIHB5IC0gMiwgMzQsIDQsIDB4MmM4Yzg1LCAxKS5zZXRPcmlnaW4oMC41LCAwLjUpLnNldERlcHRoKDMuNSksXG4gICAgICAgICk7XG4gICAgICAgIHBsYXRlUmltID0gdGhpcy50cmFja0xldmVsT2JqKFxuICAgICAgICAgIHRoaXMuYWRkLnJlY3RhbmdsZShweCwgcHkgLSAzLjUsIDI2LCAyLCAweGZmZDA2ZSwgMC45Mikuc2V0T3JpZ2luKDAuNSwgMC41KS5zZXREZXB0aCgzLjYpLFxuICAgICAgICApO1xuICAgICAgfVxuXG4gICAgICB0aGlzLmdhdGVzLnB1c2goe1xuICAgICAgICBkZWYsXG4gICAgICAgIHN0YXR1czogJ2Nsb3NlZCcsXG4gICAgICAgIG9wZW5Qcm9ncmVzczogMCxcbiAgICAgICAgcHV6emxlVHJpZ2dlcmVkOiBmYWxzZSxcbiAgICAgICAgcHV6emxlU29sdmVkOiBmYWxzZSxcbiAgICAgICAgcGxhdGVQcmVzc2VkOiBmYWxzZSxcbiAgICAgICAgYmFyc1Nwcml0ZSxcbiAgICAgICAgcGxhdGVCb2R5LFxuICAgICAgICBwbGF0ZVJpbSxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlSGVyb1Nwcml0ZSgpOiB2b2lkIHtcbiAgICB0aGlzLmhlcm9TcHJpdGUgPSB0aGlzLmFkZFxuICAgICAgLnNwcml0ZSh0aGlzLmhlcm8ueCwgdGhpcy5oZXJvLnksICdoZXJvX2lkbGVfc2hlZXQnLCAwKVxuICAgICAgLnNldE9yaWdpbigwLjUsIDEuMClcbiAgICAgIC5zZXREZXB0aCg1KTtcblxuICAgIHRoaXMuaGVyb0hwQmcgPSB0aGlzLmFkZFxuICAgICAgLnJlY3RhbmdsZSgwLCAwLCAyOCwgNSwgMHgxYTEwMGMsIDAuOSlcbiAgICAgIC5zZXRTdHJva2VTdHlsZSgxLCAweGQ5YTQ0MSwgMC45KVxuICAgICAgLnNldERlcHRoKDcpXG4gICAgICAuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgdGhpcy5oZXJvSHBGaWxsID0gdGhpcy5hZGRcbiAgICAgIC5yZWN0YW5nbGUoMCwgMCwgMjYsIDMsIDB4M2VkODlhLCAxKVxuICAgICAgLnNldE9yaWdpbigwLCAwLjUpXG4gICAgICAuc2V0RGVwdGgoNy4xKVxuICAgICAgLnNldFZpc2libGUoZmFsc2UpO1xuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVHdWFyZFZpc3VhbHMoKTogdm9pZCB7XG4gICAgY29uc3Qgc3ByaXRlID0gdGhpcy5hZGRcbiAgICAgIC5zcHJpdGUoMCwgMCwgJ2d1YXJkX3NoZWV0JywgNClcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAxLjApXG4gICAgICAuc2V0RGVwdGgoNSlcbiAgICAgIC5zZXRWaXNpYmxlKGZhbHNlKTtcblxuICAgIGNvbnN0IGJnID0gdGhpcy5hZGQucmVjdGFuZ2xlKDAsIDAsIDE4LCAxOCwgMHgyYTE4MTAsIDAuOTUpLnNldFN0cm9rZVN0eWxlKDEuNSwgMHhmZmM2NWMsIDEpO1xuICAgIGNvbnN0IHFCYWRnZVRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJz8nLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdtb25vc3BhY2UsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzEzcHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjZmZlMDgyJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41Mik7XG5cbiAgICBjb25zdCBxQmFkZ2UgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCwgW2JnLCBxQmFkZ2VUZXh0XSkuc2V0RGVwdGgoNykuc2V0VmlzaWJsZShmYWxzZSk7XG5cbiAgICBjb25zdCBocEJhckJnID0gdGhpcy5hZGRcbiAgICAgIC5yZWN0YW5nbGUoMCwgMCwgMjgsIDUsIDB4MWExMDBjLCAwLjkpXG4gICAgICAuc2V0U3Ryb2tlU3R5bGUoMSwgMHhkOWE0NDEsIDAuOSlcbiAgICAgIC5zZXREZXB0aCg3KVxuICAgICAgLnNldFZpc2libGUoZmFsc2UpO1xuICAgIGNvbnN0IGhwQmFyRmlsbCA9IHRoaXMuYWRkXG4gICAgICAucmVjdGFuZ2xlKDAsIDAsIDI2LCAzLCAweGU4NGE0YSwgMSlcbiAgICAgIC5zZXRPcmlnaW4oMCwgMC41KVxuICAgICAgLnNldERlcHRoKDcuMSlcbiAgICAgIC5zZXRWaXNpYmxlKGZhbHNlKTtcblxuICAgIHRoaXMuZ3VhcmQgPSB7XG4gICAgICBwaGFzZTogJ2hpZGRlbicsXG4gICAgICBjb21iYXRBY3Rpb246ICdhcHByb2FjaCcsXG4gICAgICBnYXRlSWQ6IG51bGwsXG4gICAgICB4OiAwLFxuICAgICAgeTogMCxcbiAgICAgIGZhY2luZzogLTEsXG4gICAgICB0YXJnZXRYOiAwLFxuICAgICAgZXhpdFg6IDAsXG4gICAgICB0aW1lcjogMCxcbiAgICAgIGhwOiAzLFxuICAgICAgbWF4SHA6IDMsXG4gICAgICBzdHJpa2VIaXRBcHBsaWVkOiBmYWxzZSxcbiAgICAgIHNwcml0ZSxcbiAgICAgIHFCYWRnZSxcbiAgICAgIHFCYWRnZVRleHQsXG4gICAgICBocEJhckJnLFxuICAgICAgaHBCYXJGaWxsLFxuICAgICAgbGFzdEFuaW1LZXk6ICcnLFxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZUludGVyYWN0SGludCgpOiB2b2lkIHtcbiAgICBjb25zdCBsYWJlbCA9IGlzQ29hcnNlUG9pbnRlcigpID8gJ1x1MDYyOFx1MDYyN1x1MDYzMiBcdTA2QTlcdTA2MzFcdTA2MkZcdTA2NDYgXHUwNjJGXHUwNjMxXHUwNjQ4XHUwNjI3XHUwNjMyXHUwNjQ3JyA6ICdFIFx1MjAxNCBcdTA2MjhcdTA2MjdcdTA2MzIgXHUwNkE5XHUwNjMxXHUwNjJGXHUwNjQ2JztcbiAgICB0aGlzLmludGVyYWN0SGludFRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgbGFiZWwsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1ZhemlybWF0biwgVGFob21hLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxMXB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZjRkNCcsXG4gICAgICAgIGJhY2tncm91bmRDb2xvcjogJyMyYzFhMTInLFxuICAgICAgICBwYWRkaW5nOiB7IHg6IDYsIHk6IDMgfSxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KTtcblxuICAgIGNvbnN0IGJvcmRlciA9IHRoaXMuYWRkXG4gICAgICAucmVjdGFuZ2xlKDAsIDAsIHRoaXMuaW50ZXJhY3RIaW50VGV4dC53aWR0aCArIDQsIHRoaXMuaW50ZXJhY3RIaW50VGV4dC5oZWlnaHQgKyA0KVxuICAgICAgLnNldFN0cm9rZVN0eWxlKDEuNSwgMHhlNWI0NGMsIDAuOTUpXG4gICAgICAuc2V0RmlsbFN0eWxlKDB4MDAwMDAwLCAwKTtcblxuICAgIHRoaXMuaW50ZXJhY3RIaW50ID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDAsIFt0aGlzLmludGVyYWN0SGludFRleHQsIGJvcmRlcl0pLnNldERlcHRoKDgpLnNldFZpc2libGUoZmFsc2UpO1xuICB9XG5cbiAgcHJpdmF0ZSBzZXR1cEtleWJvYXJkKCk6IHZvaWQge1xuICAgIGNvbnN0IGtiID0gdGhpcy5pbnB1dC5rZXlib2FyZDtcbiAgICBpZiAoIWtiKSByZXR1cm47XG4gICAgdGhpcy5jdXJzb3JzID0ga2IuY3JlYXRlQ3Vyc29yS2V5cygpO1xuICAgIHRoaXMua2V5QSA9IGtiLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuQSk7XG4gICAgdGhpcy5rZXlEID0ga2IuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5EKTtcbiAgICB0aGlzLmtleVcgPSBrYi5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLlcpO1xuICAgIHRoaXMua2V5UyA9IGtiLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuUyk7XG4gICAgdGhpcy5rZXlDID0ga2IuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5DKTtcbiAgICB0aGlzLmtleUUgPSBrYi5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLkUpO1xuICAgIHRoaXMua2V5RiA9IGtiLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuRik7XG4gICAgdGhpcy5rZXlKID0ga2IuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5KKTtcbiAgICB0aGlzLmtleUsgPSBrYi5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLkspO1xuICAgIHRoaXMua2V5WiA9IGtiLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuWik7XG4gICAgdGhpcy5rZXlYID0ga2IuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5YKTtcbiAgICB0aGlzLmtleUN0cmwgPSBrYi5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLkNUUkwpO1xuICAgIHRoaXMua2V5U3BhY2UgPSBrYi5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLlNQQUNFKTtcbiAgICB0aGlzLmtleVNoaWZ0ID0ga2IuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5TSElGVCk7XG4gICAgdGhpcy5rZXlSID0ga2IuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5SKTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlQ2FtZXJhTGF5b3V0KCk6IHZvaWQge1xuICAgIGNvbnN0IGNhbSA9IHRoaXMuY2FtZXJhcy5tYWluO1xuICAgIGlmICghY2FtKSByZXR1cm47XG4gICAgY29uc3QgdncgPSB0aGlzLnNjYWxlLndpZHRoO1xuICAgIGNvbnN0IHZoID0gdGhpcy5zY2FsZS5oZWlnaHQ7XG5cbiAgICBjb25zdCB3b3JsZFcgPSB0aGlzLmN1cnJlbnRMZXZlbC5jb2xzICogVElMRV9TSVpFO1xuICAgIGNvbnN0IHdvcmxkSCA9IHRoaXMuY3VycmVudExldmVsLnJvd3MgKiBUSUxFX1NJWkU7XG4gICAgY29uc3QgcmVmVyA9IE1hdGgubWluKHdvcmxkVywgMTYgKiBUSUxFX1NJWkUpO1xuICAgIGNvbnN0IHJlZkggPSBNYXRoLm1pbih3b3JsZEgsIDEwICogVElMRV9TSVpFKTtcblxuICAgIGNvbnN0IHNjYWxlWCA9IHZ3IC8gcmVmVztcbiAgICBjb25zdCBzY2FsZVkgPSB2aCAvIHJlZkg7XG4gICAgY29uc3QgcmF3Wm9vbSA9IE1hdGgubWluKHNjYWxlWCwgc2NhbGVZKTtcbiAgICBjb25zdCB6b29tID0gTWF0aC5tYXgoMC44NSwgTWF0aC5taW4oMi40LCByYXdab29tICogMC45NikpO1xuXG4gICAgY2FtLnNldFpvb20oem9vbSk7XG5cbiAgICBjb25zdCB2aXNpYmxlV29ybGRXID0gdncgLyB6b29tO1xuICAgIGNvbnN0IHZpc2libGVXb3JsZEggPSB2aCAvIHpvb207XG4gICAgaWYgKHdvcmxkVyA+IHZpc2libGVXb3JsZFcgKyAyIHx8IHdvcmxkSCA+IHZpc2libGVXb3JsZEggKyAyKSB7XG4gICAgICBjYW0uc2V0Qm91bmRzKDAsIDAsIHdvcmxkVywgd29ybGRIKTtcbiAgICAgIGNhbS5zdGFydEZvbGxvdyh0aGlzLmhlcm9TcHJpdGUsIHRydWUsIDAuMTQsIDAuMTQpO1xuICAgICAgY2FtLmNlbnRlck9uKHRoaXMuaGVyby54LCB0aGlzLmhlcm8ueSAtIDIwKTtcbiAgICB9IGVsc2Uge1xuICAgICAgY2FtLnN0b3BGb2xsb3coKTtcbiAgICAgIGNhbS5yZW1vdmVCb3VuZHMoKTtcbiAgICAgIGNhbS5jZW50ZXJPbih3b3JsZFcgKiAwLjUsIHdvcmxkSCAqIDAuNSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBpc1RpbGVCbG9ja2VkID0gKGNvbDogbnVtYmVyLCByb3c6IG51bWJlcik6IGJvb2xlYW4gPT4ge1xuICAgIGlmIChpc1NvbGlkVGlsZUF0KHRoaXMuY3VycmVudExldmVsLCBjb2wsIHJvdykpIHJldHVybiB0cnVlO1xuICAgIGZvciAoY29uc3QgZyBvZiB0aGlzLmdhdGVzKSB7XG4gICAgICBpZiAoZy5kZWYuY29sID09PSBjb2wgJiYgcm93ID49IGcuZGVmLnRvcFJvdyAmJiByb3cgPD0gZy5kZWYuYm90dG9tUm93KSB7XG4gICAgICAgIGlmIChnLm9wZW5Qcm9ncmVzcyA8IDAuNzIpIHtcbiAgICAgICAgICByZXR1cm4gdHJ1ZTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cbiAgICByZXR1cm4gZmFsc2U7XG4gIH07XG5cbiAgcHVibGljIGxvYWRMZXZlbChsZXZlbElkOiBudW1iZXIsIHByZXNlcnZlU2NvcmUgPSBmYWxzZSk6IHZvaWQge1xuICAgIHRoaXMuY3VycmVudExldmVsID0gZ2V0TGV2ZWxCeUlkKGxldmVsSWQpO1xuICAgIGlmICghcHJlc2VydmVTY29yZSkge1xuICAgICAgdGhpcy5zY29yZSA9IDA7XG4gICAgfVxuICAgIHRoaXMuaGVybyA9IGNyZWF0ZUluaXRpYWxIZXJvKHRoaXMuY3VycmVudExldmVsLnNwYXduQ29sLCB0aGlzLmN1cnJlbnRMZXZlbC5zcGF3bkZsb29yUm93KTtcbiAgICB0aGlzLmxhc3RTYWZlUG9zID0geyB4OiB0aGlzLmhlcm8ueCwgeTogdGhpcy5oZXJvLnkgfTtcbiAgICB0aGlzLndyb25nQW5zd2VyQ291bnQgPSAwO1xuICAgIHRoaXMuYWN0aXZlUXVlc3Rpb24gPSBudWxsO1xuICAgIHRoaXMubmVhcmJ5R2F0ZUlkID0gbnVsbDtcbiAgICB0aGlzLmV4aXRSZWFjaGVkID0gZmFsc2U7XG4gICAgdGhpcy5waXRSZXNwYXduVGltZXIgPSAwO1xuICAgIHRoaXMucXVldWVkSW50ZXJhY3QgPSBmYWxzZTtcbiAgICB0aGlzLnF1ZXVlZEF0dGFjayA9IGZhbHNlO1xuICAgIHRoaXMuZm9yY2VkRGVmZW5kID0gZmFsc2U7XG4gICAgdGhpcy5sYXN0QW5pbUtleSA9ICcnO1xuICAgIHRoaXMubGFzdEh1ZEtleSA9ICcnO1xuXG4gICAgdGhpcy5ndWFyZC5waGFzZSA9ICdoaWRkZW4nO1xuICAgIHRoaXMuZ3VhcmQuY29tYmF0QWN0aW9uID0gJ2FwcHJvYWNoJztcbiAgICB0aGlzLmd1YXJkLmdhdGVJZCA9IG51bGw7XG4gICAgdGhpcy5ndWFyZC50aW1lciA9IDA7XG4gICAgdGhpcy5ndWFyZC5ocCA9IHRoaXMuY3VycmVudExldmVsLmd1YXJkSHA7XG4gICAgdGhpcy5ndWFyZC5tYXhIcCA9IHRoaXMuY3VycmVudExldmVsLmd1YXJkSHA7XG4gICAgdGhpcy5ndWFyZC5sYXN0QW5pbUtleSA9ICcnO1xuICAgIHRoaXMuZ3VhcmQuc3ByaXRlLnNldFZpc2libGUoZmFsc2UpLnNldEFscGhhKDEpO1xuICAgIHRoaXMuZ3VhcmQucUJhZGdlLnNldFZpc2libGUoZmFsc2UpO1xuICAgIHRoaXMuZ3VhcmQuaHBCYXJCZy5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB0aGlzLmd1YXJkLmhwQmFyRmlsbC5zZXRWaXNpYmxlKGZhbHNlKTtcblxuICAgIHRoaXMuYnVpbGRDdXJyZW50TGV2ZWxHZW9tZXRyeSgpO1xuICAgIHRoaXMuc3luY0hlcm9WaXN1YWwoKTtcbiAgICB0aGlzLnN5bmNHYXRlc1Zpc3VhbCgpO1xuICAgIHRoaXMuc3luY0d1YXJkVmlzdWFsKDApO1xuICAgIHRoaXMudXBkYXRlQ2FtZXJhTGF5b3V0KCk7XG5cbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICd0aXRsZScpIHtcbiAgICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIH1cblxuICAgIHRoaXMuY2FsbGJhY2tzPy5vbk1hdGhQdXp6bGVDbG9zZSgpO1xuICAgIHRoaXMucHVzaEh1ZFVwZGF0ZSgpO1xuICB9XG5cbiAgcHVibGljIGdldEN1cnJlbnRMZXZlbCgpOiBMZXZlbERlZmluaXRpb24ge1xuICAgIHJldHVybiB0aGlzLmN1cnJlbnRMZXZlbDtcbiAgfVxuXG4gIHB1YmxpYyBpc0V4aXRSZWFjaGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLmV4aXRSZWFjaGVkO1xuICB9XG5cbiAgcHVibGljIGlzSW5Db21iYXQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMuZ3VhcmQucGhhc2UgPT09ICdjb21iYXQnO1xuICB9XG5cbiAgcHVibGljIHNldFNjcmVlbihzY3JlZW46IFNjcmVlblN0YXRlKTogdm9pZCB7XG4gICAgdGhpcy5zY3JlZW4gPSBzY3JlZW47XG4gICAgaWYgKHNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICB0aGlzLnByZXZKdW1wRG93biA9IHRydWU7XG4gICAgICB0aGlzLnByZXZHcmFiRG93biA9IHRydWU7XG4gICAgICB0aGlzLnByZXZJbnRlcmFjdERvd24gPSB0cnVlO1xuICAgICAgdGhpcy5wcmV2QXR0YWNrRG93biA9IHRydWU7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGlzTmVhckdyYWJiYWJsZUxlZGdlKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiBoYXNHcmFiYmFibGVMZWRnZU5lYXIodGhpcy5oZXJvLCB0aGlzLmlzVGlsZUJsb2NrZWQpO1xuICB9XG5cbiAgcHVibGljIGdldFNjcmVlbigpOiBTY3JlZW5TdGF0ZSB7XG4gICAgcmV0dXJuIHRoaXMuc2NyZWVuO1xuICB9XG5cbiAgcHVibGljIHNldFBhdXNlZChwOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5wYXVzZWQgPSBwO1xuICB9XG5cbiAgcHVibGljIGdldFNjb3JlKCk6IG51bWJlciB7XG4gICAgcmV0dXJuIHRoaXMuc2NvcmU7XG4gIH1cblxuICBwdWJsaWMgZ2V0V3JvbmdBbnN3ZXJDb3VudCgpOiBudW1iZXIge1xuICAgIHJldHVybiB0aGlzLndyb25nQW5zd2VyQ291bnQ7XG4gIH1cblxuICBwdWJsaWMgZ2V0U29sdmVkR2F0ZXNDb3VudCgpOiBudW1iZXIge1xuICAgIHJldHVybiB0aGlzLmdhdGVzLmZpbHRlcigoZykgPT4gZy5wdXp6bGVTb2x2ZWQpLmxlbmd0aDtcbiAgfVxuXG4gIHB1YmxpYyBnZXRUb3RhbEdhdGVzQ291bnQoKTogbnVtYmVyIHtcbiAgICByZXR1cm4gdGhpcy5nYXRlcy5sZW5ndGg7XG4gIH1cblxuICBwdWJsaWMgZ2V0TmVhcmJ5R2F0ZUlkKCk6IG51bWJlciB8IG51bGwge1xuICAgIHJldHVybiB0aGlzLm5lYXJieUdhdGVJZDtcbiAgfVxuXG4gIHB1YmxpYyBnZXRBY3RpdmVRdWVzdGlvbigpOiBNYXRoUXVlc3Rpb24gfCBudWxsIHtcbiAgICByZXR1cm4gdGhpcy5hY3RpdmVRdWVzdGlvbjtcbiAgfVxuXG4gIHB1YmxpYyBnZXRHYXRlU25hcHNob3RzKCk6IEdhdGVTbmFwc2hvdFtdIHtcbiAgICByZXR1cm4gdGhpcy5nYXRlcy5tYXAoKGcpID0+ICh7XG4gICAgICBpZDogZy5kZWYuaWQsXG4gICAgICBjb2w6IGcuZGVmLmNvbCxcbiAgICAgIHN0YXR1czogZy5zdGF0dXMsXG4gICAgICBvcGVuUHJvZ3Jlc3M6IE1hdGgucm91bmQoZy5vcGVuUHJvZ3Jlc3MgKiAxMDAwKSAvIDEwMDAsXG4gICAgICBwdXp6bGVUcmlnZ2VyZWQ6IGcucHV6emxlVHJpZ2dlcmVkLFxuICAgICAgcHV6emxlU29sdmVkOiBnLnB1enpsZVNvbHZlZCxcbiAgICAgIHBsYXRlUHJlc3NlZDogZy5wbGF0ZVByZXNzZWQsXG4gICAgfSkpO1xuICB9XG5cbiAgcHVibGljIGdldEd1YXJkU25hcHNob3QoKTogR3VhcmRTbmFwc2hvdCB7XG4gICAgcmV0dXJuIHtcbiAgICAgIGFjdGl2ZTogdGhpcy5ndWFyZC5waGFzZSAhPT0gJ2hpZGRlbicsXG4gICAgICBnYXRlSWQ6IHRoaXMuZ3VhcmQuZ2F0ZUlkLFxuICAgICAgcGhhc2U6IHRoaXMuZ3VhcmQucGhhc2UsXG4gICAgICBjb21iYXRBY3Rpb246IHRoaXMuZ3VhcmQuY29tYmF0QWN0aW9uLFxuICAgICAgaHA6IHRoaXMuZ3VhcmQuaHAsXG4gICAgICBtYXhIcDogdGhpcy5ndWFyZC5tYXhIcCxcbiAgICAgIHg6IE1hdGgucm91bmQodGhpcy5ndWFyZC54ICogMTAwKSAvIDEwMCxcbiAgICAgIHk6IE1hdGgucm91bmQodGhpcy5ndWFyZC55ICogMTAwKSAvIDEwMCxcbiAgICAgIGZhY2luZzogdGhpcy5ndWFyZC5mYWNpbmcsXG4gICAgfTtcbiAgfVxuXG4gIHB1YmxpYyB0cmlnZ2VySW50ZXJhY3QoKTogdm9pZCB7XG4gICAgdGhpcy5xdWV1ZWRJbnRlcmFjdCA9IHRydWU7XG4gIH1cblxuICBwdWJsaWMgdHJpZ2dlckF0dGFjaygpOiB2b2lkIHtcbiAgICB0aGlzLnF1ZXVlZEF0dGFjayA9IHRydWU7XG4gIH1cblxuICBwdWJsaWMgc2V0Rm9yY2VkRGVmZW5kKGFjdGl2ZTogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMuZm9yY2VkRGVmZW5kID0gYWN0aXZlO1xuICB9XG5cbiAgcHVibGljIHJlc2V0SGVybygpOiB2b2lkIHtcbiAgICB0aGlzLnJlc2V0Um9vbSgpO1xuICB9XG5cbiAgcHVibGljIHJlc2V0Um9vbSgpOiB2b2lkIHtcbiAgICB0aGlzLmhlcm8gPSBjcmVhdGVJbml0aWFsSGVybyh0aGlzLmN1cnJlbnRMZXZlbC5zcGF3bkNvbCwgdGhpcy5jdXJyZW50TGV2ZWwuc3Bhd25GbG9vclJvdyk7XG4gICAgdGhpcy5sYXN0U2FmZVBvcyA9IHsgeDogdGhpcy5oZXJvLngsIHk6IHRoaXMuaGVyby55IH07XG4gICAgdGhpcy5zY29yZSA9IDA7XG4gICAgdGhpcy53cm9uZ0Fuc3dlckNvdW50ID0gMDtcbiAgICB0aGlzLmFjdGl2ZVF1ZXN0aW9uID0gbnVsbDtcbiAgICB0aGlzLm5lYXJieUdhdGVJZCA9IG51bGw7XG4gICAgdGhpcy5leGl0UmVhY2hlZCA9IGZhbHNlO1xuICAgIHRoaXMucGl0UmVzcGF3blRpbWVyID0gMDtcbiAgICB0aGlzLnF1ZXVlZEludGVyYWN0ID0gZmFsc2U7XG4gICAgdGhpcy5xdWV1ZWRBdHRhY2sgPSBmYWxzZTtcbiAgICB0aGlzLmZvcmNlZERlZmVuZCA9IGZhbHNlO1xuICAgIHRoaXMubGFzdEFuaW1LZXkgPSAnJztcbiAgICB0aGlzLmxhc3RIdWRLZXkgPSAnJztcblxuICAgIGZvciAoY29uc3QgZyBvZiB0aGlzLmdhdGVzKSB7XG4gICAgICBnLnN0YXR1cyA9ICdjbG9zZWQnO1xuICAgICAgZy5vcGVuUHJvZ3Jlc3MgPSAwO1xuICAgICAgZy5wdXp6bGVUcmlnZ2VyZWQgPSBmYWxzZTtcbiAgICAgIGcucHV6emxlU29sdmVkID0gZmFsc2U7XG4gICAgICBnLnBsYXRlUHJlc3NlZCA9IGZhbHNlO1xuICAgIH1cblxuICAgIHRoaXMuZ3VhcmQucGhhc2UgPSAnaGlkZGVuJztcbiAgICB0aGlzLmd1YXJkLmNvbWJhdEFjdGlvbiA9ICdhcHByb2FjaCc7XG4gICAgdGhpcy5ndWFyZC5nYXRlSWQgPSBudWxsO1xuICAgIHRoaXMuZ3VhcmQudGltZXIgPSAwO1xuICAgIHRoaXMuZ3VhcmQuaHAgPSB0aGlzLmN1cnJlbnRMZXZlbC5ndWFyZEhwO1xuICAgIHRoaXMuZ3VhcmQubWF4SHAgPSB0aGlzLmN1cnJlbnRMZXZlbC5ndWFyZEhwO1xuICAgIHRoaXMuZ3VhcmQubGFzdEFuaW1LZXkgPSAnJztcbiAgICB0aGlzLmd1YXJkLnNwcml0ZS5zZXRWaXNpYmxlKGZhbHNlKS5zZXRBbHBoYSgxKTtcbiAgICB0aGlzLmd1YXJkLnFCYWRnZS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB0aGlzLmd1YXJkLmhwQmFyQmcuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgdGhpcy5ndWFyZC5ocEJhckZpbGwuc2V0VmlzaWJsZShmYWxzZSk7XG5cbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdnYW1lb3ZlcicgfHwgdGhpcy5zY3JlZW4gPT09ICdsZXZlbGNvbXBsZXRlJyB8fCB0aGlzLnNjcmVlbiA9PT0gJ3ZpY3RvcnknKSB7XG4gICAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB9XG5cbiAgICB0aGlzLmNhbGxiYWNrcz8ub25NYXRoUHV6emxlQ2xvc2UoKTtcbiAgICB0aGlzLnN5bmNIZXJvVmlzdWFsKCk7XG4gICAgdGhpcy5zeW5jR2F0ZXNWaXN1YWwoKTtcbiAgICB0aGlzLnN5bmNHdWFyZFZpc3VhbCgwKTtcbiAgICB0aGlzLnVwZGF0ZUNhbWVyYUxheW91dCgpO1xuICAgIHRoaXMucHVzaEh1ZFVwZGF0ZSgpO1xuICB9XG5cbiAgcHVibGljIGdldEhlcm9TdGF0ZSgpOiBIZXJvUGh5c2ljc1N0YXRlIHtcbiAgICByZXR1cm4gdGhpcy5oZXJvO1xuICB9XG5cbiAgcHVibGljIHNpbXVsYXRlU2Vjb25kcyhzZWNvbmRzOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGgucm91bmQoc2Vjb25kcyAvIEZJWEVEX0RUKSk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICB0aGlzLnN0ZXBTaW11bGF0aW9uKEZJWEVEX0RUKTtcbiAgICB9XG4gICAgdGhpcy5zeW5jSGVyb1Zpc3VhbCgpO1xuICAgIHRoaXMuc3luY0dhdGVzVmlzdWFsKCk7XG4gICAgdGhpcy5zeW5jR3VhcmRWaXN1YWwoMCk7XG4gICAgdGhpcy5wdXNoSHVkVXBkYXRlKCk7XG4gIH1cblxuICBwcml2YXRlIHN0YXJ0U3dvcmREdWVsKHRvYXN0TXNnOiBzdHJpbmcpOiB2b2lkIHtcbiAgICBjb25zdCBnYXRlID0gdGhpcy5nYXRlcy5maW5kKChnKSA9PiBnLmRlZi5pZCA9PT0gdGhpcy5ndWFyZC5nYXRlSWQpO1xuICAgIGNvbnN0IGd1YXJkTWF4SHAgPSBnYXRlPy5kZWYuZ3VhcmRIcCA/PyB0aGlzLmN1cnJlbnRMZXZlbC5ndWFyZEhwO1xuICAgIHRoaXMuZ3VhcmQucGhhc2UgPSAnY29tYmF0JztcbiAgICB0aGlzLmd1YXJkLmNvbWJhdEFjdGlvbiA9ICdhcHByb2FjaCc7XG4gICAgdGhpcy5ndWFyZC50aW1lciA9IDA7XG4gICAgdGhpcy5ndWFyZC5ocCA9IGd1YXJkTWF4SHA7XG4gICAgdGhpcy5ndWFyZC5tYXhIcCA9IGd1YXJkTWF4SHA7XG4gICAgdGhpcy5ndWFyZC5zdHJpa2VIaXRBcHBsaWVkID0gZmFsc2U7XG4gICAgdGhpcy5ndWFyZC5mYWNpbmcgPSB0aGlzLmhlcm8ueCA8IHRoaXMuZ3VhcmQueCA/IC0xIDogMTtcbiAgICB0aGlzLmhlcm8uZmFjaW5nID0gdGhpcy5ndWFyZC54ID49IHRoaXMuaGVyby54ID8gMSA6IC0xO1xuICAgIHRoaXMuaGVyby5pbnZ1bG5UaW1lciA9IDAuMzU7XG5cbiAgICB0aGlzLmNhbGxiYWNrcz8uYXVkaW8/LnBsYXlTZngoJ3N3b3JkX3N3aW5nJywgMC42NSk7XG4gICAgdGhpcy5jYWxsYmFja3M/Lm9uQ29tYmF0VG9hc3Q/Lih0b2FzdE1zZywgJ2RhbmdlcicpO1xuICAgIHRoaXMuY2FtZXJhcy5tYWluLnNoYWtlKDE4MCwgMC4wMDYpO1xuICAgIHZpYnJhdGUoMjgpO1xuICAgIHRoaXMucHVzaEh1ZFVwZGF0ZSgpO1xuICB9XG5cbiAgcHVibGljIHN1Ym1pdE1hdGhBbnN3ZXIocmF3OiBudW1iZXIgfCBzdHJpbmcpOiBib29sZWFuIHtcbiAgICBpZiAoIXRoaXMuYWN0aXZlUXVlc3Rpb24gfHwgdGhpcy5ndWFyZC5waGFzZSAhPT0gJ3F1ZXN0aW9uJykgcmV0dXJuIGZhbHNlO1xuICAgIGNvbnN0IGNsZWFuZWQgPSBub3JtYWxpemVEaWdpdHNUb0FzY2lpKFN0cmluZyhyYXcpKTtcbiAgICBpZiAoIS9eLT9cXGQrJC8udGVzdChjbGVhbmVkKSkge1xuICAgICAgcmV0dXJuIGZhbHNlO1xuICAgIH1cblxuICAgIGNvbnN0IG51bWVyaWMgPSBwYXJzZUludChjbGVhbmVkLCAxMCk7XG4gICAgY29uc3QgcXVlc3Rpb24gPSB0aGlzLmFjdGl2ZVF1ZXN0aW9uO1xuICAgIGNvbnN0IGdhdGUgPSB0aGlzLmdhdGVzLmZpbmQoKGcpID0+IGcuZGVmLmlkID09PSBxdWVzdGlvbi5nYXRlSWQpO1xuXG4gICAgdGhpcy5hY3RpdmVRdWVzdGlvbiA9IG51bGw7XG4gICAgdGhpcy5jYWxsYmFja3M/Lm9uTWF0aFB1enpsZUNsb3NlKCk7XG5cbiAgICBpZiAobnVtZXJpYyA9PT0gcXVlc3Rpb24uYW5zd2VyKSB7XG4gICAgICB0aGlzLnNjb3JlICs9IDEwMCArIHRoaXMuY3VycmVudExldmVsLmlkICogMjU7XG4gICAgICBpZiAoZ2F0ZSkge1xuICAgICAgICBnYXRlLnB1enpsZVNvbHZlZCA9IHRydWU7XG4gICAgICB9XG4gICAgICB0aGlzLmNhbGxiYWNrcz8uYXVkaW8/LnBsYXlTZngoJ21hdGhfY29ycmVjdCcsIDAuNik7XG4gICAgICB2aWJyYXRlKDE4KTtcblxuICAgICAgdGhpcy5ndWFyZC5waGFzZSA9ICdsZWF2aW5nJztcbiAgICAgIHRoaXMuZ3VhcmQudGltZXIgPSAwO1xuICAgICAgdGhpcy5ndWFyZC5mYWNpbmcgPSB0aGlzLmd1YXJkLmV4aXRYID49IHRoaXMuZ3VhcmQueCA/IDEgOiAtMTtcbiAgICAgIHRoaXMuZ3VhcmQucUJhZGdlLnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgdGhpcy5jYWxsYmFja3M/Lm9uQ29tYmF0VG9hc3Q/LignXHUwNjdFXHUwNjI3XHUwNjMzXHUwNjJFIFx1MDYyRlx1MDYzMVx1MDYzM1x1MDYyQSEgXHUwNjQ2XHUwNkFGXHUwNjQ3XHUwNjI4XHUwNjI3XHUwNjQ2IFx1MDYzMVx1MDYyN1x1MDY0NyBcdTA2MzFcdTA2MjcgXHUwNkFGXHUwNjM0XHUwNjQ4XHUwNjJGLicsICdzdWNjZXNzJyk7XG4gICAgICB0aGlzLnB1c2hIdWRVcGRhdGUoKTtcbiAgICAgIHJldHVybiB0cnVlO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLndyb25nQW5zd2VyQ291bnQgKz0gMTtcbiAgICAgIHRoaXMuY2FsbGJhY2tzPy5hdWRpbz8ucGxheVNmeCgnbWF0aF93cm9uZycsIDAuNjIpO1xuXG4gICAgICBpZiAodGhpcy53cm9uZ0Fuc3dlckNvdW50ID09PSAxKSB7XG4gICAgICAgIC8vIDFzdCB3cm9uZyBhbnN3ZXIgLT4gaW1tZWRpYXRlbHkgdHJpZ2dlciBkaXJlY3Qgc3dvcmQgY29tYmF0IHdpdGggdGhlIGd1YXJkIChubyBleHRyYSBwcm9tcHQpXG4gICAgICAgIGNvbnN0IG1zZyA9IGBcdTA2N0VcdTA2MjdcdTA2MzNcdTA2MkUgXHUwNjI3XHUwNjM0XHUwNjJBXHUwNjI4XHUwNjI3XHUwNjQ3IFx1MDYyN1x1MDY0OFx1MDY0NCAoXHUwNjJGXHUwNjMxXHUwNjMzXHUwNjJBOiAke3RvUGVyc2lhbkRpZ2l0cyhxdWVzdGlvbi5hbnN3ZXIpfSkgXHUyMDE0IFx1MDY0Nlx1MDYyOFx1MDYzMVx1MDYyRiBcdTA2MjhcdTA2MjcgXHUwNjQ2XHUwNkFGXHUwNjQ3XHUwNjI4XHUwNjI3XHUwNjQ2IFx1MDYyMlx1MDYzQVx1MDYyN1x1MDYzMiBcdTA2MzRcdTA2MkYhYDtcbiAgICAgICAgdGhpcy5zdGFydFN3b3JkRHVlbChtc2cpO1xuICAgICAgICByZXR1cm4gdHJ1ZTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIC8vIDJuZCsgd3JvbmcgYW5zd2VyIC0+IE5PIGNvbWJhdCwgTk8gYXR0YWNrIG9wdGlvbiEgRGlyZWN0bHkgZGVkdWN0IDEgSFAgZnJvbSB0aGUgaGVyby5cbiAgICAgICAgdGhpcy5oZXJvLmhwID0gTWF0aC5tYXgoMCwgdGhpcy5oZXJvLmhwIC0gMSk7XG4gICAgICAgIHRoaXMuaGVyby5pbnZ1bG5UaW1lciA9IDAuNTU7XG4gICAgICAgIHRoaXMuaGVyby5zdGF0ZSA9ICdodXJ0JztcbiAgICAgICAgdGhpcy5oZXJvLnN0YXRlVGltZXIgPSAwO1xuICAgICAgICB0aGlzLmhlcm8udnggPSAwO1xuICAgICAgICB0aGlzLmNhbGxiYWNrcz8uYXVkaW8/LnBsYXlTZngoJ2hlcm9faHVydCcsIDAuNzgpO1xuICAgICAgICB0aGlzLnNwYXduU3BhcmtzKHRoaXMuaGVyby54LCB0aGlzLmhlcm8ueSAtIDIyLCAweGZmNTI1MiwgMTIpO1xuICAgICAgICB0aGlzLmNhbWVyYXMubWFpbi5zaGFrZSgyMDAsIDAuMDA5KTtcbiAgICAgICAgdGhpcy5jYW1lcmFzLm1haW4uZmxhc2goMjAwLCAxNzAsIDI4LCAyOCwgZmFsc2UpO1xuICAgICAgICB2aWJyYXRlKDM1KTtcblxuICAgICAgICBpZiAodGhpcy5oZXJvLmhwIDw9IDApIHtcbiAgICAgICAgICB0aGlzLmd1YXJkLnBoYXNlID0gJ2hpZGRlbic7XG4gICAgICAgICAgdGhpcy5ndWFyZC5nYXRlSWQgPSBudWxsO1xuICAgICAgICAgIHRoaXMuZ3VhcmQuc3ByaXRlLnNldFZpc2libGUoZmFsc2UpLnNldEFscGhhKDEpO1xuICAgICAgICAgIHRoaXMuZ3VhcmQucUJhZGdlLnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgICAgIHRoaXMuZ3VhcmQuaHBCYXJCZy5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgICAgICB0aGlzLmd1YXJkLmhwQmFyRmlsbC5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgICAgICB0aGlzLnNjcmVlbiA9ICdnYW1lb3Zlcic7XG4gICAgICAgICAgdGhpcy5wdXNoSHVkVXBkYXRlKCk7XG4gICAgICAgICAgdGhpcy5jYWxsYmFja3M/Lm9uR2FtZU92ZXIoXG4gICAgICAgICAgICBgXHUwNjdFXHUwNjI3XHUwNjMzXHUwNjJFIFx1MDYyN1x1MDYzNFx1MDYyQVx1MDYyOFx1MDYyN1x1MDY0NyAoXHUwNjJGXHUwNjMxXHUwNjMzXHUwNjJBOiAke3RvUGVyc2lhbkRpZ2l0cyhxdWVzdGlvbi5hbnN3ZXIpfSkgXHUyMDE0IFx1MDYyQ1x1MDYyN1x1MDY0NiBcdTA2MkFcdTA2NDggXHUwNjI4XHUwNjQ3IFx1MDY3RVx1MDYyN1x1MDZDQ1x1MDYyN1x1MDY0NiBcdTA2MzFcdTA2MzNcdTA2Q0NcdTA2MkYhIFx1MDYyRlx1MDY0OFx1MDYyOFx1MDYyN1x1MDYzMVx1MDY0NyBcdTA2MkFcdTA2NDRcdTA2MjdcdTA2MzQgXHUwNkE5XHUwNjQ2LmAsXG4gICAgICAgICAgKTtcbiAgICAgICAgICByZXR1cm4gdHJ1ZTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIEhlcm8gc3RpbGwgYWxpdmU6IGd1YXJkIGRlcGFydHMgd2l0aG91dCBjb21iYXQgc28gdGhlIHBhdGggcmVtYWlucyBvcGVuXG4gICAgICAgIHRoaXMuZ3VhcmQucGhhc2UgPSAnbGVhdmluZyc7XG4gICAgICAgIHRoaXMuZ3VhcmQudGltZXIgPSAwO1xuICAgICAgICB0aGlzLmd1YXJkLmZhY2luZyA9IHRoaXMuZ3VhcmQuZXhpdFggPj0gdGhpcy5ndWFyZC54ID8gMSA6IC0xO1xuICAgICAgICB0aGlzLmd1YXJkLnFCYWRnZS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgICAgdGhpcy5ndWFyZC5ocEJhckJnLnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgICB0aGlzLmd1YXJkLmhwQmFyRmlsbC5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgICAgdGhpcy5jYWxsYmFja3M/Lm9uQ29tYmF0VG9hc3Q/LihcbiAgICAgICAgICBgXHUwNjdFXHUwNjI3XHUwNjMzXHUwNjJFIFx1MDYyN1x1MDYzNFx1MDYyQVx1MDYyOFx1MDYyN1x1MDY0NyAoXHUwNjJGXHUwNjMxXHUwNjMzXHUwNjJBOiAke3RvUGVyc2lhbkRpZ2l0cyhxdWVzdGlvbi5hbnN3ZXIpfSkgXHUyMDE0IFx1MDZGMSBcdTA2MkNcdTA2MjdcdTA2NDYgXHUwNkE5XHUwNjQ1IFx1MDYzNFx1MDYyRiFgLFxuICAgICAgICAgICdkYW5nZXInLFxuICAgICAgICApO1xuICAgICAgICB0aGlzLnB1c2hIdWRVcGRhdGUoKTtcbiAgICAgICAgcmV0dXJuIHRydWU7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBvcGVuR2F0ZShnYXRlOiBHYXRlUnVudGltZSk6IHZvaWQge1xuICAgIGlmIChnYXRlLnN0YXR1cyAhPT0gJ2Nsb3NlZCcpIHJldHVybjtcbiAgICBnYXRlLnN0YXR1cyA9ICdvcGVuaW5nJztcbiAgICB0aGlzLmNhbGxiYWNrcz8uYXVkaW8/LnBsYXlTZngoJ2dhdGVfb3BlbicsIDAuNik7XG4gICAgdmlicmF0ZSgxNCk7XG4gIH1cblxuICBwcml2YXRlIHNwYXduTWF0aEd1YXJkRm9yR2F0ZShnYXRlOiBHYXRlUnVudGltZSk6IHZvaWQge1xuICAgIGdhdGUucHV6emxlVHJpZ2dlcmVkID0gdHJ1ZTtcblxuICAgIGNvbnN0IGZsb29yWSA9IHRpbGVUb3BZKGdhdGUuZGVmLmZsb29yUm93KTtcbiAgICBjb25zdCBzcGF3blggPSBnYXRlLmRlZi5ndWFyZFNwYXduQ29sICogVElMRV9TSVpFO1xuICAgIGNvbnN0IHN0b3BYID0gZ2F0ZS5kZWYuZ3VhcmRTdG9wQ29sICogVElMRV9TSVpFO1xuICAgIGNvbnN0IGV4aXRYID0gZ2F0ZS5kZWYuZ3VhcmRFeGl0Q29sICogVElMRV9TSVpFO1xuXG4gICAgdGhpcy5ndWFyZC5waGFzZSA9ICdhcHByb2FjaGluZyc7XG4gICAgdGhpcy5ndWFyZC5jb21iYXRBY3Rpb24gPSAnYXBwcm9hY2gnO1xuICAgIHRoaXMuZ3VhcmQuZ2F0ZUlkID0gZ2F0ZS5kZWYuaWQ7XG4gICAgdGhpcy5ndWFyZC54ID0gc3Bhd25YO1xuICAgIHRoaXMuZ3VhcmQueSA9IGZsb29yWTtcbiAgICB0aGlzLmd1YXJkLnRhcmdldFggPSBzdG9wWDtcbiAgICB0aGlzLmd1YXJkLmV4aXRYID0gZXhpdFg7XG4gICAgdGhpcy5ndWFyZC5mYWNpbmcgPSB0aGlzLmhlcm8ueCA8IHNwYXduWCA/IC0xIDogMTtcbiAgICB0aGlzLmd1YXJkLnRpbWVyID0gMDtcbiAgICB0aGlzLmd1YXJkLmhwID0gZ2F0ZS5kZWYuZ3VhcmRIcCA/PyB0aGlzLmN1cnJlbnRMZXZlbC5ndWFyZEhwO1xuICAgIHRoaXMuZ3VhcmQubWF4SHAgPSB0aGlzLmd1YXJkLmhwO1xuICAgIHRoaXMuZ3VhcmQubGFzdEFuaW1LZXkgPSAnJztcbiAgICB0aGlzLmd1YXJkLnNwcml0ZS5zZXRWaXNpYmxlKHRydWUpLnNldEFscGhhKDEpO1xuICAgIHRoaXMuZ3VhcmQucUJhZGdlVGV4dC5zZXRUZXh0KCc/Jykuc2V0Q29sb3IoJyNmZmUwODInKTtcbiAgICB0aGlzLmd1YXJkLnFCYWRnZS5zZXRWaXNpYmxlKHRydWUpO1xuXG4gICAgdGhpcy5oZXJvLnZ4ID0gMDtcbiAgICBpZiAodGhpcy5oZXJvLmdyb3VuZGVkKSB7XG4gICAgICB0aGlzLmhlcm8uc3RhdGUgPSAnaWRsZSc7XG4gICAgICB0aGlzLmhlcm8uc3RhdGVUaW1lciA9IDA7XG4gICAgICB0aGlzLmhlcm8uZmFjaW5nID0gc3Bhd25YID49IHRoaXMuaGVyby54ID8gMSA6IC0xO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVhZElucHV0KCk6IElucHV0U3RhdGUge1xuICAgIGNvbnN0IHRvdWNoID0gdGhpcy5jYWxsYmFja3M/LmdldFRvdWNoSW5wdXQoKSA/PyB7XG4gICAgICBsZWZ0OiBmYWxzZSxcbiAgICAgIHJpZ2h0OiBmYWxzZSxcbiAgICAgIGp1bXA6IGZhbHNlLFxuICAgICAgY2FyZWZ1bDogZmFsc2UsXG4gICAgICBncmFiOiBmYWxzZSxcbiAgICAgIGRlZmVuZDogZmFsc2UsXG4gICAgfTtcbiAgICBjb25zdCB0b3VjaEp1bXBKdXN0ID0gdGhpcy5jYWxsYmFja3M/LmNvbnN1bWVUb3VjaEp1bXAoKSA/PyBmYWxzZTtcbiAgICBjb25zdCB0b3VjaEdyYWJKdXN0ID0gdGhpcy5jYWxsYmFja3M/LmNvbnN1bWVUb3VjaEdyYWIoKSA/PyBmYWxzZTtcbiAgICBjb25zdCB0b3VjaEludGVyYWN0SnVzdCA9IHRoaXMuY2FsbGJhY2tzPy5jb25zdW1lVG91Y2hJbnRlcmFjdCgpID8/IGZhbHNlO1xuICAgIGNvbnN0IHRvdWNoQXR0YWNrSnVzdCA9IHRoaXMuY2FsbGJhY2tzPy5jb25zdW1lVG91Y2hBdHRhY2soKSA/PyBmYWxzZTtcblxuICAgIGNvbnN0IGtiTGVmdCA9IEJvb2xlYW4odGhpcy5jdXJzb3JzPy5sZWZ0Py5pc0Rvd24gfHwgdGhpcy5rZXlBPy5pc0Rvd24pO1xuICAgIGNvbnN0IGtiUmlnaHQgPSBCb29sZWFuKHRoaXMuY3Vyc29ycz8ucmlnaHQ/LmlzRG93biB8fCB0aGlzLmtleUQ/LmlzRG93bik7XG4gICAgY29uc3Qga2JVcCA9IEJvb2xlYW4odGhpcy5jdXJzb3JzPy51cD8uaXNEb3duIHx8IHRoaXMua2V5Vz8uaXNEb3duKTtcbiAgICBjb25zdCBrYkRvd24gPSBCb29sZWFuKHRoaXMuY3Vyc29ycz8uZG93bj8uaXNEb3duIHx8IHRoaXMua2V5Uz8uaXNEb3duKTtcbiAgICBjb25zdCBrYkp1bXAgPSBCb29sZWFuKGtiVXAgfHwgdGhpcy5rZXlTcGFjZT8uaXNEb3duKTtcbiAgICBjb25zdCBrYkNhcmVmdWwgPSBCb29sZWFuKHRoaXMua2V5U2hpZnQ/LmlzRG93bik7XG4gICAgY29uc3Qga2JHcmFiID0gQm9vbGVhbih0aGlzLmtleUM/LmlzRG93bik7XG4gICAgY29uc3Qga2JJbnRlcmFjdCA9IEJvb2xlYW4odGhpcy5rZXlFPy5pc0Rvd24gfHwgdGhpcy5rZXlGPy5pc0Rvd24pO1xuICAgIGNvbnN0IGtiQXR0YWNrID0gQm9vbGVhbih0aGlzLmtleUo/LmlzRG93biB8fCB0aGlzLmtleVo/LmlzRG93biB8fCB0aGlzLmtleVg/LmlzRG93bik7XG4gICAgY29uc3Qga2JEZWZlbmQgPSBCb29sZWFuKFxuICAgICAgdGhpcy5rZXlLPy5pc0Rvd24gfHwgdGhpcy5rZXlDdHJsPy5pc0Rvd24gfHwgKHRoaXMuZ3VhcmQucGhhc2UgPT09ICdjb21iYXQnICYmIGtiRG93biksXG4gICAgKTtcblxuICAgIC8vIEhhcmR3YXJlIGdhbWVwYWQgc3VwcG9ydFxuICAgIGxldCBncExlZnQgPSBmYWxzZTtcbiAgICBsZXQgZ3BSaWdodCA9IGZhbHNlO1xuICAgIGxldCBncFVwID0gZmFsc2U7XG4gICAgbGV0IGdwRG93biA9IGZhbHNlO1xuICAgIGxldCBncEp1bXAgPSBmYWxzZTtcbiAgICBsZXQgZ3BDYXJlZnVsID0gZmFsc2U7XG4gICAgbGV0IGdwR3JhYiA9IGZhbHNlO1xuICAgIGxldCBncEludGVyYWN0ID0gZmFsc2U7XG4gICAgbGV0IGdwQXR0YWNrID0gZmFsc2U7XG4gICAgbGV0IGdwRGVmZW5kID0gZmFsc2U7XG4gICAgY29uc3QgcGFkcyA9IG5hdmlnYXRvci5nZXRHYW1lcGFkcz8uKCk7XG4gICAgaWYgKHBhZHMpIHtcbiAgICAgIGZvciAoY29uc3QgcGFkIG9mIHBhZHMpIHtcbiAgICAgICAgaWYgKCFwYWQpIGNvbnRpbnVlO1xuICAgICAgICBpZiAocGFkLmF4ZXNbMF0gPCAtMC4zNSB8fCBwYWQuYnV0dG9uc1sxNF0/LnByZXNzZWQpIGdwTGVmdCA9IHRydWU7XG4gICAgICAgIGlmIChwYWQuYXhlc1swXSA+IDAuMzUgfHwgcGFkLmJ1dHRvbnNbMTVdPy5wcmVzc2VkKSBncFJpZ2h0ID0gdHJ1ZTtcbiAgICAgICAgaWYgKHBhZC5heGVzWzFdIDwgLTAuNDUgfHwgcGFkLmJ1dHRvbnNbMTJdPy5wcmVzc2VkKSBncFVwID0gdHJ1ZTtcbiAgICAgICAgaWYgKHBhZC5heGVzWzFdID4gMC40NSB8fCBwYWQuYnV0dG9uc1sxM10/LnByZXNzZWQpIGdwRG93biA9IHRydWU7XG4gICAgICAgIGlmIChwYWQuYnV0dG9uc1swXT8ucHJlc3NlZCB8fCBwYWQuYnV0dG9uc1sxMl0/LnByZXNzZWQpIGdwSnVtcCA9IHRydWU7XG4gICAgICAgIGlmIChwYWQuYnV0dG9uc1s0XT8ucHJlc3NlZCkge1xuICAgICAgICAgIGdwQ2FyZWZ1bCA9IHRydWU7XG4gICAgICAgICAgZ3BHcmFiID0gdHJ1ZTtcbiAgICAgICAgfVxuICAgICAgICBpZiAocGFkLmJ1dHRvbnNbM10/LnByZXNzZWQpIGdwSW50ZXJhY3QgPSB0cnVlO1xuICAgICAgICBpZiAocGFkLmJ1dHRvbnNbMl0/LnByZXNzZWQpIGdwQXR0YWNrID0gdHJ1ZTtcbiAgICAgICAgaWYgKHBhZC5idXR0b25zWzFdPy5wcmVzc2VkIHx8IHBhZC5idXR0b25zWzVdPy5wcmVzc2VkKSBncERlZmVuZCA9IHRydWU7XG4gICAgICB9XG4gICAgfVxuXG4gICAgY29uc3QganVtcERvd24gPSBrYkp1bXAgfHwgdG91Y2guanVtcCB8fCBncEp1bXA7XG4gICAgY29uc3QganVtcEp1c3RQcmVzc2VkID0gKGp1bXBEb3duICYmICF0aGlzLnByZXZKdW1wRG93bikgfHwgdG91Y2hKdW1wSnVzdDtcbiAgICB0aGlzLnByZXZKdW1wRG93biA9IGp1bXBEb3duO1xuXG4gICAgY29uc3QgZ3JhYkRvd24gPSBrYkdyYWIgfHwgdG91Y2guZ3JhYiB8fCBncEdyYWI7XG4gICAgY29uc3QgZ3JhYkp1c3RQcmVzc2VkID0gKGdyYWJEb3duICYmICF0aGlzLnByZXZHcmFiRG93bikgfHwgdG91Y2hHcmFiSnVzdDtcbiAgICB0aGlzLnByZXZHcmFiRG93biA9IGdyYWJEb3duO1xuXG4gICAgY29uc3QgdG91Y2hEcm9wV2hpbGVIYW5naW5nID0gdGhpcy5oZXJvLnN0YXRlID09PSAnaGFuZycgJiYgdG91Y2hHcmFiSnVzdDtcblxuICAgIGNvbnN0IGludGVyYWN0RG93biA9IGtiSW50ZXJhY3QgfHwgZ3BJbnRlcmFjdDtcbiAgICBjb25zdCBpbnRlcmFjdEp1c3RQcmVzc2VkID0gKGludGVyYWN0RG93biAmJiAhdGhpcy5wcmV2SW50ZXJhY3REb3duKSB8fCB0b3VjaEludGVyYWN0SnVzdCB8fCB0aGlzLnF1ZXVlZEludGVyYWN0O1xuICAgIHRoaXMucHJldkludGVyYWN0RG93biA9IGludGVyYWN0RG93bjtcbiAgICB0aGlzLnF1ZXVlZEludGVyYWN0ID0gZmFsc2U7XG5cbiAgICBjb25zdCBhdHRhY2tEb3duID0ga2JBdHRhY2sgfHwgZ3BBdHRhY2s7XG4gICAgY29uc3QgYXR0YWNrSnVzdFByZXNzZWQgPSAoYXR0YWNrRG93biAmJiAhdGhpcy5wcmV2QXR0YWNrRG93bikgfHwgdG91Y2hBdHRhY2tKdXN0IHx8IHRoaXMucXVldWVkQXR0YWNrO1xuICAgIHRoaXMucHJldkF0dGFja0Rvd24gPSBhdHRhY2tEb3duO1xuICAgIHRoaXMucXVldWVkQXR0YWNrID0gZmFsc2U7XG5cbiAgICByZXR1cm4ge1xuICAgICAgbGVmdDoga2JMZWZ0IHx8IHRvdWNoLmxlZnQgfHwgZ3BMZWZ0LFxuICAgICAgcmlnaHQ6IGtiUmlnaHQgfHwgdG91Y2gucmlnaHQgfHwgZ3BSaWdodCxcbiAgICAgIHVwOiBrYlVwIHx8IGdwVXAsXG4gICAgICBkb3duOiBrYkRvd24gfHwgZ3BEb3duIHx8IHRvdWNoRHJvcFdoaWxlSGFuZ2luZyxcbiAgICAgIGp1bXA6IGp1bXBEb3duLFxuICAgICAganVtcEp1c3RQcmVzc2VkLFxuICAgICAgY2FyZWZ1bDoga2JDYXJlZnVsIHx8IHRvdWNoLmNhcmVmdWwgfHwgZ3BDYXJlZnVsLFxuICAgICAgZ3JhYjogZ3JhYkRvd24sXG4gICAgICBncmFiSnVzdFByZXNzZWQsXG4gICAgICBpbnRlcmFjdEp1c3RQcmVzc2VkLFxuICAgICAgYXR0YWNrSnVzdFByZXNzZWQsXG4gICAgICBkZWZlbmQ6IGtiRGVmZW5kIHx8IHRvdWNoLmRlZmVuZCB8fCBncERlZmVuZCB8fCB0aGlzLmZvcmNlZERlZmVuZCxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSBzcGF3blNwYXJrcyh4OiBudW1iZXIsIHk6IG51bWJlciwgY29sb3I6IG51bWJlciwgY291bnQgPSA4KTogdm9pZCB7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBjb3VudDsgaSsrKSB7XG4gICAgICBjb25zdCBhbmcgPSBNYXRoLnJhbmRvbSgpICogTWF0aC5QSSAqIDI7XG4gICAgICBjb25zdCBzcGQgPSAzNSArIE1hdGgucmFuZG9tKCkgKiA2NTtcbiAgICAgIGNvbnN0IHJlY3QgPSB0aGlzLmFkZC5yZWN0YW5nbGUoeCwgeSwgMiwgMiwgY29sb3IsIDEpLnNldERlcHRoKDcuNSk7XG4gICAgICB0aGlzLmR1c3RQYXJ0aWNsZXMucHVzaCh7XG4gICAgICAgIHJlY3QsXG4gICAgICAgIHZ4OiBNYXRoLmNvcyhhbmcpICogc3BkLFxuICAgICAgICB2eTogTWF0aC5zaW4oYW5nKSAqIHNwZCAtIDIwLFxuICAgICAgICBsaWZlOiAwLjI0LFxuICAgICAgICBtYXhMaWZlOiAwLjI0LFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzcGF3bkxhbmRpbmdEdXN0KHg6IG51bWJlciwgeTogbnVtYmVyKTogdm9pZCB7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCA2OyBpKyspIHtcbiAgICAgIGNvbnN0IGRpciA9IGkgJSAyID09PSAwID8gLTEgOiAxO1xuICAgICAgY29uc3QgcmVjdCA9IHRoaXMuYWRkXG4gICAgICAgIC5yZWN0YW5nbGUoeCArIGRpciAqICgyICsgTWF0aC5yYW5kb20oKSAqIDQpLCB5IC0gMSwgMiwgMiwgMHhlOGNjYTAsIDAuODUpXG4gICAgICAgIC5zZXREZXB0aCg2KTtcbiAgICAgIHRoaXMuZHVzdFBhcnRpY2xlcy5wdXNoKHtcbiAgICAgICAgcmVjdCxcbiAgICAgICAgdng6IGRpciAqICgxOCArIE1hdGgucmFuZG9tKCkgKiAyOCksXG4gICAgICAgIHZ5OiAtKDEyICsgTWF0aC5yYW5kb20oKSAqIDIyKSxcbiAgICAgICAgbGlmZTogMC4yOCxcbiAgICAgICAgbWF4TGlmZTogMC4yOCxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgbW92ZUd1YXJkSG9yaXpvbnRhbChkeDogbnVtYmVyKTogYm9vbGVhbiB7XG4gICAgaWYgKE1hdGguYWJzKGR4KSA8IDFlLTYpIHJldHVybiBmYWxzZTtcbiAgICBjb25zdCBuZXh0WCA9IHRoaXMuZ3VhcmQueCArIGR4O1xuICAgIGNvbnN0IHRvcFJvdyA9IHdvcmxkWVRvUm93KHRoaXMuZ3VhcmQueSAtIEhFUk9fSEVJR0hUICsgMik7XG4gICAgY29uc3QgYm90Um93ID0gd29ybGRZVG9Sb3codGhpcy5ndWFyZC55IC0gMik7XG5cbiAgICAvLyBXYWxsIC8gY2xvc2VkIGdhdGUgY2hlY2tcbiAgICBjb25zdCBjaGVja0NvbCA9IGR4ID4gMCA/IHdvcmxkWFRvQ29sKG5leHRYICsgSEVST19IQUxGX1cgKyAyKSA6IHdvcmxkWFRvQ29sKG5leHRYIC0gSEVST19IQUxGX1cgLSAyKTtcbiAgICBmb3IgKGxldCByID0gdG9wUm93OyByIDw9IGJvdFJvdzsgcisrKSB7XG4gICAgICBpZiAodGhpcy5pc1RpbGVCbG9ja2VkKGNoZWNrQ29sLCByKSkge1xuICAgICAgICByZXR1cm4gdHJ1ZTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBGbG9vciBlZGdlIGNoZWNrOiBndWFyZCBuZXZlciB3YWxrcyBvZmYgYSBsZWRnZSBpbnRvIGEgcGl0IVxuICAgIGlmICghaGFzRmxvb3JTdXBwb3J0KG5leHRYLCB0aGlzLmd1YXJkLnksIHRoaXMuaXNUaWxlQmxvY2tlZCkpIHtcbiAgICAgIHJldHVybiB0cnVlO1xuICAgIH1cblxuICAgIHRoaXMuZ3VhcmQueCA9IG5leHRYO1xuICAgIHJldHVybiBmYWxzZTtcbiAgfVxuXG4gIHByaXZhdGUgc3RlcEd1YXJkQ29tYmF0KGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBnID0gdGhpcy5ndWFyZDtcbiAgICBjb25zdCBoID0gdGhpcy5oZXJvO1xuICAgIGcudGltZXIgKz0gZHQ7XG5cbiAgICBjb25zdCBkeFRvSGVybyA9IGgueCAtIGcueDtcbiAgICBjb25zdCBkaXN0ID0gTWF0aC5hYnMoZHhUb0hlcm8pO1xuICAgIGNvbnN0IHNhbWVGbG9vciA9IE1hdGguYWJzKGgueSAtIGcueSkgPCAyMDtcbiAgICBjb25zdCBkaXJUb0hlcm86IDEgfCAtMSA9IGR4VG9IZXJvID49IDAgPyAxIDogLTE7XG5cbiAgICAvLyAxLiBDaGVjayBIZXJvJ3MgYWN0aXZlIHN3b3JkIHNsYXNoIGhpdHRpbmcgdGhlIGd1YXJkIChhZnRlciBkcmF3LXN3b3JkIG9wZW5pbmcpIVxuICAgIGlmIChcbiAgICAgIGguc3RhdGUgPT09ICdzd29yZF9hdHRhY2snICYmXG4gICAgICAhaC5hdHRhY2tIaXRBcHBsaWVkICYmXG4gICAgICBoLnN0YXRlVGltZXIgPj0gU1dPUkRfRFJBV19EVVJBVElPTiArIDAuMDQgJiZcbiAgICAgIGguc3RhdGVUaW1lciA8PSBTV09SRF9EUkFXX0RVUkFUSU9OICsgMC4yMlxuICAgICkge1xuICAgICAgY29uc3QgaGVyb0ZhY2luZ0d1YXJkID0gKGguZmFjaW5nID09PSAxICYmIGcueCA+PSBoLnggLSA2KSB8fCAoaC5mYWNpbmcgPT09IC0xICYmIGcueCA8PSBoLnggKyA2KTtcbiAgICAgIGlmIChzYW1lRmxvb3IgJiYgZGlzdCA8PSA1NiAmJiBoZXJvRmFjaW5nR3VhcmQpIHtcbiAgICAgICAgaC5hdHRhY2tIaXRBcHBsaWVkID0gdHJ1ZTtcbiAgICAgICAgaWYgKGcuY29tYmF0QWN0aW9uID09PSAnZGVmZW5kJykge1xuICAgICAgICAgIC8vIEd1YXJkIGJsb2NrZWQgaGVybydzIHN0cmlrZSFcbiAgICAgICAgICB0aGlzLmNhbGxiYWNrcz8uYXVkaW8/LnBsYXlTZngoJ3N3b3JkX2Jsb2NrJywgMC42NSk7XG4gICAgICAgICAgdGhpcy5zcGF3blNwYXJrcygoaC54ICsgZy54KSAqIDAuNSwgZy55IC0gMjYsIDB4ZmZlNDg0LCAxMCk7XG4gICAgICAgICAgdGhpcy5tb3ZlR3VhcmRIb3Jpem9udGFsKGguZmFjaW5nICogOCk7XG4gICAgICAgICAgdmlicmF0ZSgxNCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgLy8gQ2xlYW4gaGl0IG9uIGd1YXJkIVxuICAgICAgICAgIGcuaHAgPSBNYXRoLm1heCgwLCBnLmhwIC0gMSk7XG4gICAgICAgICAgdGhpcy5jYWxsYmFja3M/LmF1ZGlvPy5wbGF5U2Z4KCdzd29yZF9oaXQnLCAwLjcpO1xuICAgICAgICAgIHRoaXMuc3Bhd25TcGFya3MoZy54LCBnLnkgLSAyNCwgMHhmZjgwNTAsIDEyKTtcbiAgICAgICAgICB0aGlzLmNhbWVyYXMubWFpbi5zaGFrZSgxMTAsIDAuMDA0NSk7XG4gICAgICAgICAgdmlicmF0ZSgyMCk7XG4gICAgICAgICAgdGhpcy5tb3ZlR3VhcmRIb3Jpem9udGFsKGguZmFjaW5nICogMTQpO1xuXG4gICAgICAgICAgaWYgKGcuaHAgPD0gMCkge1xuICAgICAgICAgICAgLy8gR3VhcmQgZGVmZWF0ZWQgLT4gU2Vjb25kIENoYW5jZSBhY2hpZXZlZCFcbiAgICAgICAgICAgIGcucGhhc2UgPSAnZGVmZWF0ZWQnO1xuICAgICAgICAgICAgZy50aW1lciA9IDA7XG4gICAgICAgICAgICBnLnFCYWRnZS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgICAgICAgIGcuaHBCYXJCZy5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgICAgICAgIGcuaHBCYXJGaWxsLnNldFZpc2libGUoZmFsc2UpO1xuXG4gICAgICAgICAgICBjb25zdCBnYXRlID0gdGhpcy5nYXRlcy5maW5kKChndCkgPT4gZ3QuZGVmLmlkID09PSBnLmdhdGVJZCk7XG4gICAgICAgICAgICBpZiAoZ2F0ZSkge1xuICAgICAgICAgICAgICBnYXRlLnB1enpsZVNvbHZlZCA9IHRydWU7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICB0aGlzLnNjb3JlICs9IDgwICsgdGhpcy5jdXJyZW50TGV2ZWwuaWQgKiAxMDtcbiAgICAgICAgICAgIC8vIFJlc3RvcmUgKzEgSFAgb24gd2lubmluZyBhIGR1ZWwgc28gcGxheWVyIGhhcyBhIGZhaXIgc2Vjb25kIGNoYW5jZSBvbiB0aGUgbmV4dCBnYXRlIVxuICAgICAgICAgICAgdGhpcy5oZXJvLmhwID0gTWF0aC5taW4odGhpcy5oZXJvLm1heEhwLCB0aGlzLmhlcm8uaHAgKyAxKTtcbiAgICAgICAgICAgIHRoaXMuY2FsbGJhY2tzPy5hdWRpbz8ucGxheVNmeCgnZ3VhcmRfZGVmZWF0JywgMC43Mik7XG4gICAgICAgICAgICB0aGlzLmNhbGxiYWNrcz8ub25Db21iYXRUb2FzdD8uKCdcdTA2NDZcdTA2QUZcdTA2NDdcdTA2MjhcdTA2MjdcdTA2NDYgXHUwNjM0XHUwNkE5XHUwNjMzXHUwNjJBIFx1MDYyRVx1MDY0OFx1MDYzMVx1MDYyRiEgXHUwNjMxXHUwNjI3XHUwNjQ3IFx1MDYyOFx1MDY0NyBcdTA2MzNcdTA2NDhcdTA2Q0MgXHUwNjJGXHUwNjMxXHUwNjQ4XHUwNjI3XHUwNjMyXHUwNjQ3IFx1MDYyOFx1MDYzOVx1MDYyRlx1MDZDQyBcdTA2MjhcdTA2MjdcdTA2MzIgXHUwNjM0XHUwNjJGIScsICdzdWNjZXNzJyk7XG4gICAgICAgICAgICB0aGlzLnB1c2hIdWRVcGRhdGUoKTtcbiAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgZy5jb21iYXRBY3Rpb24gPSAnaHVydCc7XG4gICAgICAgICAgICBnLnRpbWVyID0gMDtcbiAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyAyLiBHdWFyZCBBSSBzdGF0ZSBtYWNoaW5lIChhcHByb2FjaCAtPiB3aW5kdXAgLT4gc3RyaWtlIC8gZGVmZW5kIC0+IHJlY292ZXIpXG4gICAgY29uc3Qgd2Fsa1NwZCA9IDY4ICsgdGhpcy5jdXJyZW50TGV2ZWwuaWQgKiAyLjY7XG4gICAgY29uc3Qgd2luZHVwVGltZSA9IE1hdGgubWF4KDAuMjYsIDAuNDIgLSB0aGlzLmN1cnJlbnRMZXZlbC5pZCAqIDAuMDE1KTtcblxuICAgIHN3aXRjaCAoZy5jb21iYXRBY3Rpb24pIHtcbiAgICAgIGNhc2UgJ2FwcHJvYWNoJzoge1xuICAgICAgICBnLmZhY2luZyA9IGRpclRvSGVybztcbiAgICAgICAgaWYgKGRpc3QgPiAzOCkge1xuICAgICAgICAgIHRoaXMubW92ZUd1YXJkSG9yaXpvbnRhbChkaXJUb0hlcm8gKiB3YWxrU3BkICogZHQpO1xuICAgICAgICB9XG4gICAgICAgIGlmIChkaXN0IDw9IDQ0ICYmIHNhbWVGbG9vciAmJiBnLnRpbWVyID49IDAuMjQpIHtcbiAgICAgICAgICBpZiAoTWF0aC5yYW5kb20oKSA8IDAuMjgpIHtcbiAgICAgICAgICAgIGcuY29tYmF0QWN0aW9uID0gJ2RlZmVuZCc7XG4gICAgICAgICAgICBnLnRpbWVyID0gMDtcbiAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgZy5jb21iYXRBY3Rpb24gPSAnd2luZHVwJztcbiAgICAgICAgICAgIGcudGltZXIgPSAwO1xuICAgICAgICAgICAgZy5zdHJpa2VIaXRBcHBsaWVkID0gZmFsc2U7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICAgIGJyZWFrO1xuICAgICAgfVxuXG4gICAgICBjYXNlICd3aW5kdXAnOiB7XG4gICAgICAgIGcuZmFjaW5nID0gZGlyVG9IZXJvO1xuICAgICAgICBpZiAoZy50aW1lciA+PSB3aW5kdXBUaW1lKSB7XG4gICAgICAgICAgZy5jb21iYXRBY3Rpb24gPSAnc3RyaWtlJztcbiAgICAgICAgICBnLnRpbWVyID0gMDtcbiAgICAgICAgICBnLnN0cmlrZUhpdEFwcGxpZWQgPSBmYWxzZTtcbiAgICAgICAgICB0aGlzLmNhbGxiYWNrcz8uYXVkaW8/LnBsYXlTZngoJ3N3b3JkX3N3aW5nJywgMC41Mik7XG4gICAgICAgIH1cbiAgICAgICAgYnJlYWs7XG4gICAgICB9XG5cbiAgICAgIGNhc2UgJ3N0cmlrZSc6IHtcbiAgICAgICAgaWYgKGcudGltZXIgPCAwLjE0KSB7XG4gICAgICAgICAgdGhpcy5tb3ZlR3VhcmRIb3Jpem9udGFsKGcuZmFjaW5nICogNDQgKiBkdCk7XG4gICAgICAgIH1cbiAgICAgICAgaWYgKCFnLnN0cmlrZUhpdEFwcGxpZWQgJiYgZy50aW1lciA+PSAwLjA2ICYmIGcudGltZXIgPD0gMC4xOCkge1xuICAgICAgICAgIGlmIChzYW1lRmxvb3IgJiYgZGlzdCA8PSA1Mikge1xuICAgICAgICAgICAgZy5zdHJpa2VIaXRBcHBsaWVkID0gdHJ1ZTtcbiAgICAgICAgICAgIGNvbnN0IGhlcm9EZWZlbmRpbmcgPSBoLnN0YXRlID09PSAnc3dvcmRfZGVmZW5kJyAmJiBoLmZhY2luZyA9PT0gLWcuZmFjaW5nO1xuICAgICAgICAgICAgaWYgKGhlcm9EZWZlbmRpbmcpIHtcbiAgICAgICAgICAgICAgLy8gSGVybyBwYXJyaWVkIHRoZSBndWFyZCdzIHNsYXNoIVxuICAgICAgICAgICAgICB0aGlzLmNhbGxiYWNrcz8uYXVkaW8/LnBsYXlTZngoJ3N3b3JkX2Jsb2NrJywgMC43NSk7XG4gICAgICAgICAgICAgIHRoaXMuc3Bhd25TcGFya3MoKGgueCArIGcueCkgKiAwLjUsIGgueSAtIDI2LCAweDljZjdlOCwgMTIpO1xuICAgICAgICAgICAgICB0aGlzLm1vdmVHdWFyZEhvcml6b250YWwoLWcuZmFjaW5nICogMTIpO1xuICAgICAgICAgICAgICB2aWJyYXRlKDE2KTtcbiAgICAgICAgICAgICAgZy5jb21iYXRBY3Rpb24gPSAncmVjb3Zlcic7XG4gICAgICAgICAgICAgIGcudGltZXIgPSAwO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9IGVsc2UgaWYgKGguaW52dWxuVGltZXIgPD0gMCkge1xuICAgICAgICAgICAgICAvLyBIZXJvIHRha2VzIDEgZGFtYWdlIVxuICAgICAgICAgICAgICBoLmhwID0gTWF0aC5tYXgoMCwgaC5ocCAtIDEpO1xuICAgICAgICAgICAgICBoLmludnVsblRpbWVyID0gMC42MjtcbiAgICAgICAgICAgICAgaC5zdGF0ZSA9ICdodXJ0JztcbiAgICAgICAgICAgICAgaC5zdGF0ZVRpbWVyID0gMDtcbiAgICAgICAgICAgICAgaC52eCA9IGcuZmFjaW5nICogMTE1O1xuICAgICAgICAgICAgICB0aGlzLmNhbGxiYWNrcz8uYXVkaW8/LnBsYXlTZngoJ2hlcm9faHVydCcsIDAuNzUpO1xuICAgICAgICAgICAgICB0aGlzLnNwYXduU3BhcmtzKGgueCwgaC55IC0gMjIsIDB4ZmY1MjUyLCAxMCk7XG4gICAgICAgICAgICAgIHRoaXMuY2FtZXJhcy5tYWluLnNoYWtlKDE4MCwgMC4wMDgpO1xuICAgICAgICAgICAgICB0aGlzLmNhbWVyYXMubWFpbi5mbGFzaCgxODAsIDE2MCwgMjgsIDI4LCBmYWxzZSk7XG4gICAgICAgICAgICAgIHZpYnJhdGUoMzIpO1xuICAgICAgICAgICAgICB0aGlzLnB1c2hIdWRVcGRhdGUoKTtcblxuICAgICAgICAgICAgICBpZiAoaC5ocCA8PSAwKSB7XG4gICAgICAgICAgICAgICAgdGhpcy5zY3JlZW4gPSAnZ2FtZW92ZXInO1xuICAgICAgICAgICAgICAgIHRoaXMuY2FsbGJhY2tzPy5vbkdhbWVPdmVyKCdcdTA2MkZcdTA2MzEgXHUwNjQ2XHUwNjI4XHUwNjMxXHUwNjJGIFx1MDYyOFx1MDYyNyBcdTA2NDZcdTA2QUZcdTA2NDdcdTA2MjhcdTA2MjdcdTA2NDYgXHUwNkE5XHUwNjI3XHUwNjJFIFx1MDYzNFx1MDZBOVx1MDYzM1x1MDYyQSBcdTA2MkVcdTA2NDhcdTA2MzFcdTA2MkZcdTA2Q0MhIFx1MDYyRlx1MDY0OFx1MDYyOFx1MDYyN1x1MDYzMVx1MDY0NyBcdTA2MkFcdTA2NDRcdTA2MjdcdTA2MzQgXHUwNkE5XHUwNjQ2LicpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgICBpZiAoZy50aW1lciA+PSAwLjMwKSB7XG4gICAgICAgICAgZy5jb21iYXRBY3Rpb24gPSAncmVjb3Zlcic7XG4gICAgICAgICAgZy50aW1lciA9IDA7XG4gICAgICAgIH1cbiAgICAgICAgYnJlYWs7XG4gICAgICB9XG5cbiAgICAgIGNhc2UgJ2RlZmVuZCc6IHtcbiAgICAgICAgZy5mYWNpbmcgPSBkaXJUb0hlcm87XG4gICAgICAgIGlmIChnLnRpbWVyID49IDAuNTUpIHtcbiAgICAgICAgICBnLmNvbWJhdEFjdGlvbiA9ICdhcHByb2FjaCc7XG4gICAgICAgICAgZy50aW1lciA9IDA7XG4gICAgICAgIH1cbiAgICAgICAgYnJlYWs7XG4gICAgICB9XG5cbiAgICAgIGNhc2UgJ3JlY292ZXInOiB7XG4gICAgICAgIGcuZmFjaW5nID0gZGlyVG9IZXJvO1xuICAgICAgICBpZiAoZy50aW1lciA+PSAwLjUyKSB7XG4gICAgICAgICAgZy5jb21iYXRBY3Rpb24gPSAnYXBwcm9hY2gnO1xuICAgICAgICAgIGcudGltZXIgPSAwO1xuICAgICAgICB9XG4gICAgICAgIGJyZWFrO1xuICAgICAgfVxuXG4gICAgICBjYXNlICdodXJ0Jzoge1xuICAgICAgICBpZiAoZy50aW1lciA+PSAwLjI4KSB7XG4gICAgICAgICAgZy5jb21iYXRBY3Rpb24gPSAnYXBwcm9hY2gnO1xuICAgICAgICAgIGcudGltZXIgPSAwO1xuICAgICAgICB9XG4gICAgICAgIGJyZWFrO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3RlcENoZWNrcG9pbnRzQW5kUGl0KGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBsZXZlbCA9IHRoaXMuY3VycmVudExldmVsO1xuICAgIGNvbnN0IHBpdFkgPSBsZXZlbC5waXRSZXNwYXduUm93ICE9PSBudWxsID8gdGlsZVRvcFkobGV2ZWwucGl0UmVzcGF3blJvdykgOiBJbmZpbml0eTtcblxuICAgIC8vIENvbnRpbnVvdXNseSBzYXZlIGxhc3Qgc2FmZSBzdGFuZGluZyBwb3NpdGlvbiAod29ya3MgaW4gYmFja3RyYWNraW5nICYgdmVydGljYWwgbWF6ZXMhKVxuICAgIGlmICh0aGlzLmhlcm8uZ3JvdW5kZWQgJiYgdGhpcy5oZXJvLnkgPCBwaXRZIC0gNCkge1xuICAgICAgY29uc3QgY29sID0gd29ybGRYVG9Db2wodGhpcy5oZXJvLngpO1xuICAgICAgY29uc3QgYmVsb3dSb3cgPSB3b3JsZFlUb1Jvdyh0aGlzLmhlcm8ueSArIDEpO1xuICAgICAgaWYgKHRoaXMuaXNUaWxlQmxvY2tlZChjb2wsIGJlbG93Um93KSAmJiAhdGhpcy5pc1RpbGVCbG9ja2VkKGNvbCwgYmVsb3dSb3cgLSAxKSkge1xuICAgICAgICB0aGlzLmxhc3RTYWZlUG9zID0geyB4OiB0aWxlQ2VudGVyWChjb2wpLCB5OiB0aGlzLmhlcm8ueSB9O1xuICAgICAgfVxuICAgIH1cblxuICAgIGlmIChsZXZlbC5waXRSZXNwYXduUm93ID09PSBudWxsKSByZXR1cm47XG5cbiAgICBpZiAodGhpcy5waXRSZXNwYXduVGltZXIgPiAwKSB7XG4gICAgICB0aGlzLnBpdFJlc3Bhd25UaW1lciAtPSBkdDtcbiAgICAgIGlmICh0aGlzLnBpdFJlc3Bhd25UaW1lciA8PSAwKSB7XG4gICAgICAgIGNvbnN0IHNhdmVkSHAgPSB0aGlzLmhlcm8uaHA7XG4gICAgICAgIGNvbnN0IHJlc3Bhd25Db2wgPSB3b3JsZFhUb0NvbCh0aGlzLmxhc3RTYWZlUG9zLngpO1xuICAgICAgICBjb25zdCByZXNwYXduUm93ID0gd29ybGRZVG9Sb3codGhpcy5sYXN0U2FmZVBvcy55ICsgMSk7XG4gICAgICAgIHRoaXMuaGVybyA9IGNyZWF0ZUluaXRpYWxIZXJvKHJlc3Bhd25Db2wsIHJlc3Bhd25Sb3cpO1xuICAgICAgICB0aGlzLmhlcm8uaHAgPSBzYXZlZEhwO1xuICAgICAgICB0aGlzLmxhc3RBbmltS2V5ID0gJyc7XG4gICAgICAgIHRoaXMuc3Bhd25MYW5kaW5nRHVzdCh0aGlzLmhlcm8ueCwgdGhpcy5oZXJvLnkpO1xuICAgICAgfVxuICAgIH0gZWxzZSBpZiAodGhpcy5oZXJvLmdyb3VuZGVkICYmIHRoaXMuaGVyby55ID49IHBpdFkgLSAxKSB7XG4gICAgICB0aGlzLnBpdFJlc3Bhd25UaW1lciA9IDAuMzY7XG4gICAgICB0aGlzLmhlcm8udnggPSAwO1xuICAgICAgdGhpcy5jYWxsYmFja3M/LmF1ZGlvPy5wbGF5U2Z4KCdmYWxsJywgMC41NSk7XG4gICAgICB2aWJyYXRlKDI1KTtcbiAgICAgIHRoaXMuY2FtZXJhcy5tYWluLmZsYXNoKDIyMCwgMTQwLCAzMiwgMzIsIGZhbHNlKTtcbiAgICAgIHRoaXMuY2FsbGJhY2tzPy5vblBpdFJlc3Bhd24/LigpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3RlcEdhdGVzQW5kR3VhcmQoZHQ6IG51bWJlciwgaW50ZXJhY3RKdXN0UHJlc3NlZDogYm9vbGVhbik6IHZvaWQge1xuICAgIGxldCBmb3VuZE5lYXJieTogR2F0ZVJ1bnRpbWUgfCBudWxsID0gbnVsbDtcbiAgICBjb25zdCBoZXJvQ29sID0gd29ybGRYVG9Db2wodGhpcy5oZXJvLngpO1xuXG4gICAgZm9yIChjb25zdCBnYXRlIG9mIHRoaXMuZ2F0ZXMpIHtcbiAgICAgIGNvbnN0IGZsb29yWSA9IHRpbGVUb3BZKGdhdGUuZGVmLmZsb29yUm93KTtcbiAgICAgIGNvbnN0IG9uR2F0ZUZsb29yID0gdGhpcy5oZXJvLmdyb3VuZGVkICYmIE1hdGguYWJzKHRoaXMuaGVyby55IC0gZmxvb3JZKSA8IDI7XG5cbiAgICAgIGlmIChnYXRlLmRlZi5wbGF0ZUNvbCAhPT0gbnVsbCkge1xuICAgICAgICBjb25zdCBzdGFuZGluZ09uUGxhdGUgPSBvbkdhdGVGbG9vciAmJiBoZXJvQ29sID09PSBnYXRlLmRlZi5wbGF0ZUNvbDtcbiAgICAgICAgaWYgKHN0YW5kaW5nT25QbGF0ZSAmJiAhZ2F0ZS5wbGF0ZVByZXNzZWQpIHtcbiAgICAgICAgICBnYXRlLnBsYXRlUHJlc3NlZCA9IHRydWU7XG4gICAgICAgICAgdGhpcy5jYWxsYmFja3M/LmF1ZGlvPy5wbGF5U2Z4KCdwbGF0ZV9jbGljaycsIDAuNTUpO1xuICAgICAgICAgIGlmIChnYXRlLnN0YXR1cyA9PT0gJ2Nsb3NlZCcpIHtcbiAgICAgICAgICAgIHRoaXMub3BlbkdhdGUoZ2F0ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIGlmIChnYXRlLnN0YXR1cyA9PT0gJ2Nsb3NlZCcgJiYgb25HYXRlRmxvb3IpIHtcbiAgICAgICAgY29uc3QgZGlzdCA9IE1hdGguYWJzKHRoaXMuaGVyby54IC0gdGlsZUNlbnRlclgoZ2F0ZS5kZWYuY29sKSk7XG4gICAgICAgIGlmIChkaXN0IDw9IFRJTEVfU0laRSAqIDEuNDUpIHtcbiAgICAgICAgICBmb3VuZE5lYXJieSA9IGdhdGU7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICB0aGlzLm5lYXJieUdhdGVJZCA9IGZvdW5kTmVhcmJ5ID8gZm91bmROZWFyYnkuZGVmLmlkIDogbnVsbDtcblxuICAgIGlmIChpbnRlcmFjdEp1c3RQcmVzc2VkICYmIGZvdW5kTmVhcmJ5ICYmIHRoaXMuZ3VhcmQucGhhc2UgPT09ICdoaWRkZW4nKSB7XG4gICAgICB0aGlzLm9wZW5HYXRlKGZvdW5kTmVhcmJ5KTtcbiAgICB9XG5cbiAgICBmb3IgKGNvbnN0IGdhdGUgb2YgdGhpcy5nYXRlcykge1xuICAgICAgaWYgKGdhdGUuc3RhdHVzID09PSAnb3BlbmluZycpIHtcbiAgICAgICAgZ2F0ZS5vcGVuUHJvZ3Jlc3MgPSBNYXRoLm1pbigxLCBnYXRlLm9wZW5Qcm9ncmVzcyArIGR0IC8gR0FURV9PUEVOX0RVUkFUSU9OKTtcbiAgICAgICAgaWYgKGdhdGUub3BlblByb2dyZXNzID49IDEpIHtcbiAgICAgICAgICBnYXRlLnN0YXR1cyA9ICdvcGVuJztcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICBpZiAoIWdhdGUucHV6emxlVHJpZ2dlcmVkICYmIGdhdGUub3BlblByb2dyZXNzID49IDAuNjUgJiYgdGhpcy5ndWFyZC5waGFzZSA9PT0gJ2hpZGRlbicpIHtcbiAgICAgICAgdGhpcy5zcGF3bk1hdGhHdWFyZEZvckdhdGUoZ2F0ZSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuZ3VhcmQucGhhc2UgPT09ICdhcHByb2FjaGluZycpIHtcbiAgICAgIHRoaXMuZ3VhcmQudGltZXIgKz0gZHQ7XG4gICAgICBjb25zdCBkaWZmID0gdGhpcy5ndWFyZC50YXJnZXRYIC0gdGhpcy5ndWFyZC54O1xuICAgICAgY29uc3Qgc3RlcCA9IE1hdGguc2lnbihkaWZmKSAqIE1hdGgubWluKE1hdGguYWJzKGRpZmYpLCBHVUFSRF9XQUxLX1NQRUVEICogZHQpO1xuICAgICAgdGhpcy5ndWFyZC54ICs9IHN0ZXA7XG4gICAgICBpZiAoTWF0aC5hYnModGhpcy5ndWFyZC50YXJnZXRYIC0gdGhpcy5ndWFyZC54KSA8PSAxLjUpIHtcbiAgICAgICAgdGhpcy5ndWFyZC54ID0gdGhpcy5ndWFyZC50YXJnZXRYO1xuICAgICAgICB0aGlzLmd1YXJkLmZhY2luZyA9IHRoaXMuaGVyby54IDwgdGhpcy5ndWFyZC54ID8gLTEgOiAxO1xuICAgICAgICB0aGlzLmd1YXJkLnBoYXNlID0gJ3F1ZXN0aW9uJztcbiAgICAgICAgdGhpcy5ndWFyZC50aW1lciA9IDA7XG5cbiAgICAgICAgY29uc3QgcXVlc3Rpb24gPSBnZW5lcmF0ZU1hdGhRdWVzdGlvbih0aGlzLmd1YXJkLmdhdGVJZCA/PyAxLCB0aGlzLmN1cnJlbnRMZXZlbC5pZCk7XG4gICAgICAgIHRoaXMuYWN0aXZlUXVlc3Rpb24gPSBxdWVzdGlvbjtcbiAgICAgICAgdGhpcy5jYWxsYmFja3M/Lm9uTWF0aFB1enpsZU9wZW4ocXVlc3Rpb24pO1xuICAgICAgfVxuICAgIH0gZWxzZSBpZiAodGhpcy5ndWFyZC5waGFzZSA9PT0gJ2xlYXZpbmcnKSB7XG4gICAgICB0aGlzLmd1YXJkLnRpbWVyICs9IGR0O1xuICAgICAgY29uc3QgZGlmZiA9IHRoaXMuZ3VhcmQuZXhpdFggLSB0aGlzLmd1YXJkLng7XG4gICAgICBjb25zdCBzdGVwID0gTWF0aC5zaWduKGRpZmYpICogTWF0aC5taW4oTWF0aC5hYnMoZGlmZiksIEdVQVJEX0xFQVZFX1NQRUVEICogZHQpO1xuICAgICAgdGhpcy5ndWFyZC54ICs9IHN0ZXA7XG4gICAgICBjb25zdCByZW1haW5pbmcgPSBNYXRoLmFicyh0aGlzLmd1YXJkLmV4aXRYIC0gdGhpcy5ndWFyZC54KTtcbiAgICAgIGlmIChyZW1haW5pbmcgPCAyMikge1xuICAgICAgICB0aGlzLmd1YXJkLnNwcml0ZS5zZXRBbHBoYShNYXRoLm1heCgwLCByZW1haW5pbmcgLyAyMikpO1xuICAgICAgfVxuICAgICAgaWYgKHJlbWFpbmluZyA8PSAxLjUpIHtcbiAgICAgICAgdGhpcy5ndWFyZC5waGFzZSA9ICdoaWRkZW4nO1xuICAgICAgICB0aGlzLmd1YXJkLmdhdGVJZCA9IG51bGw7XG4gICAgICAgIHRoaXMuZ3VhcmQuc3ByaXRlLnNldFZpc2libGUoZmFsc2UpLnNldEFscGhhKDEpO1xuICAgICAgICB0aGlzLmd1YXJkLnFCYWRnZS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKHRoaXMuZ3VhcmQucGhhc2UgPT09ICdjb21iYXQnKSB7XG4gICAgICB0aGlzLnN0ZXBHdWFyZENvbWJhdChkdCk7XG4gICAgfSBlbHNlIGlmICh0aGlzLmd1YXJkLnBoYXNlID09PSAnZGVmZWF0ZWQnKSB7XG4gICAgICB0aGlzLmd1YXJkLnRpbWVyICs9IGR0O1xuICAgICAgaWYgKHRoaXMuZ3VhcmQudGltZXIgPiAwLjUpIHtcbiAgICAgICAgdGhpcy5ndWFyZC5zcHJpdGUuc2V0QWxwaGEoTWF0aC5tYXgoMCwgMSAtICh0aGlzLmd1YXJkLnRpbWVyIC0gMC41KSAvIDAuNDUpKTtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLmd1YXJkLnRpbWVyID49IDAuOTUpIHtcbiAgICAgICAgdGhpcy5ndWFyZC5waGFzZSA9ICdoaWRkZW4nO1xuICAgICAgICB0aGlzLmd1YXJkLmdhdGVJZCA9IG51bGw7XG4gICAgICAgIHRoaXMuZ3VhcmQuc3ByaXRlLnNldFZpc2libGUoZmFsc2UpLnNldEFscGhhKDEpO1xuICAgICAgICB0aGlzLmd1YXJkLnFCYWRnZS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBFeGl0IGRvb3IgY2hlY2tcbiAgICBpZiAoIXRoaXMuZXhpdFJlYWNoZWQgJiYgdGhpcy5ndWFyZC5waGFzZSA9PT0gJ2hpZGRlbicgJiYgdGhpcy5hY3RpdmVRdWVzdGlvbiA9PT0gbnVsbCkge1xuICAgICAgY29uc3QgZXhpdFggPSB0aWxlQ2VudGVyWCh0aGlzLmN1cnJlbnRMZXZlbC5leGl0Q29sKTtcbiAgICAgIGNvbnN0IGV4aXRGbG9vclkgPSB0aWxlVG9wWSh0aGlzLmN1cnJlbnRMZXZlbC5leGl0Rmxvb3JSb3cpO1xuICAgICAgaWYgKFxuICAgICAgICB0aGlzLmhlcm8uZ3JvdW5kZWQgJiZcbiAgICAgICAgTWF0aC5hYnModGhpcy5oZXJvLnkgLSBleGl0Rmxvb3JZKSA8IDIgJiZcbiAgICAgICAgTWF0aC5hYnModGhpcy5oZXJvLnggLSBleGl0WCkgPD0gVElMRV9TSVpFICogMC41NVxuICAgICAgKSB7XG4gICAgICAgIHRoaXMuZXhpdFJlYWNoZWQgPSB0cnVlO1xuICAgICAgICB0aGlzLmhlcm8udnggPSAwO1xuICAgICAgICB0aGlzLmhlcm8uc3RhdGUgPSAnaWRsZSc7XG4gICAgICAgIHRoaXMuaGVyby5zdGF0ZVRpbWVyID0gMDtcbiAgICAgICAgdGhpcy5zY29yZSArPSAxNTAgKyB0aGlzLmN1cnJlbnRMZXZlbC5pZCAqIDMwO1xuICAgICAgICB0aGlzLmNhbGxiYWNrcz8uYXVkaW8/LnBsYXlTZngoJ21hdGhfY29ycmVjdCcsIDAuNjgpO1xuICAgICAgICB2aWJyYXRlKDI0KTtcblxuICAgICAgICBjb25zdCBzb2x2ZWQgPSB0aGlzLmdldFNvbHZlZEdhdGVzQ291bnQoKTtcbiAgICAgICAgY29uc3QgdG90YWwgPSB0aGlzLmdldFRvdGFsR2F0ZXNDb3VudCgpO1xuICAgICAgICBpZiAodGhpcy5jdXJyZW50TGV2ZWwuaWQgPCBMRVZFTFMubGVuZ3RoKSB7XG4gICAgICAgICAgdGhpcy5zY3JlZW4gPSAnbGV2ZWxjb21wbGV0ZSc7XG4gICAgICAgICAgdGhpcy5jYWxsYmFja3M/Lm9uTGV2ZWxDb21wbGV0ZSh0aGlzLmN1cnJlbnRMZXZlbC5pZCwgdGhpcy5zY29yZSwgc29sdmVkLCB0b3RhbCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgdGhpcy5zY3JlZW4gPSAndmljdG9yeSc7XG4gICAgICAgICAgdGhpcy5jYWxsYmFja3M/Lm9uVmljdG9yeSh0aGlzLnNjb3JlLCBzb2x2ZWQsIHRvdGFsKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3RlcFNpbXVsYXRpb24oZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMucGF1c2VkKSByZXR1cm47XG5cbiAgICBpZiAodGhpcy5hY3RpdmVRdWVzdGlvbiAhPT0gbnVsbCB8fCB0aGlzLmd1YXJkLnBoYXNlID09PSAncXVlc3Rpb24nKSB7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKHRoaXMua2V5UiAmJiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuSnVzdERvd24odGhpcy5rZXlSKSkge1xuICAgICAgdGhpcy5yZXNldFJvb20oKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBjb25zdCBpbnB1dCA9IHRoaXMucmVhZElucHV0KCk7XG4gICAgY29uc3QgYXVkaW8gPSB0aGlzLmNhbGxiYWNrcz8uYXVkaW87XG5cbiAgICBjb25zdCBoZXJvTG9ja2VkID0gdGhpcy5ndWFyZC5waGFzZSA9PT0gJ2FwcHJvYWNoaW5nJyB8fCB0aGlzLnBpdFJlc3Bhd25UaW1lciA+IDA7XG4gICAgY29uc3QgZWZmZWN0aXZlSW5wdXQ6IElucHV0U3RhdGUgPSBoZXJvTG9ja2VkXG4gICAgICA/IHtcbiAgICAgICAgICBsZWZ0OiBmYWxzZSxcbiAgICAgICAgICByaWdodDogZmFsc2UsXG4gICAgICAgICAgdXA6IGZhbHNlLFxuICAgICAgICAgIGRvd246IGZhbHNlLFxuICAgICAgICAgIGp1bXA6IGZhbHNlLFxuICAgICAgICAgIGp1bXBKdXN0UHJlc3NlZDogZmFsc2UsXG4gICAgICAgICAgY2FyZWZ1bDogZmFsc2UsXG4gICAgICAgICAgZ3JhYjogZmFsc2UsXG4gICAgICAgICAgZ3JhYkp1c3RQcmVzc2VkOiBmYWxzZSxcbiAgICAgICAgICBpbnRlcmFjdEp1c3RQcmVzc2VkOiBmYWxzZSxcbiAgICAgICAgICBhdHRhY2tKdXN0UHJlc3NlZDogZmFsc2UsXG4gICAgICAgICAgZGVmZW5kOiBmYWxzZSxcbiAgICAgICAgfVxuICAgICAgOiBpbnB1dDtcblxuICAgIHN0ZXBIZXJvUGh5c2ljcyhcbiAgICAgIHRoaXMuaGVybyxcbiAgICAgIGVmZmVjdGl2ZUlucHV0LFxuICAgICAgZHQsXG4gICAgICB7XG4gICAgICAgIG9uU3RlcDogKCkgPT4gYXVkaW8/LnBsYXlTZngoJ3N0ZXAnLCAwLjQyKSxcbiAgICAgICAgb25DYXJlZnVsU3RlcDogKCkgPT4gYXVkaW8/LnBsYXlTZngoJ2NhcmVmdWxfc3RlcCcsIDAuMzYpLFxuICAgICAgICBvbkp1bXA6ICgpID0+IHtcbiAgICAgICAgICBhdWRpbz8ucGxheVNmeCgnanVtcCcsIDAuNSk7XG4gICAgICAgICAgdmlicmF0ZSgxMCk7XG4gICAgICAgIH0sXG4gICAgICAgIG9uTGFuZDogKCkgPT4ge1xuICAgICAgICAgIGF1ZGlvPy5wbGF5U2Z4KCdsYW5kJywgMC41OCk7XG4gICAgICAgICAgdGhpcy5zcGF3bkxhbmRpbmdEdXN0KHRoaXMuaGVyby54LCB0aGlzLmhlcm8ueSk7XG4gICAgICAgICAgdmlicmF0ZSgxNCk7XG4gICAgICAgIH0sXG4gICAgICAgIG9uU2tpZDogKCkgPT4gYXVkaW8/LnBsYXlTZngoJ3NraWQnLCAwLjQyKSxcbiAgICAgICAgb25GYWxsU3RhcnQ6ICgpID0+IGF1ZGlvPy5wbGF5U2Z4KCdmYWxsJywgMC40KSxcbiAgICAgICAgb25MZWRnZUdyYWI6ICgpID0+IHtcbiAgICAgICAgICBhdWRpbz8ucGxheVNmeCgnY2FyZWZ1bF9zdGVwJywgMC41NSk7XG4gICAgICAgICAgdGhpcy5zcGF3bkxhbmRpbmdEdXN0KHRoaXMuaGVyby54ICsgdGhpcy5oZXJvLmZhY2luZyAqIDYsIHRoaXMuaGVyby55IC0gNDQpO1xuICAgICAgICAgIHZpYnJhdGUoMTIpO1xuICAgICAgICB9LFxuICAgICAgICBvbkNsaW1iOiAoKSA9PiB7XG4gICAgICAgICAgYXVkaW8/LnBsYXlTZngoJ3N0ZXAnLCAwLjQ4KTtcbiAgICAgICAgICB2aWJyYXRlKDEwKTtcbiAgICAgICAgfSxcbiAgICAgICAgb25Td29yZFN3aW5nOiAoKSA9PiB7XG4gICAgICAgICAgYXVkaW8/LnBsYXlTZngoJ3N3b3JkX3N3aW5nJywgMC42KTtcbiAgICAgICAgICB2aWJyYXRlKDgpO1xuICAgICAgICB9LFxuICAgICAgfSxcbiAgICAgIHRoaXMuaXNUaWxlQmxvY2tlZCxcbiAgICApO1xuXG4gICAgdGhpcy5zdGVwQ2hlY2twb2ludHNBbmRQaXQoZHQpO1xuICAgIHRoaXMuc3RlcEdhdGVzQW5kR3VhcmQoZHQsIGlucHV0LmludGVyYWN0SnVzdFByZXNzZWQpO1xuICB9XG5cbiAgcHJpdmF0ZSBjaG9vc2VBbmltS2V5KHN0YXRlOiBIZXJvU3RhdGUpOiBzdHJpbmcge1xuICAgIHN3aXRjaCAoc3RhdGUpIHtcbiAgICAgIGNhc2UgJ2lkbGUnOlxuICAgICAgICByZXR1cm4gdGhpcy5ndWFyZC5waGFzZSA9PT0gJ2NvbWJhdCcgPyAnaGVyb19zd29yZF9pZGxlJyA6ICdoZXJvX2lkbGUnO1xuICAgICAgY2FzZSAnd2Fsayc6XG4gICAgICAgIHJldHVybiAnaGVyb193YWxrJztcbiAgICAgIGNhc2UgJ3J1bic6XG4gICAgICAgIHJldHVybiAnaGVyb19ydW4nO1xuICAgICAgY2FzZSAnY2FyZWZ1bF9zdGVwJzpcbiAgICAgICAgcmV0dXJuICdoZXJvX2NhcmVmdWxfc3RlcCc7XG4gICAgICBjYXNlICd0dXJuJzpcbiAgICAgICAgcmV0dXJuICdoZXJvX3R1cm4nO1xuICAgICAgY2FzZSAnc3RvcCc6XG4gICAgICAgIHJldHVybiAnaGVyb19zdG9wJztcbiAgICAgIGNhc2UgJ2p1bXAnOlxuICAgICAgICByZXR1cm4gdGhpcy5oZXJvLmp1bXBJc0ZvcndhcmQgPyAnaGVyb19qdW1wX2Z3ZCcgOiAnaGVyb19qdW1wX3VwJztcbiAgICAgIGNhc2UgJ2ZhbGwnOlxuICAgICAgICBpZiAodGhpcy5oZXJvLmp1bXBLaW5kID09PSAnZndkJyAmJiB0aGlzLmhlcm8ueSA8PSB0aGlzLmhlcm8uanVtcFN0YXJ0WSArIDEyKSB7XG4gICAgICAgICAgcmV0dXJuICdoZXJvX2p1bXBfZndkJztcbiAgICAgICAgfVxuICAgICAgICBpZiAodGhpcy5oZXJvLmp1bXBLaW5kID09PSAndXAnICYmIHRoaXMuaGVyby55IDw9IHRoaXMuaGVyby5qdW1wU3RhcnRZICsgOCkge1xuICAgICAgICAgIHJldHVybiAnaGVyb19qdW1wX3VwJztcbiAgICAgICAgfVxuICAgICAgICByZXR1cm4gJ2hlcm9fZmFsbCc7XG4gICAgICBjYXNlICdsYW5kJzpcbiAgICAgICAgcmV0dXJuICdoZXJvX2xhbmQnO1xuICAgICAgY2FzZSAnaGFuZyc6XG4gICAgICAgIHJldHVybiAnaGVyb19oYW5nJztcbiAgICAgIGNhc2UgJ2NsaW1iJzpcbiAgICAgICAgcmV0dXJuICdoZXJvX2NsaW1iJztcbiAgICAgIGNhc2UgJ3N3b3JkX2F0dGFjayc6XG4gICAgICAgIHJldHVybiB0aGlzLmhlcm8uc3RhdGVUaW1lciA8IFNXT1JEX0RSQVdfRFVSQVRJT04gPyAnaGVyb19zd29yZF9kcmF3JyA6ICdoZXJvX3N3b3JkX2F0dGFjayc7XG4gICAgICBjYXNlICdzd29yZF9kZWZlbmQnOlxuICAgICAgICByZXR1cm4gJ2hlcm9fc3dvcmRfZGVmZW5kJztcbiAgICAgIGNhc2UgJ2h1cnQnOlxuICAgICAgICByZXR1cm4gJ2hlcm9faHVydCc7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzeW5jSGVyb1Zpc3VhbCgpOiB2b2lkIHtcbiAgICB0aGlzLmhlcm9TcHJpdGUuc2V0UG9zaXRpb24oTWF0aC5yb3VuZCh0aGlzLmhlcm8ueCksIE1hdGgucm91bmQodGhpcy5oZXJvLnkpKTtcbiAgICB0aGlzLmhlcm9TcHJpdGUuc2V0RmxpcFgodGhpcy5oZXJvLmZhY2luZyA8IDApO1xuXG4gICAgLy8gU3VidGxlIGludnVsbmVyYWJpbGl0eSBibGlua1xuICAgIGlmICh0aGlzLmhlcm8uaW52dWxuVGltZXIgPiAwICYmIHRoaXMuaGVyby5zdGF0ZSAhPT0gJ2h1cnQnKSB7XG4gICAgICB0aGlzLmhlcm9TcHJpdGUuc2V0QWxwaGEoTWF0aC5mbG9vcih0aGlzLmhlcm8uaW52dWxuVGltZXIgKiAxOCkgJSAyID09PSAwID8gMC41NSA6IDEpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmhlcm9TcHJpdGUuc2V0QWxwaGEoMSk7XG4gICAgfVxuXG4gICAgY29uc3QgYW5pbUtleSA9IHRoaXMuY2hvb3NlQW5pbUtleSh0aGlzLmhlcm8uc3RhdGUpO1xuICAgIGlmIChhbmltS2V5ICE9PSB0aGlzLmxhc3RBbmltS2V5KSB7XG4gICAgICB0aGlzLmxhc3RBbmltS2V5ID0gYW5pbUtleTtcbiAgICAgIHRoaXMuaGVyb1Nwcml0ZS5wbGF5KGFuaW1LZXksIHRydWUpO1xuICAgIH1cblxuICAgIC8vIERpZWdldGljIEhQIGJhciBhYm92ZSBoZXJvIGR1cmluZyBjb21iYXRcbiAgICBjb25zdCBzaG93SHAgPSB0aGlzLmd1YXJkLnBoYXNlID09PSAnY29tYmF0JztcbiAgICB0aGlzLmhlcm9IcEJnLnNldFZpc2libGUoc2hvd0hwKTtcbiAgICB0aGlzLmhlcm9IcEZpbGwuc2V0VmlzaWJsZShzaG93SHApO1xuICAgIGlmIChzaG93SHApIHtcbiAgICAgIGNvbnN0IGJ4ID0gTWF0aC5yb3VuZCh0aGlzLmhlcm8ueCk7XG4gICAgICBjb25zdCBieSA9IE1hdGgucm91bmQodGhpcy5oZXJvLnkgLSA0Nik7XG4gICAgICB0aGlzLmhlcm9IcEJnLnNldFBvc2l0aW9uKGJ4LCBieSk7XG4gICAgICBjb25zdCByYXRpbyA9IE1hdGgubWF4KDAsIHRoaXMuaGVyby5ocCAvIE1hdGgubWF4KDEsIHRoaXMuaGVyby5tYXhIcCkpO1xuICAgICAgdGhpcy5oZXJvSHBGaWxsLnNldFBvc2l0aW9uKGJ4IC0gMTMsIGJ5KS5zZXRTaXplKE1hdGgucm91bmQoMjYgKiByYXRpbyksIDMpO1xuICAgICAgdGhpcy5oZXJvSHBGaWxsLnNldEZpbGxTdHlsZShyYXRpbyA+IDAuNSA/IDB4M2VkODlhIDogcmF0aW8gPiAwLjI1ID8gMHhmZmM2NWMgOiAweGZmNWE1YSwgMSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzeW5jR2F0ZXNWaXN1YWwoKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCBnYXRlIG9mIHRoaXMuZ2F0ZXMpIHtcbiAgICAgIGNvbnN0IHRvcFkgPSBnYXRlLmRlZi50b3BSb3cgKiBUSUxFX1NJWkU7XG4gICAgICBjb25zdCByYWlzZVB4ID0gTWF0aC5yb3VuZChnYXRlLm9wZW5Qcm9ncmVzcyAqIEdBVEVfUkFJU0VfUFgpO1xuICAgICAgZ2F0ZS5iYXJzU3ByaXRlLnNldFkodG9wWSAtIHJhaXNlUHgpO1xuICAgICAgZ2F0ZS5iYXJzU3ByaXRlLnNldENyb3AoMCwgcmFpc2VQeCwgVElMRV9TSVpFLCBUSUxFX1NJWkUgKiAyIC0gcmFpc2VQeCk7XG5cbiAgICAgIGlmIChnYXRlLnBsYXRlQm9keSAmJiBnYXRlLnBsYXRlUmltKSB7XG4gICAgICAgIGNvbnN0IGJhc2VZID0gdGlsZVRvcFkoZ2F0ZS5kZWYuZmxvb3JSb3cpO1xuICAgICAgICBjb25zdCBwcmVzc09mZnNldCA9IGdhdGUucGxhdGVQcmVzc2VkID8gMiA6IDA7XG4gICAgICAgIGdhdGUucGxhdGVCb2R5LnNldFkoYmFzZVkgLSAyICsgcHJlc3NPZmZzZXQpO1xuICAgICAgICBnYXRlLnBsYXRlUmltLnNldFkoYmFzZVkgLSAzLjUgKyBwcmVzc09mZnNldCk7XG4gICAgICAgIGdhdGUucGxhdGVSaW0uc2V0RmlsbFN0eWxlKGdhdGUucGxhdGVQcmVzc2VkID8gMHg2Y2U4OWMgOiAweGZmZDA2ZSwgMC45Mik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzeW5jR3VhcmRWaXN1YWwodGltZTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZyA9IHRoaXMuZ3VhcmQ7XG4gICAgaWYgKGcucGhhc2UgPT09ICdoaWRkZW4nKSB7XG4gICAgICBnLnNwcml0ZS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgIGcucUJhZGdlLnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgZy5ocEJhckJnLnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgZy5ocEJhckZpbGwuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIGcuc3ByaXRlLnNldFZpc2libGUodHJ1ZSk7XG4gICAgICBnLnNwcml0ZS5zZXRQb3NpdGlvbihNYXRoLnJvdW5kKGcueCksIE1hdGgucm91bmQoZy55KSk7XG4gICAgICBnLnNwcml0ZS5zZXRGbGlwWChnLmZhY2luZyA8IDApO1xuXG4gICAgICBsZXQgYW5pbUtleSA9ICdndWFyZF9pZGxlJztcbiAgICAgIGlmIChnLnBoYXNlID09PSAnYXBwcm9hY2hpbmcnIHx8IGcucGhhc2UgPT09ICdsZWF2aW5nJykge1xuICAgICAgICBhbmltS2V5ID0gJ2d1YXJkX3dhbGsnO1xuICAgICAgfSBlbHNlIGlmIChnLnBoYXNlID09PSAncXVlc3Rpb24nKSB7XG4gICAgICAgIGFuaW1LZXkgPSAnZ3VhcmRfY2hhbGxlbmdlJztcbiAgICAgIH0gZWxzZSBpZiAoZy5waGFzZSA9PT0gJ2RlZmVhdGVkJykge1xuICAgICAgICBhbmltS2V5ID0gJ2d1YXJkX2RlZmVhdCc7XG4gICAgICB9IGVsc2UgaWYgKGcucGhhc2UgPT09ICdjb21iYXQnKSB7XG4gICAgICAgIGlmIChnLmNvbWJhdEFjdGlvbiA9PT0gJ2FwcHJvYWNoJykge1xuICAgICAgICAgIGFuaW1LZXkgPSBNYXRoLmFicyh0aGlzLmhlcm8ueCAtIGcueCkgPiA0MCA/ICdndWFyZF93YWxrJyA6ICdndWFyZF9pZGxlJztcbiAgICAgICAgfSBlbHNlIGlmIChnLmNvbWJhdEFjdGlvbiA9PT0gJ3dpbmR1cCcpIHtcbiAgICAgICAgICBhbmltS2V5ID0gJ2d1YXJkX2NoYWxsZW5nZSc7XG4gICAgICAgIH0gZWxzZSBpZiAoZy5jb21iYXRBY3Rpb24gPT09ICdzdHJpa2UnKSB7XG4gICAgICAgICAgYW5pbUtleSA9ICdndWFyZF9hdHRhY2snO1xuICAgICAgICB9IGVsc2UgaWYgKGcuY29tYmF0QWN0aW9uID09PSAnZGVmZW5kJykge1xuICAgICAgICAgIGFuaW1LZXkgPSAnZ3VhcmRfZGVmZW5kJztcbiAgICAgICAgfSBlbHNlIGlmIChnLmNvbWJhdEFjdGlvbiA9PT0gJ2h1cnQnKSB7XG4gICAgICAgICAgYW5pbUtleSA9ICdndWFyZF9odXJ0JztcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBhbmltS2V5ID0gJ2d1YXJkX2lkbGUnO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIGlmIChhbmltS2V5ICE9PSBnLmxhc3RBbmltS2V5KSB7XG4gICAgICAgIGcubGFzdEFuaW1LZXkgPSBhbmltS2V5O1xuICAgICAgICBnLnNwcml0ZS5wbGF5KGFuaW1LZXksIHRydWUpO1xuICAgICAgfVxuXG4gICAgICBjb25zdCBzaG93USA9IGcucGhhc2UgPT09ICdhcHByb2FjaGluZycgfHwgZy5waGFzZSA9PT0gJ3F1ZXN0aW9uJztcbiAgICAgIGNvbnN0IHNob3dUZWxlZ3JhcGggPSBnLnBoYXNlID09PSAnY29tYmF0JyAmJiBnLmNvbWJhdEFjdGlvbiA9PT0gJ3dpbmR1cCc7XG4gICAgICBnLnFCYWRnZS5zZXRWaXNpYmxlKHNob3dRIHx8IHNob3dUZWxlZ3JhcGgpO1xuICAgICAgaWYgKHNob3dRKSB7XG4gICAgICAgIGcucUJhZGdlVGV4dC5zZXRUZXh0KCc/Jykuc2V0Q29sb3IoJyNmZmUwODInKTtcbiAgICAgICAgY29uc3QgYm9iID0gTWF0aC5zaW4odGltZSAqIDAuMDA4KSAqIDIuNTtcbiAgICAgICAgZy5xQmFkZ2Uuc2V0UG9zaXRpb24oTWF0aC5yb3VuZChnLngpLCBNYXRoLnJvdW5kKGcueSAtIDU0ICsgYm9iKSk7XG4gICAgICB9IGVsc2UgaWYgKHNob3dUZWxlZ3JhcGgpIHtcbiAgICAgICAgZy5xQmFkZ2VUZXh0LnNldFRleHQoJyEnKS5zZXRDb2xvcignI2ZmNmU2ZScpO1xuICAgICAgICBnLnFCYWRnZS5zZXRQb3NpdGlvbihNYXRoLnJvdW5kKGcueCksIE1hdGgucm91bmQoZy55IC0gNTgpKTtcbiAgICAgIH1cblxuICAgICAgY29uc3Qgc2hvd0hwID0gZy5waGFzZSA9PT0gJ2NvbWJhdCc7XG4gICAgICBnLmhwQmFyQmcuc2V0VmlzaWJsZShzaG93SHApO1xuICAgICAgZy5ocEJhckZpbGwuc2V0VmlzaWJsZShzaG93SHApO1xuICAgICAgaWYgKHNob3dIcCkge1xuICAgICAgICBjb25zdCBieCA9IE1hdGgucm91bmQoZy54KTtcbiAgICAgICAgY29uc3QgYnkgPSBNYXRoLnJvdW5kKGcueSAtIDQ2KTtcbiAgICAgICAgZy5ocEJhckJnLnNldFBvc2l0aW9uKGJ4LCBieSk7XG4gICAgICAgIGNvbnN0IHJhdGlvID0gTWF0aC5tYXgoMCwgZy5ocCAvIE1hdGgubWF4KDEsIGcubWF4SHApKTtcbiAgICAgICAgZy5ocEJhckZpbGwuc2V0UG9zaXRpb24oYnggLSAxMywgYnkpLnNldFNpemUoTWF0aC5yb3VuZCgyNiAqIHJhdGlvKSwgMyk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgaWYgKHRoaXMubmVhcmJ5R2F0ZUlkICE9PSBudWxsICYmIHRoaXMuc2NyZWVuID09PSAncGxheWluZycgJiYgIXRoaXMuYWN0aXZlUXVlc3Rpb24gJiYgZy5waGFzZSA9PT0gJ2hpZGRlbicpIHtcbiAgICAgIGNvbnN0IGdhdGUgPSB0aGlzLmdhdGVzLmZpbmQoKGd0KSA9PiBndC5kZWYuaWQgPT09IHRoaXMubmVhcmJ5R2F0ZUlkKTtcbiAgICAgIGlmIChnYXRlICYmIGdhdGUuc3RhdHVzID09PSAnY2xvc2VkJykge1xuICAgICAgICBjb25zdCBib2IgPSBNYXRoLnNpbih0aW1lICogMC4wMDcpICogMjtcbiAgICAgICAgdGhpcy5pbnRlcmFjdEhpbnQuc2V0UG9zaXRpb24oXG4gICAgICAgICAgTWF0aC5yb3VuZCh0aWxlQ2VudGVyWChnYXRlLmRlZi5jb2wpKSxcbiAgICAgICAgICBNYXRoLnJvdW5kKGdhdGUuZGVmLnRvcFJvdyAqIFRJTEVfU0laRSArIDE0ICsgYm9iKSxcbiAgICAgICAgKTtcbiAgICAgICAgdGhpcy5pbnRlcmFjdEhpbnQuc2V0VmlzaWJsZSh0cnVlKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuaW50ZXJhY3RIaW50LnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmludGVyYWN0SGludC5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHB1c2hIdWRVcGRhdGUoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmNhbGxiYWNrcykgcmV0dXJuO1xuICAgIGNvbnN0IGNvbCA9IHdvcmxkWFRvQ29sKHRoaXMuaGVyby54KTtcbiAgICBjb25zdCByb3cgPSB3b3JsZFlUb1Jvdyh0aGlzLmhlcm8ueSAtIDIpO1xuICAgIGNvbnN0IGxhYmVsID0gSEVST19TVEFURV9MQUJFTFNfRkFbdGhpcy5oZXJvLnN0YXRlXTtcbiAgICBjb25zdCBzb2x2ZWQgPSB0aGlzLmdldFNvbHZlZEdhdGVzQ291bnQoKTtcbiAgICBjb25zdCB0b3RhbCA9IHRoaXMuZ2V0VG90YWxHYXRlc0NvdW50KCk7XG4gICAgY29uc3QgbmVhckxlZGdlID0gdGhpcy5pc05lYXJHcmFiYmFibGVMZWRnZSgpO1xuICAgIGNvbnN0IGlzSGFuZ2luZyA9IHRoaXMuaGVyby5zdGF0ZSA9PT0gJ2hhbmcnO1xuICAgIGNvbnN0IGluQ29tYmF0ID0gdGhpcy5ndWFyZC5waGFzZSA9PT0gJ2NvbWJhdCc7XG4gICAgY29uc3Qga2V5ID0gYCR7dGhpcy5jdXJyZW50TGV2ZWwuaWR9fCR7bGFiZWx9fCR7Y29sfSwke3Jvd318JHtzb2x2ZWR9LyR7dG90YWx9fCR7dGhpcy5uZWFyYnlHYXRlSWQgPz8gJ25vbmUnfXwke25lYXJMZWRnZSA/IDEgOiAwfXwke2lzSGFuZ2luZyA/IDEgOiAwfXwke3RoaXMuaGVyby5ocH0vJHt0aGlzLmhlcm8ubWF4SHB9fCR7aW5Db21iYXQgPyAxIDogMH1gO1xuICAgIGlmIChrZXkgIT09IHRoaXMubGFzdEh1ZEtleSkge1xuICAgICAgdGhpcy5sYXN0SHVkS2V5ID0ga2V5O1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25IdWRVcGRhdGUoXG4gICAgICAgIGxhYmVsLFxuICAgICAgICBjb2wsXG4gICAgICAgIHJvdyxcbiAgICAgICAgc29sdmVkLFxuICAgICAgICB0b3RhbCxcbiAgICAgICAgdGhpcy5uZWFyYnlHYXRlSWQsXG4gICAgICAgIHRoaXMuY3VycmVudExldmVsLmlkLFxuICAgICAgICBMRVZFTFMubGVuZ3RoLFxuICAgICAgICB0aGlzLmN1cnJlbnRMZXZlbC5uYW1lRmEsXG4gICAgICAgIG5lYXJMZWRnZSxcbiAgICAgICAgaXNIYW5naW5nLFxuICAgICAgICB0aGlzLmhlcm8uaHAsXG4gICAgICAgIHRoaXMuaGVyby5tYXhIcCxcbiAgICAgICAgaW5Db21iYXQsXG4gICAgICApO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGUodGltZTogbnVtYmVyLCBkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbigwLjA1LCBkZWx0YSAvIDEwMDApO1xuXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCB0aGlzLnRvcmNoR2xvd3MubGVuZ3RoOyBpKyspIHtcbiAgICAgIGNvbnN0IGdsb3cgPSB0aGlzLnRvcmNoR2xvd3NbaV07XG4gICAgICBjb25zdCB3YXZlID0gTWF0aC5zaW4odGltZSAqIDAuMDExICsgaSAqIDIuMSkgKiAwLjAzNSArIE1hdGguY29zKHRpbWUgKiAwLjAxOSArIGkpICogMC4wMjtcbiAgICAgIGdsb3cuc2V0QWxwaGEoMC4xNyArIHdhdmUpO1xuICAgICAgZ2xvdy5zZXRTY2FsZSgxICsgd2F2ZSAqIDEuNCk7XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuZXhpdEdsb3cpIHtcbiAgICAgIGNvbnN0IHB1bHNlID0gTWF0aC5zaW4odGltZSAqIDAuMDA2KSAqIDAuMDU7XG4gICAgICB0aGlzLmV4aXRHbG93LnNldEFscGhhKDAuMjAgKyBwdWxzZSk7XG4gICAgICB0aGlzLmV4aXRHbG93LnNldFNjYWxlKDEgKyBwdWxzZSAqIDEuNik7XG4gICAgfVxuXG4gICAgZm9yIChsZXQgaSA9IHRoaXMuZHVzdFBhcnRpY2xlcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgcCA9IHRoaXMuZHVzdFBhcnRpY2xlc1tpXTtcbiAgICAgIHAubGlmZSAtPSBkdDtcbiAgICAgIGlmIChwLmxpZmUgPD0gMCkge1xuICAgICAgICBwLnJlY3QuZGVzdHJveSgpO1xuICAgICAgICB0aGlzLmR1c3RQYXJ0aWNsZXMuc3BsaWNlKGksIDEpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgcC5yZWN0LnggKz0gcC52eCAqIGR0O1xuICAgICAgICBwLnJlY3QueSArPSBwLnZ5ICogZHQ7XG4gICAgICAgIHAudnkgKz0gOTAgKiBkdDtcbiAgICAgICAgcC5yZWN0LnNldEFscGhhKE1hdGgubWF4KDAsIHAubGlmZSAvIHAubWF4TGlmZSkpO1xuICAgICAgfVxuICAgIH1cblxuICAgIHRoaXMuYWNjdW11bGF0b3IgKz0gZHQ7XG4gICAgd2hpbGUgKHRoaXMuYWNjdW11bGF0b3IgPj0gRklYRURfRFQpIHtcbiAgICAgIHRoaXMuc3RlcFNpbXVsYXRpb24oRklYRURfRFQpO1xuICAgICAgdGhpcy5hY2N1bXVsYXRvciAtPSBGSVhFRF9EVDtcbiAgICB9XG5cbiAgICB0aGlzLnN5bmNIZXJvVmlzdWFsKCk7XG4gICAgdGhpcy5zeW5jR2F0ZXNWaXN1YWwoKTtcbiAgICB0aGlzLnN5bmNHdWFyZFZpc3VhbCh0aW1lKTtcbiAgICB0aGlzLnB1c2hIdWRVcGRhdGUoKTtcbiAgfVxufVxuXG5leHBvcnQgZnVuY3Rpb24gZm9ybWF0VGlsZUZhKGNvbDogbnVtYmVyLCByb3c6IG51bWJlcik6IHN0cmluZyB7XG4gIHJldHVybiBgJHt0b1BlcnNpYW5EaWdpdHMoY29sKX0gXHUwNjBDICR7dG9QZXJzaWFuRGlnaXRzKHJvdyl9YDtcbn1cbiIsICJpbXBvcnQge1xuICBIRVJPX1NQQVdOX0NPTCxcbiAgSEVST19TUEFXTl9GTE9PUl9ST1csXG4gIFRJTEVfU0laRSxcbiAgaXNTb2xpZFRpbGUsXG4gIHRpbGVDZW50ZXJYLFxuICB0aWxlVG9wWSxcbiAgd29ybGRYVG9Db2wsXG4gIHdvcmxkWVRvUm93LFxufSBmcm9tICcuL2xldmVsJztcbmltcG9ydCB0eXBlIHsgSGVyb1BoeXNpY3NTdGF0ZSwgSW5wdXRTdGF0ZSB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgSEVST19IQUxGX1cgPSA4O1xuZXhwb3J0IGNvbnN0IEhFUk9fSEVJR0hUID0gMzg7XG5leHBvcnQgY29uc3QgSEVST19NQVhfSFAgPSA0O1xuXG4vLyBKdW1wIG1hdGg6IHYwID0gLTI1NSBweC9zLCBnID0gOTAwIHB4L3NeMiA9PiBtYXggaGVpZ2h0ID0gMjU1XjIgLyAoMiAqIDkwMCkgPSAzNi4xMjUgcHggKDwgNDggcHggPSAxIHRpbGUhKVxuZXhwb3J0IGNvbnN0IEdSQVZJVFkgPSA5MDA7XG5leHBvcnQgY29uc3QgTUFYX0ZBTExfU1BFRUQgPSA0MjA7XG5leHBvcnQgY29uc3QgSlVNUF9WRUxPQ0lUWSA9IC0yNTU7XG5cbmV4cG9ydCBjb25zdCBXQUxLX1NQRUVEID0gOTY7XG5leHBvcnQgY29uc3QgUlVOX1NQRUVEID0gMTY1O1xuZXhwb3J0IGNvbnN0IEpVTVBfRldEX1NQRUVEID0gMTUyO1xuZXhwb3J0IGNvbnN0IFdBTEtfVE9fUlVOX1RJTUUgPSAwLjIyO1xuZXhwb3J0IGNvbnN0IFRVUk5fRFVSQVRJT04gPSAwLjIyO1xuZXhwb3J0IGNvbnN0IFNUT1BfRFVSQVRJT04gPSAwLjI0O1xuZXhwb3J0IGNvbnN0IENBUkVGVUxfU1RFUF9EVVJBVElPTiA9IDAuNDQ7XG5leHBvcnQgY29uc3QgTEFORF9EVVJBVElPTiA9IDAuMjI7XG5leHBvcnQgY29uc3QgQ0xJTUJfRFVSQVRJT04gPSAwLjQwO1xuZXhwb3J0IGNvbnN0IFNXT1JEX0RSQVdfRFVSQVRJT04gPSAwLjE4O1xuZXhwb3J0IGNvbnN0IFNXT1JEX0FUVEFDS19EVVJBVElPTiA9IDAuNDY7XG5leHBvcnQgY29uc3QgU1dPUkRfQVRUQUNLX0NPT0xET1dOID0gMC41MjtcbmV4cG9ydCBjb25zdCBIRVJPX0hVUlRfRFVSQVRJT04gPSAwLjI2O1xuZXhwb3J0IGNvbnN0IEhBTkdfSEFORF9PRkZTRVRfWCA9IDc7IC8vIEFsaWducyBzcHJpdGUgZmluZ2VydGlwcyAoY2VsbCB4PTM5KSBvbnRvIGV4YWN0IGxlZGdlIGNvcm5lclxuZXhwb3J0IGNvbnN0IEhBTkdfSEFORF9PRkZTRVRfWSA9IDQ2OyAvLyBBbGlnbnMgc3ByaXRlIGZpbmdlcnRpcHMgKGNlbGwgeT0xOCkgb250byBleGFjdCBsZWRnZSB0b3Agc3VyZmFjZVxuXG5leHBvcnQgdHlwZSBUaWxlU29saWRGbiA9IChjb2w6IG51bWJlciwgcm93OiBudW1iZXIpID0+IGJvb2xlYW47XG5cbmV4cG9ydCBpbnRlcmZhY2UgUGh5c2ljc0V2ZW50cyB7XG4gIG9uU3RlcD86ICgpID0+IHZvaWQ7XG4gIG9uQ2FyZWZ1bFN0ZXA/OiAoKSA9PiB2b2lkO1xuICBvbkp1bXA/OiAoKSA9PiB2b2lkO1xuICBvbkxhbmQ/OiAoKSA9PiB2b2lkO1xuICBvblNraWQ/OiAoKSA9PiB2b2lkO1xuICBvbkZhbGxTdGFydD86ICgpID0+IHZvaWQ7XG4gIG9uTGVkZ2VHcmFiPzogKCkgPT4gdm9pZDtcbiAgb25DbGltYj86ICgpID0+IHZvaWQ7XG4gIG9uU3dvcmRTd2luZz86ICgpID0+IHZvaWQ7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVJbml0aWFsSGVybyhcbiAgc3Bhd25Db2wgPSBIRVJPX1NQQVdOX0NPTCxcbiAgc3Bhd25GbG9vclJvdyA9IEhFUk9fU1BBV05fRkxPT1JfUk9XLFxuKTogSGVyb1BoeXNpY3NTdGF0ZSB7XG4gIGNvbnN0IHN0YXJ0WCA9IHRpbGVDZW50ZXJYKHNwYXduQ29sKTtcbiAgY29uc3Qgc3RhcnRZID0gdGlsZVRvcFkoc3Bhd25GbG9vclJvdyk7XG4gIHJldHVybiB7XG4gICAgeDogc3RhcnRYLFxuICAgIHk6IHN0YXJ0WSxcbiAgICB2eDogMCxcbiAgICB2eTogMCxcbiAgICBmYWNpbmc6IDEsXG4gICAgc3RhdGU6ICdpZGxlJyxcbiAgICBzdGF0ZVRpbWVyOiAwLFxuICAgIGdyb3VuZGVkOiB0cnVlLFxuICAgIGp1bXBTdGFydFk6IHN0YXJ0WSxcbiAgICBtYXhKdW1wSGVpZ2h0UHg6IDAsXG4gICAgY2FyZWZ1bFN0YXJ0WDogc3RhcnRYLFxuICAgIGNhcmVmdWxUYXJnZXRYOiBzdGFydFgsXG4gICAgdHVyblRhcmdldEZhY2luZzogMSxcbiAgICB0dXJuRmxpcHBlZDogZmFsc2UsXG4gICAgc3RvcFRhcmdldFg6IG51bGwsXG4gICAganVtcElzRm9yd2FyZDogZmFsc2UsXG4gICAganVtcEtpbmQ6ICdub25lJyxcbiAgICBzdGVwU291bmRDb29sZG93bjogMCxcbiAgICBsZWRnZUNvbDogc3Bhd25Db2wsXG4gICAgbGVkZ2VSb3c6IHNwYXduRmxvb3JSb3csXG4gICAgaGFuZ1g6IHN0YXJ0WCxcbiAgICBoYW5nWTogc3RhcnRZLFxuICAgIGNsaW1iU3RhcnRYOiBzdGFydFgsXG4gICAgY2xpbWJTdGFydFk6IHN0YXJ0WSxcbiAgICBjbGltYlRhcmdldFg6IHN0YXJ0WCxcbiAgICBjbGltYlRhcmdldFk6IHN0YXJ0WSxcbiAgICBsZWRnZUdyYWJDb29sZG93bjogMCxcbiAgICBocDogSEVST19NQVhfSFAsXG4gICAgbWF4SHA6IEhFUk9fTUFYX0hQLFxuICAgIGF0dGFja0Nvb2xkb3duOiAwLFxuICAgIGF0dGFja0hpdEFwcGxpZWQ6IGZhbHNlLFxuICAgIGludnVsblRpbWVyOiAwLFxuICB9O1xufVxuXG5leHBvcnQgZnVuY3Rpb24gaGFzRmxvb3JTdXBwb3J0KHg6IG51bWJlciwgeTogbnVtYmVyLCBpc0Jsb2NrZWQ6IFRpbGVTb2xpZEZuKTogYm9vbGVhbiB7XG4gIGNvbnN0IGJlbG93Um93ID0gd29ybGRZVG9Sb3coeSArIDEpO1xuICBjb25zdCBsZWZ0Q29sID0gd29ybGRYVG9Db2woeCAtIEhFUk9fSEFMRl9XICsgMSk7XG4gIGNvbnN0IHJpZ2h0Q29sID0gd29ybGRYVG9Db2woeCArIEhFUk9fSEFMRl9XIC0gMSk7XG4gIGZvciAobGV0IGMgPSBsZWZ0Q29sOyBjIDw9IHJpZ2h0Q29sOyBjKyspIHtcbiAgICBpZiAoaXNCbG9ja2VkKGMsIGJlbG93Um93KSkgcmV0dXJuIHRydWU7XG4gIH1cbiAgcmV0dXJuIGZhbHNlO1xufVxuXG5mdW5jdGlvbiBjYW5TdGFuZEF0Q2VudGVyKGNvbDogbnVtYmVyLCBmb290WTogbnVtYmVyLCBpc0Jsb2NrZWQ6IFRpbGVTb2xpZEZuKTogYm9vbGVhbiB7XG4gIGNvbnN0IGZsb29yUm93ID0gd29ybGRZVG9Sb3coZm9vdFkgKyAxKTtcbiAgY29uc3QgYm9keVJvdyA9IHdvcmxkWVRvUm93KGZvb3RZIC0gNCk7XG4gIGNvbnN0IGhlYWRSb3cgPSB3b3JsZFlUb1Jvdyhmb290WSAtIEhFUk9fSEVJR0hUICsgMik7XG4gIHJldHVybiBpc0Jsb2NrZWQoY29sLCBmbG9vclJvdykgJiYgIWlzQmxvY2tlZChjb2wsIGJvZHlSb3cpICYmICFpc0Jsb2NrZWQoY29sLCBoZWFkUm93KTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIG1vdmVIb3Jpem9udGFsU2FmZShcbiAgaGVybzogSGVyb1BoeXNpY3NTdGF0ZSxcbiAgZHg6IG51bWJlcixcbiAgaXNCbG9ja2VkOiBUaWxlU29saWRGbixcbiAgcHJldmVudFBpdERyb3AgPSBmYWxzZSxcbik6IGJvb2xlYW4ge1xuICBpZiAoTWF0aC5hYnMoZHgpIDwgMWUtNikgcmV0dXJuIGZhbHNlO1xuICBjb25zdCBuZXh0WCA9IGhlcm8ueCArIGR4O1xuICBjb25zdCB0b3BSb3cgPSB3b3JsZFlUb1JvdyhoZXJvLnkgLSBIRVJPX0hFSUdIVCArIDIpO1xuICBjb25zdCBib3RSb3cgPSB3b3JsZFlUb1JvdyhoZXJvLnkgLSAyKTtcblxuICBpZiAoZHggPiAwKSB7XG4gICAgY29uc3QgY2hlY2tDb2wgPSB3b3JsZFhUb0NvbChuZXh0WCArIEhFUk9fSEFMRl9XKTtcbiAgICBmb3IgKGxldCByID0gdG9wUm93OyByIDw9IGJvdFJvdzsgcisrKSB7XG4gICAgICBpZiAoaXNCbG9ja2VkKGNoZWNrQ29sLCByKSkge1xuICAgICAgICBoZXJvLnggPSBjaGVja0NvbCAqIFRJTEVfU0laRSAtIEhFUk9fSEFMRl9XO1xuICAgICAgICBoZXJvLnZ4ID0gMDtcbiAgICAgICAgcmV0dXJuIHRydWU7XG4gICAgICB9XG4gICAgfVxuICB9IGVsc2Uge1xuICAgIGNvbnN0IGNoZWNrQ29sID0gd29ybGRYVG9Db2wobmV4dFggLSBIRVJPX0hBTEZfVyk7XG4gICAgZm9yIChsZXQgciA9IHRvcFJvdzsgciA8PSBib3RSb3c7IHIrKykge1xuICAgICAgaWYgKGlzQmxvY2tlZChjaGVja0NvbCwgcikpIHtcbiAgICAgICAgaGVyby54ID0gKGNoZWNrQ29sICsgMSkgKiBUSUxFX1NJWkUgKyBIRVJPX0hBTEZfVztcbiAgICAgICAgaGVyby52eCA9IDA7XG4gICAgICAgIHJldHVybiB0cnVlO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGlmIChwcmV2ZW50UGl0RHJvcCAmJiBoZXJvLmdyb3VuZGVkKSB7XG4gICAgaWYgKCFoYXNGbG9vclN1cHBvcnQobmV4dFgsIGhlcm8ueSwgaXNCbG9ja2VkKSkge1xuICAgICAgaGVyby52eCA9IDA7XG4gICAgICByZXR1cm4gdHJ1ZTtcbiAgICB9XG4gIH1cblxuICBoZXJvLnggPSBuZXh0WDtcbiAgcmV0dXJuIGZhbHNlO1xufVxuXG5mdW5jdGlvbiBtb3ZlSG9yaXpvbnRhbChoZXJvOiBIZXJvUGh5c2ljc1N0YXRlLCBkeDogbnVtYmVyLCBpc0Jsb2NrZWQ6IFRpbGVTb2xpZEZuKTogYm9vbGVhbiB7XG4gIHJldHVybiBtb3ZlSG9yaXpvbnRhbFNhZmUoaGVybywgZHgsIGlzQmxvY2tlZCwgZmFsc2UpO1xufVxuXG5mdW5jdGlvbiBtb3ZlVmVydGljYWwoXG4gIGhlcm86IEhlcm9QaHlzaWNzU3RhdGUsXG4gIGR5OiBudW1iZXIsXG4gIGlzQmxvY2tlZDogVGlsZVNvbGlkRm4sXG4pOiB7IGhpdEZsb29yOiBib29sZWFuOyBoaXRDZWlsaW5nOiBib29sZWFuIH0ge1xuICBjb25zdCBuZXh0WSA9IGhlcm8ueSArIGR5O1xuICBjb25zdCBsZWZ0Q29sID0gd29ybGRYVG9Db2woaGVyby54IC0gSEVST19IQUxGX1cgKyAxKTtcbiAgY29uc3QgcmlnaHRDb2wgPSB3b3JsZFhUb0NvbChoZXJvLnggKyBIRVJPX0hBTEZfVyAtIDEpO1xuXG4gIGlmIChkeSA+PSAwKSB7XG4gICAgY29uc3Qgc3RhcnRSb3cgPSB3b3JsZFlUb1JvdyhoZXJvLnkpO1xuICAgIGNvbnN0IGVuZFJvdyA9IHdvcmxkWVRvUm93KG5leHRZKTtcbiAgICBmb3IgKGxldCByID0gTWF0aC5tYXgoMCwgc3RhcnRSb3cpOyByIDw9IGVuZFJvdzsgcisrKSB7XG4gICAgICBjb25zdCB0b3BPZlJvdyA9IHRpbGVUb3BZKHIpO1xuICAgICAgaWYgKGhlcm8ueSA8PSB0b3BPZlJvdyArIDEuMCAmJiBuZXh0WSA+PSB0b3BPZlJvdykge1xuICAgICAgICBmb3IgKGxldCBjID0gbGVmdENvbDsgYyA8PSByaWdodENvbDsgYysrKSB7XG4gICAgICAgICAgaWYgKGlzQmxvY2tlZChjLCByKSkge1xuICAgICAgICAgICAgaGVyby55ID0gdG9wT2ZSb3c7IC8vIEV4YWN0IGZsb29yIHRvcCBzdXJmYWNlISBaZXJvIGZsb2F0LCB6ZXJvIHNpbmsuXG4gICAgICAgICAgICBoZXJvLnZ5ID0gMDtcbiAgICAgICAgICAgIHJldHVybiB7IGhpdEZsb29yOiB0cnVlLCBoaXRDZWlsaW5nOiBmYWxzZSB9O1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cbiAgICBoZXJvLnkgPSBuZXh0WTtcbiAgICByZXR1cm4geyBoaXRGbG9vcjogZmFsc2UsIGhpdENlaWxpbmc6IGZhbHNlIH07XG4gIH0gZWxzZSB7XG4gICAgY29uc3QgaGVhZFJvdyA9IHdvcmxkWVRvUm93KG5leHRZIC0gSEVST19IRUlHSFQpO1xuICAgIGZvciAobGV0IGMgPSBsZWZ0Q29sOyBjIDw9IHJpZ2h0Q29sOyBjKyspIHtcbiAgICAgIGlmIChpc0Jsb2NrZWQoYywgaGVhZFJvdykpIHtcbiAgICAgICAgaGVyby55ID0gKGhlYWRSb3cgKyAxKSAqIFRJTEVfU0laRSArIEhFUk9fSEVJR0hUO1xuICAgICAgICBoZXJvLnZ5ID0gMDtcbiAgICAgICAgcmV0dXJuIHsgaGl0Rmxvb3I6IGZhbHNlLCBoaXRDZWlsaW5nOiB0cnVlIH07XG4gICAgICB9XG4gICAgfVxuICAgIGhlcm8ueSA9IG5leHRZO1xuICAgIHJldHVybiB7IGhpdEZsb29yOiBmYWxzZSwgaGl0Q2VpbGluZzogZmFsc2UgfTtcbiAgfVxufVxuXG5mdW5jdGlvbiBjaG9vc2VOZWFyZXN0U2FmZVRpbGVDZW50ZXIoXG4gIGhlcm86IEhlcm9QaHlzaWNzU3RhdGUsXG4gIHByZWZlckRpcjogbnVtYmVyLFxuICBpc0Jsb2NrZWQ6IFRpbGVTb2xpZEZuLFxuKTogbnVtYmVyIHwgbnVsbCB7XG4gIGNvbnN0IGN1ckNvbCA9IHdvcmxkWFRvQ29sKGhlcm8ueCk7XG4gIGNvbnN0IGNhbmRpZGF0ZXMgPSBwcmVmZXJEaXIgPj0gMCA/IFtjdXJDb2wsIGN1ckNvbCArIDEsIGN1ckNvbCAtIDFdIDogW2N1ckNvbCwgY3VyQ29sIC0gMSwgY3VyQ29sICsgMV07XG4gIGxldCBiZXN0OiBudW1iZXIgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJlc3REaXN0ID0gSW5maW5pdHk7XG4gIGZvciAoY29uc3QgYyBvZiBjYW5kaWRhdGVzKSB7XG4gICAgaWYgKCFjYW5TdGFuZEF0Q2VudGVyKGMsIGhlcm8ueSwgaXNCbG9ja2VkKSkgY29udGludWU7XG4gICAgY29uc3QgY3ggPSB0aWxlQ2VudGVyWChjKTtcbiAgICBjb25zdCBkID0gTWF0aC5hYnMoY3ggLSBoZXJvLngpO1xuICAgIGlmIChkIDwgYmVzdERpc3QgJiYgZCA8PSBUSUxFX1NJWkUgKiAwLjc1KSB7XG4gICAgICBiZXN0RGlzdCA9IGQ7XG4gICAgICBiZXN0ID0gY3g7XG4gICAgfVxuICB9XG4gIHJldHVybiBiZXN0O1xufVxuXG5mdW5jdGlvbiBlbnRlcklkbGVDZW50ZXJlZChoZXJvOiBIZXJvUGh5c2ljc1N0YXRlLCBpc0Jsb2NrZWQ6IFRpbGVTb2xpZEZuKTogdm9pZCB7XG4gIGhlcm8uc3RhdGUgPSAnaWRsZSc7XG4gIGhlcm8uc3RhdGVUaW1lciA9IDA7XG4gIGhlcm8udnggPSAwO1xuICBjb25zdCBjb2wgPSB3b3JsZFhUb0NvbChoZXJvLngpO1xuICBpZiAoY2FuU3RhbmRBdENlbnRlcihjb2wsIGhlcm8ueSwgaXNCbG9ja2VkKSkge1xuICAgIGNvbnN0IGNlbnRlciA9IHRpbGVDZW50ZXJYKGNvbCk7XG4gICAgaWYgKE1hdGguYWJzKGhlcm8ueCAtIGNlbnRlcikgPD0gNikge1xuICAgICAgaGVyby54ID0gY2VudGVyO1xuICAgIH1cbiAgfVxufVxuXG5pbnRlcmZhY2UgTGVkZ2VUYXJnZXQge1xuICBjb2w6IG51bWJlcjtcbiAgcm93OiBudW1iZXI7XG4gIHdhbGxTaWRlOiAxIHwgLTE7IC8vIERpcmVjdGlvbiBoZXJvIGZhY2VzIHRvd2FyZCB0aGUgbGVkZ2Ugd2FsbCAoKzEgPSByaWdodCwgLTEgPSBsZWZ0KVxuICBjb3JuZXJYOiBudW1iZXI7XG4gIGNvcm5lclk6IG51bWJlcjtcbiAgaGFuZ1g6IG51bWJlcjtcbiAgaGFuZ1k6IG51bWJlcjtcbn1cblxuZnVuY3Rpb24gaXNWYWxpZExlZGdlQ29ybmVyKFxuICBsZWRnZUNvbDogbnVtYmVyLFxuICBsZWRnZVJvdzogbnVtYmVyLFxuICB3YWxsU2lkZTogMSB8IC0xLFxuICBpc0Jsb2NrZWQ6IFRpbGVTb2xpZEZuLFxuKTogYm9vbGVhbiB7XG4gIGlmICghaXNCbG9ja2VkKGxlZGdlQ29sLCBsZWRnZVJvdykpIHJldHVybiBmYWxzZTtcbiAgLy8gTXVzdCBoYXZlIG9wZW4gc3BhY2UgZGlyZWN0bHkgYWJvdmUgdGhlIGxlZGdlIHRvIGNsaW1iIG9udG9cbiAgaWYgKGlzQmxvY2tlZChsZWRnZUNvbCwgbGVkZ2VSb3cgLSAxKSkgcmV0dXJuIGZhbHNlO1xuICAvLyBUaGUgcGl0IGNvbHVtbiBhZGphY2VudCB0byB0aGUgbGVkZ2UgY29ybmVyIG11c3QgYmUgb3BlbiBhdCBsZWRnZSBsZXZlbCBhbmQgYWJvdmVcbiAgY29uc3QgYWlyQ29sID0gbGVkZ2VDb2wgLSB3YWxsU2lkZTtcbiAgaWYgKGlzQmxvY2tlZChhaXJDb2wsIGxlZGdlUm93KSkgcmV0dXJuIGZhbHNlO1xuICBpZiAoaXNCbG9ja2VkKGFpckNvbCwgbGVkZ2VSb3cgLSAxKSkgcmV0dXJuIGZhbHNlO1xuICByZXR1cm4gdHJ1ZTtcbn1cblxuZnVuY3Rpb24gbWFrZUxlZGdlVGFyZ2V0KGxlZGdlQ29sOiBudW1iZXIsIGxlZGdlUm93OiBudW1iZXIsIHdhbGxTaWRlOiAxIHwgLTEpOiBMZWRnZVRhcmdldCB7XG4gIGNvbnN0IGNvcm5lclggPSB3YWxsU2lkZSA9PT0gMSA/IGxlZGdlQ29sICogVElMRV9TSVpFIDogKGxlZGdlQ29sICsgMSkgKiBUSUxFX1NJWkU7XG4gIGNvbnN0IGNvcm5lclkgPSB0aWxlVG9wWShsZWRnZVJvdyk7XG4gIHJldHVybiB7XG4gICAgY29sOiBsZWRnZUNvbCxcbiAgICByb3c6IGxlZGdlUm93LFxuICAgIHdhbGxTaWRlLFxuICAgIGNvcm5lclgsXG4gICAgY29ybmVyWSxcbiAgICBoYW5nWDogY29ybmVyWCAtIHdhbGxTaWRlICogSEFOR19IQU5EX09GRlNFVF9YLFxuICAgIGhhbmdZOiBjb3JuZXJZICsgSEFOR19IQU5EX09GRlNFVF9ZLFxuICB9O1xufVxuXG5mdW5jdGlvbiBmaW5kQWlyYm9ybmVMZWRnZShoZXJvOiBIZXJvUGh5c2ljc1N0YXRlLCBpc0Jsb2NrZWQ6IFRpbGVTb2xpZEZuKTogTGVkZ2VUYXJnZXQgfCBudWxsIHtcbiAgLy8gUmVhY2ggdXAgdG8gNzJweCBhYm92ZSBmZWV0IChjb21mb3J0YWJsZSBjYXRjaGluZyBmb3IgYm90aCAxLXRpbGUgYW5kIDItdGlsZS1oaWdoIGxlZGdlcyEpXG4gIGNvbnN0IG1pblJvdyA9IHdvcmxkWVRvUm93KGhlcm8ueSAtIDcyKTtcbiAgY29uc3QgbWF4Um93ID0gd29ybGRZVG9Sb3coaGVyby55IC0gNCk7XG4gIGNvbnN0IGN1ckNvbCA9IHdvcmxkWFRvQ29sKGhlcm8ueCk7XG5cbiAgbGV0IGJlc3Q6IExlZGdlVGFyZ2V0IHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZXN0U2NvcmUgPSBJbmZpbml0eTtcblxuICBmb3IgKGxldCByID0gbWluUm93OyByIDw9IG1heFJvdzsgcisrKSB7XG4gICAgY29uc3QgY29ybmVyWSA9IHRpbGVUb3BZKHIpO1xuICAgIGlmIChjb3JuZXJZIDwgaGVyby55IC0gNzIgfHwgY29ybmVyWSA+IGhlcm8ueSAtIDQpIGNvbnRpbnVlO1xuXG4gICAgZm9yIChsZXQgYyA9IGN1ckNvbCAtIDE7IGMgPD0gY3VyQ29sICsgMTsgYysrKSB7XG4gICAgICBmb3IgKGNvbnN0IHdhbGxTaWRlIG9mIFsxLCAtMV0gYXMgY29uc3QpIHtcbiAgICAgICAgaWYgKCFpc1ZhbGlkTGVkZ2VDb3JuZXIoYywgciwgd2FsbFNpZGUsIGlzQmxvY2tlZCkpIGNvbnRpbnVlO1xuICAgICAgICBjb25zdCBjb3JuZXJYID0gd2FsbFNpZGUgPT09IDEgPyBjICogVElMRV9TSVpFIDogKGMgKyAxKSAqIFRJTEVfU0laRTtcbiAgICAgICAgY29uc3QgZHggPSBNYXRoLmFicyhoZXJvLnggLSBjb3JuZXJYKTtcbiAgICAgICAgaWYgKGR4ID4gMjgpIGNvbnRpbnVlO1xuXG4gICAgICAgIGNvbnN0IGR5ID0gTWF0aC5hYnMoY29ybmVyWSAtIChoZXJvLnkgLSA0MikpO1xuICAgICAgICBjb25zdCBmYWNpbmdQZW5hbHR5ID0gd2FsbFNpZGUgPT09IGhlcm8uZmFjaW5nID8gMCA6IDg7XG4gICAgICAgIGNvbnN0IHNjb3JlID0gZHggKyBkeSAqIDAuNyArIGZhY2luZ1BlbmFsdHk7XG4gICAgICAgIGlmIChzY29yZSA8IGJlc3RTY29yZSkge1xuICAgICAgICAgIGJlc3RTY29yZSA9IHNjb3JlO1xuICAgICAgICAgIGJlc3QgPSBtYWtlTGVkZ2VUYXJnZXQoYywgciwgd2FsbFNpZGUpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuICB9XG4gIHJldHVybiBiZXN0O1xufVxuXG5mdW5jdGlvbiBmaW5kR3JvdW5kZWRFZGdlTGVkZ2UoaGVybzogSGVyb1BoeXNpY3NTdGF0ZSwgaXNCbG9ja2VkOiBUaWxlU29saWRGbik6IExlZGdlVGFyZ2V0IHwgbnVsbCB7XG4gIGNvbnN0IGZsb29yUm93ID0gd29ybGRZVG9Sb3coaGVyby55ICsgMSk7XG4gIGNvbnN0IGN1ckNvbCA9IHdvcmxkWFRvQ29sKGhlcm8ueCk7XG4gIGNvbnN0IGRpcnM6IFJlYWRvbmx5QXJyYXk8MSB8IC0xPiA9IFtoZXJvLmZhY2luZywgKGhlcm8uZmFjaW5nID09PSAxID8gLTEgOiAxKSBhcyAxIHwgLTFdO1xuXG4gIGxldCBiZXN0OiBMZWRnZVRhcmdldCB8IG51bGwgPSBudWxsO1xuICBsZXQgYmVzdERpc3QgPSBJbmZpbml0eTtcblxuICBmb3IgKGNvbnN0IHN0ZXBEaXIgb2YgZGlycykge1xuICAgIGNvbnN0IHdhbGxTaWRlID0gKC1zdGVwRGlyKSBhcyAxIHwgLTE7XG4gICAgZm9yIChjb25zdCBjIG9mIFtjdXJDb2wsIGN1ckNvbCArIHN0ZXBEaXIsIGN1ckNvbCAtIHN0ZXBEaXJdKSB7XG4gICAgICBpZiAoIWlzVmFsaWRMZWRnZUNvcm5lcihjLCBmbG9vclJvdywgd2FsbFNpZGUsIGlzQmxvY2tlZCkpIGNvbnRpbnVlO1xuICAgICAgY29uc3QgY29ybmVyWCA9IHdhbGxTaWRlID09PSAxID8gYyAqIFRJTEVfU0laRSA6IChjICsgMSkgKiBUSUxFX1NJWkU7XG4gICAgICBjb25zdCBkeCA9IE1hdGguYWJzKGhlcm8ueCAtIGNvcm5lclgpO1xuICAgICAgaWYgKGR4IDw9IDI2ICYmIGR4IDwgYmVzdERpc3QpIHtcbiAgICAgICAgYmVzdERpc3QgPSBkeDtcbiAgICAgICAgYmVzdCA9IG1ha2VMZWRnZVRhcmdldChjLCBmbG9vclJvdywgd2FsbFNpZGUpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuICByZXR1cm4gYmVzdDtcbn1cblxuZnVuY3Rpb24gZmluZFN0ZXBPZmZMZWRnZShoZXJvOiBIZXJvUGh5c2ljc1N0YXRlLCBpc0Jsb2NrZWQ6IFRpbGVTb2xpZEZuKTogTGVkZ2VUYXJnZXQgfCBudWxsIHtcbiAgY29uc3QgZmxvb3JSb3cgPSB3b3JsZFlUb1JvdyhoZXJvLnkgKyAxKTtcbiAgY29uc3QgY3VyQ29sID0gd29ybGRYVG9Db2woaGVyby54KTtcblxuICBsZXQgYmVzdDogTGVkZ2VUYXJnZXQgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJlc3REaXN0ID0gSW5maW5pdHk7XG5cbiAgZm9yIChsZXQgYyA9IGN1ckNvbCAtIDE7IGMgPD0gY3VyQ29sICsgMTsgYysrKSB7XG4gICAgZm9yIChjb25zdCB3YWxsU2lkZSBvZiBbMSwgLTFdIGFzIGNvbnN0KSB7XG4gICAgICBpZiAoIWlzVmFsaWRMZWRnZUNvcm5lcihjLCBmbG9vclJvdywgd2FsbFNpZGUsIGlzQmxvY2tlZCkpIGNvbnRpbnVlO1xuICAgICAgY29uc3QgY29ybmVyWCA9IHdhbGxTaWRlID09PSAxID8gYyAqIFRJTEVfU0laRSA6IChjICsgMSkgKiBUSUxFX1NJWkU7XG4gICAgICBjb25zdCBkeCA9IE1hdGguYWJzKGhlcm8ueCAtIGNvcm5lclgpO1xuICAgICAgaWYgKGR4IDw9IDI0ICYmIGR4IDwgYmVzdERpc3QpIHtcbiAgICAgICAgYmVzdERpc3QgPSBkeDtcbiAgICAgICAgYmVzdCA9IG1ha2VMZWRnZVRhcmdldChjLCBmbG9vclJvdywgd2FsbFNpZGUpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuICByZXR1cm4gYmVzdDtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGhhc0dyYWJiYWJsZUxlZGdlTmVhcihcbiAgaGVybzogSGVyb1BoeXNpY3NTdGF0ZSxcbiAgaXNCbG9ja2VkOiBUaWxlU29saWRGbiA9IGlzU29saWRUaWxlLFxuKTogYm9vbGVhbiB7XG4gIGlmIChoZXJvLnN0YXRlID09PSAnaGFuZycgfHwgaGVyby5zdGF0ZSA9PT0gJ2NsaW1iJykgcmV0dXJuIGZhbHNlO1xuICBpZiAoaGVyby5sZWRnZUdyYWJDb29sZG93biA+IDApIHJldHVybiBmYWxzZTtcbiAgaWYgKGhlcm8uZ3JvdW5kZWQpIHtcbiAgICByZXR1cm4gZmluZEdyb3VuZGVkRWRnZUxlZGdlKGhlcm8sIGlzQmxvY2tlZCkgIT09IG51bGw7XG4gIH1cbiAgcmV0dXJuIGhlcm8udnkgPj0gLTEyMCAmJiBmaW5kQWlyYm9ybmVMZWRnZShoZXJvLCBpc0Jsb2NrZWQpICE9PSBudWxsO1xufVxuXG5mdW5jdGlvbiBlbnRlckhhbmcoaGVybzogSGVyb1BoeXNpY3NTdGF0ZSwgdGFyZ2V0OiBMZWRnZVRhcmdldCwgZXZlbnRzOiBQaHlzaWNzRXZlbnRzKTogdm9pZCB7XG4gIGhlcm8uc3RhdGUgPSAnaGFuZyc7XG4gIGhlcm8uc3RhdGVUaW1lciA9IDA7XG4gIGhlcm8uZ3JvdW5kZWQgPSBmYWxzZTtcbiAgaGVyby5qdW1wS2luZCA9ICdub25lJztcbiAgaGVyby52eCA9IDA7XG4gIGhlcm8udnkgPSAwO1xuICBoZXJvLmZhY2luZyA9IHRhcmdldC53YWxsU2lkZTtcbiAgaGVyby5sZWRnZUNvbCA9IHRhcmdldC5jb2w7XG4gIGhlcm8ubGVkZ2VSb3cgPSB0YXJnZXQucm93O1xuICBoZXJvLmhhbmdYID0gdGFyZ2V0LmhhbmdYO1xuICBoZXJvLmhhbmdZID0gdGFyZ2V0LmhhbmdZO1xuICBoZXJvLnggPSB0YXJnZXQuaGFuZ1g7XG4gIGhlcm8ueSA9IHRhcmdldC5oYW5nWTtcbiAgZXZlbnRzLm9uTGVkZ2VHcmFiPy4oKTtcbn1cblxuZnVuY3Rpb24gc21vb3Roc3RlcCh0OiBudW1iZXIpOiBudW1iZXIge1xuICBjb25zdCBjID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMSwgdCkpO1xuICByZXR1cm4gYyAqIGMgKiAoMyAtIDIgKiBjKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHN0ZXBIZXJvUGh5c2ljcyhcbiAgaGVybzogSGVyb1BoeXNpY3NTdGF0ZSxcbiAgaW5wdXQ6IElucHV0U3RhdGUsXG4gIGR0OiBudW1iZXIsXG4gIGV2ZW50czogUGh5c2ljc0V2ZW50cyA9IHt9LFxuICBpc0Jsb2NrZWQ6IFRpbGVTb2xpZEZuID0gaXNTb2xpZFRpbGUsXG4pOiB2b2lkIHtcbiAgY29uc3QgZGlyOiAtMSB8IDAgfCAxID0gaW5wdXQubGVmdCA9PT0gaW5wdXQucmlnaHQgPyAwIDogaW5wdXQucmlnaHQgPyAxIDogLTE7XG4gIGNvbnN0IGdyYWJIZWxkID0gaW5wdXQuZ3JhYiB8fCBpbnB1dC5jYXJlZnVsO1xuICBoZXJvLnN0YXRlVGltZXIgKz0gZHQ7XG4gIGlmIChoZXJvLnN0ZXBTb3VuZENvb2xkb3duID4gMCkge1xuICAgIGhlcm8uc3RlcFNvdW5kQ29vbGRvd24gPSBNYXRoLm1heCgwLCBoZXJvLnN0ZXBTb3VuZENvb2xkb3duIC0gZHQpO1xuICB9XG4gIGlmIChoZXJvLmxlZGdlR3JhYkNvb2xkb3duID4gMCkge1xuICAgIGhlcm8ubGVkZ2VHcmFiQ29vbGRvd24gPSBNYXRoLm1heCgwLCBoZXJvLmxlZGdlR3JhYkNvb2xkb3duIC0gZHQpO1xuICB9XG4gIGlmIChoZXJvLmF0dGFja0Nvb2xkb3duID4gMCkge1xuICAgIGhlcm8uYXR0YWNrQ29vbGRvd24gPSBNYXRoLm1heCgwLCBoZXJvLmF0dGFja0Nvb2xkb3duIC0gZHQpO1xuICB9XG4gIGlmIChoZXJvLmludnVsblRpbWVyID4gMCkge1xuICAgIGhlcm8uaW52dWxuVGltZXIgPSBNYXRoLm1heCgwLCBoZXJvLmludnVsblRpbWVyIC0gZHQpO1xuICB9XG5cbiAgLy8gR3JvdW5kIHN1cHBvcnQgY2hlY2sgd2hlbiBncm91bmRlZFxuICBpZiAoaGVyby5ncm91bmRlZCAmJiAhaGFzRmxvb3JTdXBwb3J0KGhlcm8ueCwgaGVyby55LCBpc0Jsb2NrZWQpKSB7XG4gICAgaWYgKGdyYWJIZWxkICYmIGhlcm8ubGVkZ2VHcmFiQ29vbGRvd24gPD0gMCkge1xuICAgICAgY29uc3QgbGVkZ2UgPSBmaW5kU3RlcE9mZkxlZGdlKGhlcm8sIGlzQmxvY2tlZCk7XG4gICAgICBpZiAobGVkZ2UpIHtcbiAgICAgICAgZW50ZXJIYW5nKGhlcm8sIGxlZGdlLCBldmVudHMpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICAgIGhlcm8uZ3JvdW5kZWQgPSBmYWxzZTtcbiAgICBoZXJvLmp1bXBLaW5kID0gJ25vbmUnO1xuICAgIGhlcm8uc3RhdGUgPSAnZmFsbCc7XG4gICAgaGVyby5zdGF0ZVRpbWVyID0gMDtcbiAgICBoZXJvLnZ5ID0gMTA7XG4gICAgZXZlbnRzLm9uRmFsbFN0YXJ0Py4oKTtcbiAgfVxuXG4gIC8vIENvbWJhdCB0cmlnZ2VycyBmcm9tIGdyb3VuZGVkIG5ldXRyYWwvbW92ZW1lbnQgc3RhdGVzXG4gIGNvbnN0IGNhblN0YXJ0Q29tYmF0QWN0aW9uID1cbiAgICBoZXJvLmdyb3VuZGVkICYmXG4gICAgKGhlcm8uc3RhdGUgPT09ICdpZGxlJyB8fFxuICAgICAgaGVyby5zdGF0ZSA9PT0gJ3dhbGsnIHx8XG4gICAgICBoZXJvLnN0YXRlID09PSAncnVuJyB8fFxuICAgICAgaGVyby5zdGF0ZSA9PT0gJ3N0b3AnIHx8XG4gICAgICBoZXJvLnN0YXRlID09PSAnY2FyZWZ1bF9zdGVwJyB8fFxuICAgICAgaGVyby5zdGF0ZSA9PT0gJ3N3b3JkX2RlZmVuZCcpO1xuXG4gIGlmIChjYW5TdGFydENvbWJhdEFjdGlvbiAmJiBpbnB1dC5hdHRhY2tKdXN0UHJlc3NlZCAmJiBoZXJvLmF0dGFja0Nvb2xkb3duIDw9IDApIHtcbiAgICBpZiAoZGlyICE9PSAwKSB7XG4gICAgICBoZXJvLmZhY2luZyA9IGRpcjtcbiAgICB9XG4gICAgaGVyby5zdGF0ZSA9ICdzd29yZF9hdHRhY2snO1xuICAgIGhlcm8uc3RhdGVUaW1lciA9IDA7XG4gICAgaGVyby52eCA9IDA7XG4gICAgaGVyby5hdHRhY2tDb29sZG93biA9IFNXT1JEX0FUVEFDS19DT09MRE9XTjtcbiAgICBoZXJvLmF0dGFja0hpdEFwcGxpZWQgPSBmYWxzZTtcbiAgICBldmVudHMub25Td29yZFN3aW5nPy4oKTtcbiAgICByZXR1cm47XG4gIH1cblxuICBpZiAoY2FuU3RhcnRDb21iYXRBY3Rpb24gJiYgaGVyby5zdGF0ZSAhPT0gJ3N3b3JkX2RlZmVuZCcgJiYgaW5wdXQuZGVmZW5kKSB7XG4gICAgaWYgKGRpciAhPT0gMCkge1xuICAgICAgaGVyby5mYWNpbmcgPSBkaXI7XG4gICAgfVxuICAgIGhlcm8uc3RhdGUgPSAnc3dvcmRfZGVmZW5kJztcbiAgICBoZXJvLnN0YXRlVGltZXIgPSAwO1xuICAgIGhlcm8udnggPSAwO1xuICAgIHJldHVybjtcbiAgfVxuXG4gIC8vIERlZGljYXRlZCBMZWRnZSBHcmFiIGJ1dHRvbiBwcmVzc2VkIHdoaWxlIHN0YW5kaW5nIG5lYXIgYSBwaXQgZWRnZSAtPiBzbW9vdGhseSBoYW5nIGZyb20gbGVkZ2UhXG4gIGlmIChcbiAgICBoZXJvLmdyb3VuZGVkICYmXG4gICAgaW5wdXQuZ3JhYkp1c3RQcmVzc2VkICYmXG4gICAgaGVyby5sZWRnZUdyYWJDb29sZG93biA8PSAwICYmXG4gICAgKGhlcm8uc3RhdGUgPT09ICdpZGxlJyB8fCBoZXJvLnN0YXRlID09PSAnd2FsaycgfHwgaGVyby5zdGF0ZSA9PT0gJ3J1bicgfHwgaGVyby5zdGF0ZSA9PT0gJ3N0b3AnIHx8IGhlcm8uc3RhdGUgPT09ICdjYXJlZnVsX3N0ZXAnKVxuICApIHtcbiAgICBjb25zdCBsZWRnZSA9IGZpbmRHcm91bmRlZEVkZ2VMZWRnZShoZXJvLCBpc0Jsb2NrZWQpO1xuICAgIGlmIChsZWRnZSkge1xuICAgICAgZW50ZXJIYW5nKGhlcm8sIGxlZGdlLCBldmVudHMpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgfVxuXG4gIC8vIEhhbmRsZSBKdW1wIFRyaWdnZXIgZnJvbSBhbnkgZ3JvdW5kZWQgbm9uLXR1cm4vbm9uLWNvbWJhdCBzdGF0ZVxuICBpZiAoXG4gICAgaGVyby5ncm91bmRlZCAmJlxuICAgIGlucHV0Lmp1bXBKdXN0UHJlc3NlZCAmJlxuICAgIChoZXJvLnN0YXRlID09PSAnaWRsZScgfHwgaGVyby5zdGF0ZSA9PT0gJ3dhbGsnIHx8IGhlcm8uc3RhdGUgPT09ICdydW4nIHx8IGhlcm8uc3RhdGUgPT09ICdzdG9wJyB8fCBoZXJvLnN0YXRlID09PSAnY2FyZWZ1bF9zdGVwJylcbiAgKSB7XG4gICAgY29uc3QgaXNNb3ZpbmcgPSBoZXJvLnN0YXRlID09PSAnd2FsaycgfHwgaGVyby5zdGF0ZSA9PT0gJ3J1bicgfHwgZGlyICE9PSAwO1xuICAgIGlmIChkaXIgIT09IDApIHtcbiAgICAgIGhlcm8uZmFjaW5nID0gZGlyO1xuICAgIH1cbiAgICBoZXJvLmdyb3VuZGVkID0gZmFsc2U7XG4gICAgaGVyby5zdGF0ZSA9ICdqdW1wJztcbiAgICBoZXJvLnN0YXRlVGltZXIgPSAwO1xuICAgIGhlcm8uanVtcFN0YXJ0WSA9IGhlcm8ueTtcbiAgICBoZXJvLnZ5ID0gSlVNUF9WRUxPQ0lUWTtcbiAgICBoZXJvLmp1bXBJc0ZvcndhcmQgPSBpc01vdmluZztcbiAgICBoZXJvLmp1bXBLaW5kID0gaXNNb3ZpbmcgPyAnZndkJyA6ICd1cCc7XG4gICAgaGVyby52eCA9IGlzTW92aW5nID8gaGVyby5mYWNpbmcgKiBKVU1QX0ZXRF9TUEVFRCA6IDA7XG4gICAgaGVyby5sZWRnZUdyYWJDb29sZG93biA9IDAuMTA7XG4gICAgZXZlbnRzLm9uSnVtcD8uKCk7XG4gIH1cblxuICBzd2l0Y2ggKGhlcm8uc3RhdGUpIHtcbiAgICBjYXNlICdzd29yZF9hdHRhY2snOiB7XG4gICAgICAvLyBDcmlzcCBmb3J3YXJkIGx1bmdlIHN0ZXAgZHVyaW5nIGFjdGl2ZSBzbGFzaCB3aW5kb3cgKHJpZ2h0IGFmdGVyIGRyYXdpbmcgc3dvcmQhKVxuICAgICAgaWYgKGhlcm8uc3RhdGVUaW1lciA+PSBTV09SRF9EUkFXX0RVUkFUSU9OICsgMC4wNCAmJiBoZXJvLnN0YXRlVGltZXIgPD0gU1dPUkRfRFJBV19EVVJBVElPTiArIDAuMTQpIHtcbiAgICAgICAgbW92ZUhvcml6b250YWxTYWZlKGhlcm8sIGhlcm8uZmFjaW5nICogNDIgKiBkdCwgaXNCbG9ja2VkLCB0cnVlKTtcbiAgICAgIH1cbiAgICAgIGhlcm8udnggPSAwO1xuICAgICAgaWYgKGhlcm8uc3RhdGVUaW1lciA+PSBTV09SRF9BVFRBQ0tfRFVSQVRJT04pIHtcbiAgICAgICAgaWYgKGlucHV0LmRlZmVuZCkge1xuICAgICAgICAgIGhlcm8uc3RhdGUgPSAnc3dvcmRfZGVmZW5kJztcbiAgICAgICAgICBoZXJvLnN0YXRlVGltZXIgPSAwO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIGVudGVySWRsZUNlbnRlcmVkKGhlcm8sIGlzQmxvY2tlZCk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIGJyZWFrO1xuICAgIH1cblxuICAgIGNhc2UgJ3N3b3JkX2RlZmVuZCc6IHtcbiAgICAgIGhlcm8udnggPSAwO1xuICAgICAgaWYgKGRpciAhPT0gMCkge1xuICAgICAgICBoZXJvLmZhY2luZyA9IGRpcjtcbiAgICAgIH1cbiAgICAgIGlmICghaW5wdXQuZGVmZW5kKSB7XG4gICAgICAgIGVudGVySWRsZUNlbnRlcmVkKGhlcm8sIGlzQmxvY2tlZCk7XG4gICAgICB9XG4gICAgICBicmVhaztcbiAgICB9XG5cbiAgICBjYXNlICdodXJ0Jzoge1xuICAgICAgLy8gUmVjb2lsIGtub2NrYmFjayB3aGlsZSByZXNwZWN0aW5nIHdhbGxzIGFuZCBsZWRnZXNcbiAgICAgIGlmIChoZXJvLnN0YXRlVGltZXIgPCAwLjE0KSB7XG4gICAgICAgIG1vdmVIb3Jpem9udGFsU2FmZShoZXJvLCBoZXJvLnZ4ICogZHQsIGlzQmxvY2tlZCwgdHJ1ZSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBoZXJvLnZ4ID0gMDtcbiAgICAgIH1cbiAgICAgIGlmIChoZXJvLnN0YXRlVGltZXIgPj0gSEVST19IVVJUX0RVUkFUSU9OKSB7XG4gICAgICAgIGVudGVySWRsZUNlbnRlcmVkKGhlcm8sIGlzQmxvY2tlZCk7XG4gICAgICB9XG4gICAgICBicmVhaztcbiAgICB9XG5cbiAgICBjYXNlICdpZGxlJzoge1xuICAgICAgaGVyby52eCA9IDA7XG4gICAgICBpZiAoZGlyICE9PSAwKSB7XG4gICAgICAgIGlmIChkaXIgIT09IGhlcm8uZmFjaW5nKSB7XG4gICAgICAgICAgaGVyby5zdGF0ZSA9ICd0dXJuJztcbiAgICAgICAgICBoZXJvLnN0YXRlVGltZXIgPSAwO1xuICAgICAgICAgIGhlcm8udHVyblRhcmdldEZhY2luZyA9IGRpcjtcbiAgICAgICAgICBoZXJvLnR1cm5GbGlwcGVkID0gZmFsc2U7XG4gICAgICAgIH0gZWxzZSBpZiAoaW5wdXQuY2FyZWZ1bCkge1xuICAgICAgICAgIGhlcm8uc3RhdGUgPSAnY2FyZWZ1bF9zdGVwJztcbiAgICAgICAgICBoZXJvLnN0YXRlVGltZXIgPSAwO1xuICAgICAgICAgIGhlcm8uY2FyZWZ1bFN0YXJ0WCA9IGhlcm8ueDtcbiAgICAgICAgICBjb25zdCBuZXh0Q29sID0gd29ybGRYVG9Db2woaGVyby54KSArIGhlcm8uZmFjaW5nO1xuICAgICAgICAgIGhlcm8uY2FyZWZ1bFRhcmdldFggPSB0aWxlQ2VudGVyWChuZXh0Q29sKTtcbiAgICAgICAgICBldmVudHMub25DYXJlZnVsU3RlcD8uKCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgaGVyby5zdGF0ZSA9ICd3YWxrJztcbiAgICAgICAgICBoZXJvLnN0YXRlVGltZXIgPSAwO1xuICAgICAgICAgIGhlcm8udnggPSBoZXJvLmZhY2luZyAqIFdBTEtfU1BFRUQ7XG4gICAgICAgICAgZXZlbnRzLm9uU3RlcD8uKCk7XG4gICAgICAgICAgaGVyby5zdGVwU291bmRDb29sZG93biA9IDAuMjI7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIGJyZWFrO1xuICAgIH1cblxuICAgIGNhc2UgJ3R1cm4nOiB7XG4gICAgICBoZXJvLnZ4ID0gMDtcbiAgICAgIGlmICghaGVyby50dXJuRmxpcHBlZCAmJiBoZXJvLnN0YXRlVGltZXIgPj0gVFVSTl9EVVJBVElPTiAqIDAuNSkge1xuICAgICAgICBoZXJvLmZhY2luZyA9IGhlcm8udHVyblRhcmdldEZhY2luZztcbiAgICAgICAgaGVyby50dXJuRmxpcHBlZCA9IHRydWU7XG4gICAgICB9XG4gICAgICBpZiAoaGVyby5zdGF0ZVRpbWVyID49IFRVUk5fRFVSQVRJT04pIHtcbiAgICAgICAgaGVyby5mYWNpbmcgPSBoZXJvLnR1cm5UYXJnZXRGYWNpbmc7XG4gICAgICAgIGlmIChkaXIgPT09IGhlcm8uZmFjaW5nKSB7XG4gICAgICAgICAgaWYgKGlucHV0LmNhcmVmdWwpIHtcbiAgICAgICAgICAgIGhlcm8uc3RhdGUgPSAnY2FyZWZ1bF9zdGVwJztcbiAgICAgICAgICAgIGhlcm8uc3RhdGVUaW1lciA9IDA7XG4gICAgICAgICAgICBoZXJvLmNhcmVmdWxTdGFydFggPSBoZXJvLng7XG4gICAgICAgICAgICBoZXJvLmNhcmVmdWxUYXJnZXRYID0gdGlsZUNlbnRlclgod29ybGRYVG9Db2woaGVyby54KSArIGhlcm8uZmFjaW5nKTtcbiAgICAgICAgICAgIGV2ZW50cy5vbkNhcmVmdWxTdGVwPy4oKTtcbiAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgaGVyby5zdGF0ZSA9ICd3YWxrJztcbiAgICAgICAgICAgIGhlcm8uc3RhdGVUaW1lciA9IDA7XG4gICAgICAgICAgICBoZXJvLnZ4ID0gaGVyby5mYWNpbmcgKiBXQUxLX1NQRUVEO1xuICAgICAgICAgIH1cbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBlbnRlcklkbGVDZW50ZXJlZChoZXJvLCBpc0Jsb2NrZWQpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgICBicmVhaztcbiAgICB9XG5cbiAgICBjYXNlICdjYXJlZnVsX3N0ZXAnOiB7XG4gICAgICBjb25zdCB0MCA9IDAuMTA7XG4gICAgICBjb25zdCB0MSA9IDAuMzQ7XG4gICAgICBpZiAoaGVyby5zdGF0ZVRpbWVyID49IHQwICYmIGhlcm8uc3RhdGVUaW1lciA8PSB0MSkge1xuICAgICAgICBjb25zdCBzcGFuID0gdDEgLSB0MDtcbiAgICAgICAgY29uc3Qgc3BlZWQgPSAoaGVyby5jYXJlZnVsVGFyZ2V0WCAtIGhlcm8uY2FyZWZ1bFN0YXJ0WCkgLyBzcGFuO1xuICAgICAgICBoZXJvLnZ4ID0gc3BlZWQ7XG4gICAgICAgIGNvbnN0IGhpdFdhbGwgPSBtb3ZlSG9yaXpvbnRhbChoZXJvLCBzcGVlZCAqIGR0LCBpc0Jsb2NrZWQpO1xuICAgICAgICBpZiAoaGl0V2FsbCkge1xuICAgICAgICAgIGhlcm8uY2FyZWZ1bFRhcmdldFggPSBoZXJvLng7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGhlcm8udnggPSAwO1xuICAgICAgfVxuXG4gICAgICBpZiAoIWhhc0Zsb29yU3VwcG9ydChoZXJvLngsIGhlcm8ueSwgaXNCbG9ja2VkKSkge1xuICAgICAgICBpZiAoZ3JhYkhlbGQgJiYgaGVyby5sZWRnZUdyYWJDb29sZG93biA8PSAwKSB7XG4gICAgICAgICAgY29uc3QgbGVkZ2UgPSBmaW5kU3RlcE9mZkxlZGdlKGhlcm8sIGlzQmxvY2tlZCk7XG4gICAgICAgICAgaWYgKGxlZGdlKSB7XG4gICAgICAgICAgICBlbnRlckhhbmcoaGVybywgbGVkZ2UsIGV2ZW50cyk7XG4gICAgICAgICAgICBicmVhaztcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgICAgaGVyby5ncm91bmRlZCA9IGZhbHNlO1xuICAgICAgICBoZXJvLmp1bXBLaW5kID0gJ25vbmUnO1xuICAgICAgICBoZXJvLnN0YXRlID0gJ2ZhbGwnO1xuICAgICAgICBoZXJvLnN0YXRlVGltZXIgPSAwO1xuICAgICAgICBoZXJvLnZ4ID0gaGVyby5mYWNpbmcgKiA0NTtcbiAgICAgICAgaGVyby52eSA9IDEwO1xuICAgICAgICBldmVudHMub25GYWxsU3RhcnQ/LigpO1xuICAgICAgICBicmVhaztcbiAgICAgIH1cblxuICAgICAgaWYgKGhlcm8uc3RhdGVUaW1lciA+PSBDQVJFRlVMX1NURVBfRFVSQVRJT04pIHtcbiAgICAgICAgaWYgKFxuICAgICAgICAgIGNhblN0YW5kQXRDZW50ZXIod29ybGRYVG9Db2woaGVyby5jYXJlZnVsVGFyZ2V0WCksIGhlcm8ueSwgaXNCbG9ja2VkKSAmJlxuICAgICAgICAgIE1hdGguYWJzKGhlcm8ueCAtIGhlcm8uY2FyZWZ1bFRhcmdldFgpIDw9IDZcbiAgICAgICAgKSB7XG4gICAgICAgICAgaGVyby54ID0gaGVyby5jYXJlZnVsVGFyZ2V0WDtcbiAgICAgICAgfVxuICAgICAgICBpZiAoZGlyID09PSBoZXJvLmZhY2luZyAmJiBpbnB1dC5jYXJlZnVsKSB7XG4gICAgICAgICAgaGVyby5zdGF0ZVRpbWVyID0gMDtcbiAgICAgICAgICBoZXJvLmNhcmVmdWxTdGFydFggPSBoZXJvLng7XG4gICAgICAgICAgaGVyby5jYXJlZnVsVGFyZ2V0WCA9IHRpbGVDZW50ZXJYKHdvcmxkWFRvQ29sKGhlcm8ueCkgKyBoZXJvLmZhY2luZyk7XG4gICAgICAgICAgZXZlbnRzLm9uQ2FyZWZ1bFN0ZXA/LigpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIGVudGVySWRsZUNlbnRlcmVkKGhlcm8sIGlzQmxvY2tlZCk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIGJyZWFrO1xuICAgIH1cblxuICAgIGNhc2UgJ3dhbGsnOiB7XG4gICAgICBpZiAoZGlyID09PSAwKSB7XG4gICAgICAgIGhlcm8uc3RhdGUgPSAnc3RvcCc7XG4gICAgICAgIGhlcm8uc3RhdGVUaW1lciA9IDA7XG4gICAgICAgIGhlcm8uc3RvcFRhcmdldFggPSBjaG9vc2VOZWFyZXN0U2FmZVRpbGVDZW50ZXIoaGVybywgaGVyby5mYWNpbmcsIGlzQmxvY2tlZCk7XG4gICAgICAgIGJyZWFrO1xuICAgICAgfVxuICAgICAgaWYgKGRpciAhPT0gaGVyby5mYWNpbmcpIHtcbiAgICAgICAgaGVyby5zdGF0ZSA9ICd0dXJuJztcbiAgICAgICAgaGVyby5zdGF0ZVRpbWVyID0gMDtcbiAgICAgICAgaGVyby50dXJuVGFyZ2V0RmFjaW5nID0gZGlyO1xuICAgICAgICBoZXJvLnR1cm5GbGlwcGVkID0gZmFsc2U7XG4gICAgICAgIGhlcm8udnggPSAwO1xuICAgICAgICBicmVhaztcbiAgICAgIH1cbiAgICAgIGlmIChpbnB1dC5jYXJlZnVsKSB7XG4gICAgICAgIGhlcm8uc3RhdGUgPSAnY2FyZWZ1bF9zdGVwJztcbiAgICAgICAgaGVyby5zdGF0ZVRpbWVyID0gMDtcbiAgICAgICAgaGVyby5jYXJlZnVsU3RhcnRYID0gaGVyby54O1xuICAgICAgICBoZXJvLmNhcmVmdWxUYXJnZXRYID0gdGlsZUNlbnRlclgod29ybGRYVG9Db2woaGVyby54KSArIGhlcm8uZmFjaW5nKTtcbiAgICAgICAgZXZlbnRzLm9uQ2FyZWZ1bFN0ZXA/LigpO1xuICAgICAgICBicmVhaztcbiAgICAgIH1cblxuICAgICAgaGVyby52eCA9IGhlcm8uZmFjaW5nICogV0FMS19TUEVFRDtcbiAgICAgIGNvbnN0IGhpdFdhbGwgPSBtb3ZlSG9yaXpvbnRhbChoZXJvLCBoZXJvLnZ4ICogZHQsIGlzQmxvY2tlZCk7XG4gICAgICBpZiAoaGl0V2FsbCkge1xuICAgICAgICBlbnRlcklkbGVDZW50ZXJlZChoZXJvLCBpc0Jsb2NrZWQpO1xuICAgICAgICBicmVhaztcbiAgICAgIH1cbiAgICAgIGlmIChoZXJvLnN0ZXBTb3VuZENvb2xkb3duIDw9IDApIHtcbiAgICAgICAgZXZlbnRzLm9uU3RlcD8uKCk7XG4gICAgICAgIGhlcm8uc3RlcFNvdW5kQ29vbGRvd24gPSAwLjI0O1xuICAgICAgfVxuICAgICAgaWYgKGhlcm8uc3RhdGVUaW1lciA+PSBXQUxLX1RPX1JVTl9USU1FKSB7XG4gICAgICAgIGhlcm8uc3RhdGUgPSAncnVuJztcbiAgICAgICAgaGVyby5zdGF0ZVRpbWVyID0gMDtcbiAgICAgIH1cbiAgICAgIGJyZWFrO1xuICAgIH1cblxuICAgIGNhc2UgJ3J1bic6IHtcbiAgICAgIGlmIChkaXIgPT09IDAgfHwgZGlyICE9PSBoZXJvLmZhY2luZykge1xuICAgICAgICBoZXJvLnN0YXRlID0gJ3N0b3AnO1xuICAgICAgICBoZXJvLnN0YXRlVGltZXIgPSAwO1xuICAgICAgICBoZXJvLnN0b3BUYXJnZXRYID0gY2hvb3NlTmVhcmVzdFNhZmVUaWxlQ2VudGVyKGhlcm8sIGhlcm8uZmFjaW5nLCBpc0Jsb2NrZWQpO1xuICAgICAgICBldmVudHMub25Ta2lkPy4oKTtcbiAgICAgICAgYnJlYWs7XG4gICAgICB9XG4gICAgICBpZiAoaW5wdXQuY2FyZWZ1bCkge1xuICAgICAgICBoZXJvLnN0YXRlID0gJ3dhbGsnO1xuICAgICAgICBoZXJvLnN0YXRlVGltZXIgPSAwO1xuICAgICAgICBicmVhaztcbiAgICAgIH1cblxuICAgICAgaGVyby52eCA9IGhlcm8uZmFjaW5nICogUlVOX1NQRUVEO1xuICAgICAgY29uc3QgaGl0V2FsbCA9IG1vdmVIb3Jpem9udGFsKGhlcm8sIGhlcm8udnggKiBkdCwgaXNCbG9ja2VkKTtcbiAgICAgIGlmIChoaXRXYWxsKSB7XG4gICAgICAgIGVudGVySWRsZUNlbnRlcmVkKGhlcm8sIGlzQmxvY2tlZCk7XG4gICAgICAgIGJyZWFrO1xuICAgICAgfVxuICAgICAgaWYgKGhlcm8uc3RlcFNvdW5kQ29vbGRvd24gPD0gMCkge1xuICAgICAgICBldmVudHMub25TdGVwPy4oKTtcbiAgICAgICAgaGVyby5zdGVwU291bmRDb29sZG93biA9IDAuMjE7XG4gICAgICB9XG4gICAgICBicmVhaztcbiAgICB9XG5cbiAgICBjYXNlICdzdG9wJzoge1xuICAgICAgY29uc3QgcmVtYWluaW5nID0gTWF0aC5tYXgoMC4wMSwgU1RPUF9EVVJBVElPTiAtIGhlcm8uc3RhdGVUaW1lcik7XG4gICAgICBpZiAoaGVyby5zdG9wVGFyZ2V0WCAhPT0gbnVsbCkge1xuICAgICAgICBjb25zdCBkaWZmID0gaGVyby5zdG9wVGFyZ2V0WCAtIGhlcm8ueDtcbiAgICAgICAgY29uc3Qgc3RlcER4ID0gTWF0aC5zaWduKGRpZmYpICogTWF0aC5taW4oTWF0aC5hYnMoZGlmZiksIE1hdGgubWF4KDQwLCBNYXRoLmFicyhkaWZmKSAvIHJlbWFpbmluZykgKiBkdCk7XG4gICAgICAgIGhlcm8udnggPSBzdGVwRHggLyBNYXRoLm1heChkdCwgMC4wMDEpO1xuICAgICAgICBjb25zdCBoaXRXYWxsID0gbW92ZUhvcml6b250YWwoaGVybywgc3RlcER4LCBpc0Jsb2NrZWQpO1xuICAgICAgICBpZiAoaGl0V2FsbCkge1xuICAgICAgICAgIGhlcm8uc3RvcFRhcmdldFggPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBoZXJvLnZ4ICo9IE1hdGgubWF4KDAsIDEgLSBkdCAqIDEyKTtcbiAgICAgICAgbW92ZUhvcml6b250YWwoaGVybywgaGVyby52eCAqIGR0LCBpc0Jsb2NrZWQpO1xuICAgICAgfVxuXG4gICAgICBpZiAoIWhhc0Zsb29yU3VwcG9ydChoZXJvLngsIGhlcm8ueSwgaXNCbG9ja2VkKSkge1xuICAgICAgICBpZiAoZ3JhYkhlbGQgJiYgaGVyby5sZWRnZUdyYWJDb29sZG93biA8PSAwKSB7XG4gICAgICAgICAgY29uc3QgbGVkZ2UgPSBmaW5kU3RlcE9mZkxlZGdlKGhlcm8sIGlzQmxvY2tlZCk7XG4gICAgICAgICAgaWYgKGxlZGdlKSB7XG4gICAgICAgICAgICBlbnRlckhhbmcoaGVybywgbGVkZ2UsIGV2ZW50cyk7XG4gICAgICAgICAgICBicmVhaztcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgICAgaGVyby5ncm91bmRlZCA9IGZhbHNlO1xuICAgICAgICBoZXJvLmp1bXBLaW5kID0gJ25vbmUnO1xuICAgICAgICBoZXJvLnN0YXRlID0gJ2ZhbGwnO1xuICAgICAgICBoZXJvLnN0YXRlVGltZXIgPSAwO1xuICAgICAgICBoZXJvLnZ5ID0gMTA7XG4gICAgICAgIGV2ZW50cy5vbkZhbGxTdGFydD8uKCk7XG4gICAgICAgIGJyZWFrO1xuICAgICAgfVxuXG4gICAgICBpZiAoaGVyby5zdGF0ZVRpbWVyID49IFNUT1BfRFVSQVRJT04pIHtcbiAgICAgICAgaWYgKGhlcm8uc3RvcFRhcmdldFggIT09IG51bGwgJiYgTWF0aC5hYnMoaGVyby54IC0gaGVyby5zdG9wVGFyZ2V0WCkgPD0gMykge1xuICAgICAgICAgIGhlcm8ueCA9IGhlcm8uc3RvcFRhcmdldFg7XG4gICAgICAgIH1cbiAgICAgICAgaGVyby52eCA9IDA7XG4gICAgICAgIGlmIChkaXIgIT09IDAgJiYgZGlyICE9PSBoZXJvLmZhY2luZykge1xuICAgICAgICAgIGhlcm8uc3RhdGUgPSAndHVybic7XG4gICAgICAgICAgaGVyby5zdGF0ZVRpbWVyID0gMDtcbiAgICAgICAgICBoZXJvLnR1cm5UYXJnZXRGYWNpbmcgPSBkaXI7XG4gICAgICAgICAgaGVyby50dXJuRmxpcHBlZCA9IGZhbHNlO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIGVudGVySWRsZUNlbnRlcmVkKGhlcm8sIGlzQmxvY2tlZCk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIGJyZWFrO1xuICAgIH1cblxuICAgIGNhc2UgJ2p1bXAnOlxuICAgIGNhc2UgJ2ZhbGwnOiB7XG4gICAgICBoZXJvLnZ5ID0gTWF0aC5taW4oTUFYX0ZBTExfU1BFRUQsIGhlcm8udnkgKyBHUkFWSVRZICogZHQpO1xuXG4gICAgICBpZiAoaGVyby5zdGF0ZSA9PT0gJ2p1bXAnICYmICFoZXJvLmp1bXBJc0ZvcndhcmQgJiYgZGlyICE9PSAwICYmIE1hdGguYWJzKGhlcm8udngpIDwgMTApIHtcbiAgICAgICAgaGVyby5mYWNpbmcgPSBkaXI7XG4gICAgICAgIGhlcm8udnggPSBkaXIgKiA2NTtcbiAgICAgIH1cblxuICAgICAgbW92ZUhvcml6b250YWwoaGVybywgaGVyby52eCAqIGR0LCBpc0Jsb2NrZWQpO1xuICAgICAgY29uc3QgeyBoaXRGbG9vciB9ID0gbW92ZVZlcnRpY2FsKGhlcm8sIGhlcm8udnkgKiBkdCwgaXNCbG9ja2VkKTtcblxuICAgICAgaWYgKGhlcm8uc3RhdGUgPT09ICdqdW1wJykge1xuICAgICAgICBjb25zdCBoID0gaGVyby5qdW1wU3RhcnRZIC0gaGVyby55O1xuICAgICAgICBpZiAoaCA+IGhlcm8ubWF4SnVtcEhlaWdodFB4KSB7XG4gICAgICAgICAgaGVyby5tYXhKdW1wSGVpZ2h0UHggPSBNYXRoLnJvdW5kKGggKiAxMDApIC8gMTAwO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIGlmIChoaXRGbG9vcikge1xuICAgICAgICBoZXJvLmdyb3VuZGVkID0gdHJ1ZTtcbiAgICAgICAgaGVyby5qdW1wS2luZCA9ICdub25lJztcbiAgICAgICAgaGVyby52eCA9IDA7XG4gICAgICAgIGhlcm8udnkgPSAwO1xuICAgICAgICBoZXJvLnN0YXRlID0gJ2xhbmQnO1xuICAgICAgICBoZXJvLnN0YXRlVGltZXIgPSAwO1xuICAgICAgICBoZXJvLnN0b3BUYXJnZXRYID0gY2hvb3NlTmVhcmVzdFNhZmVUaWxlQ2VudGVyKGhlcm8sIGhlcm8uZmFjaW5nLCBpc0Jsb2NrZWQpO1xuICAgICAgICBldmVudHMub25MYW5kPy4oKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIC8vIENhdGNoIGxlZGdlcyB3aGVuIGhvbGRpbmcgR3JhYi9TaGlmdCBPUiBob2xkaW5nIFVwL0p1bXAgbmVhciBhbiBvdmVyaGVhZCBsZWRnZSFcbiAgICAgICAgaWYgKChncmFiSGVsZCB8fCBpbnB1dC51cCB8fCBpbnB1dC5qdW1wKSAmJiBoZXJvLmxlZGdlR3JhYkNvb2xkb3duIDw9IDAgJiYgaGVyby52eSA+PSAtMTIwKSB7XG4gICAgICAgICAgY29uc3QgbGVkZ2UgPSBmaW5kQWlyYm9ybmVMZWRnZShoZXJvLCBpc0Jsb2NrZWQpO1xuICAgICAgICAgIGlmIChsZWRnZSkge1xuICAgICAgICAgICAgZW50ZXJIYW5nKGhlcm8sIGxlZGdlLCBldmVudHMpO1xuICAgICAgICAgICAgYnJlYWs7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICAgIGlmIChoZXJvLnN0YXRlID09PSAnanVtcCcgJiYgaGVyby52eSA+IDM1KSB7XG4gICAgICAgICAgaGVyby5zdGF0ZSA9ICdmYWxsJztcbiAgICAgICAgICBoZXJvLnN0YXRlVGltZXIgPSAwO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgICBicmVhaztcbiAgICB9XG5cbiAgICBjYXNlICdoYW5nJzoge1xuICAgICAgaGVyby54ID0gaGVyby5oYW5nWDtcbiAgICAgIGhlcm8ueSA9IGhlcm8uaGFuZ1k7XG4gICAgICBoZXJvLnZ4ID0gMDtcbiAgICAgIGhlcm8udnkgPSAwO1xuICAgICAgaGVyby5ncm91bmRlZCA9IGZhbHNlO1xuXG4gICAgICBpZiAoaGVyby5zdGF0ZVRpbWVyID49IDAuMDggJiYgKGlucHV0LnVwIHx8IGlucHV0Lmp1bXBKdXN0UHJlc3NlZCkpIHtcbiAgICAgICAgaGVyby5zdGF0ZSA9ICdjbGltYic7XG4gICAgICAgIGhlcm8uc3RhdGVUaW1lciA9IDA7XG4gICAgICAgIGhlcm8uY2xpbWJTdGFydFggPSBoZXJvLng7XG4gICAgICAgIGhlcm8uY2xpbWJTdGFydFkgPSBoZXJvLnk7XG4gICAgICAgIGhlcm8uY2xpbWJUYXJnZXRYID0gdGlsZUNlbnRlclgoaGVyby5sZWRnZUNvbCk7XG4gICAgICAgIGhlcm8uY2xpbWJUYXJnZXRZID0gdGlsZVRvcFkoaGVyby5sZWRnZVJvdyk7XG4gICAgICAgIGV2ZW50cy5vbkNsaW1iPy4oKTtcbiAgICAgIH0gZWxzZSBpZiAoaGVyby5zdGF0ZVRpbWVyID49IDAuMTQgJiYgaW5wdXQuZG93bikge1xuICAgICAgICBoZXJvLnN0YXRlID0gJ2ZhbGwnO1xuICAgICAgICBoZXJvLmp1bXBLaW5kID0gJ25vbmUnO1xuICAgICAgICBoZXJvLnN0YXRlVGltZXIgPSAwO1xuICAgICAgICBoZXJvLnZ5ID0gMjA7XG4gICAgICAgIGhlcm8udnggPSAwO1xuICAgICAgICBoZXJvLmxlZGdlR3JhYkNvb2xkb3duID0gMC4zODtcbiAgICAgICAgZXZlbnRzLm9uRmFsbFN0YXJ0Py4oKTtcbiAgICAgIH1cbiAgICAgIGJyZWFrO1xuICAgIH1cblxuICAgIGNhc2UgJ2NsaW1iJzoge1xuICAgICAgY29uc3QgcCA9IE1hdGgubWluKDEsIGhlcm8uc3RhdGVUaW1lciAvIENMSU1CX0RVUkFUSU9OKTtcbiAgICAgIGNvbnN0IHlFYXNlID0gc21vb3Roc3RlcChNYXRoLm1pbigxLCBwIC8gMC42OCkpO1xuICAgICAgY29uc3QgeEVhc2UgPSBwIDwgMC40MiA/IDAuMjIgKiBzbW9vdGhzdGVwKHAgLyAwLjQyKSA6IDAuMjIgKyAwLjc4ICogc21vb3Roc3RlcCgocCAtIDAuNDIpIC8gMC41OCk7XG5cbiAgICAgIGhlcm8ueCA9IGhlcm8uY2xpbWJTdGFydFggKyAoaGVyby5jbGltYlRhcmdldFggLSBoZXJvLmNsaW1iU3RhcnRYKSAqIHhFYXNlO1xuICAgICAgaGVyby55ID0gaGVyby5jbGltYlN0YXJ0WSArIChoZXJvLmNsaW1iVGFyZ2V0WSAtIGhlcm8uY2xpbWJTdGFydFkpICogeUVhc2U7XG4gICAgICBoZXJvLnZ4ID0gMDtcbiAgICAgIGhlcm8udnkgPSAwO1xuICAgICAgaGVyby5ncm91bmRlZCA9IGZhbHNlO1xuXG4gICAgICBpZiAocCA+PSAxKSB7XG4gICAgICAgIGhlcm8ueCA9IGhlcm8uY2xpbWJUYXJnZXRYO1xuICAgICAgICBoZXJvLnkgPSBoZXJvLmNsaW1iVGFyZ2V0WTtcbiAgICAgICAgaGVyby52eCA9IDA7XG4gICAgICAgIGhlcm8udnkgPSAwO1xuICAgICAgICBoZXJvLmdyb3VuZGVkID0gdHJ1ZTtcbiAgICAgICAgZW50ZXJJZGxlQ2VudGVyZWQoaGVybywgaXNCbG9ja2VkKTtcbiAgICAgICAgZXZlbnRzLm9uTGFuZD8uKCk7XG4gICAgICB9XG4gICAgICBicmVhaztcbiAgICB9XG5cbiAgICBjYXNlICdsYW5kJzoge1xuICAgICAgaWYgKGhlcm8uc3RvcFRhcmdldFggIT09IG51bGwgJiYgaGVyby5zdGF0ZVRpbWVyID49IExBTkRfRFVSQVRJT04gKiAwLjQ1KSB7XG4gICAgICAgIGNvbnN0IGRpZmYgPSBoZXJvLnN0b3BUYXJnZXRYIC0gaGVyby54O1xuICAgICAgICBjb25zdCBzdGVwRHggPSBNYXRoLnNpZ24oZGlmZikgKiBNYXRoLm1pbihNYXRoLmFicyhkaWZmKSwgOTAgKiBkdCk7XG4gICAgICAgIG1vdmVIb3Jpem9udGFsKGhlcm8sIHN0ZXBEeCwgaXNCbG9ja2VkKTtcbiAgICAgIH1cbiAgICAgIGhlcm8udnggPSAwO1xuICAgICAgaWYgKGhlcm8uc3RhdGVUaW1lciA+PSBMQU5EX0RVUkFUSU9OKSB7XG4gICAgICAgIGlmIChoZXJvLnN0b3BUYXJnZXRYICE9PSBudWxsICYmIE1hdGguYWJzKGhlcm8ueCAtIGhlcm8uc3RvcFRhcmdldFgpIDw9IDQpIHtcbiAgICAgICAgICBoZXJvLnggPSBoZXJvLnN0b3BUYXJnZXRYO1xuICAgICAgICB9XG4gICAgICAgIGVudGVySWRsZUNlbnRlcmVkKGhlcm8sIGlzQmxvY2tlZCk7XG4gICAgICB9XG4gICAgICBicmVhaztcbiAgICB9XG4gIH1cbn1cbiIsICJleHBvcnQgdHlwZSBTY3JlZW5TdGF0ZSA9ICd0aXRsZScgfCAncGxheWluZycgfCAnbGV2ZWxjb21wbGV0ZScgfCAndmljdG9yeScgfCAnZ2FtZW92ZXInO1xuXG5leHBvcnQgdHlwZSBIZXJvU3RhdGUgPVxuICB8ICdpZGxlJ1xuICB8ICd3YWxrJ1xuICB8ICdydW4nXG4gIHwgJ3R1cm4nXG4gIHwgJ3N0b3AnXG4gIHwgJ2NhcmVmdWxfc3RlcCdcbiAgfCAnanVtcCdcbiAgfCAnZmFsbCdcbiAgfCAnbGFuZCdcbiAgfCAnaGFuZydcbiAgfCAnY2xpbWInXG4gIHwgJ3N3b3JkX2F0dGFjaydcbiAgfCAnc3dvcmRfZGVmZW5kJ1xuICB8ICdodXJ0JztcblxuZXhwb3J0IGludGVyZmFjZSBJbnB1dFN0YXRlIHtcbiAgbGVmdDogYm9vbGVhbjtcbiAgcmlnaHQ6IGJvb2xlYW47XG4gIHVwOiBib29sZWFuO1xuICBkb3duOiBib29sZWFuO1xuICBqdW1wOiBib29sZWFuO1xuICBqdW1wSnVzdFByZXNzZWQ6IGJvb2xlYW47XG4gIGNhcmVmdWw6IGJvb2xlYW47IC8vIFNoaWZ0IG9yIHRvdWNoICdcdTA2QUZcdTA2MjdcdTA2NDUnIGJ1dHRvbiAoYWxzbyBjYXRjaGVzIGxlZGdlcyEpXG4gIGdyYWI6IGJvb2xlYW47IC8vIERlZGljYXRlZCBDIGtleSBvciB0b3VjaCAnXHUwNkFGXHUwNjMxXHUwNjQxXHUwNjJBXHUwNjQ2IFx1MDY0NFx1MDYyOFx1MDY0NycgYnV0dG9uXG4gIGdyYWJKdXN0UHJlc3NlZDogYm9vbGVhbjtcbiAgaW50ZXJhY3RKdXN0UHJlc3NlZDogYm9vbGVhbjsgLy8gRSAvIEYgb3IgdG91Y2ggJ1x1MDYyOFx1MDYyN1x1MDYzMiBcdTA2QTlcdTA2MzFcdTA2MkZcdTA2NDYnIGJ1dHRvblxuICBhdHRhY2tKdXN0UHJlc3NlZDogYm9vbGVhbjsgLy8gSiAvIFogLyBYIG9yIHRvdWNoICdcdTA2MkRcdTA2NDVcdTA2NDRcdTA2NDcnIGJ1dHRvblxuICBkZWZlbmQ6IGJvb2xlYW47IC8vIEsgLyBDdHJsIChvciBEb3duIHdoaWxlIGluIGNvbWJhdCkgb3IgdG91Y2ggJ1x1MDYyRlx1MDY0MVx1MDYyN1x1MDYzOScgYnV0dG9uXG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgSGVyb1BoeXNpY3NTdGF0ZSB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyOyAvLyBFeGFjdCBmb290IFkgKGJvdHRvbS1jZW50ZXIgcGl2b3QpXG4gIHZ4OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIGZhY2luZzogMSB8IC0xO1xuICBzdGF0ZTogSGVyb1N0YXRlO1xuICBzdGF0ZVRpbWVyOiBudW1iZXI7XG4gIGdyb3VuZGVkOiBib29sZWFuO1xuICBqdW1wU3RhcnRZOiBudW1iZXI7XG4gIG1heEp1bXBIZWlnaHRQeDogbnVtYmVyO1xuICBjYXJlZnVsU3RhcnRYOiBudW1iZXI7XG4gIGNhcmVmdWxUYXJnZXRYOiBudW1iZXI7XG4gIHR1cm5UYXJnZXRGYWNpbmc6IDEgfCAtMTtcbiAgdHVybkZsaXBwZWQ6IGJvb2xlYW47XG4gIHN0b3BUYXJnZXRYOiBudW1iZXIgfCBudWxsO1xuICBqdW1wSXNGb3J3YXJkOiBib29sZWFuO1xuICBqdW1wS2luZDogJ25vbmUnIHwgJ3VwJyB8ICdmd2QnO1xuICBzdGVwU291bmRDb29sZG93bjogbnVtYmVyO1xuICBsZWRnZUNvbDogbnVtYmVyO1xuICBsZWRnZVJvdzogbnVtYmVyO1xuICBoYW5nWDogbnVtYmVyO1xuICBoYW5nWTogbnVtYmVyO1xuICBjbGltYlN0YXJ0WDogbnVtYmVyO1xuICBjbGltYlN0YXJ0WTogbnVtYmVyO1xuICBjbGltYlRhcmdldFg6IG51bWJlcjtcbiAgY2xpbWJUYXJnZXRZOiBudW1iZXI7XG4gIGxlZGdlR3JhYkNvb2xkb3duOiBudW1iZXI7XG4gIGhwOiBudW1iZXI7XG4gIG1heEhwOiBudW1iZXI7XG4gIGF0dGFja0Nvb2xkb3duOiBudW1iZXI7XG4gIGF0dGFja0hpdEFwcGxpZWQ6IGJvb2xlYW47XG4gIGludnVsblRpbWVyOiBudW1iZXI7XG59XG5cbmV4cG9ydCB0eXBlIEdhdGVTdGF0dXMgPSAnY2xvc2VkJyB8ICdvcGVuaW5nJyB8ICdvcGVuJztcblxuZXhwb3J0IGludGVyZmFjZSBHYXRlU25hcHNob3Qge1xuICBpZDogbnVtYmVyO1xuICBjb2w6IG51bWJlcjtcbiAgc3RhdHVzOiBHYXRlU3RhdHVzO1xuICBvcGVuUHJvZ3Jlc3M6IG51bWJlcjtcbiAgcHV6emxlVHJpZ2dlcmVkOiBib29sZWFuO1xuICBwdXp6bGVTb2x2ZWQ6IGJvb2xlYW47XG4gIHBsYXRlUHJlc3NlZDogYm9vbGVhbjtcbn1cblxuZXhwb3J0IGludGVyZmFjZSBNYXRoUXVlc3Rpb24ge1xuICBnYXRlSWQ6IG51bWJlcjtcbiAgYTogbnVtYmVyO1xuICBiOiBudW1iZXI7XG4gIG9wOiAnKycgfCAnLScgfCAnXHUwMEQ3JztcbiAgYW5zd2VyOiBudW1iZXI7XG4gIGV4cHJlc3Npb246IHN0cmluZzsgLy8gZS5nLiBcIjI3ICsgMTggPSA/XCJcbn1cblxuZXhwb3J0IHR5cGUgR3VhcmRQaGFzZSA9ICdoaWRkZW4nIHwgJ2FwcHJvYWNoaW5nJyB8ICdxdWVzdGlvbicgfCAnbGVhdmluZycgfCAnY29tYmF0JyB8ICdkZWZlYXRlZCc7XG5cbmV4cG9ydCB0eXBlIEd1YXJkQ29tYmF0QWN0aW9uID0gJ2FwcHJvYWNoJyB8ICd3aW5kdXAnIHwgJ3N0cmlrZScgfCAnZGVmZW5kJyB8ICdyZWNvdmVyJyB8ICdodXJ0JztcblxuZXhwb3J0IGludGVyZmFjZSBHdWFyZFNuYXBzaG90IHtcbiAgYWN0aXZlOiBib29sZWFuO1xuICBnYXRlSWQ6IG51bWJlciB8IG51bGw7XG4gIHBoYXNlOiBHdWFyZFBoYXNlO1xuICBjb21iYXRBY3Rpb246IEd1YXJkQ29tYmF0QWN0aW9uO1xuICBocDogbnVtYmVyO1xuICBtYXhIcDogbnVtYmVyO1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgZmFjaW5nOiAxIHwgLTE7XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZUhhbmRsZVN0YXRlIHtcbiAgc2NyZWVuOiBTY3JlZW5TdGF0ZTtcbiAgc2NvcmU6IG51bWJlcjtcbiAgbGl2ZXM6IG51bWJlcjtcbiAgd3JvbmdBbnN3ZXJzOiBudW1iZXI7XG4gIGluQ29tYmF0OiBib29sZWFuO1xuICBzdGVwOiBudW1iZXI7XG4gIGxldmVsOiBudW1iZXI7XG4gIGxldmVsTmFtZTogc3RyaW5nO1xuICB0b3RhbExldmVsczogbnVtYmVyO1xuICBzb2x2ZWRHYXRlczogbnVtYmVyO1xuICB0b3RhbEdhdGVzOiBudW1iZXI7XG4gIG5lYXJieUdhdGVJZDogbnVtYmVyIHwgbnVsbDtcbiAgZXhpdERvb3I6IHtcbiAgICBjb2w6IG51bWJlcjtcbiAgICBmbG9vclJvdzogbnVtYmVyO1xuICAgIHJlYWNoZWQ6IGJvb2xlYW47XG4gIH07XG4gIGdhdGVzOiBHYXRlU25hcHNob3RbXTtcbiAgZ3VhcmQ6IEd1YXJkU25hcHNob3Q7XG4gIG1hdGhQdXp6bGU6IHtcbiAgICBvcGVuOiBib29sZWFuO1xuICAgIGdhdGVJZDogbnVtYmVyIHwgbnVsbDtcbiAgICBleHByZXNzaW9uOiBzdHJpbmcgfCBudWxsO1xuICAgIGFuc3dlcjogbnVtYmVyIHwgbnVsbDtcbiAgfTtcbiAgcGxheWVyOiB7XG4gICAgeDogbnVtYmVyO1xuICAgIHk6IG51bWJlcjtcbiAgICB2eDogbnVtYmVyO1xuICAgIHZ5OiBudW1iZXI7XG4gICAgaHA6IG51bWJlcjtcbiAgICBtYXhIcDogbnVtYmVyO1xuICAgIHRpbGVDb2w6IG51bWJlcjtcbiAgICB0aWxlUm93OiBudW1iZXI7XG4gICAgZmFjaW5nOiAxIHwgLTE7XG4gICAgc3RhdGU6IEhlcm9TdGF0ZTtcbiAgICBncm91bmRlZDogYm9vbGVhbjtcbiAgICBuZWFyTGVkZ2U6IGJvb2xlYW47XG4gICAgbWF4SnVtcEhlaWdodFB4OiBudW1iZXI7XG4gIH07XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZUhhbmRsZSB7XG4gIHN0YXRlOiBHYW1lSGFuZGxlU3RhdGU7XG4gIHNpbShzZWNvbmRzOiBudW1iZXIpOiB2b2lkO1xuICBwYXVzZSgpOiB2b2lkO1xuICByZXN1bWUoKTogdm9pZDtcbiAgcmVzZXRIZXJvKCk6IHZvaWQ7XG4gIGludGVyYWN0KCk6IHZvaWQ7XG4gIGF0dGFjaygpOiB2b2lkO1xuICBkZWZlbmQoYWN0aXZlOiBib29sZWFuKTogdm9pZDtcbiAgc3VibWl0TWF0aEFuc3dlcihhbnN3ZXI6IG51bWJlciB8IHN0cmluZyk6IGJvb2xlYW47XG4gIGxvYWRMZXZlbChsZXZlbElkOiBudW1iZXIpOiB2b2lkO1xufVxuXG5kZWNsYXJlIGdsb2JhbCB7XG4gIGludGVyZmFjZSBXaW5kb3cge1xuICAgIGdhbWU/OiBHYW1lSGFuZGxlO1xuICAgIHBpbGxvd2ZvcnQ/OiB7XG4gICAgICBzdG9yYWdlPzoge1xuICAgICAgICBnZXQoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHN0cmluZyB8IG51bGw+O1xuICAgICAgICBzZXQoa2V5OiBzdHJpbmcsIHZhbHVlOiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+O1xuICAgICAgfTtcbiAgICAgIGdhbWVwYWQ/OiB7XG4gICAgICAgIHNldENvbnRyb2xzKGNvbnRyb2xzOiB1bmtub3duKTogdm9pZDtcbiAgICAgIH07XG4gICAgfTtcbiAgfVxufVxuXG5leHBvcnQgY29uc3QgSEVST19TVEFURV9MQUJFTFNfRkE6IFJlY29yZDxIZXJvU3RhdGUsIHN0cmluZz4gPSB7XG4gIGlkbGU6ICdcdTA2MjdcdTA2Q0NcdTA2MzNcdTA2MkFcdTA2MjdcdTA2MkZcdTA2NDcnLFxuICB3YWxrOiAnXHUwNjMxXHUwNjI3XHUwNjQ3XHUyMDBDXHUwNjMxXHUwNjQxXHUwNjJBXHUwNjQ2JyxcbiAgcnVuOiAnXHUwNjJGXHUwNjQ4XHUwNkNDXHUwNjJGXHUwNjQ2JyxcbiAgdHVybjogJ1x1MDY4Nlx1MDYzMVx1MDYyRVx1MDYzNCcsXG4gIHN0b3A6ICdcdTA2MkFcdTA2NDhcdTA2NDJcdTA2NDEnLFxuICBjYXJlZnVsX3N0ZXA6ICdcdTA2QUZcdTA2MjdcdTA2NDUgXHUwNjIyXHUwNjMxXHUwNjI3XHUwNjQ1JyxcbiAganVtcDogJ1x1MDY3RVx1MDYzMVx1MDYzNCcsXG4gIGZhbGw6ICdcdTA2MzNcdTA2NDJcdTA2NDhcdTA2MzcnLFxuICBsYW5kOiAnXHUwNjQxXHUwNjMxXHUwNjQ4XHUwNjJGJyxcbiAgaGFuZzogJ1x1MDYyMlx1MDY0OFx1MDZDQ1x1MDYzMlx1MDYyN1x1MDY0NicsXG4gIGNsaW1iOiAnXHUwNjI4XHUwNjI3XHUwNjQ0XHUwNjI3XHUwNjMxXHUwNjQxXHUwNjJBXHUwNjQ2JyxcbiAgc3dvcmRfYXR0YWNrOiAnXHUwNjM2XHUwNjMxXHUwNjI4XHUwNjQ3IFx1MDYzNFx1MDY0NVx1MDYzNFx1MDZDQ1x1MDYzMScsXG4gIHN3b3JkX2RlZmVuZDogJ1x1MDYyRlx1MDY0MVx1MDYyN1x1MDYzOScsXG4gIGh1cnQ6ICdcdTA2MjJcdTA2MzNcdTA2Q0NcdTA2MjgnLFxufTtcbiJdLAogICJtYXBwaW5ncyI6ICI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7QUFBQTtBQUFBLGFBQU8sVUFBVSxXQUFXO0FBQUE7QUFBQTs7O0FDQTVCLE1BQUFBLGlCQUFtQjs7O0FDaUJaLE1BQU0sZUFBTixNQUFtQjtBQUFBLElBQ2hCLE1BQTJCO0FBQUEsSUFDM0IsVUFBVSxvQkFBSSxJQUF5QjtBQUFBLElBQ3ZDLE1BQStCO0FBQUEsSUFDL0IsV0FBVztBQUFBLElBQ1gsUUFBUTtBQUFBLElBQ1IsaUJBQWlCO0FBQUEsSUFFbEIsVUFBbUI7QUFDeEIsYUFBTyxLQUFLO0FBQUEsSUFDZDtBQUFBLElBRU8sb0JBQTBCO0FBQy9CLFVBQUksQ0FBQyxLQUFLLEtBQUs7QUFDYixjQUFNLFdBQVcsT0FBTyxnQkFBaUIsT0FBa0U7QUFDM0csWUFBSSxVQUFVO0FBQ1osZUFBSyxNQUFNLElBQUksU0FBUztBQUFBLFFBQzFCO0FBQUEsTUFDRjtBQUNBLFVBQUksS0FBSyxPQUFPLEtBQUssSUFBSSxVQUFVLGFBQWE7QUFDOUMsYUFBSyxJQUFJLE9BQU8sRUFBRSxNQUFNLE1BQU07QUFBQSxRQUFDLENBQUM7QUFBQSxNQUNsQztBQUVBLFVBQUksQ0FBQyxLQUFLLGdCQUFnQjtBQUN4QixhQUFLLGlCQUFpQjtBQUN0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QTtBQUFBO0FBQUEsTUFDQTtBQUFBO0FBQUEsTUFDQTtBQUFBO0FBQUEsTUFDQTtBQUFBO0FBQUEsTUFDQTtBQUFBO0FBQUEsTUFDQTtBQUFBO0FBQUEsSUFDRjtBQUFBLElBQ0E7QUFBQSxFQUNGO0FBVUEsTUFBTSxpQkFBaUI7QUFBQSxJQUNyQjtBQUFBLE1BQ0U7QUFBQTtBQUFBLE1BQ0E7QUFBQTtBQUFBLE1BQ0E7QUFBQTtBQUFBLE1BQ0E7QUFBQTtBQUFBLE1BQ0E7QUFBQTtBQUFBLE1BQ0E7QUFBQTtBQUFBLE1BQ0E7QUFBQTtBQUFBLE1BQ0E7QUFBQTtBQUFBLE1BQ0E7QUFBQTtBQUFBLE1BQ0E7QUFBQTtBQUFBLE1BQ0E7QUFBQTtBQUFBLE1BQ0E7QUFBQTtBQUFBLE1BQ0E7QUFBQTtBQUFBLE1BQ0E7QUFBQTtBQUFBLElBQ0Y7QUFBQSxJQUNBO0FBQUEsRUFDRjtBQVVBLE1BQU0saUJBQWlCO0FBQUEsSUFDckI7QUFBQSxNQUNFO0FBQUE7QUFBQSxNQUNBO0FBQUE7QUFBQSxNQUNBO0FBQUE7QUFBQSxNQUNBO0FBQUE7QUFBQSxNQUNBO0FBQUE7QUFBQSxNQUNBO0FBQUE7QUFBQSxNQUNBO0FBQUE7QUFBQSxNQUNBO0FBQUE7QUFBQSxNQUNBO0FBQUE7QUFBQSxNQUNBO0FBQUE7QUFBQSxNQUNBO0FBQUE7QUFBQSxNQUNBO0FBQUE7QUFBQSxNQUNBO0FBQUE7QUFBQSxNQUNBO0FBQUE7QUFBQSxJQUNGO0FBQUEsSUFDQTtBQUFBLEVBQ0Y7QUFXQSxNQUFNLGlCQUFpQjtBQUFBLElBQ3JCO0FBQUEsTUFDRTtBQUFBO0FBQUEsTUFDQTtBQUFBO0FBQUEsTUFDQTtBQUFBO0FBQUEsTUFDQTtBQUFBO0FBQUEsTUFDQTtBQUFBO0FBQUEsTUFDQTtBQUFBO0FBQUEsTUFDQTtBQUFBO0FBQUEsTUFDQTtBQUFBO0FBQUEsTUFDQTtBQUFBO0FBQUEsTUFDQTtBQUFBO0FBQUEsTUFDQTtBQUFBO0FBQUEsTUFDQTtBQUFBO0FBQUEsTUFDQTtBQUFBO0FBQUEsTUFDQTtBQUFBO0FBQUEsSUFDRjtBQUFBLElBQ0E7QUFBQSxFQUNGO0FBVUEsTUFBTSxpQkFBaUI7QUFBQSxJQUNyQjtBQUFBLE1BQ0U7QUFBQTtBQUFBLE1BQ0E7QUFBQTtBQUFBLE1BQ0E7QUFBQTtBQUFBLE1BQ0E7QUFBQTtBQUFBLE1BQ0E7QUFBQTtBQUFBLE1BQ0E7QUFBQTtBQUFBLE1BQ0E7QUFBQTtBQUFBLE1BQ0E7QUFBQTtBQUFBLE1BQ0E7QUFBQTtBQUFBLE1BQ0E7QUFBQTtBQUFBLE1BQ0E7QUFBQTtBQUFBLE1BQ0E7QUFBQTtBQUFBLE1BQ0E7QUFBQTtBQUFBLE1BQ0E7QUFBQTtBQUFBLElBQ0Y7QUFBQSxJQUNBO0FBQUEsRUFDRjtBQVdBLE1BQU0saUJBQWlCO0FBQUEsSUFDckI7QUFBQSxNQUNFO0FBQUE7QUFBQSxNQUNBO0FBQUE7QUFBQSxNQUNBO0FBQUE7QUFBQSxNQUNBO0FBQUE7QUFBQSxNQUNBO0FBQUE7QUFBQSxNQUNBO0FBQUE7QUFBQSxNQUNBO0FBQUE7QUFBQSxNQUNBO0FBQUE7QUFBQSxNQUNBO0FBQUE7QUFBQSxNQUNBO0FBQUE7QUFBQSxNQUNBO0FBQUE7QUFBQSxNQUNBO0FBQUE7QUFBQSxNQUNBO0FBQUE7QUFBQSxNQUNBO0FBQUE7QUFBQSxJQUNGO0FBQUEsSUFDQTtBQUFBLEVBQ0Y7QUFTQSxNQUFNLGlCQUFpQjtBQUFBLElBQ3JCO0FBQUEsTUFDRTtBQUFBO0FBQUEsTUFDQTtBQUFBO0FBQUEsTUFDQTtBQUFBO0FBQUEsTUFDQTtBQUFBO0FBQUEsTUFDQTtBQUFBO0FBQUEsTUFDQTtBQUFBO0FBQUEsTUFDQTtBQUFBO0FBQUEsTUFDQTtBQUFBO0FBQUEsTUFDQTtBQUFBO0FBQUEsTUFDQTtBQUFBO0FBQUEsTUFDQTtBQUFBO0FBQUEsTUFDQTtBQUFBO0FBQUEsTUFDQTtBQUFBO0FBQUEsTUFDQTtBQUFBO0FBQUEsTUFDQTtBQUFBO0FBQUEsSUFDRjtBQUFBLElBQ0E7QUFBQSxFQUNGO0FBVUEsTUFBTSxpQkFBaUI7QUFBQSxJQUNyQjtBQUFBLE1BQ0U7QUFBQTtBQUFBLE1BQ0E7QUFBQTtBQUFBLE1BQ0E7QUFBQTtBQUFBLE1BQ0E7QUFBQTtBQUFBLE1BQ0E7QUFBQTtBQUFBLE1BQ0E7QUFBQTtBQUFBLE1BQ0E7QUFBQTtBQUFBLE1BQ0E7QUFBQTtBQUFBLE1BQ0E7QUFBQTtBQUFBLE1BQ0E7QUFBQTtBQUFBLE1BQ0E7QUFBQTtBQUFBLE1BQ0E7QUFBQTtBQUFBLE1BQ0E7QUFBQTtBQUFBLE1BQ0E7QUFBQTtBQUFBLE1BQ0E7QUFBQTtBQUFBLElBQ0Y7QUFBQSxJQUNBO0FBQUEsRUFDRjtBQVdBLE1BQU0saUJBQWlCO0FBQUEsSUFDckI7QUFBQSxNQUNFO0FBQUE7QUFBQSxNQUNBO0FBQUE7QUFBQSxNQUNBO0FBQUE7QUFBQSxNQUNBO0FBQUE7QUFBQSxNQUNBO0FBQUE7QUFBQSxNQUNBO0FBQUE7QUFBQSxNQUNBO0FBQUE7QUFBQSxNQUNBO0FBQUE7QUFBQSxNQUNBO0FBQUE7QUFBQSxNQUNBO0FBQUE7QUFBQSxNQUNBO0FBQUE7QUFBQSxNQUNBO0FBQUE7QUFBQSxNQUNBO0FBQUE7QUFBQSxNQUNBO0FBQUE7QUFBQSxNQUNBO0FBQUE7QUFBQSxNQUNBO0FBQUE7QUFBQSxNQUNBO0FBQUE7QUFBQSxNQUNBO0FBQUE7QUFBQSxJQUNGO0FBQUEsSUFDQTtBQUFBLEVBQ0Y7QUFXQSxNQUFNLGtCQUFrQjtBQUFBLElBQ3RCO0FBQUEsTUFDRTtBQUFBO0FBQUEsTUFDQTtBQUFBO0FBQUEsTUFDQTtBQUFBO0FBQUEsTUFDQTtBQUFBO0FBQUEsTUFDQTtBQUFBO0FBQUEsTUFDQTtBQUFBO0FBQUEsTUFDQTtBQUFBO0FBQUEsTUFDQTtBQUFBO0FBQUEsTUFDQTtBQUFBO0FBQUEsTUFDQTtBQUFBO0FBQUEsTUFDQTtBQUFBO0FBQUEsTUFDQTtBQUFBO0FBQUEsTUFDQTtBQUFBO0FBQUEsTUFDQTtBQUFBO0FBQUEsTUFDQTtBQUFBO0FBQUEsTUFDQTtBQUFBO0FBQUEsTUFDQTtBQUFBO0FBQUEsTUFDQTtBQUFBO0FBQUEsSUFDRjtBQUFBLElBQ0E7QUFBQSxFQUNGO0FBRU8sTUFBTSxpQkFBaUI7QUFDdkIsTUFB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QUF1QjtBQUFBLE1BQ3pCO0FBQUEsTUFDQSxXQUFXO0FBQ1QsY0FBTSxnQkFBZ0I7QUFBQSxNQUN4QjtBQUFBLE1BQ0EsU0FBUztBQUNQLGNBQU0sY0FBYztBQUFBLE1BQ3RCO0FBQUEsTUFDQSxPQUFPLFFBQWlCO0FBQ3RCLGNBQU0sZ0JBQWdCLE1BQU07QUFBQSxNQUM5QjtBQUFBLE1BQ0EsaUJBQWlCLFFBQXlCO0FBQ3hDLGVBQU8sTUFBTSxpQkFBaUIsTUFBTTtBQUFBLE1BQ3RDO0FBQUEsTUFDQSxVQUFVLFNBQWlCO0FBQ3pCLGtCQUFVLFNBQVMsS0FBSztBQUFBLE1BQzFCO0FBQUEsSUFDRjtBQUVBLFdBQU8sT0FBTztBQUFBLEVBQ2hCO0FBRUEsTUFBSSxTQUFTLGVBQWUsV0FBVztBQUNyQyxXQUFPLGlCQUFpQixvQkFBb0IsV0FBVyxFQUFFLE1BQU0sS0FBSyxDQUFDO0FBQUEsRUFDdkUsT0FBTztBQUNMLGNBQVU7QUFBQSxFQUNaOyIsCiAgIm5hbWVzIjogWyJpbXBvcnRfcGhhc2VyIiwgIlBoYXNlciIsICJQaGFzZXIiXQp9Cg==
