/* =========================
   Intro Cinematic
========================= */
window.addEventListener("load", () => {
  const overlay = document.getElementById("intro-overlay");

  // Wait for 5s (5000ms) before fading out
  setTimeout(() => {
    overlay.style.opacity = 0;

    overlay.addEventListener("transitionend", () => {
      overlay.style.display = "none";
    });
  }, 4000); // increased duration
});

/* =========================
   Disable Copy, Cut, Paste
========================= */
["copy", "cut", "paste"].forEach((evt) => {
  document.addEventListener(evt, (e) => e.preventDefault());
});

/* =========================
   Navigation
========================= */
const navLinks = document.querySelectorAll(".nav-link");
const sections = document.querySelectorAll(".section");

navLinks.forEach((link) => {
  link.addEventListener("click", (e) => {
    e.preventDefault();
    const target = link.getAttribute("href").substring(1);

    navLinks.forEach((l) => l.classList.remove("active"));
    link.classList.add("active");

    sections.forEach((sec) => sec.classList.remove("active"));
    document.getElementById(target).classList.add("active");
  });
});

/* =========================
   Dust Sphere Canvas (responsive)
========================= */
const canvas = document.getElementById("dustCanvas");
const ctx = canvas.getContext("2d");

let dpr = Math.max(1, window.devicePixelRatio || 1);
let w = canvas.offsetWidth || window.innerWidth;
let h = canvas.offsetHeight || window.innerHeight;

// Responsive counts and sizes (initialized by resizeCanvas)
let particleCount;
let sphereRadius;
let particles = [];
let starCount;
let stars = [];

let mouse = { x: w / 2, y: h / 2 };
let lastFrameTime = 0;

// Resize handling and DPR scaling
function resizeCanvas() {
  dpr = Math.max(1, window.devicePixelRatio || 1);
  const cssW = canvas.offsetWidth || window.innerWidth;
  const cssH = canvas.offsetHeight || window.innerHeight;

  // Set actual pixel size for crisp rendering while keeping CSS size
  canvas.width = Math.round(cssW * dpr);
  canvas.height = Math.round(cssH * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  w = cssW;
  h = cssH;

  // Determine particle/star counts based on area to keep performance stable
  const area = Math.max(1, w * h);
  particleCount = Math.max(400, Math.min(15000, Math.floor(area / 120)));
  starCount = Math.max(80, Math.floor(area / 2000));
  sphereRadius = Math.max(80, Math.min(330, Math.floor(Math.min(w, h) / 3)));

  initParticles();
  initStars();
}

// (re)initialize particles and stars
function initParticles() {
  particles = [];
  for (let i = 0; i < particleCount; i++) {
    const pos = randomSphereVector(sphereRadius);
    const vx = (Math.random() - 0.5) * 1.2;
    const vy = (Math.random() - 0.5) * 1.2;
    const vz = (Math.random() - 0.5) * 1.2;
    particles.push({ ...pos, vx, vy, vz });
  }
}

function initStars() {
  stars = [];
  for (let i = 0; i < starCount; i++) {
    stars.push({
      x: Math.random() * w,
      y: Math.random() * h,
      baseAlpha: Math.random() * 0.5 + 0.3,
      flicker: Math.random() * 0.02,
      alpha: 0,
    });
  }
}

window.addEventListener("resize", resizeCanvas);
window.addEventListener("orientationchange", resizeCanvas);

// initial setup
resizeCanvas();

// Random point on sphere
function randomSphereVector(radius) {
  const theta = Math.random() * 2 * Math.PI;
  const phi = Math.acos(Math.random() * 2 - 1);
  return {
    x: radius * Math.sin(phi) * Math.cos(theta),
    y: radius * Math.sin(phi) * Math.sin(theta),
    z: radius * Math.cos(phi),
  };
}

// Initialize particles
for (let i = 0; i < particleCount; i++) {
  const pos = randomSphereVector(sphereRadius);
  const vx = (Math.random() - 0.5) * 1.2;
  const vy = (Math.random() - 0.5) * 1.2;
  const vz = (Math.random() - 0.5) * 1.2;
  particles.push({ ...pos, vx, vy, vz });
}

// Stars are initialized dynamically in resizeCanvas()/initStars()

// Mouse & touch tracking
window.addEventListener("mousemove", (e) => {
  const rect = canvas.getBoundingClientRect();
  mouse.x = e.clientX - rect.left;
  mouse.y = e.clientY - rect.top;
});
window.addEventListener(
  "touchmove",
  (e) => {
    const rect = canvas.getBoundingClientRect();
    const t = e.touches[0];
    if (t) {
      mouse.x = t.clientX - rect.left;
      mouse.y = t.clientY - rect.top;
    }
  },
  { passive: true }
);

// Sphere rotation
function rotateSphere(p, angleX, angleY) {
  const cosX = Math.cos(angleX),
    sinX = Math.sin(angleX);
  const cosY = Math.cos(angleY),
    sinY = Math.sin(angleY);

  let y = p.y * cosX - p.z * sinX;
  let z = p.y * sinX + p.z * cosX;
  let x = p.x * cosY + z * sinY;
  z = -p.x * sinY + z * cosY;

  return { x, y, z };
}

function animate(now) {
  requestAnimationFrame(animate);

  // Throttle FPS for mobile/slow devices
  const targetFPS =
    window.innerWidth < 480 ? 30 : window.innerWidth < 900 ? 45 : 60;
  const frameInterval = 1000 / targetFPS;
  if (now - lastFrameTime < frameInterval) return;
  lastFrameTime = now - ((now - lastFrameTime) % frameInterval);

  ctx.clearRect(0, 0, w, h);

  // Frame clip adjusted to canvas coordinates
  const frameEl = document.querySelector(".frame");
  const frameRect = frameEl ? frameEl.getBoundingClientRect() : null;
  const canvasRect = canvas.getBoundingClientRect();
  if (frameRect) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(
      frameRect.left - canvasRect.left,
      frameRect.top - canvasRect.top,
      frameRect.width,
      frameRect.height
    );
    ctx.clip();
  } else {
    ctx.save();
  }

  const centerX = frameRect
    ? frameRect.left - canvasRect.left + frameRect.width / 2
    : w / 2;
  const centerY = frameRect
    ? frameRect.top - canvasRect.top + frameRect.height / 2
    : h / 2;
  const angleX = ((mouse.y - centerY) / centerY) * 0.005;
  const angleY = ((mouse.x - centerX) / centerX) * 0.005;

  // Draw stars
  for (let s of stars) {
    s.alpha =
      s.baseAlpha + Math.sin(Date.now() * 0.002 + s.x + s.y) * s.flicker;
    s.alpha = Math.min(Math.max(s.alpha, 0), 1);

    const panX = (mouse.x - w / 2) * 0.02;
    const panY = (mouse.y - h / 2) * 0.02;
    const finalX = s.x + panX;
    const finalY = s.y + panY;

    const dx = mouse.x - finalX;
    const dy = mouse.y - finalY;
    const dist = Math.sqrt(dx * dx + dy * dy);
    const depthFactor = Math.max(0, 1 - dist / 1000);
    const alpha = Math.min(1, s.alpha + 0.3 * depthFactor);

    ctx.fillStyle = `rgba(250,249,246,${alpha})`;
    ctx.beginPath();
    ctx.arc(finalX, finalY, 1, 0, Math.PI * 2);
    ctx.fill();
  }

  // Draw sphere particles
  for (let p of particles) {
    const distToOrigin = Math.sqrt(p.x * p.x + p.y * p.y + p.z * p.z);
    const factor = (sphereRadius - distToOrigin) * 0.0015;
    p.vx += (p.x / (distToOrigin || 1)) * factor;
    p.vy += (p.y / (distToOrigin || 1)) * factor;
    p.vz += (p.z / (distToOrigin || 1)) * factor;

    p.vx += (Math.random() - 0.5) * 0.01;
    p.vy += (Math.random() - 0.5) * 0.01;
    p.vz += (Math.random() - 0.5) * 0.01;

    const screenX = p.x + centerX;
    const screenY = p.y + centerY;
    const dx = mouse.x - screenX;
    const dy = mouse.y - screenY;
    const dist = Math.sqrt(dx * dx + dy * dy);
    const maxAttract = Math.max(30, Math.min(80, Math.min(w, h) / 10));
    if (dist < maxAttract) {
      p.vx += dx * 0.0003;
      p.vy += dy * 0.0003;
    }

    p.x += p.vx;
    p.y += p.vy;
    p.z += p.vz;

    const rotated = rotateSphere(p, angleX, angleY);
    const perspective = 400 / (400 + rotated.z);
    const finalX = rotated.x * perspective + centerX;
    const finalY = rotated.y * perspective + centerY;

    const size = 0.01 + 0.2 * perspective;
    ctx.fillStyle = `rgba(250,249,246,${Math.min(1, perspective + 0.2)})`;
    ctx.beginPath();
    ctx.arc(finalX, finalY, size, 0, Math.PI * 2);
    ctx.fill();

    p.vx *= 0.985;
    p.vy *= 0.985;
    p.vz *= 0.985;
  }

  ctx.restore();
}

// Start the loop
requestAnimationFrame(animate);

/* =========================
   Quotes Popup
========================= */
const quotes = [
  "Life is the art of drawing without an eraser.",
  "Chaos is the law of nature; order is the dream of man.",
  "Even the mundane carries the weight of infinity.",
  "We are but dust floating through the void of existence.",
  "All things pass; yet we cling to illusions of permanence.",
  "The universe is indifferent, yet we seek meaning.",
  "Amid chaos, beauty quietly persists.",
  "Life is a balance between despair and wonder.",
  "Time swallows everything, even our wildest ambitions.",
  "Stillness is the only resistance to the world’s madness.",
];

const quoteDiv = document.getElementById("quotePopup");

function showRandomQuote() {
  const quote = quotes[Math.floor(Math.random() * quotes.length)];
  quoteDiv.textContent = quote;

  quoteDiv.style.transition = "opacity 1s";
  quoteDiv.style.opacity = 1;

  setTimeout(() => {
    quoteDiv.style.transition = "opacity 2s";
    quoteDiv.style.opacity = 0;
  }, 4000);

  setTimeout(showRandomQuote, 7000 + Math.random() * 3000);
}

setTimeout(showRandomQuote, 2000);

/* =========================
   Contact Form Modal
========================= */
const form = document.querySelector(".contact-form");
const modal = document.getElementById("modal");
const container = document.querySelector(".frame-container");

form.addEventListener("submit", (e) => {
  e.preventDefault();
  container.classList.add("blur");
  modal.classList.add("show");

  setTimeout(() => {
    modal.classList.remove("show");
    container.classList.remove("blur");
    form.reset();
  }, 3000);
});

/* =========================
   CV Modal
========================= */
const cvBtn = document.getElementById("downloadCvBtn");
const cvModal = document.getElementById("cvModal");

cvBtn.addEventListener("click", (e) => {
  container.classList.add("blur");
  cvModal.classList.add("show");

  setTimeout(() => {
    cvModal.classList.remove("show");
    container.classList.remove("blur");
  }, 3000);
});
