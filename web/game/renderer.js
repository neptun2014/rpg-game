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
  const ctx = canvas.getContext("2d", { alpha: false, desynchronized: true });
  if (!ctx) throw new Error("Canvas 2D is unavailable in this browser.");
  const patterns = new Map();
  let cssWidth = 0, cssHeight = 0, dpr = 1, frame = 0;
  const mesh = (type, color, extra = {}) => ({ type, color, ...extra });

  function makePattern(zone) {
    if (patterns.has(zone.id)) return patterns.get(zone.id);
    const tile = document.createElement("canvas"); tile.width = 192; tile.height = 192;
    const g = tile.getContext("2d"), [base, light] = zone.ground;
    g.fillStyle = base; g.fillRect(0, 0, tile.width, tile.height);
    for (let i = 0; i < 155; i++) {
      const x = hash(i + 71) * 192, y = hash(i + 437) * 192, radius = 2 + hash(i + 98) * 11;
      g.fillStyle = rgba(i % 3 ? light : zone.fog, .07 + hash(i + 52) * .1);
      g.beginPath(); g.ellipse(x, y, radius, radius * (.48 + hash(i + 9) * .8), hash(i) * 6, 0, Math.PI * 2); g.fill();
    }
    for (let i = 0; i < 48; i++) {
      const x = hash(i + 108) * 192, y = hash(i + 611) * 192;
      g.strokeStyle = rgba(light, .18); g.lineWidth = .8; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 2.5, y - 3.5); g.moveTo(x, y); g.lineTo(x - 2.8, y - 1.7); g.stroke();
    }
    const pattern = ctx.createPattern(tile, "repeat"); patterns.set(zone.id, pattern); return pattern;
  }

  function resize() {
    const ratio = quality === "low" ? .78 : quality === "medium" ? .92 : 1;
    dpr = Math.min(window.devicePixelRatio || 1, quality === "low" ? 1 : 1.6) * ratio;
    const w = Math.max(1, Math.floor(canvas.clientWidth * dpr)), h = Math.max(1, Math.floor(canvas.clientHeight * dpr));
    if (w !== canvas.width || h !== canvas.height) { canvas.width = w; canvas.height = h; cssWidth = canvas.clientWidth; cssHeight = canvas.clientHeight; }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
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

  function drawStatic(item, scale, time) {
    const [x, elevation, z] = item.position, [sx, sy, sz] = item.scale, type = item.mesh.type;
    if (type === "terrain") return;
    if (type === "path") {
      const points = item.mesh.points || [];
      if (points.length < 2) return;
      ctx.save(); ctx.lineJoin = "round"; ctx.lineCap = "round";
      const trace = () => {
        ctx.beginPath(); ctx.moveTo(points[0][0] + x, points[0][1] + z);
        for (let i = 1; i < points.length - 1; i++) {
          const px = points[i][0] + x, pz = points[i][1] + z, nx = (px + points[i + 1][0] + x) / 2, nz = (pz + points[i + 1][1] + z) / 2;
          ctx.quadraticCurveTo(px, pz, nx, nz);
        }
        const last = points.at(-1); ctx.lineTo(last[0] + x, last[1] + z);
      };
      trace(); ctx.strokeStyle = "rgba(21,27,23,.28)"; ctx.lineWidth = 5.3; ctx.stroke();
      trace(); ctx.strokeStyle = item.mesh.color; ctx.lineWidth = 4.1; ctx.stroke();
      trace(); ctx.strokeStyle = "rgba(255,239,199,.18)"; ctx.lineWidth = .1; ctx.setLineDash([.12, .54]); ctx.stroke();
      ctx.restore(); return;
    }
    ctx.save(); ctx.translate(x, z); ctx.rotate(item.rotation || 0);
    if (type === "water") {
      const size = item.mesh.size || 8.5, rx = size * .57, rz = size * .39;
      ctx.save(); ctx.shadowColor = rgba(item.mesh.color, .7); ctx.shadowBlur = .75;
      const water = ctx.createRadialGradient(-rx * .22, -rz * .27, .08, 0, 0, rx * 1.12);
      water.addColorStop(0, rgba("#c2eee0", .52)); water.addColorStop(.34, item.mesh.color); water.addColorStop(1, rgba("#142b37", .82));
      ellipse(0, .12, rx * 1.08, rz * 1.12, "rgba(8,15,18,.28)");
      ellipse(0, 0, rx, rz, water, rgba("#d7eee0", .45), .12);
      ctx.shadowBlur = 0;
      for (let i = 0; i < 4; i++) {
        ctx.beginPath(); ctx.ellipse(-rx * .18 + i * .09, -rz * .2 + i * .13, rx * (.2 + i * .04), rz * .09, -.12, .2, Math.PI * .94);
        ctx.strokeStyle = rgba(i % 2 ? "#d8f2d8" : "#174750", .15 + i * .025); ctx.lineWidth = .08; ctx.stroke();
      }
      ctx.restore();
    } else if (type === "plane") {
      const size = item.mesh.size || 1;
      ctx.fillStyle = item.mesh.color; ctx.fillRect(-size * sx / 2, -size * sz / 2, size * sx, size * sz);
      if (item.mesh.color.includes("#a6") || item.mesh.color.includes("#a6")) {
        ctx.strokeStyle = rgba("#f2ddb0", .2); ctx.lineWidth = .07; ctx.strokeRect(-size * sx / 2, -size * sz / 2, size * sx, size * sz);
      }
    } else if (type === "sphere" && sx > 4.1 && sy > 2.45 && elevation > 1.2 && elevation < 3.2) {
      // The large, low spheres are the village buildings. Give them a readable
      // timber facade; the cone drawn over each one becomes its roof.
      const half = sx * .47, height = sy * .62;
      const wall = ctx.createLinearGradient(-half, -height, half, 0);
      wall.addColorStop(0, rgba(item.mesh.color, .8));
      wall.addColorStop(.52, item.mesh.color);
      wall.addColorStop(1, rgba("#241d20", .55));
      ellipse(.16, .17, half * 1.12, sz * .27, "rgba(8,14,13,.3)");
      polygon([[-half, .08], [-half, -height * .66], [-half * .58, -height], [half * .58, -height], [half, -height * .66], [half, .08]], wall, rgba("#282522", .72), .1);
      polygon([[0, -height * .68], [half * .58, -height], [half, -height * .66], [half, .08], [0, .17]], rgba("#171c1b", .28));
      // Door, mullioned windows and warm interior light stay visible at gameplay scale.
      ctx.fillStyle = "#352a24"; ctx.strokeStyle = rgba("#e0bc79", .82); ctx.lineWidth = .075;
      ctx.beginPath(); ctx.roundRect(-.48, -.93, .78, 1.02, [.28, .28, .03, .03]); ctx.fill(); ctx.stroke();
      ellipse(.17, -.45, .035, .035, "#f4d58d");
      for (const wx of [-half * .58, half * .38]) {
        ctx.fillStyle = "#a7dbbd"; ctx.strokeStyle = "#493a2c"; ctx.lineWidth = .13;
        ctx.beginPath(); ctx.roundRect(wx - .37, -height * .72, .74, .62, .12); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = "#e4ca8b"; ctx.lineWidth = .055;
        ctx.beginPath(); ctx.moveTo(wx, -height * .72); ctx.lineTo(wx, -height * .1); ctx.moveTo(wx - .37, -height * .41); ctx.lineTo(wx + .37, -height * .41); ctx.stroke();
      }
      ctx.strokeStyle = rgba("#f2d5a0", .36); ctx.lineWidth = .075;
      for (let i = 0; i < 4; i++) { const yy = -height * (.22 + i * .13); ctx.beginPath(); ctx.moveTo(-half * .88, yy); ctx.lineTo(half * .88, yy); ctx.stroke(); }
      polygon([[-.78, .09], [-.67, -.16], [.58, -.16], [.76, .09]], "#75614b", "#d4bd91", .05);
    } else if (type === "torus") {
      ctx.beginPath(); ctx.ellipse(0, 0, sx * .46, sz * .46, 0, 0, Math.PI * 2);
      ctx.strokeStyle = item.mesh.color; ctx.lineWidth = Math.max(.06, Math.min(sx, sz) * .12); ctx.stroke();
    } else if (type === "cylinder") {
      const radiusX = sx * .48, radiusZ = sz * .48;
      const height = Math.max(.2, sy * .74);
      const side = ctx.createLinearGradient(-radiusX, 0, radiusX, 0);
      side.addColorStop(0, rgba("#101815", .38));
      side.addColorStop(.3, item.mesh.color);
      side.addColorStop(.72, rgba("#f4e3bb", .18));
      side.addColorStop(1, rgba("#101815", .48));
      ellipse(.12, .15, radiusX * 1.12, radiusZ * .75, "rgba(8,14,13,.26)");
      polygon([[-radiusX, 0], [-radiusX, -height], [radiusX, -height], [radiusX, 0]], side, rgba("#17211e", .42), .045);
      ellipse(0, -height, radiusX, radiusZ, item.mesh.color, rgba("#f1dfbd", .44), .055);
      ctx.strokeStyle = rgba("#fff4d2", .32); ctx.lineWidth = Math.max(.025, radiusX * .12);
      ctx.beginPath(); ctx.moveTo(-radiusX * .58, -height + radiusZ * .18); ctx.lineTo(-radiusX * .58, -radiusZ * .08); ctx.stroke();
      ctx.strokeStyle = rgba("#1a211c", .4); ctx.lineWidth = Math.max(.025, radiusX * .1);
      ctx.beginPath(); ctx.ellipse(0, -.11, radiusX, radiusZ * .8, 0, 0, Math.PI); ctx.stroke();
    } else if (type === "cone") {
      const baseX = sx * .48, baseZ = sz * .45, height = Math.max(sz * .62, sy * .72);
      ellipse(.1, .14, baseX * 1.06, baseZ * .55, "rgba(8,14,13,.25)");
      polygon([[-baseX, 0], [-baseX * .78, -height * .48], [-baseX * .42, -height * .72], [0, -height], [baseX * .42, -height * .72], [baseX * .78, -height * .48], [baseX, 0]], item.mesh.color, rgba("#17211e", .42), .06);
      polygon([[-baseX, 0], [-baseX * .75, -height * .47], [0, -height], [-baseX * .4, -height * .34]], rgba("#fff0cc", .16));
      polygon([[0, -height], [baseX * .78, -height * .48], [baseX, 0], [baseX * .3, -height * .25]], rgba("#111916", .22));
      ellipse(0, 0, baseX, baseZ * .54, rgba(item.mesh.color, .95), rgba("#d8c9a3", .4), .045);
    } else {
      const canopyOffset = Math.max(0, elevation) * .48;
      ctx.save(); ctx.translate(0, -canopyOffset);
      ellipse(.1, .18, sx * .55, sz * .53, rgba("#0b1312", .28));
      const gradient = ctx.createRadialGradient(-sx * .2, -sz * .23, .02, 0, 0, Math.max(sx, sz) * .72);
      gradient.addColorStop(0, item.mesh.color); gradient.addColorStop(1, rgba("#09100f", .48));
      ellipse(0, 0, sx * .5, sz * .5, gradient, rgba("#14201b", .48), .07);
      // Tree crowns are deliberately wider than they are tall in the top-down view.
      // The old 1.4 ratio rejected every canopy created by world.js, leaving bare trunks.
      const crown = elevation > 1.5 && sy > sz * 1.18 && sx > 1;
      if (crown) {
        const canopyColor = item.mesh.color;
        ellipse(-sx * .26, sz * .11, sx * .31, sz * .3, rgba(canopyColor, .88), rgba("#14201b", .36), .045);
        ellipse(sx * .27, sz * .12, sx * .3, sz * .29, rgba(canopyColor, .94), rgba("#14201b", .32), .045);
        ellipse(-sx * .04, -sz * .22, sx * .27, sz * .25, rgba("#fff3c2", .14));
        for (let i = 0; i < 7; i++) {
          const px = (hash(i + Math.round(x * 19)) - .5) * sx * .62;
          const pz = (hash(i + Math.round(z * 23) + 37) - .5) * sz * .53;
          ellipse(px, pz, sx * (.12 + hash(i + 3) * .05), sz * (.095 + hash(i + 9) * .045), rgba(i % 2 ? "#d7e7a0" : "#102b20", i % 2 ? .2 : .22));
        }
      }
      if (Math.max(sx, sz) > 1) {
        const seed = Math.round(x * 37 + z * 19);
        for (let i = 0; i < 5; i++) {
          const px = (hash(i + seed) - .5) * sx * .56, pz = (hash(i + seed + 71) - .5) * sz * .48;
          ellipse(px, pz, sx * (.12 + hash(i + 3) * .07), sz * (.07 + hash(i + 8) * .06), rgba(i % 2 ? "#fff2c7" : "#101b17", i % 2 ? .14 : .18));
        }
        ctx.strokeStyle = rgba("#fff2d1", .2); ctx.lineWidth = .045;
        for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.moveTo(i * sx * .1, -sz * .25); ctx.quadraticCurveTo(i * sx * .02, 0, i * sx * .18, sz * .27); ctx.stroke(); }
      }
      ellipse(-sx * .19, -sz * .2, sx * .12, sz * .055, rgba("#fff8da", .2));
      ctx.restore();
    }
    ctx.restore();
  }

  function drawHero(actor, time) {
    const job = actor.job || "warrior", primary = actor.jobColor || actor.color || "#a25d48";
    const skin = actor.skin || "#d1a17a", edge = "#20282a";
    const dark = job === "mage" ? "#332e56" : job === "ranger" ? "#304b37" : job === "shadow" ? "#34253d" : job === "spellknight" ? "#244b59" : "#573a35";
    polygon([[-.54, -.42], [-.42, -.76], [0, -.88], [.42, -.76], [.56, -.38], [.46, .5], [.18, .72], [-.4, .58]], dark, edge, .1);
    polygon([[-.33, -.28], [-.28, -.64], [0, -.73], [.3, -.57], [.4, .28], [.15, .58], [-.31, .46]], primary, rgba("#fff4d1", .3), .055);
    polygon([[-.34, .31], [-.04, .4], [.12, .7], [-.25, .75], [-.48, .55]], rgba(dark, .9), edge, .045);
    const stride = Math.sin(time * 23) * Math.min(actor.speed * .018, .18);
    ellipse(-.25, .62 + stride, .22, .13, "#382c2b", edge, .045);
    ellipse(.25, .62 - stride, .22, .13, "#382c2b", edge, .045);
    ellipse(-.51, -.06, .22, .22, dark, edge, .065); ellipse(.51, -.06, .22, .22, dark, edge, .065);
    ellipse(-.51, -.09, .14, .14, primary); ellipse(.51, -.09, .14, .14, rgba("#fff1c5", .38));
    ellipse(0, -.48, .39, .38, skin, edge, .075);
    // Hair, cowl and cheek shadows give the face a readable front without spinning the body.
    if (job === "mage") {
      polygon([[-.42, -.5], [-.35, -.91], [0, -1.22], [.39, -.88], [.43, -.42], [.23, -.6], [0, -.7], [-.22, -.58]], "#4d4387", edge, .07);
      polygon([[-.22, -.9], [0, -1.18], [.18, -.88], [0, -.79]], "#a994ff", rgba("#ffffff", .55), .035);
    } else if (job === "ranger") {
      polygon([[-.42, -.48], [-.37, -.84], [-.12, -1.03], [.35, -.79], [.42, -.38], [.18, -.62], [-.16, -.61]], "#36593d", edge, .07);
      polygon([[-.3, -.27], [0, -.49], [.34, -.28], [.22, .2], [0, .34], [-.21, .15]], rgba("#e1bc8f", .92), edge, .04);
      // Quiver and fletching sit behind the shoulder.
      ctx.strokeStyle = "#b68a55"; ctx.lineWidth = .09; ctx.beginPath(); ctx.moveTo(.39, -.32); ctx.lineTo(.58, .25); ctx.stroke();
      for (let i = 0; i < 3; i++) { ctx.strokeStyle = i % 2 ? "#e6d1a0" : "#87c88f"; ctx.lineWidth = .045; ctx.beginPath(); ctx.moveTo(.46 + i * .06, -.23); ctx.lineTo(.55 + i * .06, -.48); ctx.stroke(); }
    } else if (job === "shadow") {
      polygon([[-.43, -.44], [-.36, -.83], [0, -.98], [.38, -.76], [.43, -.43], [.22, -.59], [0, -.63], [-.21, -.57]], "#302438", edge, .065);
      polygon([[-.35, -.29], [-.05, -.4], [.31, -.27], [.32, -.13], [0, -.17], [-.31, -.08]], "#70425f", "#402842", .045);
      polygon([[-.5, -.18], [-.22, .02], [-.58, .42], [-.75, .31]], "#583653", edge, .055);
    } else if (job === "spellknight") {
      polygon([[-.42, -.5], [-.35, -.82], [0, -1.04], [.38, -.8], [.42, -.42], [.2, -.63], [-.18, -.62]], "#315869", edge, .07);
      polygon([[-.23, -.42], [0, -.7], [.23, -.42], [.16, -.17], [-.16, -.17]], "#78dce0", "#e4ffff", .035);
    } else {
      polygon([[-.43, -.49], [-.38, -.84], [-.17, -.99], [.31, -.85], [.43, -.44], [.19, -.62], [-.2, -.62]], "#765141", edge, .07);
      polygon([[-.31, -.62], [0, -.81], [.31, -.62], [.25, -.43], [-.25, -.43]], "#a87b47", "#efd18d", .04);
      polygon([[-.48, -.2], [-.19, -.3], [0, -.08], [.19, -.3], [.48, -.2], [.26, .03], [0, -.02], [-.26, .03]], "#b08350", edge, .045);
    }
    // Layered shoulder plates, a fitted sash and metal fasteners separate the outfit pieces.
    polygon([[-.4, -.23], [-.58, -.12], [-.49, .13], [-.25, .08], [-.17, -.12]], rgba(primary, .92), rgba("#f3d89e", .62), .045);
    polygon([[.4, -.23], [.58, -.12], [.49, .13], [.25, .08], [.17, -.12]], rgba(dark, .92), rgba("#f3d89e", .52), .045);
    polygon([[-.32, .25], [0, .32], [.32, .25], [.28, .36], [0, .44], [-.28, .36]], rgba("#211f25", .78), rgba("#e7c98a", .46), .035);
    ellipse(0, .35, .055, .055, job === "mage" ? "#c8b7ff" : job === "spellknight" ? "#9df3eb" : "#f4d489", "#fff0c4", .02);
    ctx.strokeStyle = rgba("#fff3d1", .28); ctx.lineWidth = .035;
    ctx.beginPath(); ctx.moveTo(-.19, -.27); ctx.lineTo(-.09, .16); ctx.moveTo(.19, -.27); ctx.lineTo(.1, .14); ctx.stroke();
    ellipse(-.14, -.47, .045, .055, "#332c29"); ellipse(.14, -.47, .045, .055, "#332c29");
    ellipse(-.15, -.49, .014, .018, "#fff1cc"); ellipse(.13, -.49, .014, .018, "#fff1cc");
    polygon([[-.15, -.15], [0, -.06], [.15, -.15], [0, .12]], job === "mage" ? "#d2c3ff" : job === "spellknight" ? "#95f1e8" : "#f2cf82", rgba("#ffffff", .55), .035);
    if (actor.equipped?.armor) { ctx.strokeStyle = "#f4d08a"; ctx.lineWidth = .045; ctx.beginPath(); ctx.moveTo(-.26, .2); ctx.lineTo(.25, .2); ctx.stroke(); }
    if (actor.shielded) {
      ctx.save(); ctx.rotate(time * .9); ctx.strokeStyle = rgba(job === "mage" ? "#a794ff" : "#83e5ee", .7); ctx.lineWidth = .055; ctx.setLineDash([.13, .1]); ctx.beginPath(); ctx.ellipse(0, .02, .96, .79, 0, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]); ctx.restore();
      for (let i = 0; i < 4; i++) { const a = time * .9 + i * Math.PI / 2; polygon([[Math.cos(a) * .9, Math.sin(a) * .74 - .05], [Math.cos(a) * .81 - .06, Math.sin(a) * .66], [Math.cos(a) * .9, Math.sin(a) * .58 - .05], [Math.cos(a) * .99 + .06, Math.sin(a) * .66]], "#b7f6ef", rgba("#ffffff", .65), .025); }
    }
  }

  function drawNpc(actor, time) {
    const color = actor.color || "#c9a875", skin = actor.id === "spirit" ? "#dbfff0" : "#e2bc93";
    polygon([[-.43, -.27], [-.35, -.7], [0, -.8], [.35, -.7], [.44, -.24], [.35, .52], [-.36, .52]], rgba(color, .76), "#242b29", .075);
    polygon([[-.2, -.13], [0, -.27], [.2, -.13], [.26, .48], [-.24, .48]], rgba("#f1dfb9", .33), null);
    ellipse(0, -.47, .34, .35, skin, "#242b29", .065);
    if (actor.id === "elder") {
      polygon([[-.4, -.48], [-.32, -.82], [0, -.9], [.34, -.78], [.4, -.36], [.24, -.58], [-.24, -.57]], "#d8d1c4", "#62615c", .05);
      ctx.strokeStyle = "#cbb780"; ctx.lineWidth = .08; ctx.beginPath(); ctx.moveTo(.42, -.12); ctx.lineTo(.56, .7); ctx.stroke();
    } else if (actor.id === "trader") {
      polygon([[-.45, -.64], [0, -.95], [.44, -.64], [.36, -.5], [-.35, -.5]], "#8f6540", "#352b24", .06);
      polygon([[-.51, -.36], [-.28, -.3], [-.24, .28], [-.5, .19]], "#745239", "#352b24", .045);
      ellipse(.1, -.46, .035, .045, "#3a312b");
    } else if (actor.id === "spirit") {
      ctx.save(); ctx.rotate(time * .4); ctx.strokeStyle = rgba(color, .8); ctx.lineWidth = .06; ctx.beginPath(); ctx.ellipse(0, -.05, .66, .9, 0, .1, Math.PI * 1.6); ctx.stroke(); ctx.restore();
      ellipse(0, -.48, .32, .35, "#c9fff0", rgba("#ffffff", .8), .05);
    } else {
      polygon([[-.39, -.54], [-.26, -.88], [0, -.96], [.28, -.8], [.39, -.48], [.2, -.62], [-.22, -.6]], rgba("#46372f", .9), "#272b29", .045);
      ellipse(-.12, -.45, .035, .045, "#3d312d"); ellipse(.12, -.45, .035, .045, "#3d312d");
    }
    polygon([[-.3, .04], [-.12, .12], [.3, .01], [.34, .15], [-.22, .29]], "#5b4035", rgba("#eed5a2", .6), .035);
    ellipse(.23, .11, .05, .05, "#e4c17d", "#fff0c4", .02);
    ctx.strokeStyle = rgba("#fff0cc", .3); ctx.lineWidth = .035;
    ctx.beginPath(); ctx.moveTo(-.26, -.23); ctx.lineTo(-.31, .34); ctx.moveTo(.26, -.23); ctx.lineTo(.3, .35); ctx.stroke();
    const badge = {blacksmith:"⚒",apothecary:"⚗",alchemist:"⚗",scribe:"✦",trainer:"✪",toolmaker:"⚙",miner:"⚙",gardener:"❧"}[actor.id];
    if (badge && !actor.interactable) {
      const y=-1.43+.045*Math.sin(time*2);
      ellipse(0,y,.36,.36,"#142524",color,.046);
      ctx.fillStyle="#ffdf9f";ctx.font="bold .47px system-ui";ctx.textAlign="center";ctx.fillText(badge,0,y+.16);
    } else if (!badge && (actor.kind === "shop" || actor.kind === "board")) {
      ctx.fillStyle = "#f2d58e"; ctx.font = "bold .28px Georgia"; ctx.textAlign = "center"; ctx.fillText(actor.kind === "shop" ? "✦" : "?", 0, -1.08);
    }
  }

  function drawEnemy(actor, time) {
    const c = actor.color || "#bd866c", edge = "#25252a", kind = actor.kind;
    const isBoss = actor.boss;
    if (kind === "wisp") {
      ctx.save(); ctx.rotate(time * .7); ctx.strokeStyle = rgba(c, .68); ctx.lineWidth = .07; ctx.beginPath(); ctx.ellipse(0, 0, 1.1, .72, 0, .2, Math.PI * 1.88); ctx.stroke(); ctx.restore();
      ctx.save(); ctx.rotate(-time * .45); ctx.strokeStyle = rgba("#e8ffff", .5); ctx.lineWidth = .035; ctx.beginPath(); ctx.ellipse(0, 0, .83, 1.02, 0, .1, Math.PI * 1.5); ctx.stroke(); ctx.restore();
      const glow = ctx.createRadialGradient(-.12, -.2, .04, 0, 0, .85); glow.addColorStop(0, "#fff"); glow.addColorStop(.27, c); glow.addColorStop(1, rgba(c, 0)); ellipse(0, 0, .72, .72, glow);
      ellipse(-.16, -.05, .055, .07, "#faffde"); ellipse(.16, -.05, .055, .07, "#faffde");
      return;
    }
    if (kind === "drake") {
      polygon([[-.35, -.05], [-1.42, -.93 + Math.sin(time * 7) * .1], [-1.15, .16], [-.45, .3]], rgba(c, .58), edge, .08);
      polygon([[.35, -.05], [1.42, -.93 - Math.sin(time * 7) * .1], [1.15, .16], [.45, .3]], rgba(c, .58), edge, .08);
      polygon([[-.52, .18], [-.98, .83], [-.32, .53], [0, .65], [.33, .53], [.96, .8], [.5, .1]], rgba("#7d3e3c", .9), edge, .07);
      ellipse(0, .08, .7, .58, c, edge, .085); ellipse(0, -.52, .42, .42, rgba(c, .95), edge, .065);
      polygon([[-.29, -.72], [-.48, -1.02], [-.12, -.89]], "#e7c17a", edge, .035); polygon([[.29, -.72], [.48, -1.02], [.12, -.89]], "#e7c17a", edge, .035);
      polygon([[-.16, -.53], [0, -.44], [.16, -.53], [0, -.34]], "#f4dc9b", null);
      ellipse(-.17, -.62, .055, .06, "#ffed91"); ellipse(.17, -.62, .055, .06, "#ffed91");
      return;
    }
    if (kind === "fae" || actor.id === "harpy") {
      const wing = .88 + Math.sin(time * 12 + actor.x) * .12;
      polygon([[-.16, -.06], [-.58, -.68 * wing], [-1.08, -.46 * wing], [-.75, .14], [-.25, .3]], rgba(c, .7), rgba("#482e4b", .75), .055);
      polygon([[.16, -.06], [.58, -.68 * wing], [1.08, -.46 * wing], [.75, .14], [.25, .3]], rgba(c, .7), rgba("#482e4b", .75), .055);
      ctx.strokeStyle = rgba("#fff3da", .54); ctx.lineWidth = .035;
      for (const side of [-1, 1]) { ctx.beginPath(); ctx.moveTo(side * .2, 0); ctx.lineTo(side * .85, -.34 * wing); ctx.moveTo(side * .22, .08); ctx.lineTo(side * .77, .04); ctx.stroke(); }
      ellipse(0, .08, actor.id === "harpy" ? .4 : .3, .42, c, edge, .06); ellipse(0, -.43, .25, .27, "#ecd5c1", edge, .045);
      polygon([[-.1, -.65], [-.27, -.91], [-.17, -.52]], c, edge, .035); polygon([[.1, -.65], [.27, -.91], [.17, -.52]], c, edge, .035);
      ellipse(-.09, -.46, .035, .045, "#ffe88b"); ellipse(.09, -.46, .035, .045, "#ffe88b");
      return;
    }
    if (kind === "plant") {
      polygon([[-.48, .48], [-.3, -.25], [-.12, .18], [.04, -.42], [.2, .16], [.43, -.22], [.5, .5]], rgba("#4c7341", .95), edge, .06);
      ellipse(0, -.31, .48, .38, c, edge, .06);
      for (let i = 0; i < 5; i++) { const a = i * Math.PI * .4 - .8; polygon([[Math.cos(a) * .34, -.31 + Math.sin(a) * .23], [Math.cos(a + .18) * .66, -.31 + Math.sin(a + .18) * .48], [Math.cos(a - .18) * .6, -.31 + Math.sin(a - .18) * .4]], "#d4be72", edge, .025); }
      ellipse(-.15, -.36, .05, .06, "#f9ecaa"); ellipse(.15, -.36, .05, .06, "#f9ecaa");
      polygon([[-.18, -.13], [0, -.08], [.18, -.13], [0, .03]], "#40372c");
      return;
    }
    if (kind === "golem" || actor.id === "delveguard" || actor.id === "sentinel") {
      polygon([[-.72, -.32], [-.52, -.72], [-.19, -.69], [0, -.83], [.32, -.67], [.65, -.7], [.79, -.25], [.61, .43], [.23, .65], [-.33, .62], [-.67, .35]], c, edge, .09);
      polygon([[-.37, -.34], [-.24, -.53], [.25, -.53], [.4, -.26], [.31, .36], [-.32, .36]], rgba("#ddd2ae", .28), null);
      polygon([[-.48, -.2], [-.12, -.02], [-.27, .39]], rgba("#202b30", .55), null);
      polygon([[.45, -.16], [.18, .08], [.38, .42]], rgba("#202b30", .5), null);
      for (const x of [-.43, .43]) { ellipse(x, -.03, .13, .16, rgba("#172126", .55)); ellipse(x * .98, -.07, .06, .075, isBoss ? "#a8f1ef" : "#ffd982"); }
      if (isBoss || actor.id === "delveguard") {
        for (let i = 0; i < 3; i++) polygon([[-.55 + i * .55, -.6], [-.35 + i * .55, -1.02], [-.17 + i * .55, -.58]], "#9ee5e0", "#defcf0", .035);
      }
      return;
    }
    if (kind === "skeleton") {
      polygon([[-.42, -.06], [-.55, -.36], [-.3, -.47], [0, -.37], [.3, -.47], [.55, -.35], [.4, -.04], [.29, .48], [-.28, .48]], "#77736b", edge, .07);
      ellipse(0, -.52, .42, .38, "#d8d3c1", edge, .065);
      ellipse(-.16, -.55, .075, .09, "#292e30"); ellipse(.16, -.55, .075, .09, "#292e30");
      polygon([[-.16, -.31], [0, -.26], [.16, -.31], [0, -.19]], "#494541", null);
      ctx.strokeStyle = "#e7e0ca"; ctx.lineWidth = .085;
      for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-.25, -.12 + i * .15); ctx.quadraticCurveTo(0, -.27 + i * .15, .25, -.12 + i * .15); ctx.stroke(); }
      ctx.beginPath(); ctx.moveTo(0, -.12); ctx.lineTo(0, .46); ctx.stroke();
      return;
    }
    if (kind === "goblin") {
      polygon([[-.28, -.45], [-.76, -.83], [-.58, -.2]], c, edge, .06); polygon([[.28, -.45], [.76, -.83], [.58, -.2]], c, edge, .06);
      polygon([[-.45, -.15], [-.37, -.59], [0, -.75], [.38, -.56], [.47, -.11], [.31, .52], [-.32, .52]], c, edge, .08);
      ellipse(0, -.47, .38, .32, rgba("#c9d989", .8), edge, .045);
      ellipse(-.14, -.49, .055, .065, "#fff092"); ellipse(.14, -.49, .055, .065, "#fff092");
      polygon([[-.12, -.27], [0, -.37], [.12, -.27], [0, -.16]], "#eee5bc", edge, .025);
      polygon([[-.28, -.15], [0, -.02], [.28, -.15], [.2, .24], [0, .39], [-.2, .24]], rgba("#493e31", .8), edge, .035);
      return;
    }
    if (kind === "wizard" || isBoss) {
      const bossId = actor.id;
      polygon([[-.62, -.25], [-.5, -.63], [-.22, -.77], [0, -.58], [.27, -.76], [.53, -.59], [.66, -.15], [.53, .64], [0, .8], [-.58, .62]], bossId === "oracle" ? "#9e8042" : bossId === "mordrak" ? "#4c315e" : bossId === "knight" ? "#4d4c62" : bossId === "gale" ? "#5c8294" : "#45535d", edge, .09);
      polygon([[-.31, -.29], [0, -.46], [.31, -.29], [.4, .52], [0, .7], [-.4, .52]], rgba(c, .82), rgba("#f4e3b1", .35), .045);
      ellipse(0, -.54, .39, .37, bossId === "oracle" ? "#e6cf9b" : "#292635", edge, .06);
      if (bossId === "knight") {
        polygon([[-.48, -.54], [-.62, -.96], [-.16, -.76], [0, -.84], [.16, -.76], [.62, -.96], [.48, -.54]], "#55536b", "#d1bd8b", .05);
        polygon([[-.22, -.59], [0, -.73], [.22, -.59], [0, -.39]], "#b4a376", edge, .035);
      } else if (bossId === "oracle") {
        polygon([[-.53, -.65], [-.39, -.96], [-.2, -.72], [0, -1.12], [.2, -.72], [.39, -.96], [.53, -.65]], "#e3c76d", "#fff1b0", .04);
        ellipse(0, -.53, .1, .12, "#d7fff0");
      } else if (bossId === "mordrak") {
        polygon([[-.37, -.61], [-.66, -1.14], [-.12, -.85], [0, -.96], [.12, -.85], [.66, -1.14], [.37, -.61]], "#34253f", "#b480d8", .05);
        ellipse(0, -.5, .34, .34, "#2d2434", "#a76cce", .055);
        ellipse(-.13, -.53, .055, .06, "#ff7692"); ellipse(.13, -.53, .055, .06, "#ff7692");
      } else if (bossId === "gale") {
        polygon([[-.35, -.58], [-.9, -1.04], [-.66, -.35], [-.22, -.2]], rgba("#bdefff", .78), edge, .05);
        polygon([[.35, -.58], [.9, -1.04], [.66, -.35], [.22, -.2]], rgba("#bdefff", .78), edge, .05);
        polygon([[-.3, -.67], [0, -1.02], [.3, -.67], [.22, -.45], [-.22, -.45]], "#bceafa", edge, .04);
      } else if (bossId === "delveguard") {
        polygon([[-.52, -.55], [-.27, -1.03], [0, -.73], [.27, -1.03], [.52, -.55]], "#87d2ce", "#ddffed", .045);
      } else {
        polygon([[-.48, -.55], [-.35, -1.14], [0, -.83], [.35, -1.14], [.48, -.55]], "#514267", edge, .045);
      }
      ellipse(-.14, -.52, .055, .068, "#fff095"); ellipse(.14, -.52, .055, .068, "#fff095");
      if (bossId !== "knight" && bossId !== "oracle" && bossId !== "mordrak") {
        ctx.save(); ctx.rotate(time * .65); ctx.strokeStyle = rgba(c, .55); ctx.lineWidth = .055; ctx.beginPath(); ctx.ellipse(0, .05, 1.12, .82, 0, .2, Math.PI * 1.78); ctx.stroke(); ctx.restore();
      }
      return;
    }
    // Fallback humanoid still carries a clear hood, torso, gloves and glowing eyes.
    polygon([[-.48, -.26], [-.4, -.65], [0, -.79], [.4, -.65], [.48, -.18], [.37, .56], [-.39, .56]], c, edge, .07);
    ellipse(0, -.5, .35, .34, rgba(c, .78), edge, .055);
    ellipse(-.12, -.52, .05, .06, "#ffec87"); ellipse(.12, -.52, .05, .06, "#ffec87");
  }

  function drawHeroWeapon(actor, time) {
    const job = actor.job || "warrior", yaw = actor.yaw || 0;
    const progress = actor.attack > 0 ? Math.max(0, Math.min(1, 1 - actor.attack / .3)) : 0;
    const swing = actor.attack > 0 ? -.85 * Math.sin(progress * Math.PI) : 0;
    ctx.save(); ctx.rotate(Math.PI - yaw + swing);
    if (job === "mage") {
      ctx.strokeStyle = "#754d37"; ctx.lineWidth = .15; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(.45, .28); ctx.lineTo(.68, -1.12); ctx.stroke();
      ctx.strokeStyle = "#d5b379"; ctx.lineWidth = .065; ctx.beginPath(); ctx.moveTo(.44, .3); ctx.lineTo(.67, -1.1); ctx.stroke();
      ctx.save(); ctx.shadowColor = "#c6b2ff"; ctx.shadowBlur = .35; ellipse(.67, -1.2, .2, .2, "#e4d7ff", "#fff", .045); ellipse(.67, -1.2, .075, .075, "#8c6cff"); ctx.restore();
      ctx.strokeStyle = "#d5b379"; ctx.lineWidth = .07; ctx.beginPath(); ctx.moveTo(.49, -.46); ctx.lineTo(.85, -.4); ctx.stroke();
    } else if (job === "ranger") {
      ctx.strokeStyle = "#744d33"; ctx.lineWidth = .11; ctx.beginPath(); ctx.moveTo(.63, -.9); ctx.quadraticCurveTo(1.12, -.38, .63, .16); ctx.stroke();
      ctx.strokeStyle = "#ddcea9"; ctx.lineWidth = .035; ctx.beginPath(); ctx.moveTo(.63, -.9); ctx.lineTo(.63, .16); ctx.stroke();
      ctx.strokeStyle = "#f2da9a"; ctx.lineWidth = .035; ctx.beginPath(); ctx.moveTo(.66, -.34); ctx.lineTo(1.02, -.34); ctx.stroke();
      polygon([[1.05, -.34], [.89, -.43], [.9, -.25]], "#f7e5b4", null);
    } else if (job === "shadow") {
      for (const side of [-1, 1]) {
        ctx.strokeStyle = "#8e7199"; ctx.lineWidth = .09; ctx.beginPath(); ctx.moveTo(side * .45, .12); ctx.lineTo(side * .62, -.61); ctx.stroke();
        ctx.strokeStyle = "#f3dbd7"; ctx.lineWidth = .045; ctx.beginPath(); ctx.moveTo(side * .62, -.61); ctx.lineTo(side * .69, -.82); ctx.stroke();
        ctx.strokeStyle = "#d78bb4"; ctx.lineWidth = .08; ctx.beginPath(); ctx.moveTo(side * .34, .12); ctx.lineTo(side * .56, .16); ctx.stroke();
      }
    } else {
      ctx.strokeStyle = "#815331"; ctx.lineWidth = .17; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(.47, .25); ctx.lineTo(.57, -.84); ctx.stroke();
      ctx.strokeStyle = job === "spellknight" ? "#b9ffff" : "#f7edca"; ctx.lineWidth = job === "spellknight" ? .105 : .085; ctx.beginPath(); ctx.moveTo(.47, .15); ctx.lineTo(.57, -.87); ctx.stroke();
      ctx.strokeStyle = job === "spellknight" ? "#52d8e4" : "#e6bb73"; ctx.lineWidth = .12; ctx.beginPath(); ctx.moveTo(.29, -.03); ctx.lineTo(.75, .02); ctx.stroke();
      ctx.fillStyle = job === "spellknight" ? "#a1ffff" : "#f3d187"; ctx.beginPath(); ctx.arc(.57, -.91, .1, 0, Math.PI * 2); ctx.fill();
      if (job === "warrior") { polygon([[.17, -.17], [.33, -.27], [.58, -.2], [.82, -.04], [.62, .2], [.34, .11]], "#8e6748", "#e0c995", .045); }
    }
    ctx.restore();
  }

  function drawPerson(actor, time) {
    const { x, z, color = "#d0b388", boss = false } = actor;
    const enemy = actor.role === "enemy", npc = actor.role === "npc", player = actor.role === "player";
    // Keep the full-body silhouette legible on a phone as well as on desktop.
    const size = boss ? 1.28 : player ? .98 : npc ? .84 : actor.kind === "golem" ? 1.02 : .86;
    const bob = Math.sin(time * (actor.speed ? 8 : 2.5) + x * 2) * (actor.speed ? .035 : .014);
    ctx.save(); ctx.translate(x, z + bob); ctx.scale(size, size);
    ellipse(.08, .3, .84, .39, "rgba(8,14,13,.32)");
    if (boss) { ellipse(0, .03, 1.38, .98, rgba(color, .12), rgba(color, .52), .055); }
    if (player && actor.empowered) ellipse(0, .15, 1.08, .82, rgba(color, .13), rgba(color, .78), .08);
    if (player && actor.defeated) {
      ctx.save(); ctx.rotate(-Math.PI * .42); ctx.scale(1, .72); drawHero(actor, time); ctx.restore();
    } else if (player) drawHero(actor, time);
    else if (npc) drawNpc(actor, time);
    else drawEnemy(actor, time);
    ctx.strokeStyle = rgba("#fff5d9", player || npc ? .24 : boss ? .38 : .2);
    ctx.lineWidth = boss ? .055 : .035;
    ctx.beginPath(); ctx.ellipse(-.04, -.12, boss ? .68 : .47, boss ? .72 : .55, -.12, Math.PI * 1.08, Math.PI * 1.82); ctx.stroke();
    if (enemy && actor.frozen > 0) {
      ctx.save(); ctx.rotate(-time * 1.3); ctx.strokeStyle = "rgba(145,232,255,.85)"; ctx.lineWidth = .08; ctx.setLineDash([.2, .1]); ctx.beginPath(); ctx.ellipse(0, .04, 1.03, .81, 0, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]); ctx.restore();
    }
    if (enemy && actor.stunned > 0) {
      for (let i = 0; i < 3; i++) ellipse(Math.sin(time * 8 + i * 2.1) * .45, -1.35 + i * .09, .075, .075, "#ffe299");
    }
    if (enemy && actor.markedUntil > time) {
      polygon([[0, .34], [.22, .56], [0, .82], [-.22, .56]], "#db90fa", "#f9d9ff", .05);
    }
    if (player && !actor.defeated) drawHeroWeapon(actor, time);
    if (actor.interactable) {
      ctx.fillStyle = "#f1d48e"; ctx.strokeStyle = "#3a3022"; ctx.lineWidth = .04; ctx.font = "bold .44px Georgia"; ctx.textAlign = "center"; ctx.fillText("!", 0, -1.42);
    }
    if (enemy && boss) {
      ctx.fillStyle = "rgba(11,16,20,.8)"; ctx.fillRect(-.62, -1.68, 1.24, .12);
      ctx.fillStyle = "#e87976"; ctx.fillRect(-.59, -1.655, 1.18 * Math.max(0, actor.hp / actor.maxHp), .07);
      ctx.fillStyle = "rgba(255,240,202,.8)"; ctx.fillRect(-.59, -1.655, .02, .07);
    }
    if (enemy && actor.hitFlash > 0) { ctx.globalCompositeOperation = "screen"; ellipse(0, -.1, .8, .86, rgba("#ffffff", Math.min(.5, actor.hitFlash * 2.3))); }
    ctx.restore();
  }

  function drawFieldObject(sprite, time) {
    const { model, color, complete, defending, active } = sprite;
    if (defending) {
      ctx.setLineDash([.45, .26]);
      ellipse(0, 0, 8, 8, rgba(color, .075), rgba(color, .82), .105);
      ctx.setLineDash([]);
    }
    if (model === "tracks") {
      ctx.rotate(.48);
      for (const side of [-1, 1]) {
        ctx.beginPath(); ctx.moveTo(side * .68, -1.56);
        ctx.bezierCurveTo(side * .84, -.81, side * .57, .48, side * .7, 1.56);
        ctx.strokeStyle = "#433b28"; ctx.lineWidth = .17; ctx.stroke();
        ctx.strokeStyle = "#c9b285"; ctx.lineWidth = .055; ctx.stroke();
      }
      for (let i = 0; i < 5; i++) {
        const side = i % 2 ? 1 : -1, z = -.98 + i * .48;
        ellipse(side * .21, z, .092, .16, "#66523a", "#d2b888", .025);
        ellipse(side * .21, z - .15, .13, .12, "#66523a");
      }
    } else if (model === "satchel") {
      ctx.rotate(-.31);
      ellipse(0, .38, .78, .24, "rgba(11,15,13,.53)");
      ctx.beginPath(); ctx.roundRect(-.66, -.56, 1.32, 1.04, .19);
      ctx.fillStyle = "#815735"; ctx.fill(); ctx.strokeStyle = "#412b22"; ctx.lineWidth = .1; ctx.stroke();
      polygon([[-.61, -.55], [.61, -.55], [.52, -.16], [0, .05], [-.52, -.16]], "#b9854f", "#68442c", .07);
      ctx.fillStyle = "#4a3526"; ctx.fillRect(-.1, -.22, .2, .57);
      ctx.fillStyle = "#e6bd75"; ctx.fillRect(-.15, .05, .3, .18);
      ctx.strokeStyle = "#cba175"; ctx.lineWidth = .1;
      ctx.beginPath(); ctx.arc(0, -.53, .23, Math.PI, Math.PI * 2); ctx.stroke();
    } else if (model === "beacon") {
      ellipse(.16, .4, .88, .26, "rgba(9,15,17,.56)");
      ellipse(0, .24, .64, .32, "#67777a", "#293c43", .09);
      polygon([[-.27, .26], [-.22, -.61], [.22, -.61], [.27, .26]], "#859b9d", "#3b565b", .09);
      ellipse(0, -.74, .48, .20, "#58666a", "#c2d3ce", .095);
      ellipse(0, -.75, .31, .12, "#2c393e");
      if (complete || defending) {
        const flicker = Math.sin(time * 14) * .06;
        ellipse(0, -.99, .62, .56, rgba(color, .21));
        polygon([[-.26, -.72], [-.27, -1.06], [flicker, -1.52], [.24, -1.13], [.27, -.79], [.08, -.68]], color, "#e9ffff", .045);
        ellipse(0, -.85, .11, .18, "#efffff");
      }
    } else if (model === "seal") {
      ellipse(.16, .37, .91, .31, "rgba(14,9,17,.56)");
      polygon([[-.8, -.3], [-.49, -.65], [.48, -.65], [.8, -.31], [.72, .41], [-.72, .41]], "#544559", "#ad97ad", .08);
      ellipse(0, -.11, .47, .33, "#2e253d", complete ? "#887888" : color, .09);
      ctx.strokeStyle = complete ? "#988997" : "#f3bcff"; ctx.lineWidth = .075;
      ctx.beginPath(); ctx.moveTo(-.33, .06); ctx.lineTo(-.09, -.05); ctx.lineTo(-.01, .08);
      ctx.lineTo(.11, -.24); ctx.lineTo(.33, -.15); ctx.stroke();
      if (!complete) ellipse(0, -.08, .65, .43, rgba(color, active ? .20 : .10));
    }
  }

  function drawMarker(sprite, time) {
    const { x, z, kind, color = "#e8cf89" } = sprite;
    ctx.save(); ctx.translate(x, z);
    const pulse = 1 + Math.sin(time * 3.1 + x) * .07;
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
    } else if (kind === "crystal") {
      ctx.shadowColor = color; ctx.shadowBlur = .8; ellipse(0, .13, .72 * pulse, .23, rgba(color, .22), rgba(color, .55), .05);
      polygon([[0, -.8], [.38, -.03], [.13, .58], [-.34, .18]], "#8ce1de", "#defcf0", .055);
      polygon([[0, -.8], [.38, -.03], [0, .08]], "#e7fff3", rgba("#ffffff", .6), .035);
    } else if(kind==="friend"){
      ellipse(0,.38,.58,.17,"#10241f66");
      ctx.translate(0,Math.sin(time*4+x)*.07);
      if(sprite.ally){
        polygon([[-.56,.35],[0,-.82],[.56,.35]],color,"#352b28",.06);
        ellipse(0,-.57,.33,.37,"#bf966c","#453a32",.05);
      }else{
        for(const k of [-1,1])ellipse(.39*k,-.32,.15+.05*(sprite.index%3),.3*pulse,color,"#293c40",.06);
        ellipse(0,-.06,.48,.41,color,"#293c40",.06);
        ellipse(0,.08,.25,.17,"#fff7d6");
      }
      for(const k of [-1,1])ellipse(.16*k,sprite.ally?-.56:-.13,.046,.075,"#16252c");
    } else if(kind==="pin"){
      ellipse(0,0,.85*pulse,.45,"#732e2255",color,.12);
      ellipse(0,-.65,.18,.18,color);
    } else if(kind==="vault"){
      ellipse(0,-.4,1,1.3,"#3d334c","#d6ab86",.15);
      ellipse(0,-.33,.65,.97,"#151526",color,.08);
      for(let i=-1;i<=1;i++)ellipse(i*.48,-1.17+i*i*.2,.085*pulse,.12,color);
    } else if(kind==="home"){
      polygon([[-.6,.4],[-.6,-.44],[0,-1],[.6,-.44],[.6,.4]],"#705141",color,.07);ellipse(0,-.16,.18,.26,color);
    } else if(kind==="guild"){
      ellipse(0,.44,.75,.22,"#18262288");
      polygon([[-.09,.46],[-.09,-1.52],[.09,-1.52],[.09,.46]],"#876448","#ffda82",.04);
      polygon([[0,-1.45],[1.35,-1.45],[1.1,-1],[1.35,-.58],[0,-.58]],"#752b46",color,.08);
      ellipse(.55,-1,.2,.22,color);
    } else if(kind==="resource"){
      ellipse(0,.32,.88,.29,"#13281c77");
      for(const side of [-1,1,0]){
        ctx.save();ctx.rotate(side*.64);
        if(sprite.plants)ellipse(0,-.24,.23,.62* pulse,"#438358",color,.05);
        else polygon([[-.28,.25],[-.24,-.49],[0,-.89*pulse],[.28,-.36],[.22,.25]],color,"#443b45",.06);
        ellipse(-.09,-.39,.065,.19,"#fff9");
        ctx.restore();
      }
    } else if (kind === "alchemy-lab") {
      ellipse(.1, .4, .96, .3, "rgba(10,18,18,.55)");
      polygon([[-.8,.2],[-.62,-.18],[.62,-.18],[.8,.2],[.52,.48],[-.5,.48]], "#443e3a", "#9c8d72", .08);
      ellipse(0,-.02,.6,.28,"#172b2b",color,.08);
      ctx.shadowColor=color; ctx.shadowBlur=.5;
      polygon([[-.23,-.09],[-.3,-.42],[-.13,-.62],[.13,-.62],[.3,-.42],[.23,-.09]],"#73bfb1","#d5ffe4",.05);
      ellipse(0,-.6,.16,.075,"#e4f6c2",color,.04);
    } else if (kind === "fieldwork") {
      drawFieldObject(sprite, time);
    } else if (kind === "rune" || kind === "enchant") {
      if(kind==="enchant")ellipse(0,.49,1.1*pulse,.42,"#714e8599",color,.08);
      polygon([[-.48, .48], [-.53, -.61], [-.29, -1], [.28, -1.06], [.52, -.68], [.47, .48]], "#536870", "#a9bcba", .08);
      ctx.strokeStyle = color; ctx.lineWidth = .09; ctx.beginPath();
      ctx.moveTo(-.25, .16); ctx.lineTo(0, -.7); ctx.lineTo(.28, .16); ctx.moveTo(-.15, -.28); ctx.lineTo(.16, -.28); ctx.stroke();
    } else if (kind === "altar") {
      ellipse(.08, .35, .79, .26, "rgba(16,12,11,.45)");
      polygon([[-.51, .34], [-.37, -.59], [.37, -.59], [.51, .34]], "#988264", "#4f493d", .08);
      ellipse(0, -.59, .63, .25, "#b5a17b", "#e1cda5", .08);
      ellipse(0, -.59, .34, .14, "#4d4030", color, .05);
    } else if (kind === "inscription") {
      polygon([[-.66, -.46], [.66, -.46], [.54, .49], [-.52, .49]], "#8a7c84", "#d7b8d4", .07);
      ctx.strokeStyle = color; ctx.lineWidth = .045; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(-.26, -.18 + i * .18); ctx.lineTo(.24, -.18 + i * .18); ctx.stroke(); }
    } else if (kind === "chest") {
      ctx.shadowColor = "#efca74"; ctx.shadowBlur = .4;
      ctx.fillStyle = "#634532"; ctx.strokeStyle = "#dbb664"; ctx.lineWidth = .075; ctx.beginPath(); ctx.roundRect(-.52, -.3, 1.04, .7, .12); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#d9b665"; ctx.fillRect(-.48, -.32, .96, .17); ctx.fillStyle = "#3c342a"; ctx.fillRect(-.06, -.1, .12, .28);
    } else if (kind === "pickup") {
      ctx.shadowColor = color; ctx.shadowBlur = .42;
      if (sprite.item === "herb") {
        ctx.strokeStyle = color; ctx.lineWidth = .09; ctx.beginPath(); ctx.moveTo(0, .25); ctx.quadraticCurveTo(-.24, -.14, -.04, -.4); ctx.moveTo(0, .25); ctx.quadraticCurveTo(.25, -.2, .11, -.43); ctx.stroke();
      } else if (sprite.item === "shard") {
        polygon([[-.36, .21], [-.24, -.12], [0, -.67], [.25, -.29], [.32, .13], [.08, .28]], color, "#d8fbff", .05);
        polygon([[0, -.67], [.07, -.11], [-.36, .21], [-.24, -.12]], "#baf3ff");
      } else if (sprite.item === "ore") {
        polygon([[-.53, .18], [-.44, -.24], [-.09, -.38], [.3, -.28], [.5, .05], [.23, .34]], "#514e5e", "#aa9da9", .06);
        for (let i = 0; i < 4; i++) ellipse(-.33 + i * .2, -.08 + Math.sin(i * 2) * .12, .085, .05, "#f4a989");
      } else {
        for (let i = 0; i < 4; i++) {
          const angle = time * 2 + i * Math.PI * .5;
          ellipse(Math.cos(angle) * .43, Math.sin(angle) * .29, .075, .075, color, "#ffeef9", .025);
        }
        ellipse(0, 0, .16, .16, rgba(color, .65));
      }
    }
    ctx.restore();
  }

  function drawEffect(effect) {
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
    } else if (effect.kind === "enemyTelegraph") {
      const dx = effect.targetX - effect.x, dz = effect.targetZ - effect.z;
      const { style, range, radius, halfAngle, yaw } = effect;
      ctx.strokeStyle = rgba("#ff8978", .62 + progress * .35);
      ctx.fillStyle = rgba("#ee574e", .1 + progress * .24);
      ctx.lineWidth = .095;
      if (style === "bolt") {
        ctx.setLineDash([.22, .16]);
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(dx, dz); ctx.stroke(); ctx.setLineDash([]);
        ctx.beginPath(); ctx.arc(dx, dz, radius, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      } else if (halfAngle) {
        ctx.rotate(Math.PI / 2 - yaw);
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, range, -halfAngle, halfAngle); ctx.closePath(); ctx.fill(); ctx.stroke();
      } else {
        ctx.beginPath(); ctx.arc(0, 0, range, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.arc(0, 0, range * progress, 0, Math.PI * 2);
        ctx.strokeStyle = rgba("#ffd4ad", .4);
        ctx.stroke();
      }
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
    } else if (effect.kind === "healing") {
      ctx.shadowColor = effect.color; ctx.shadowBlur = .32;
      ctx.beginPath(); ctx.ellipse(0, .05, .45 + progress * .72, .28 + progress * .47, 0, 0, Math.PI * 2); ctx.strokeStyle = rgba(effect.color, fade * .86); ctx.lineWidth = .09; ctx.stroke();
      for (let i = 0; i < 4; i++) { const a = timeForEffect(effect) + i * Math.PI / 2; const px = Math.cos(a) * .63, pz = Math.sin(a) * .44 - progress * .34; ctx.fillStyle = rgba("#eaffd8", fade); ctx.font = "bold .25px Georgia"; ctx.textAlign = "center"; ctx.fillText("+", px, pz); }
    } else if (effect.kind === "blink") {
      ctx.rotate(progress * 3); ctx.strokeStyle = rgba(effect.color, fade * .9); ctx.lineWidth = .09;
      for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.ellipse(0, 0, .34 + i * .19, .16 + i * .13, i * Math.PI / 3, .1, Math.PI * 1.8); ctx.stroke(); }
      for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + progress * 4; ellipse(Math.cos(a) * .65, Math.sin(a) * .45, .055, .055, rgba("#f1ddff", fade)); }
    } else if (effect.kind === "lightning") {
      ctx.shadowColor = effect.color; ctx.shadowBlur = .28;
      for (let branch = 0; branch < 4; branch++) {
        const angle = branch * Math.PI / 2 + (effect.seed || 0);
        ctx.save(); ctx.rotate(angle); ctx.beginPath(); ctx.moveTo(0, -.1); ctx.lineTo(-.1, -.34); ctx.lineTo(.08, -.51); ctx.lineTo(-.04, -.72); ctx.strokeStyle = rgba("#fff5b3", fade); ctx.lineWidth = .12; ctx.lineCap = "round"; ctx.stroke();
        ctx.beginPath(); ctx.moveTo(-.08, -.45); ctx.lineTo(-.29, -.57); ctx.lineTo(-.36, -.75); ctx.strokeStyle = rgba(effect.color, fade * .9); ctx.lineWidth = .065; ctx.stroke(); ctx.restore();
      }
      ctx.beginPath(); ctx.ellipse(0, 0, .35 + progress * .45, .24 + progress * .3, 0, 0, Math.PI * 2); ctx.strokeStyle = rgba(effect.color, fade * .7); ctx.lineWidth = .07; ctx.stroke();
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
    const boundX = Math.max(1,width / 2 - 32), boundY = Math.max(1,height / 2 - 42);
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
    resize(); frame++;
    const width = canvas.clientWidth, height = canvas.clientHeight;
    const scale = Math.min(width / 38, height / 28) * Math.max(.78, Math.min(5.8, scene.zoom || 1));
    const cameraTarget = scene.camera?.target || [0, 0, 0], focusX = cameraTarget[0] || 0, focusZ = cameraTarget[2] || 0;
    const { zone, drawables = [], sprites = [], effects = [], timeOfDay = .5, weather = "clear" } = scene;
    const sky = zone?.sky || ["#8eaaa1", "#d8c59b"];
    const skyGradient = ctx.createLinearGradient(0, 0, 0, height); skyGradient.addColorStop(0, sky[0]); skyGradient.addColorStop(1, sky[1]);
    ctx.fillStyle = skyGradient; ctx.fillRect(0, 0, width, height);

    ctx.save(); ctx.translate(width / 2, height / 2); ctx.scale(scale, scale); ctx.translate(-focusX, -focusZ);
    for (const band of scene.terrainBands || [{ zone, offset: 0 }]) {
      ctx.fillStyle = makePattern(band.zone || { id: "default", ground: ["#516f4c", "#74915b"], fog: "#9ebcb1" });
      ctx.fillRect(-56, band.offset - 48, 112, 48 * 2);
    }
    const ordered = [...drawables].filter((item) => item.mesh.type !== "terrain").sort((a, b) => a.position[2] - b.position[2]);
    for (const item of ordered.filter((item) => item.mesh.type === "path")) drawStatic(item, scale, scene.elapsed || frame * .016);
    for (const sentry of sprites.filter(sprite => sprite.role === "sentry")) {
      ctx.save(); ctx.translate(sentry.x, sentry.z); ctx.rotate(Math.PI / 2 - sentry.yaw);
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, sentry.range, -sentry.angle, sentry.angle); ctx.closePath();
      ctx.fillStyle = rgba("#e99952", .13 + scene.exposure * .21); ctx.fill();
      ctx.strokeStyle = "#dba36e"; ctx.lineWidth = .065; ctx.setLineDash([.2, .17]); ctx.stroke();
      ctx.restore();
    }
    const clock = scene.elapsed || frame * .016;
    const layers = [
      ...ordered.filter((item) => item.mesh.type !== "path").map((item) => ({ z: item.position[2], order: 0, type: "static", item })),
      ...(scene.objective ? [{ z: scene.objective.z, order: 1, type: "objective", item: scene.objective }] : []),
      ...sprites.filter(item=>Math.abs(item.x-focusX)<width/(2*scale)+9&&Math.abs(item.z-focusZ)<height/(2*scale)+9).map((item) => ({ z: item.z, order: 2, type: "sprite", item })),
    ].sort((a, b) => a.z - b.z || a.order - b.order);
    for (const layer of layers) {
      if (layer.type === "static") drawStatic(layer.item, scale, clock);
      else if (layer.type === "objective") drawObjectiveMarker(layer.item, clock);
      else {
        const sprite = layer.item;
        if (sprite.role === "player" || sprite.role === "npc" || sprite.role === "enemy") drawPerson(sprite, clock);
        else if (sprite.role === "sentry") drawPerson({ ...sprite, role: "enemy", kind: "skeleton", color: "#c4947b" }, clock);
        else if (sprite.role === "marker" || sprite.role === "pickup" || sprite.role === "chest") drawMarker({ ...sprite, item: sprite.kind, kind: sprite.role === "pickup" ? "pickup" : sprite.role === "chest" ? "chest" : sprite.kind }, clock);
      }
    }
    for (const effect of effects) drawEffect(effect);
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
    draw: drawStatic,
    render,
    setQuality(next) { quality = next; resize(); },
    dispose() { patterns.clear(); },
  };
}
