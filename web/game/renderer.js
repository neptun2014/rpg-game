import {paintActor,paintFriend,paintProp} from "./actors.js";
import {paintEffect} from "./effects.js";
import {createLandscape} from "./landscape.js";
const hash = (n) => { const x = Math.sin(n * 127.13 + 83.91) * 43758.5453; return x - Math.floor(x); };
const rgba = (color, alpha) => {
  if (typeof color === "string" && color.startsWith("#")) {
    const value = Number.parseInt(color.slice(1), 16);
    return `rgba(${value >> 16 & 255},${value >> 8 & 255},${value & 255},${alpha})`;
  }
  return color;
};

export function createRenderer(canvas, quality = "high") {
  const questArrow = document.getElementById("quest-arrow");
  const ctx = canvas.getContext("2d", { alpha: false });
  if (!ctx) throw new Error("Canvas 2D is unavailable in this browser.");
  const landscape = createLandscape(ctx);
  let dpr = 1, frame = 0;
  let lastFrame = 0, sampleCount = 0, sampleTime = 0, relief = 0;
  const mesh = (type, color, extra = {}) => ({ type, color, ...extra });

  // Sample sustained frame pressure, ignoring pauses and the first scene load.
  // Step down scenery first, then resolution. Keep the HUD at native resolution.
  function frameBudget() {
    const now = performance.now(), ms = now - lastFrame;
    lastFrame = now;
    if (ms < 3 || ms > 145 || relief === 2) return;
    sampleTime += ms;
    if (++sampleCount >= 48) {
      if (sampleTime / sampleCount > 42) relief++;
      sampleCount = sampleTime = 0;
    }
  }
  function resize(width, height) {
    const budget = quality === "low" || relief === 2 ? 230400 : quality === "medium" ? 307200 : 409600;
    dpr = Math.min(1, Math.sqrt(budget / (width * height)));
    const w = Math.ceil(width * dpr), h = Math.ceil(height * dpr);
    if (w !== canvas.width || h !== canvas.height) { canvas.width = w; canvas.height = h; }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.imageSmoothingEnabled = false;
  }

  function ellipse(x, z, rx, rz, fill, stroke = null, line = .06) {
    ctx.beginPath(); ctx.ellipse(x, z, Math.max(.015, rx), Math.max(.015, rz), 0, 0, Math.PI * 2);
    ctx.fillStyle = fill; ctx.fill();
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = line; ctx.stroke(); }
  }

  function polygon(points, fill, stroke = null, line = .07) {
    ctx.beginPath(); points.forEach(([x, y], index) => index ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath();
    ctx.fillStyle = fill; ctx.fill();
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = line; ctx.lineJoin = "round"; ctx.stroke(); }
  }


  function drawPerson(actor, time) {
    paintActor(ctx, actor, time);
  }

  function drawMarker(sprite, time) {
    const { x, z, kind, color = "#e8cf89" } = sprite;
    ctx.save(); ctx.translate(x, z);
    if (kind === "waterwheel") {
      ellipse(.12, .48, 1.35, .40, "rgba(15,24,23,.46)");
      polygon([[-1.28, .52], [-1.12, -.18], [1.12, -.18], [1.28, .52]], "#647470", "#a3a18a", .08);
      ctx.save(); ctx.translate(0, -.33); ctx.rotate(sprite.complete ? time * 1.4 : .35);
      ellipse(0, 0, .83, .83, "#46584d", "#c49c63", .16);
      for (let i = 0; i < 8; i++) {
        ctx.rotate(Math.PI / 4);
        ctx.fillStyle = "#d6ad71"; ctx.fillRect(-.07, -.81, .14, .64);
        ctx.fillStyle = "#896942"; ctx.fillRect(-.15, -.94, .3, .2);
      }
      ellipse(0, 0, .17, .17, "#8a9c94", "#ded6aa", .06); ctx.restore();
    } else if (kind === "plans") {
      ctx.fillStyle = "#694754"; ctx.strokeStyle = "#d5a883"; ctx.lineWidth = .075;
      ctx.beginPath(); ctx.roundRect(-.85, -.57, 1.7, 1.13, .1); ctx.fill(); ctx.stroke();
      polygon([[-.63, -.37], [.57, -.44], [.65, .26], [-.50, .34]], "#ead8aa", "#b58e66", .05);
      ctx.strokeStyle = "#755877"; ctx.beginPath(); ctx.moveTo(-.37, .14); ctx.lineTo(-.11, -.22); ctx.lineTo(.26, -.02); ctx.lineTo(.45, -.21); ctx.stroke();
    } else if (kind === "escapeTrail") {
      ellipse(0, 0, 1.16, .64, "rgba(116,200,161,.13)", "#83d2af", .10);
      polygon([[-.34, -.21], [0, .19], [.34, -.21], [.20, -.34], [0, -.09], [-.20, -.34]], "#9ee2b5");
    } else if (kind === "friend") {
      paintFriend(ctx, sprite, time);
    } else {
      if (sprite.defending) {
        ctx.setLineDash([.45, .26]);
        ellipse(0, 0, 8, 8, rgba(color, .075), rgba(color, .82), .105);
        ctx.setLineDash([]);
      }
      if(sprite.complete && (kind==="rune"||kind==="altar")){
        ellipse(0,0,1.2,.45,"#2be2d63d","#98fff8",.08);
      }
      paintProp(ctx, kind==="rune" && !sprite.complete ? {...sprite,color:"#9a8caf"} : sprite, time);
    }
    ctx.restore();
  }

  function drawEffect(effect) {
    if (paintEffect(ctx, effect, quality)) return;
    const progress = Math.max(0, Math.min(1, 1 - effect.life / (effect.maxLife || 1)));
    const fade = Math.max(.08, 1 - progress);
    ctx.save(); ctx.translate(effect.x, effect.z);
    if (effect.kind === "spark") {
      const speed = Math.hypot(effect.vx || 0, effect.vz || 0), angle = Math.atan2(effect.vz || 0, effect.vx || 1);
      ctx.rotate(angle); ctx.strokeStyle = rgba(effect.color, fade * .65); ctx.lineWidth = .035 + Math.min(.04, speed * .012); ctx.beginPath(); ctx.moveTo(-.18 - speed * .08, 0); ctx.lineTo(.025, 0); ctx.stroke();
      ellipse(.04, 0, .045 + Math.min(.035, speed * .01), .045, "#fff5ce");
    } else if (effect.kind === "projectile" || effect.kind === "enemyBolt") {
      const dx = (effect.targetX ?? effect.x) - (effect.startX ?? effect.x), dz = (effect.targetZ ?? effect.z) - (effect.startZ ?? effect.z);
      if (effect.kind === "enemyBolt") {
        ellipse(effect.targetX - effect.x, effect.targetZ - effect.z, effect.radius, effect.radius, "rgba(238,87,78,.24)", "#ff8978", .09);
      }
      ctx.rotate(Math.atan2(dz, dx));
      const skill = effect.skillId;
      if (effect.shape === "arrow") {
        ctx.shadowColor = effect.color; ctx.shadowBlur = .25; ctx.strokeStyle = "#e8d8b2"; ctx.lineWidth = .055; ctx.beginPath(); ctx.moveTo(-.43, 0); ctx.lineTo(.25, 0); ctx.stroke();
        polygon([[.48, 0], [.18, -.12], [.22, 0], [.18, .12]], "#fff0bc", effect.color, .025);
        polygon([[-.3, 0], [-.48, -.13], [-.42, 0], [-.48, .13]], effect.color, null);
        ellipse(.06, 0, .23, .11, rgba(effect.color, .2));
      } else if (effect.shape === "ice" && skill !== "snare") {
        ctx.shadowColor = effect.color; ctx.shadowBlur = .4;
        polygon([[-.46, 0], [-.2, -.13], [.08, -.08], [.36, 0], [.08, .08], [-.2, .13]], rgba(effect.color, .74), "#e8ffff", .045);
        polygon([[-.2, -.1], [-.08, -.34], [.1, -.12]], "#e6ffff", rgba(effect.color, .8), .025);
        polygon([[-.04, .1], [.08, .34], [.2, .11]], "#d8f9ff", rgba(effect.color, .8), .025);
      } else if (skill === "snare") {
        ctx.shadowColor = effect.color; ctx.shadowBlur = .24; ellipse(-.12, 0, .28, .16, rgba(effect.color, .35), effect.color, .04);
        for (let i = 0; i < 3; i++) { ctx.strokeStyle = i % 2 ? "#d3efaf" : effect.color; ctx.lineWidth = .055; ctx.beginPath(); ctx.moveTo(-.3 + i * .13, 0); ctx.quadraticCurveTo(-.08 + i * .12, -.26, .26, (i - 1) * .12); ctx.stroke(); }
        polygon([[.34, 0], [.16, -.12], [.19, 0], [.16, .12]], "#def3bd");
      } else {
        const fire = effect.shape === "fire";
        ctx.shadowColor = effect.color; ctx.shadowBlur = fire ? .65 : .42;
        ellipse(-.15, 0, .32, .24, rgba(effect.color, .38)); ellipse(0, 0, fire ? .25 : .2, fire ? .25 : .2, effect.color, rgba("#ffffff", .8), .045);
        ellipse(.04, -.04, .09, .09, fire ? "#fff5c4" : "#fff");
        if (fire) for (let i = 0; i < 3; i++) polygon([[-.16 - i * .11, 0], [-.42 - i * .12, -.14], [-.31 - i * .1, .02], [-.43 - i * .12, .12]], rgba(i ? "#ffb25d" : "#ffe58d", .72 - i * .12));
      }
    } else if (effect.kind === "skillZone") {
      ctx.setLineDash([.3, .22]);
      ellipse(0, 0, effect.radius, effect.radius, rgba(effect.color, .12), rgba(effect.color, .82), .10);
      ctx.setLineDash([]);
      ellipse(0, 0, .18, .18, effect.color);
    } else if (effect.kind === "zoneBurst") {
      const radius = effect.radius * (.28 + progress * .72);
      ellipse(0, 0, radius, radius, rgba(effect.color, fade * .22), rgba(effect.color, fade), .16);
    } else if (effect.kind === "enemyImpact") {
      const slash = effect.style === "strike" || effect.style === "cleave" || effect.style === "dive";
      ctx.save();
      if (slash) {
        ctx.rotate(timeForEffect(effect) * 8); ctx.beginPath(); ctx.arc(0, 0, .82 + progress * .4, -.9, .9); ctx.strokeStyle = rgba("#ff8273", fade * .9); ctx.lineWidth = .18; ctx.stroke();
      } else {
        const radius = .3 + progress * (effect.style === "burst" ? 2.2 : 1.3);
        ctx.beginPath(); ctx.ellipse(0, 0, radius, radius * .62, 0, 0, Math.PI * 2); ctx.strokeStyle = rgba(effect.color, fade * .8); ctx.lineWidth = .12 * fade + .025; ctx.stroke();
        ellipse(0, 0, .14, .14, rgba("#fff0dc", fade * .65));
      }
      ctx.restore();
    } else if (effect.kind === "ring" || effect.kind === "shockwave" || effect.kind === "shieldAura") {
      const radius = effect.kind === "shockwave" ? .4 + progress * 5 : .38 + progress * 1.35;
      const squash = effect.kind === "shockwave" ? .68 : .58;
      ctx.save(); ctx.shadowColor = effect.color; ctx.shadowBlur = .18;
      ctx.beginPath(); ctx.ellipse(0, 0, radius, radius * squash, 0, 0, Math.PI * 2); ctx.strokeStyle = rgba(effect.color, fade * .9); ctx.lineWidth = effect.kind === "shockwave" ? .15 * fade + .025 : .09; ctx.stroke();
      if (effect.skillId === "shield" || effect.skillId === "ward" || effect.kind === "shieldAura") {
        ctx.beginPath(); ctx.ellipse(0, 0, radius * .7, radius * .44, 0, 0, Math.PI * 2); ctx.strokeStyle = rgba("#e9ffff", fade * .72); ctx.lineWidth = .045; ctx.stroke();
        for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + progress * 1.8; const px = Math.cos(a) * radius, pz = Math.sin(a) * radius * squash; polygon([[px, pz - .12], [px + .09, pz], [px, pz + .12], [px - .09, pz]], rgba(effect.color, fade), "#edffff", .025); }
      }
      ctx.restore();
    } else if (effect.kind === "slash") {
      ctx.rotate(Math.PI / 2 - (effect.yaw || 0));
      ctx.lineCap = "round"; ctx.beginPath(); ctx.arc(0, 0, .93, -.98, .98); ctx.strokeStyle = rgba(effect.color, .28); ctx.lineWidth = .36; ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 0, .93, -.98, .98); ctx.strokeStyle = rgba(effect.color, fade); ctx.lineWidth = .15; ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 0, .78, -.7, .7); ctx.strokeStyle = rgba("#fff3c7", fade * .82); ctx.lineWidth = .035; ctx.stroke();
    } else if (effect.kind === "snareBurst") {
      ctx.rotate(progress * .8);
      ctx.beginPath(); ctx.ellipse(0, 0, .35 + progress * .65, .22 + progress * .42, 0, 0, Math.PI * 2); ctx.strokeStyle = rgba(effect.color, fade * .72); ctx.lineWidth = .075; ctx.stroke();
      for (let i = 0; i < 6; i++) {
        const a = i * Math.PI / 3, ox = Math.cos(a) * .2, oz = Math.sin(a) * .14;
        ctx.strokeStyle = rgba(i % 2 ? "#e2f3bd" : effect.color, fade); ctx.lineWidth = .065; ctx.lineCap = "round";
        ctx.beginPath(); ctx.moveTo(ox, oz); ctx.quadraticCurveTo(ox + Math.cos(a + .6) * .28, oz + Math.sin(a + .6) * .2, ox + Math.cos(a) * (.66 + progress * .2), oz + Math.sin(a) * (.4 + progress * .12)); ctx.stroke();
        polygon([[ox + Math.cos(a) * (.66 + progress * .2), oz + Math.sin(a) * (.4 + progress * .12)], [ox + Math.cos(a - .16) * .45, oz + Math.sin(a - .16) * .28], [ox + Math.cos(a + .16) * .45, oz + Math.sin(a + .16) * .28]], "#dcedb4", null);
      }
    } else if (effect.kind === "volley") {
      ctx.beginPath(); ctx.ellipse(0, 0, .62 + progress * .24, .4 + progress * .16, 0, 0, Math.PI * 2); ctx.strokeStyle = rgba(effect.color, fade * .55); ctx.lineWidth = .06; ctx.stroke();
      for (let i = 0; i < 5; i++) {
        const a = i * Math.PI * 2 / 5 - progress * .9, px = Math.cos(a) * (.63 - progress * .22), pz = Math.sin(a) * (.4 - progress * .14);
        ctx.save(); ctx.translate(px, pz); ctx.rotate(a + Math.PI / 2); ctx.strokeStyle = rgba("#f4e6c3", fade); ctx.lineWidth = .045; ctx.beginPath(); ctx.moveTo(-.14, 0); ctx.lineTo(.13, 0); ctx.stroke(); polygon([[.2, 0], [.08, -.065], [.09, 0], [.08, .065]], rgba(effect.color, fade)); ctx.restore();
      }
      ellipse(0, 0, .11, .11, rgba("#fff1cf", fade));
    } else if (effect.kind === "trail") {
      ctx.rotate(effect.yaw || 0); ellipse(0, 0, .6, .3, rgba(effect.color, .32 * fade)); ellipse(-.28, 0, .34, .18, rgba(effect.color, .17 * fade));
    }
    ctx.restore();
  }

  function timeForEffect(effect) { return (effect.maxLife || 1) - effect.life; }

  function drawObjectiveMarker(objective, clock) {
    if (!objective) return;
    ctx.save(); ctx.translate(objective.x, objective.z);
    const pulse = 1 + Math.sin(clock * 4.2) * .1;
    ctx.beginPath(); ctx.ellipse(0, .08, .82 * pulse, .52 * pulse, 0, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(245,207,117,.12)"; ctx.fill(); ctx.strokeStyle = "rgba(255,225,150,.9)"; ctx.lineWidth = .13; ctx.stroke();
    ctx.beginPath(); ctx.arc(0, .08, .12, 0, Math.PI * 2); ctx.fillStyle = "#fff0bd"; ctx.fill();
    ctx.restore();
  }

  function drawAimCursor(aim, clock) {
    if (!aim) return;
    ctx.save(); ctx.translate(aim.x, aim.z); ctx.rotate(clock * .35);
    ctx.beginPath(); ctx.arc(0, 0, .32, 0, Math.PI * 2); ctx.strokeStyle = "rgba(255,231,176,.95)"; ctx.lineWidth = .055; ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, .07, 0, Math.PI * 2); ctx.fillStyle = "#fff2cf"; ctx.fill();
    ctx.beginPath(); ctx.moveTo(-.5, 0); ctx.lineTo(-.2, 0); ctx.moveTo(.2, 0); ctx.lineTo(.5, 0); ctx.moveTo(0, -.5); ctx.lineTo(0, -.2); ctx.moveTo(0, .2); ctx.lineTo(0, .5); ctx.stroke();
    ctx.restore();
  }

  function positionQuestArrow(objective, focusX, focusZ, scale, width, height) {
    if (!questArrow) return;
    questArrow.classList.toggle("hidden", !objective);
    if (!objective) return;
    const dx = (objective.x - focusX) * scale, dy = (objective.z - focusZ) * scale;
    const phone = document.documentElement.classList.contains("phone-ui");
    const bottom = phone && width < height ? 186 : phone ? 78 : 101;
    const boundX = Math.max(1,width / 2 - 32), boundY = Math.max(1,height / 2 - (dy > 0 ? bottom : 42));
    const factor = Math.min(boundX / Math.max(Math.abs(dx), .001), boundY / Math.max(Math.abs(dy), .001));
    let x = dx * factor, y = dy * factor, angle = Math.atan2(dy, dx);
    if (factor >= 1) {
      // Point at a visible goal without covering the character standing on it.
      const gap = Math.min(boundY, Math.max(40, 1.3 * scale + 19));
      x = dx;
      const below = dy - gap < -boundY || (dy > 0 && dy + gap <= boundY);
      y = below ? dy + gap : dy - gap;
      angle = y < dy ? Math.PI / 2 : -Math.PI / 2;
    }
    questArrow.style.transform = `translate3d(${x}px,${y}px,0) rotate(${angle}rad)`;
  }

  function render(scene) {
    const width = canvas.clientWidth, height = canvas.clientHeight;
    if (!width || !height) return;
    frameBudget(); resize(width,height); frame++;
    const scale = Math.min(width / 38, height / 28) * Math.max(.78, Math.min(5.8, scene.zoom || 1));
    const cameraTarget = scene.camera?.target || [0, 0, 0], focusX = cameraTarget[0] || 0, focusZ = cameraTarget[2] || 0;
    const { sprites = [], effects = [], timeOfDay = .5, weather = "clear" } = scene;
    ctx.save();
    ctx.translate(Math.round((width/2-focusX*scale)*dpr)/dpr, Math.round((height/2-focusZ*scale)*dpr)/dpr);
    ctx.scale(scale,scale);
    const clock = scene.elapsed || frame * .016;
    const scenery = landscape.prepare(scene,focusX,focusZ,width/(2*scale),height/(2*scale),clock,relief ? "low" : quality);
    for (const sentry of sprites.filter(sprite => sprite.role === "sentry")) {
      ctx.save(); ctx.translate(sentry.x, sentry.z); ctx.rotate(Math.PI / 2 - sentry.yaw);
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, sentry.range, -sentry.angle, sentry.angle); ctx.closePath();
      ctx.fillStyle = rgba("#e99952", .13 + scene.exposure * .21); ctx.fill();
      ctx.strokeStyle = "#dba36e"; ctx.lineWidth = .065; ctx.setLineDash([.2, .17]); ctx.stroke();
      ctx.restore();
    }
    const layers = [
      ...scenery,
      ...(scene.objective ? [{ z: scene.objective.z, order: 1, type: "objective", item: scene.objective }] : []),
      ...sprites.filter(item=>Math.abs(item.x-focusX)<width/(2*scale)+9&&Math.abs(item.z-focusZ)<height/(2*scale)+9).map((item) => ({ z: item.z, order: 2, type: "sprite", item })),
    ].sort((a, b) => a.z - b.z || a.order - b.order);
    for (const layer of layers) {
      if (layer.type === "static") landscape.draw(layer);
      else if (layer.type === "objective") drawObjectiveMarker(layer.item, clock);
      else {
        const sprite = layer.item;
        if (sprite.role === "player" || sprite.role === "npc" || sprite.role === "enemy") drawPerson(sprite, clock);
        else if (sprite.role === "sentry") drawPerson({ ...sprite, role: "enemy", kind: "skeleton", color: "#c4947b" }, clock);
        else if (sprite.role === "marker" || sprite.role === "pickup" || sprite.role === "chest") drawMarker({ ...sprite, item: sprite.kind, kind: sprite.role === "pickup" ? "pickup" : sprite.role === "chest" ? "chest" : sprite.kind }, clock);
      }
    }
    const warning = e => e.kind === "enemyTelegraph" || e.kind === "enemyBolt";
    for (const effect of effects) if (!warning(effect)) drawEffect(effect);
    for (const effect of effects) if (warning(effect)) drawEffect(effect);
    drawAimCursor(scene.aim, clock);
    if(["wind","storm","snow"].includes(weather)){
      const snow=weather==="snow";
      ctx.strokeStyle=snow?"#eefaffbb":weather==="wind"?"#c6ffdc66":"#c3a4ffb0";
      ctx.lineWidth=snow?.12:.045;ctx.beginPath();
      for(let i=0;i<(quality==="low"?16:44);i++){
        const x=focusX+((hash(i+12)+clock*(snow?.03:.24))%1-.5)*width/scale;
        const z=focusZ+((hash(i+21)+clock*(snow?.11:.04))%1-.5)*height/scale;
        ctx.moveTo(x,z);ctx.lineTo(x+(snow?.05:.55),z+.08);
      }
      ctx.stroke();
    }else if (weather === "drizzle") {
      ctx.strokeStyle = "rgba(214,231,236,.42)"; ctx.lineWidth = .035;
      for (let i = 0; i < (quality==="low"?28:74); i++) { const x = focusX + (hash(i + Math.floor(clock * 22)) - .5) * width / scale, z = focusZ + (hash(i + 82 + Math.floor(clock * 22)) - .5) * height / scale; ctx.beginPath(); ctx.moveTo(x, z); ctx.lineTo(x - .15, z + .52); ctx.stroke(); }
    } else if (weather === "mist") {
      ctx.fillStyle = "rgba(214,224,216,.1)"; ctx.fillRect(focusX - width / scale, focusZ - height / scale, width * 2 / scale, height * 2 / scale);
    }
    ctx.restore();

    positionQuestArrow(scene.objective, focusX, focusZ, scale, width, height);

    const night = Math.max(0, 1 - Math.sin(timeOfDay * Math.PI));
    if (night > .02) { ctx.fillStyle = `rgba(13,21,43,${night * .25})`; ctx.fillRect(0, 0, width, height); }
  }

  return {
    gl: null,
    meshes: {
      sphere: (color, bands = 8, slices = 12) => mesh("sphere", color, { bands, slices }),
      cylinder: (color, top = .55, bottom = .75, sides = 8) => mesh("cylinder", color, { top, bottom, sides }),
      cone: (color, sides = 7) => mesh("cone", color, { sides }),
      torus: (color, inner = .72, major = 1, sides = 12) => mesh("torus", color, { inner, major, sides }),
      plane: (color, size = 1) => mesh("plane", color, { size }),
      path: (color, points) => mesh("path", color, { points }),
      water: (color, size = 8.5) => mesh("water", color, { size }),
      terrain: (zone) => mesh("terrain", zone.ground[0], { zone }),
    },
    render,
    setQuality(next) { quality = next; relief = sampleCount = sampleTime = lastFrame = 0; },
    dispose() { landscape.clear(); },
  };
}
