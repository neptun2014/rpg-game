export function usesTouchLayout(device = navigator) {
  const ua = device.userAgent || "";
  if (device.userAgentData?.mobile === true || device.userAgentData?.platform === "Android") return true;
  if (/iPhone|iPad|iPod|Android.*Mobile|Windows Phone|IEMobile|Opera Mini/i.test(ua)) return true;
  // iPadOS can advertise a desktop Mac identity.
  return device.platform === "MacIntel" && device.maxTouchPoints > 1;
}

export function stickVector(originX, originY, x, y, radius) {
  const dx = (x - originX) / radius, dz = (y - originY) / radius;
  const distance = Math.hypot(dx, dz);
  if (distance < .15) return { x: 0, z: 0, sprint: false };
  const strength = Math.min(1, (distance - .15) / .85);
  return { x: dx / distance * strength, z: dz / distance * strength, sprint: strength >= .88 };
}

export function bindPhoneControls(root, { canPlay, onAction }) {
  const stick = root.querySelector("#touch-stick");
  const thumb = stick.querySelector("span");
  const held = new Map();
  let joystick = null;
  let move = { x: 0, z: 0, sprint: false };

  function readStick(event) {
    move = stickVector(joystick.x, joystick.y, event.clientX, event.clientY, joystick.radius);
    thumb.style.transform = `translate(${move.x * joystick.radius}px, ${move.z * joystick.radius}px)`;
  }

  function releaseStick() {
    joystick = null;
    move = { x: 0, z: 0, sprint: false };
    thumb.style.transform = "";
  }

  stick.addEventListener("pointerdown", event => {
    if (joystick || !canPlay() || event.button !== 0) return;
    const rect = stick.getBoundingClientRect();
    const radius = Math.max(12, Math.min(rect.width, rect.height) * .32);
    joystick = { id: event.pointerId, x: rect.left + rect.width / 2, y: rect.top + rect.height / 2, radius };
    stick.setPointerCapture(event.pointerId);
    readStick(event);
    event.preventDefault();
  });
  stick.addEventListener("pointermove", event => {
    if (joystick?.id === event.pointerId) readStick(event);
  });
  for (const type of ["pointerup", "pointercancel", "lostpointercapture"]) {
    stick.addEventListener(type, event => {
      if (joystick?.id === event.pointerId) releaseStick();
    });
  }

  const buttons = [...root.querySelectorAll("[data-touch-action]")];
  for (const button of buttons) {
    const action = button.dataset.touchAction;
    button.addEventListener("pointerdown", event => {
      if (!canPlay() || held.has(action) || event.button !== 0) return;
      held.set(action, event.pointerId);
      button.setPointerCapture(event.pointerId);
      button.classList.add("held");
      event.preventDefault();
      onAction(action);
    });
    for (const type of ["pointerup", "pointercancel", "lostpointercapture"]) {
      button.addEventListener(type, event => {
        if (held.get(action) !== event.pointerId) return;
        held.delete(action);
        button.classList.remove("held");
      });
    }
    button.addEventListener("click", event => {
      if (event.detail === 0 && canPlay()) onAction(action);
    });
  }

  return {
    get move() { return move; },
    get attacking() { return held.has("attack"); },
    get blocking() { return held.has("block"); },
    reset() {
      if (joystick && stick.hasPointerCapture(joystick.id)) stick.releasePointerCapture(joystick.id);
      releaseStick();
      for (const button of buttons) {
        const id = held.get(button.dataset.touchAction);
        if (id !== undefined && button.hasPointerCapture(id)) button.releasePointerCapture(id);
        button.classList.remove("held");
      }
      held.clear();
    },
  };
}
