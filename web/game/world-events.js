import {havenEvent} from "./haven.js";
import {regionHalf} from "./world.js?v=20261216-professions";

// One registry, no per-event timers. The save holds plain data; definitions
// own the branching story and optional hooks (see docs/world-events.md).
export const worldEvents = [havenEvent];

export class WorldEvents {
  constructor(game, definitions = worldEvents) {
    this.game = game;
    this.entries = new Map();
    this.scenes = new Map();
    const save = game.save;
    const stored = save.worldEvents;
    // Retain unrecognised events when loading a save from a newer version.
    save.worldEvents = stored && typeof stored === "object" && !Array.isArray(stored) ? {...stored} : {};
    this.states = save.worldEvents;
    for (const event of definitions) {
      if (!/^[a-z][a-z0-9-]*$/.test(event.id) || this.entries.has(event.id)) throw Error("Invalid world event id: "+event.id);
      this.entries.set(event.id,event);
      const raw = this.states[event.id] || {};
      const phase = Object.hasOwn(event.next,raw.phase) ? raw.phase : event.initial;
      this.states[event.id] = {...event.restore?.(raw,phase),phase};
    }
    if (!this.entries.has(save.trackedEvent)) save.trackedEvent = null;
  }

  get tracked(){ return this.game.save.trackedEvent; }

  // Only follow declared edges. Callers grant rewards only after success.
  advance(id,choice) {
    const event = this.entries.get(id);
    if (!event) return false;
    const state = this.states[id], edges = event.next[state.phase];
    if (!Object.hasOwn(edges,choice) || !Object.hasOwn(event.next,edges[choice])) return false;
    state.phase = edges[choice];
    return true;
  }

  track(id,enabled=true) {
    if (!this.entries.has(id)) return;
    if (enabled) this.game.save.trackedEvent = id;
    else if (this.tracked===id) this.game.save.trackedEvent = null;
  }

  goal() {
    const event = this.entries.get(this.tracked);
    if (!event) return null;
    const g=this.game, target=event.goal?.(g) ?? event.sites?.(g)[0];
    if (!target) return null;
    if (target.zone!==g.zoneIndex) return {x:0,z:target.zone>g.zoneIndex?regionHalf:-regionHalf};
    return {x:target.x,z:target.z};
  }

  journal() {
    const rows=[];
    for (const event of this.entries.values()) {
      const story=event.story?.(this.game);
      if (story) rows.push({...story,id:event.id,tracked:this.tracked===event.id});
    }
    return rows;
  }

  sites(zone) {
    const sites=[];
    for(const event of this.entries.values()){
      for(const site of event.sites?.(this.game) || []){
        if (zone===undefined || site.zone===zone) sites.push({...site,eventId:event.id});
      }
    }
    return sites;
  }

  enter() {
    this.scenes.clear();
    for(const event of this.entries.values()) event.enter?.(this.game);
  }

  // Staged actors are visible, but cannot be targeted or killed before a choice.
  update(dt) {
    for(const scene of this.scenes.values()) scene.update?.(this.game,scene.actors,dt);
  }

  talk(npc) { this.entries.get(npc.eventId)?.talk?.(this.game,npc); }
  kill(enemy) { this.entries.get(enemy.eventId)?.kill?.(this.game,enemy); }

  choose(action) {
    if (this.game.defeated) return;
    const [,id,choice]=action.split(":");
    this.entries.get(id)?.choose?.(this.game,choice);
  }

  greeting(npc) {
    for(const event of this.entries.values()){
      const line=event.greeting?.(this.game,npc);
      if(line)return line;
    }
    return "";
  }

  discount(merchant) {
    let total=0;
    for(const event of this.entries.values()) total+=event.discount?.(this.game.save,merchant) || 0;
    return Math.min(.2,total);
  }

  commit(message) {
    const g=this.game;
    g.refreshTraders();
    g.refreshInteraction();
    g.emitHud();
    g.autosave();
    if(message)g.toast(message,"reward");
  }
}
