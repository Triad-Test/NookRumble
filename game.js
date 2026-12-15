"use strict";

const canvas = document.querySelector("#game");
const context = canvas.getContext("2d");
const arena = { width: 1600, height: 1100 };
const radius = 27;
const step = 1 / 60;
const player = { x: 550, y: 550, angle: 0, vx: 0, vy: 0, color: "#53d4b0" };
const opponent = { x: 850, y: 550, angle: Math.PI / 2, vx: 0, vy: 0, color: "#f28a69" };
const waypoints = [
  { x: 1200, y: 280 },
  { x: 1200, y: 820 },
  { x: 400, y: 820 },
  { x: 400, y: 280 }
];
let waypoint = 0;

const pointers = new Map();
const keys = new Set();
const keyControls = {
  ArrowUp: "forward", w: "forward",
  ArrowDown: "reverse", s: "reverse",
  ArrowLeft: "left", a: "left",
  ArrowRight: "right", d: "right"
};
const buttons = document.querySelectorAll("[data-control]");

function pressed(control) {
  return keys.has(control) || [...pointers.values()].includes(control);
}

function updateButtons() {
  buttons.forEach(button => button.classList.toggle("active", pressed(button.dataset.control)));
}

buttons.forEach(button => {
  button.addEventListener("pointerdown", event => {
    event.preventDefault();
    button.setPointerCapture(event.pointerId);
    pointers.set(event.pointerId, button.dataset.control);
    updateButtons();
  });
  function release(event) {
    pointers.delete(event.pointerId);
    updateButtons();
  }
  button.addEventListener("pointerup", release);
  button.addEventListener("pointercancel", release);
  button.addEventListener("lostpointercapture", release);
});

const heldKeys = new Set();
function updateKeys() {
  keys.clear();
  heldKeys.forEach(key => keys.add(keyControls[key]));
  updateButtons();
}
window.addEventListener("keydown", event => {
  const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
  if (keyControls[key]) {
    event.preventDefault();
    heldKeys.add(key);
    updateKeys();
  }
});
window.addEventListener("keyup", event => {
  const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
  if (keyControls[key]) {
    event.preventDefault();
    heldKeys.delete(key);
    updateKeys();
  }
});
window.addEventListener("blur", () => {
  pointers.clear();
  heldKeys.clear();
  updateKeys();
});

function drive(car, throttle, steering, dt) {
  const forwardX = Math.cos(car.angle);
  const forwardY = Math.sin(car.angle);
  const speed = car.vx * forwardX + car.vy * forwardY;
  car.angle += steering * Math.min(Math.abs(speed) / 80, 1) * Math.sign(speed) * 2.5 * dt;
  const x = Math.cos(car.angle);
  const y = Math.sin(car.angle);
  car.vx += x * throttle * 250 * dt;
  car.vy += y * throttle * 250 * dt;

  const forwardSpeed = car.vx * x + car.vy * y;
  const sidewaysSpeed = -car.vx * y + car.vy * x;
  const drag = Math.max(0, 1 - 0.9 * dt);
  const grip = Math.max(0, 1 - 5 * dt);
  car.vx = (forwardSpeed * x * drag - sidewaysSpeed * y * grip);
  car.vy = (forwardSpeed * y * drag + sidewaysSpeed * x * grip);
  car.x += car.vx * dt;
  car.y += car.vy * dt;
}

function collideWalls(car) {
  if (car.x < radius || car.x > arena.width - radius) {
    car.x = Math.max(radius, Math.min(arena.width - radius, car.x));
    car.vx *= -0.5;
  }
  if (car.y < radius || car.y > arena.height - radius) {
    car.y = Math.max(radius, Math.min(arena.height - radius, car.y));
    car.vy *= -0.5;
  }
}

function collideCars(a, b) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const distance = Math.hypot(dx, dy);
  if (distance >= radius * 2) return;

  const nx = distance ? dx / distance : 1;
  const ny = distance ? dy / distance : 0;
  const overlap = (radius * 2 - distance) / 2;
  a.x -= nx * overlap;
  a.y -= ny * overlap;
  b.x += nx * overlap;
  b.y += ny * overlap;

  const closingSpeed = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
  if (closingSpeed < 0) {
    const impulse = -closingSpeed * 0.75;
    a.vx -= impulse * nx;
    a.vy -= impulse * ny;
    b.vx += impulse * nx;
    b.vy += impulse * ny;
  }
}

function update(dt) {
  const throttle = Number(pressed("forward")) - Number(pressed("reverse"));
  const steering = Number(pressed("right")) - Number(pressed("left"));
  drive(player, throttle, steering, dt);

  let target = waypoints[waypoint];
  if (Math.hypot(target.x - opponent.x, target.y - opponent.y) < 100) {
    waypoint = (waypoint + 1) % waypoints.length;
    target = waypoints[waypoint];
  }
  const desired = Math.atan2(target.y - opponent.y, target.x - opponent.x);
  const difference = Math.atan2(Math.sin(desired - opponent.angle), Math.cos(desired - opponent.angle));
  drive(opponent, 0.55, Math.max(-1, Math.min(1, difference * 2)), dt);

  collideCars(player, opponent);
  collideWalls(player);
  collideWalls(opponent);
}

function drawCar(car) {
  context.save();
  context.translate(car.x, car.y);
  context.rotate(car.angle);
  context.fillStyle = "rgba(0, 0, 0, 0.25)";
  context.fillRect(-24, -14, 52, 32);
  context.fillStyle = "#26363b";
  context.fillRect(-17, -19, 12, 38);
  context.fillRect(10, -19, 12, 38);
  context.fillStyle = car.color;
  context.beginPath();
  context.roundRect(-26, -16, 52, 32, 8);
  context.fill();
  context.fillStyle = "#29414a";
  context.fillRect(-4, -12, 12, 24);
  context.fillStyle = "#fff2c0";
  context.fillRect(21, -11, 4, 7);
  context.fillRect(21, 4, 4, 7);
  context.restore();
}

function render() {
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  const pixelRatio = window.devicePixelRatio || 1;
  const pixelWidth = Math.round(width * pixelRatio);
  const pixelHeight = Math.round(height * pixelRatio);
  if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
    canvas.width = pixelWidth;
    canvas.height = pixelHeight;
  }
  context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  context.fillStyle = "#17232b";
  context.fillRect(0, 0, width, height);
  const scale = Math.max(0.45, Math.min(1.3, width / 650));
  context.translate(width / 2, height / 2);
  context.scale(scale, scale);
  context.translate(-player.x, -player.y);

  context.fillStyle = "#58786a";
  context.fillRect(0, 0, arena.width, arena.height);
  context.strokeStyle = "rgba(255, 255, 255, 0.08)";
  context.lineWidth = 2;
  context.beginPath();
  for (let x = 100; x < arena.width; x += 100) {
    context.moveTo(x, 0);
    context.lineTo(x, arena.height);
  }
  for (let y = 100; y < arena.height; y += 100) {
    context.moveTo(0, y);
    context.lineTo(arena.width, y);
  }
  context.stroke();
  context.strokeStyle = "#dfd5ae";
  context.lineWidth = 12;
  context.strokeRect(0, 0, arena.width, arena.height);
  drawCar(opponent);
  drawCar(player);
}

let lastTime = 0;
let accumulator = 0;
function frame(time) {
  if (lastTime) accumulator += Math.min((time - lastTime) / 1000, 0.1);
  lastTime = time;
  while (accumulator >= step) {
    update(step);
    accumulator -= step;
  }
  render();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
