import { createRenderer } from "./game/renderer.js?v=20261216-gear";
import { createWorld } from "./game/world.js?v=20261216-professions";
import { newSave, restoreSkillLoadout, RPGGame, switchCampaignSave } from "./game/game.js?v=20261216-gear";
import { campaignById, saveSlotCount, sideQuests, skillKeys, skills, skillsByJob, skillSlotLimit } from "./game/content.js?v=20261216-professions";
import { GameUI } from "./game/ui.js?v=20261216-forge";
import { bindPhoneControls, usesTouchLayout } from "./game/phone-controls.js";

const SAVE_KEY = "realms-forgotten-saves-v1";
const SETTINGS_KEY = "realms-forgotten-settings-v1";
const SLOT_KEY = "realms-forgotten-active-slot-v1";
const DEFAULT_KEYS = { forward: "KeyW", backward: "KeyS", left: "KeyA", right: "KeyD", jump: "Space", sprint: "ShiftLeft", dodge: "KeyQ", interact: "KeyE", inventory: "KeyI", map: "KeyM", journal: "KeyJ", skills: "KeyK", pause: "Escape", lock: "KeyR" };

const safeStorage = {
  read(key, fallback) { try { const value = localStorage.getItem(key); return value ? JSON.parse(value) : fallback; } catch { return fallback; } },
  write(key, value) { try { localStorage.setItem(key, JSON.stringify(value)); return true; } catch { return false; } },
};

function normaliseSave(input, slot) {
  if (!input || typeof input !== "object" || !input.job || !Number.isFinite(input.level)) return null;
  const campaign = campaignById(input.campaign);
  const quests = campaign.quests;
  input = { ...input, campaign: campaign.id };
  const base = newSave(input.name || "Wayfarer", input.job, slot, input.appearance || "dawn", campaign.id);
  const legacyTraining = input.questIndex === 1 && !input.stats?.training ? { distance: input.stats?.distance || 0, attacked: !!input.stats?.attacked, cast: !!input.stats?.cast, dodged: !!input.stats?.dodged } : {};
  const starter = skillsByJob[base.job] || skillsByJob.warrior;
  const learnedSkills = [...new Set((Array.isArray(input.learnedSkills) ? input.learnedSkills : []).filter((id) => Object.hasOwn(skills, id) && (!skills[id].job || skills[id].job === base.job) && !starter.includes(id)))];
  const skillSlots = skillSlotLimit(input);
  input.skillSlots = skillSlots;
  const skillLoadout = restoreSkillLoadout({ ...input, job: base.job, learnedSkills });
  const oldSave = !Number.isFinite(input.version) || input.version < 2;
  const questCompleted = Array.isArray(input.questCompleted) ? quests.filter(quest => input.questCompleted.includes(quest.id)).map(quest => quest.id) : [];
  if (campaign.id === "realm" && (oldSave || input.version < 4)) {
    const legacyOrder = quests.filter(quest => quest.kind !== "puzzle" && quest.kind !== "stealth");
    for (const quest of legacyOrder.slice(0, Math.max(0, input.questIndex || 0))) {
      if (!questCompleted.includes(quest.id)) questCompleted.push(quest.id);
    }
  }
  const nextQuest = quests.findIndex(quest => !questCompleted.includes(quest.id));
  const questIndex = nextQuest < 0 ? quests.length : nextQuest;
  input.campaignSwitchUnlocked = input.campaignSwitchUnlocked === true || questCompleted.includes(quests.at(-1).id);
  const backfillQuestPoints = oldSave || input.version < 3 ?
    quests.filter(quest => questCompleted.includes(quest.id)).length + sideQuests.filter(quest => input.side?.[quest.id]?.done).length : 0;
  const previousPoints = Number.isFinite(input.skillPoints) ? Math.max(0, input.skillPoints) : oldSave ? 0 : base.skillPoints;
  const skillPoints = previousPoints + backfillQuestPoints + (oldSave ? 1 : 0);
  const alchemy = { ...base.alchemy, ...(input.alchemy || {}) };
  alchemy.level = Number.isFinite(alchemy.level) ? Math.max(1, Math.min(10, Math.floor(alchemy.level))) : 1;
  alchemy.xp = Number.isFinite(alchemy.xp) ? Math.max(0, alchemy.xp) : 0;
  alchemy.stationTier = Number.isFinite(alchemy.stationTier) ? Math.max(0, Math.min(3, Math.floor(alchemy.stationTier))) : 0;
  alchemy.recipes = Array.isArray(alchemy.recipes) ? [...new Set(alchemy.recipes.filter(id => typeof id === "string"))] : [];
  alchemy.knownTraits = Array.isArray(alchemy.knownTraits) ? [...new Set(alchemy.knownTraits.filter(id => typeof id === "string"))] : [];
  alchemy.activeEffects = Array.isArray(alchemy.activeEffects) ? alchemy.activeEffects.filter(effect => effect && typeof effect.effect === "string" && Number.isFinite(effect.remaining) && Number.isFinite(effect.power) && effect.remaining > 0) : [];
  return { ...base, ...input, version: base.version, job: base.job, slot, skillPoints, learnedSkills, skillLoadout, questIndex, settings: { ...base.settings, ...(input.settings || {}), keymap: { ...DEFAULT_KEYS, ...(input.settings?.keymap || {}) } }, stats: { ...base.stats, ...(input.stats || {}), training: { ...base.stats.training, ...(input.stats?.training || legacyTraining) }, runes: input.stats?.runes || [], altars: input.stats?.altars || [], bossKills: input.stats?.bossKills || [], crystalZones: input.stats?.crystalZones || [] }, inventory: { ...base.inventory, ...(input.inventory || {}) }, alchemy, reputation: { ...(input.reputation || {}) }, merchantStock: { ...(input.merchantStock || {}) }, equipment: { ...base.equipment, ...(input.equipment || {}) }, side: input.side || {}, dead: input.dead || [], openedChests: input.openedChests || [], crystals: input.crystals || [], perks: input.perks || [], achievements: input.achievements || [], questCompleted };
}

export async function init() {
  const phoneMode = usesTouchLayout();
  document.documentElement.classList.toggle("phone-ui", phoneMode);
  const canvas = document.querySelector("#world"), loading = document.querySelector("#loading");
  let saves = safeStorage.read(SAVE_KEY, []);
  if (!Array.isArray(saves)) saves = [];
  saves = Array.from({ length: saveSlotCount }, (_, i) => normaliseSave(saves[i], i));
  let sharedSettings = safeStorage.read(SETTINGS_KEY, { lang: "he", quality: "high", sensitivity: .8, shake: true, sound: true, keymap: { ...DEFAULT_KEYS } });
  sharedSettings = { lang: "he", quality: "high", sensitivity: .8, shake: true, sound: true, ...sharedSettings, keymap: { ...DEFAULT_KEYS, ...(sharedSettings.keymap || {}) } };
  let renderer;
  try { renderer = createRenderer(canvas, sharedSettings.quality); }
  catch (error) { loading.textContent = `${error.message} · ${sharedSettings.lang === "he" ? "לא ניתן להפעיל את ציור המשחק בדפדפן הזה" : "Canvas 2D is unavailable in this browser"}`; throw error; }

  let game = null, preview = null, activeSlot = Number(safeStorage.read(SLOT_KEY, 0)) || 0, pendingCharacter = null, mousePoint = null, rightHeld = false, jumpPressed = false, lastTime = 0, saveTimer = 0, frame = 0;
  let dodgePressed = false;
  let phoneControls = null, aimPointer = null, touchAimUntil = 0;
  const down = new Set();
  const ui = new GameUI({settings:sharedSettings}, {
    get game() { return game; },
    saves: () => saves,
    settings: (settings) => {
      sharedSettings = { ...sharedSettings, ...settings, keymap: { ...sharedSettings.keymap, ...(settings.keymap || {}) } };
      safeStorage.write(SETTINGS_KEY, sharedSettings);
      if (game) { game.save.settings = { ...game.save.settings, ...sharedSettings, keymap: { ...game.keys } }; game.keys = { ...DEFAULT_KEYS, ...(sharedSettings.keymap || {}) }; game.autosave(); }
      renderer.setQuality(sharedSettings.quality);
      game?.setSound();
    },
    newGame: (name, job, appearance, requestedSlot, campaign) => {
      pendingCharacter = { name, job, appearance, campaign };
      if (Number.isInteger(requestedSlot)) { createNewSave(requestedSlot); return; }
      const slot = saves.findIndex((item) => !item);
      if (slot >= 0) createNewSave(slot);
      else ui.showSaveSlots(saves, "new");
    },
    slot: (slot) => createNewSave(slot),
    continue: () => { const storedSlot = Number(safeStorage.read(SLOT_KEY, activeSlot)) || 0; const index = saves[storedSlot] ? storedSlot : saves.findIndex(Boolean); if (index >= 0) loadSave(index); else ui.showCreation(); },
    load: (slot) => { if (saves[slot]) loadSave(slot); else if (pendingCharacter) createNewSave(slot); },
    deleteSlot: (slot) => {
      if (!Number.isInteger(slot) || slot < 0 || slot >= saves.length || !saves[slot]) return;
      saves[slot] = null;
      if (activeSlot === slot) { activeSlot = saves.findIndex(Boolean); if (activeSlot < 0) activeSlot = 0; }
      safeStorage.write(SAVE_KEY, saves); safeStorage.write(SLOT_KEY, activeSlot);
      ui.toast(ui.tr("saveDeleted"), "warning");
    },
    cast: (index) => { if (phoneMode) aimPhoneAction(); game?.cast(index); },
    rebind: (action, code) => {
      sharedSettings.keymap = { ...sharedSettings.keymap, [action]: code };
      if (game) { game.keys[action] = code; game.save.settings.keymap = { ...sharedSettings.keymap }; game.autosave(); }
      safeStorage.write(SETTINGS_KEY, sharedSettings);
    },
    returnTitle: () => {
      game?.autosave(); game?.stopAudio(); game = null; down.clear(); ui.showTitle(saves.some(Boolean));
    },
    switchCampaign: id => {
      if (!game) return;
      const next = switchCampaignSave(game.save, id);
      if (!next) return;
      startGame(normaliseSave(next, activeSlot));
    },
    export: () => exportSave(),
    import: (file) => importSave(file),
  });

  const emit = (event) => {
    if (event.type === "hud") ui.showHud(event.state);
    else if (event.type === "toast") ui.toast(event.text, event.kind);
    else if (event.type === "nearby") ui.showNearby(event.value);
    else if (event.type === "dialog") ui.showDialog(event);
    else if (event.type === "dialogClose") ui.closeDialog();
    else if (event.type === "save") saveGame(event.save);
    else if (event.type === "zone") { document.querySelector("#zone-name").textContent = event.name[game?.save.settings.lang || "he"] || event.name.he; ui.toast(event.name[game?.save.settings.lang || "he"] || event.name.en, "reward"); }
    else if (event.type === "float") ui.floating(event);
    else if (event.type === "weather") document.querySelector("#weather-label").textContent = event.weather === "mist" ? "☁" : event.weather === "drizzle" ? "☂" : "☼";
    else if (event.type === "victory") ui.showVictory?.(event.choice, event.campaign);
    else if (event.type === "defeat") { down.clear(); rightHeld = false; dodgePressed = false; jumpPressed = false; ui.showDefeat(event.goldLost); }
    else if (event.type === "panel") ui.openPanel(event.panel, { npc: event.npc, tab: event.tab });
  };

  function saveGame(save) {
    if (!save) return;
    activeSlot = Number.isFinite(save.slot) ? save.slot : activeSlot;
    saves[activeSlot] = save;
    safeStorage.write(SAVE_KEY, saves); safeStorage.write(SLOT_KEY, activeSlot);
    if (game) ui.save = save;
  }

  function createNewSave(slot) {
    if (!pendingCharacter) return;
    const save = newSave(pendingCharacter.name, pendingCharacter.job, slot, pendingCharacter.appearance, pendingCharacter.campaign);
    save.settings = { ...sharedSettings, lang: ui.lang, keymap: { ...sharedSettings.keymap } };
    saves[slot] = null; activeSlot = slot; startGame(save); pendingCharacter = null; ui.pendingSlot = null;
  }

  function loadSave(slot) {
    const save = normaliseSave(saves[slot], slot); if (!save) { ui.toast(ui.tr("noData"), "warning"); return; }
    save.settings = { ...sharedSettings, ...(save.settings || {}), keymap: { ...sharedSettings.keymap, ...(save.settings?.keymap || {}) } };
    for (const key of ["sound", "musicVolume", "effectsVolume"]) {
      if (sharedSettings[key] !== undefined) save.settings[key] = sharedSettings[key];
    }
    activeSlot = slot; startGame(save); ui.toast(ui.tr("loaded"), "reward");
  }

  function startGame(save) {
    game?.stopAudio();
    down.clear(); rightHeld = false; jumpPressed = false; dodgePressed = false; mousePoint = null;
    phoneControls?.reset(); touchAimUntil = 0; aimPointer = null;
    ui.alchemySelection=[]; game = new RPGGame(renderer, save, emit); ui.save = save; sharedSettings = { ...sharedSettings, ...save.settings };
    game.touchMode = phoneMode;
    game.zoom = phoneMode ? 1.28 : 1;
    safeStorage.write(SETTINGS_KEY, sharedSettings); ui.showGame(); game.startMusic(); game.emitHud(); game.refreshInteraction(); game.autosave();
    if (game.defeated) ui.showDefeat(save.stats.lastDefeatGold || 0);
  }

  function exportSave() {
    const data = game?.save || saves[activeSlot] || saves.find(Boolean);
    if (!data) { ui.toast(ui.tr("noSave"), "warning"); return; }
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }), url = URL.createObjectURL(blob), link = document.createElement("a");
    link.href = url; link.download = `realms-of-the-forgotten-${data.name.replace(/[^\p{L}\p{N}-]+/gu, "-").toLowerCase()}.json`; link.click(); URL.revokeObjectURL(url); ui.toast(ui.tr("exportDone"), "reward");
  }

  async function importSave(file) {
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text()), save = normaliseSave(parsed, Number.isFinite(parsed.slot) ? parsed.slot : 0);
      if (!save) throw new Error("invalid save");
      const freeSlot = saves.findIndex(item => !item);
      save.slot = Number.isInteger(parsed.slot) && parsed.slot >= 0 && parsed.slot < saveSlotCount ? parsed.slot : Math.max(0, freeSlot);
      saves[save.slot] = save; saveGame(save); ui.toast(ui.tr("importDone"), "reward"); ui.showSaveSlots(saves); document.querySelector("#import-file").value = "";
    } catch { ui.toast(ui.tr("saveError"), "warning"); }
  }

  function keyAction(code, pressed, repeat = false) {
    if (!game || !ui.title.classList.contains("hidden")) return;
    if (game.defeated) return;
    if (code === game.keys.pause && pressed) {
      if (!ui.dialog.classList.contains("hidden")) { game.choose("close"); return; }
      if (ui.currentPanel) { ui.closePanel(); return; }
      ui.openPanel("pause"); return;
    }
    if (!ui.dialog.classList.contains("hidden")) {
      if (pressed && (code === game.keys.interact || code === "Enter" || code === "NumpadEnter")) game.choose("close");
      return;
    }
    if (ui.currentPanel) { if (pressed && code === game.keys.interact) ui.closePanel(); return; }
    if (!pressed) return;
    if (code === game.keys.interact) game.interact();
    else if (code === game.keys.dodge) {
      if (!repeat) dodgePressed = true;
    }
    else if (code === game.keys.inventory) ui.openPanel("inventory");
    else if (code === game.keys.map) ui.openPanel("map");
    else if (code === game.keys.journal) ui.openPanel("quests");
    else if (code === game.keys.skills) ui.openPanel("skills");
    else if (code === game.keys.lock) game.toggleLock();
    else if (/^(Digit|Numpad)[0-9]$/.test(code)) game.cast(skillKeys.indexOf(code.at(-1)));
  }

  document.addEventListener("keydown", (event) => {
    if (event.target.matches?.("input,select,textarea") && event.code!=="Escape") return;
    if (["Space", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(event.code)) event.preventDefault();
    down.add(event.code); keyAction(event.code, true, event.repeat);
    if (game && event.code === game.keys.jump && !event.repeat && ui.currentPanel == null) jumpPressed = true;
  });
  document.addEventListener("keyup", (event) => { down.delete(event.code); keyAction(event.code, false); });
  function trackAimPointer(event) {
    if (event.pointerType === "touch" && (!phoneMode || event.pointerId !== aimPointer)) return;
    const blocked = event.target.closest?.(".hud button, .dialog-screen, .overlay, .title-screen");
    if (blocked) return;
    const rect = canvas.getBoundingClientRect(), x = event.clientX - rect.left, y = event.clientY - rect.top;
    mousePoint = x >= 0 && y >= 0 && x <= rect.width && y <= rect.height ? { x, y } : null;
    touchAimUntil = event.pointerType === "touch" ? performance.now() + 3600 : 0;
    if (game && mousePoint) { const aim = getAimPoint(); if (aim) game.aimAt(aim.x, aim.z); }
  }
  function getAimPoint() {
    if (!game || !mousePoint) return null;
    const rect = canvas.getBoundingClientRect(), scale = Math.min(rect.width / 38, rect.height / 28) * game.zoom;
    return { x: game.player.x + (mousePoint.x - rect.width / 2) / scale, z: game.player.z + (mousePoint.y - rect.height / 2) / scale };
  }
  function phoneActionAim(useAutoAim = true) {
    if (!game) return null;
    if (!touchAimUntil || performance.now() < touchAimUntil) {
      const manual = getAimPoint();
      if (manual) return manual;
    }
    if (!useAutoAim) return null;
    let nearest = null, nearestDistance = Infinity;
    for (const enemy of game.enemiesInRadius(game.player, 18)) {
      const distance = Math.hypot(enemy.x - game.player.x, enemy.z - game.player.z);
      if (distance < nearestDistance) {
        nearest = enemy;
        nearestDistance = distance;
      }
    }
    return nearest;
  }
  function aimPhoneAction() {
    const aim = phoneActionAim();
    if (aim) game.aimAt(aim.x, aim.z);
  }

  const canUseTouchControls = () => !!game && !game.defeated && !ui.currentPanel && ui.dialog.classList.contains("hidden");
  if (phoneMode) {
    phoneControls = bindPhoneControls(document.querySelector("#hud"), {
      canPlay: canUseTouchControls,
      onAction(action) {
        if (action === "attack") { aimPhoneAction(); game.attack(); }
        else if (action === "block") aimPhoneAction();
        else if (action === "zoom-in") game.zoomBy(-155);
        else if (action === "zoom-out") game.zoomBy(155);
        else if (action === "jump") { jumpPressed = true; setTimeout(() => { jumpPressed = false; }, 150); }
        else if (action === "dodge") dodgePressed = true;
        else if (action === "interact") game.interact();
      },
    });
  }
  document.addEventListener("pointermove", trackAimPointer);
  canvas.addEventListener("wheel", (event) => {
    if (!game) return;
    event.preventDefault();
    game.zoomBy(event.deltaY * 0.09);
  }, { passive: false });
  canvas.addEventListener("contextmenu", (event) => event.preventDefault());
  canvas.addEventListener("pointerdown", (event) => {
    if (!game || ui.currentPanel || !ui.dialog.classList.contains("hidden")) return;
    if (game.audio && game.audio.context.state !== "running") game.startMusic();
    if (phoneMode && event.pointerType === "touch") {
      if (aimPointer !== null) return;
      aimPointer = event.pointerId;
      canvas.setPointerCapture(event.pointerId);
      trackAimPointer(event);
      return;
    }
    trackAimPointer(event);
    if (event.button === 0) {
      game.attack();
    }
    if (event.button === 2) rightHeld = true;
  });
  for (const type of ["pointerup", "pointercancel", "lostpointercapture"]) {
    canvas.addEventListener(type, event => { if (aimPointer === event.pointerId) aimPointer = null; });
  }
  window.addEventListener("pointerup", (event) => { if (event.button === 2) rightHeld = false; });
  window.addEventListener("blur", () => {
    down.clear(); rightHeld = false; mousePoint = null; dodgePressed = false; jumpPressed = false;
    phoneControls?.reset(); aimPointer = null; touchAimUntil = 0;
  });
  window.addEventListener("resize", () => renderer.setQuality(sharedSettings.quality));

  ui.showTitle(saves.some(Boolean));
  loading.remove();
  // Paint the usable menu before building scenery. Skip it on quick resumes.
  let menuPainted = false;
  requestAnimationFrame(() => requestAnimationFrame(() => { menuPainted = true; }));
  function titlePreview() {
    const world = createWorld(renderer,0), zone = world.zone;
    const player = {role:"player", job:"warrior", x:-8.2, z:-.8, yaw:-.2, skin:"#d2a779", equipped:{}};
    const scene = {
      zone, zoom:1.27, camera:{target:[player.x,0,player.z]}, timeOfDay:.42, elapsed:0,
      terrainBands:[{world,zone,offset:0}],
      sprites:[...world.npcActors.map(npc=>({...npc,role:"npc"})),player]
    };
    return {render(time){
      scene.elapsed=time/1000;
      player.yaw=-.2+Math.sin(time*.00011)*.07;
      scene.camera.target[0]=-8.2+Math.sin(time*.00017)*.55;
      renderer.render(scene);
    }};
  }

  // Bound work even on high refresh rate displays. A paused scene is static.
  let nextFrame = 0, previousScene = null, wasPaused = false;
  function suspend() {
    cancelAnimationFrame(frame);
    frame = lastTime = nextFrame = 0;
    const audio = game?.audio;
    if (audio) {
      clearInterval(audio.timer);
      audio.timer = null;
      if (audio.context.state !== "closed") audio.context.suspend().catch(() => {});
    }
  }
  function resume() {
    if (document.hidden || frame) return;
    game?.audio?.start();
    frame = requestAnimationFrame(animate);
  }
  window.addEventListener("blur", suspend);
  window.addEventListener("focus", resume);
  window.addEventListener("pagehide", suspend);
  window.addEventListener("pageshow", resume);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) suspend();
    else resume();
  });
  function animate(time) {
    frame = requestAnimationFrame(animate);
    if (!game && !preview) {
      if (!menuPainted) return;
      preview = titlePreview();
    }
    const paused = !!game && (!!ui.currentPanel || !ui.dialog.classList.contains("hidden"));
    const changed = previousScene !== game || paused !== wasPaused;
    if (!changed && time + .5 < nextFrame) return;
    const interval = 1000 / (paused ? 2 : game ? 30 : 6);
    nextFrame = changed || time - nextFrame >= interval ? time + interval : nextFrame + interval;
    previousScene = game;
    wasPaused = paused;
    if (paused && !changed) return;
    if (changed) lastTime = 0;
    const dt = Math.min(.05, lastTime ? (time - lastTime) / 1000 : .016); lastTime = time;
    if (game) {
      saveTimer += dt;
      if (saveTimer >= 14) { saveTimer = 0; game.autosave(); }
      const keys = game.keys;
      const touchActive = phoneMode && canUseTouchControls();
      document.documentElement.classList.toggle("touch-busy", phoneMode && !touchActive);
      if (phoneControls && !touchActive) phoneControls.reset();
      const move = touchActive ? phoneControls.move : null;
      const input = {
        forward: down.has(keys.forward), backward: down.has(keys.backward), left: down.has(keys.left), right: down.has(keys.right),
        move: move && (move.x || move.z) ? move : null,
        sprint: down.has(keys.sprint) || move?.sprint, jump: jumpPressed, dodge: dodgePressed,
        block: rightHeld || (touchActive && phoneControls.blocking),
        aim: touchActive ? phoneActionAim(phoneControls.attacking || phoneControls.blocking) : getAimPoint(),
      };
      jumpPressed = false;
      dodgePressed = false;
      if (!ui.currentPanel && ui.dialog.classList.contains("hidden")) {
        game.update(dt, input);
        if (touchActive && phoneControls.attacking) game.attack();
      }
      game.render();
    } else preview.render(time);
  }
  resume();

  window.__GAME = { get current() { return game; }, get saves() { return saves; }, get ui() { return ui; }, get preview() { return preview; }, get zone() { return game?.zoneIndex ?? 0; } };
  window.__APP = { ready: true, title: "Realms of the Forgotten", version: "1.0.0", get game() { return game; }, get saveSlots() { return saves; } };
}
