import {chambers} from "./vaults.js";
import {friends} from "./friends.js";
import {homestead} from "./home.js?v=20261216-professions";
import {deposits} from "./resources.js";
import {guilds} from "./guilds.js?v=20261216-professions";
import {altars} from "./runes.js";
import { campaignById, enemies, npcs, questFieldwork, siegeBoss, waterwheel, zones } from "./content.js?v=20261216-professions";

export const regionLength = 96;
export const regionHalf = regionLength / 2;

// Both the world and the parchment map follow these samples, including the
// straightened ends where a trail crosses from one region to the next.
export function roadPoints(zone) {
  const pathWidth = zone.biome === "haven" ? 2 : 3.4;
  return Array.from({ length: 49 }, (_, i) => {
    const z = -regionHalf + i * 2;
    return [Math.sin(z * .075) * pathWidth * Math.min(1, (regionHalf - Math.abs(z)) / 8), z];
  });
}

const hash = (n) => { const x = Math.sin(n * 127.13 + 83.91) * 43758.5453; return x - Math.floor(x); };

export function terrainHeight(zone, x, z) {
  const wave = Math.sin((x + 431) * 0.18) * Math.cos((z - 431) * 0.15) * 0.85 + Math.sin(x * 0.07 + z * 0.05) * 1.1;
  let h = wave;
  if (zone.biome === "mountain") h += Math.max(0, 9 - Math.abs(x) * 0.42 - Math.abs(z) * 0.3);
  if (zone.biome === "cave") h = wave * 0.4 + (Math.sin(x * 0.14) * Math.cos(z * 0.14) > 0.86 ? 2.5 : 0);
  if (zone.biome === "temple" || zone.biome === "haven") h = wave * 0.38;
  return h * Math.min(1, Math.max(0.1, 1 - Math.pow(Math.max(Math.abs(x), Math.abs(z)) / 70, 5) * 0.5));
}

const point = (zone, x, z, y = 0) => [x, terrainHeight(zone, x, z) + y, z];

function buildNpcPositions(zone) {
  const base = {
    0: { elder: [-8, 4], board: [-13, 0] },
    1: { trader: [8, -3], scout: [-10, -2] },
    3: { guide: [-9, 0] }, 4: { archivist: [9, 2] },
    5: { spirit: [0, 8] },
  }[zones.indexOf(zone)] || {};
  return npcs.filter((npc) => npc.zone === zones.indexOf(zone)).map((npc) => {
    const [x, z] = base[npc.id] || [npc.x ?? 0, npc.z ?? 0];
    return { ...npc, x, z, position: point(zone, x, z, 1.2) };
  });
}

export function createWorld(renderer, zoneIndex, campaignId = "realm") {
  const zone = zones[zoneIndex], m = renderer.meshes, drawables = [], colliders = [];
  const add = (mesh, x, z, sx = 1, sy = 1, sz = sx, y = 0, rotation = 0, solid = false, radius = Math.max(sx, sz) * 0.55) => {
    drawables.push({ mesh, position: point(zone, x, z, y), scale: [sx, sy, sz], rotation });
    if (solid) colliders.push({ x, z, radius });
  };
  const palettes = {
    haven: { wood: "#72513b", roof: "#9d6250", leaf: "#5d8751", leaf2: "#79a465", stone: "#bdad8c", light: "#ffd27a", water: "#5aa2a0" },
    forest: { wood: "#634937", roof: "#476449", leaf: "#24503e", leaf2: "#47784d", stone: "#8d9980", light: "#b3f0bf", water: "#458f87" },
    cave: { wood: "#50463f", roof: "#4c5650", leaf: "#48554d", leaf2: "#6c736a", stone: "#77756a", light: "#75cfc6", water: "#405f67" },
    mountain: { wood: "#695544", roof: "#d1d9d6", leaf: "#41645b", leaf2: "#739091", stone: "#b9c2be", light: "#bbecff", water: "#6eabb4" },
    castle: { wood: "#514352", roof: "#6a5669", leaf: "#393849", leaf2: "#666080", stone: "#8a8492", light: "#d2a3df", water: "#66617d" },
    temple: { wood: "#8a7148", roof: "#c8a66a", leaf: "#617d65", leaf2: "#829774", stone: "#c7b88e", light: "#ffe8a2", water: "#74aaa1" },
    final: { wood: "#3b354a", roof: "#693e54", leaf: "#443b5b", leaf2: "#654968", stone: "#777081", light: "#ef8fd5", water: "#594771" },
  }[zone.biome];

  drawables.push({ mesh: m.terrain(zone), position: [0, 0, 0], scale: [1, 1, 1], rotation: 0 });

  // Draw one continuous, rounded path so it reads as a trail instead of square floor tiles.
  const pathPoints = roadPoints(zone);
  add(m.path(zone.biome === "haven" ? "#a69372" : palettes.stone, pathPoints), 0, 0, 1, 1, 1, 0.045);
  if (zone.biome === "haven") {
    add(m.water(palettes.water, 8.5), 10, 21, 1, 1, 1, 0.045, 0, true, 3.7);
    add(m.torus("#83c8be", 0.72, 1, 20), 10, 21, 2.2, 0.045, 2.2, 0.08);
  }

  const treeCount = zone.biome === "haven" ? 26 : zone.biome === "cave" ? 34 : 46;
  for (let i = 0; i < treeCount; i++) {
    const x = (hash(i + zoneIndex * 107) - 0.5) * 86, z = (hash(i + 17 + zoneIndex * 233) - 0.5) * 86;
    const routeX = Math.sin(z * 0.075) * (zone.biome === "haven" ? 2 : 3.4);
    if (Math.abs(x - routeX) < 9 && z > -44) continue;
    if (zone.biome === "haven" && Math.hypot(x, z - 18) < 16) continue;
    if (Math.abs(x) < 7 && Math.abs(z) > 37) continue;
    const size = 0.65 + hash(i + 47) * 0.8;
    if (zone.biome === "cave") {
      add(m.sphere(palettes.stone, 6, 8), x, z, size * 1.4, size * (1.6 + hash(i + 75)), size * 1.1, size * 0.65, hash(i) * 6.28, true, size * 0.75);
      if (i % 4 === 0) add(m.cone(palettes.light, 5), x + 1, z - 0.3, 0.35, 1.7, 0.35, 0.8, 0, false);
    } else if (zone.biome === "mountain" && i % 3 === 0) {
      add(m.cone(palettes.leaf, 7), x, z, size * 1.3, size * 2.5, size * 1.25, 1.25, hash(i + 2) * 0.2, true, size * 0.45);
      add(m.cylinder(palettes.wood, 0.28, 0.35, 7), x, z, size * 0.42, size, size * 0.42, 0.54, 0, false);
    } else {
      add(m.cylinder(palettes.wood, 0.2, 0.43, 7), x, z, size * 0.62, size * 2.45, size * 0.62, size * 1.18, 0, true, size * 0.4);
      const canopyMesh = m.sphere(i % 3 === 0 ? palettes.leaf2 : palettes.leaf, 7, 9);
      add(canopyMesh, x, z - size * 0.55, size * 2.0, size * 2.2, size * 1.8, size * 3.0, hash(i + 4) * 0.6);
      if (zone.biome === "haven" && i % 3 === 0) add(m.sphere(palettes.light, 5, 7), x + size * 0.5, z, 0.18, 0.25, 0.18, size * 2.2);
    }
  }

  // Landmark architecture uses curved roofs and tapered silhouettes rather than plain blocks.
  if (zone.biome === "haven") {
    for (const [x, z, k] of [[-17, -9, 1], [18, -15, 0.9], [17, 10, 0.76], [-20, 15, 0.7]]) {
      add(m.sphere(palettes.wood, 9, 12), x, z, 6.2 * k, 3.9 * k, 5.4 * k, 2.0 * k, 0, true, 4.3 * k);
      add(m.cone(palettes.roof, 8), x, z, 7.7 * k, 3.1 * k, 6.8 * k, 4.8 * k, 0, true, 3.7 * k);
      add(m.plane("#302d2b", 1.7 * k), x, z - 4.9 * k, 0.3, 1, 1, 0.12, 0);
      add(m.sphere(palettes.light, 5, 7), x + 1.5 * k, z - 3 * k, 0.25 * k, 0.38 * k, 0.18 * k, 2.4 * k);
    }
    add(m.cylinder(palettes.stone, 0.9, 1.1, 10), -1, -1, 2.3, 1.2, 2.3, 0.55, 0, true, 1.5);
    add(m.torus(palettes.water, 0.78, 1, 18), -1, -1, 1.7, 0.18, 1.7, 1.25, 0);
    for (let i = 0; i < 5; i++) add(m.cylinder(palettes.stone, 0.5, 0.68, 7), -5 + i * 2.5, -35, 0.48, 3.7, 0.48, 2, 0, true, 0.55);
  }
  if (["forest", "temple", "castle", "final"].includes(zone.biome)) {
    const stone = palettes.stone;
    for (let side of [-1, 1]) {
      add(m.cylinder(stone, 0.52, 0.66, 8), side * 5.2, -35, 0.72, 7.2, 0.72, 3.7, 0.08, true, 0.75);
      add(m.torus(zone.biome === "forest" ? palettes.light : palettes.roof, 0.71, 1, 14), side * 5.2, -35, 1.0, 0.35, 1.0, 7.45, 0);
    }
    add(m.cylinder(stone, 0.84, 0.92, 8), 0, -35, 11.2, 1.05, 1.25, 10.55, Math.PI / 2, false);
  }
  if (zone.biome === "cave") {
    for (let i = 0; i < 22; i++) {
      const side = i % 2 ? 1 : -1, z = -38 + i * 3.4, x = side * (14 + hash(i + 812) * 16);
      add(m.cone(palettes.stone, 7), x, z, 1.2, 2.3 + hash(i) * 3, 1.2, 2.1, hash(i + 9), true, 0.9);
      if (i % 4 === 0) add(m.sphere(palettes.light, 5, 8), x, z, 0.26, 0.68, 0.26, 1.8);
    }
  }
  if (zone.biome === "mountain") {
    for (let i = 0; i < 16; i++) {
      const x = (hash(i + 904) - 0.5) * 70, z = (hash(i + 125) - 0.5) * 70;
      if (Math.abs(x) < 9 && Math.abs(z) < 7) continue;
      if (Math.abs(x - Math.sin(z * 0.075) * 3.4) < 9) continue;
      add(m.sphere(i % 2 ? "#aeb9b5" : "#798c92", 6, 8), x, z, 2.1, 2.8 + hash(i) * 2.8, 2.3, 1.1, hash(i) * 2, true, 1.8);
    }
  }
  if (zone.biome === "temple") {
    for (const x of [-18, -9, 9, 18]) {
      for (const z of [-22, -10, 9, 22]) add(m.cylinder(palettes.stone, 0.43, 0.62, 9), x, z, 0.8, 7, 0.8, 3.5, 0, true, 0.7);
    }
    add(m.torus(palettes.light, 0.78, 1, 22), 0, 0, 2, 0.28, 2, 1.2, 0);
  }
  if (zone.biome === "final") {
    for (const side of [-1, 1]) {
      for (let i = 0; i < 5; i++) {
        const z = -30 + i * 14;
        add(m.cylinder(palettes.stone, 0.56, 0.88, 7), side * (12 + i * 2), z, 1.1, 8 + i * 0.5, 1.1, 4, side * 0.05, true, 1);
        add(m.cone(palettes.roof, 7), side * (12 + i * 2), z, 2, 2.5, 2, 9 + i * 0.5, 0);
      }
    }
  }

  // Small night lamps and glints make the clear route legible at a distance.
  for (const [x, z] of [[-5, -20], [5, -5], [-5, 13], [5, 27]]) {
    add(m.cylinder(palettes.wood, 0.14, 0.2, 6), x, z, 0.22, 2.1, 0.22, 1.0, 0, false);
    add(m.sphere(palettes.light, 5, 7), x, z, 0.32, 0.42, 0.32, 2.2);
  }

  const npcActors = buildNpcPositions(zone);
  const points = {
    1: { crystal: [0, 14] },
    2: { runes: [[-10, 8], [0, 16], [10, 8]], boss: [0, -27] },
    3: { boss: [0, -27] },
    4: { inscription: [0, -15], boss: [0, -28] },
    5: { altars: [[-12, -7], [0, 3], [12, -7]], crystal: [0, 15], boss: [0, -28] },
    6: { boss: [0, -25] },
  }[zoneIndex] || {};
  const interactables = altars.filter(x=>x.zone===zoneIndex).map(x=>({...x,id:"enchant-"+zoneIndex,kind:"enchant",color:"#dbadff"}));
  interactables.push(...deposits.filter(x=>x.zone===zoneIndex));
  if(!zoneIndex)interactables.push(homestead);
  interactables.push(...friends.filter(x=>x.zone===zoneIndex));
  interactables.push(...chambers(zoneIndex));
  interactables.push(...guilds.filter(x=>x.zone===zoneIndex));
  if (zoneIndex === 0) interactables.push({ ...waterwheel, id: "waterwheel", kind: "waterwheel", color: "#abdbc7" });
  if ([0, 2, 5].includes(zoneIndex)) {
    const [x, z] = ({ 0: [19, 2], 2: [25, 12], 5: [-20, 17] })[zoneIndex];
    interactables.push({ id: `alchemy-lab-${zoneIndex}`, kind: "alchemy-lab", x, z, color: "#8de4cb", text: "Alchemist's still" });
    add(m.cylinder("#403c36", .68, .78, 9), x, z, 1.5, .82, 1.5, .52);
    add(m.torus("#8ddfc8", .72, 1, 16), x, z, 1.25, .09, 1.25, 1.18);
    add(m.sphere("#83d9ce", 7, 10), x, z, .46, .68, .46, 1.7);
    add(m.sphere("#d6f5b7", 6, 9), x, z, .15, .2, .15, 2.18);
  }
  for (const quest of campaignById(campaignId).quests.filter(quest => quest.zone === zoneIndex)) {
    const color = quest.id === "merchant" ? "#f1c37e" : quest.id === "mountain" ? "#adeaff" : "#e999ec";
    for (const step of questFieldwork[quest.id] || []) {
      interactables.push({ ...step, kind: "fieldwork", quest: quest.id, color });
    }
  }
  const marker = (id, kind, [x, z], color, text = id) => {
    const mesh = m.torus(color, 0.72, 1, 12);
    interactables.push({ id, kind, x, z, color, text, active: true });
    return mesh;
  };
  for (const [i, [x, z]] of (points.runes || []).entries()) {
    const mesh = marker(`rune-${i}`, "rune", [x, z], "#85e8ec");
    add(mesh, x, z, 1.5, 0.12, 1.5, 0.32); add(m.cone("#8eeef0", 5), x, z, 0.45, 1.6, 0.45, 1.25);
    add(m.sphere("#c2fbff", 5, 7), x, z, 0.22, 0.32, 0.22, 2.1);
  }
  for (const [i, [x, z]] of (points.altars || []).entries()) {
    const mesh = marker(`altar-${i}`, "altar", [x, z], "#ffe59a");
    add(m.cylinder("#b4a274", 0.72, 0.9, 8), x, z, 2.1, 0.72, 2.1, 0.42, 0, true, 1.2);
    add(mesh, x, z, 1.2, 0.14, 1.2, 0.9);
    add(m.cone("#ffe59a", 5), x, z, 0.34, 1.4, 0.34, 1.6 + i * 0.12, Math.PI);
  }
  if (points.crystal) {
    const [x, z] = points.crystal, mesh = marker("crystal", "crystal", [x, z], zoneIndex === 1 ? "#94f6c1" : "#a8edff");
    add(m.cone("#7edfdc", 6), x, z, 1.1, 2.4, 1.1, 1.8, Math.PI);
    add(m.cone("#c2fff1", 6), x + 1.0, z + 0.4, 0.63, 1.6, 0.63, 1.25, Math.PI * 0.92);
    add(mesh, x, z, 2.3, 0.12, 2.3, 0.1);
  }
  if (points.inscription) {
    const [x, z] = points.inscription;
    interactables.push({ id: "inscription", kind: "inscription", x, z, color: "#cfacde", text: "Royal inscription", active: true });
    add(m.cylinder("#81758a", 0.8, 1.0, 8), x, z, 3.4, 4.2, 0.8, 2.2, 0, true, 1.4);
    add(m.torus("#d39bea", 0.6, 1, 12), x, z, 0.95, 0.18, 0.95, 3.5, 0);
  }

  const regionalEnemies = enemies.filter(enemy => enemy.zone === zoneIndex && (campaignId === "realm" || !enemy.boss));
  if (campaignId === "siege" && zoneIndex === siegeBoss.zone) regionalEnemies.push(siegeBoss);
  // Keep each original foe first so existing save keys still point to the same enemies.
  const enemyRoster = campaignId === "lantern" ? regionalEnemies : [...regionalEnemies, ...regionalEnemies.filter((enemy) => !enemy.boss)];
  const regularPositions = zoneIndex === 1 && campaignId === "lantern" ? [[-29, 13], [28, -13], [-29, -11], [26, 24]]
    : zoneIndex === 1 ? [[-13, 8], [14, 8], [-18, -15], [17, 22], [-23, 16], [22, 5], [-6, -24], [7, 31]]
    : zoneIndex === 2 ? [[-18, 9], [17, 15], [-13, -19], [18, -11], [-23, 24], [25, 21]]
      : zoneIndex === 3 ? [[-17, 13], [18, 16]]
        : zoneIndex === 4 ? [[-18, 14], [16, 14], [-12, -9], [13, -10]]
          : zoneIndex === 5 ? [[-18, 14], [17, 14]]
            : zoneIndex === 6 ? [[-17, 14], [17, 16]] : [];
  let regularIndex = 0;
  const enemyActors = enemyRoster.map((enemy, i) => {
    const slot = enemy.boss ? -1 : regularIndex++;
    const [x, z] = enemy.boss ? points.boss || [0, -27] : regularPositions[slot % Math.max(regularPositions.length, 1)] || [0, 0];
    const hp = Math.round(enemy.hp * (campaignId === "lantern" ? .85 : enemy.boss ? 1.65 : 1.45));
    return { ...enemy, x, z, position: point(zone, x, z, 0), alive: true, hp, maxHp: hp, cooldown: .85 + hash(i + zoneIndex * 7), phase: 1, frozen: 0, patrol: hash(i + 9) * Math.PI * 2 };
  });
  const crystals = zoneIndex === 1 ? [{ id: "green", collected: false }] : zoneIndex === 5 ? [{ id: "azure", collected: false }] : [];
  return { zone, drawables, colliders, interactables, npcActors, enemyActors, points, crystals };
}
