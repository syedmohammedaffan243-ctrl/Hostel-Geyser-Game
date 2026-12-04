const knob = document.getElementById("knob");
const arena = document.getElementById("arena");

const heatFill = document.getElementById("heatFill");
const speedFill = document.getElementById("speedFill");
const clingFill = document.getElementById("clingFill");

const heatText = document.getElementById("heatText");
const speedText = document.getElementById("speed");
const clingText = document.getElementById("clingText");
const timeEl = document.getElementById("time");

const message = document.getElementById("message");
const startBtn = document.getElementById("start");

let running = false;
let heat = 0;
let cling = 0;
let seconds = 30;

let lastX = null;
let lastY = null;
let lastDir = 0;
let lastMove = 0;
let reversals = [];
let angle = 0;
let timer;

const lines = [
  ["Don't leave me!", "The knob is emotionally attached."],
  ["One more shake, please!", "It needs your attention."],
  ["I miss you already!", "Clinginess level: hostel roommate."],
  ["Don't touch another knob!", "Possessive mode activated."],
  ["Are we heating or breaking up?", "This geyser needs attention."],
  ["You shook me. Take responsibility!", "The knob wants commitment."]
];

function update() {
  heatText.textContent = Math.round(heat) + "%";
  heatFill.style.width = heat + "%";

  clingText.textContent = Math.round(cling) + "%";
  clingFill.style.width = cling + "%";

  speedText.textContent = reversals.length + " / sec";
  speedFill.style.width =
    Math.min(100, reversals.length * 14) + "%";

  timeEl.textContent = seconds + "s";

  knob.style.transform = `rotate(${angle}deg)`;
}

function say(title, subtitle) {
  message.innerHTML =
    `<span>${title}</span><small>${subtitle}</small>`;
}

function endGame(win) {
  running = false;
  clearInterval(timer);
  startBtn.disabled = false;

  if (win) {
    heat = 100;
    update();
    say("WE'RE HOT! DON'T LEAVE!", "🏆 YOU WIN!");
  } else {
    say("You can't leave me!", "Time's up! Try again.");
  }
}

function startGame() {
  if (running) return;

  heat = 0;
  cling = 0;
  seconds = 30;
  angle = 0;
  lastX = null;
  lastY = null;
  lastDir = 0;
  reversals = [];

  running = true;
  startBtn.disabled = true;

  say("Come closer...", "Shake your mouse left and right!");

  update();

  timer = setInterval(() => {
    seconds--;
    cling = Math.min(100, cling + 1.7);
    update();

    if (seconds <= 0) {
      endGame(false);
    }
  }, 1000);
}

function resetGame() {
  running = false;
  clearInterval(timer);

  heat = 0;
  cling = 0;
  seconds = 30;
  angle = 0;
  reversals = [];
  lastX = null;
  lastY = null;
  lastDir = 0;

  startBtn.disabled = false;

  update();
  say("Don't leave me!", "Press START and shake the mouse.");
}

function moveMouse(e) {
  if (!running) return;

  const now = performance.now();
  const x = e.clientX;
  const y = e.clientY;

  if (lastX !== null) {
    const dx = x - lastX;
    const dy = y - lastY;
    const distance = Math.hypot(dx, dy);

    if (distance > 5 && now - lastMove > 12) {
      const direction =
        Math.abs(dx) > Math.abs(dy)
          ? Math.sign(dx)
          : Math.sign(dy);

      if (
        lastDir !== 0 &&
        direction !== lastDir &&
        now - lastMove < 450
      ) {
        reversals.push(now);
      }

      if (direction !== 0) lastDir = direction;

      lastMove = now;

      reversals = reversals.filter(
        t => now - t < 1000
      );

      const power = Math.min(1.8, distance / 65);

      angle += Math.sign(dx || dy) *
        Math.min(38, distance * 0.45);

      heat = Math.min(
        100,
        heat +
        Math.max(0, reversals.length - 1) * 0.19 +
        power * 0.08
      );

      cling = Math.min(100, cling + 0.45 + power * 0.25);

      update();

      if (reversals.length >= 3 && Math.random() < 0.1) {
        const random = lines[
          Math.floor(Math.random() * lines.length)
        ];

        say(random[0], random[1]);
      }

      if (heat >= 100) {
        endGame(true);
      }
    }
  }

  lastX = x;
  lastY = y;
}

startBtn.addEventListener("click", startGame);

document.getElementById("reset")
  .addEventListener("click", resetGame);

window.addEventListener("pointermove", moveMouse);

window.addEventListener("pointerup", () => {
  lastX = null;
  lastY = null;
});

update();