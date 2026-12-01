let moonImage;
let stars = [];
let scene = "title";

let archiveImages = [];
let currentPage = 0;

let shipX = 480;
let shipY = 100;

let velocityX = 0;
let velocityY = 0;

let gravity = 0.035;
let fuel = 100;
let landingStatus = "flying";

let imagesLoaded = false;
let loadError = "";
let attempts = 0;               // Integer-valued Number
let paused = false;              // Boolean
let isThrusting = false;
let resultMessage = "";          // String
let touchdownSpeed = 0;          // Decimal-valued Number
let soundEnabled = true;
const padWidth = 150;
let padLeft = 480 - padWidth / 2;
let padRight = 480 + padWidth / 2;
let padTime = 0;
const padTravel = 60;             // Gentle movement: 60 pixels either side.
const padPeriod = 10;             // One complete left/right cycle in 10 seconds.
const padY = 500;
const groundY = 505;
const legWidth = 23;
const legHeight = 25;
const safeVerticalSpeed = 1.2;
const safeHorizontalSpeed = 0.7;
// Ready-made sound files keep the sound code simple.
let music;
let engineSound;
let pageSound;
let successSound;
let crashSound;
let sounds = [];

let pageTitles = [
  "THE MOON WE DREAMED",
  "THE ECLIPSE",
  "THE MOON",
  "SATURN",
  "THE SOLAR ECLIPSE",
  "ONE SMALL STEP"
];

let pageDescriptions = [
  "Before we reached the Moon,\nwe imagined it.",
  "The mysterious dance of the\nMoon and the Sun.",
  "For centuries, we imagined\nwhat the Moon might look like.",
  "A distant planet surrounded\nby beautiful rings.",
  "When the Moon passes\nbetween Earth and the Sun.",
  "In 1969, imagination\nbecame reality."
];

// SETUP AND IMAGE LOADING

async function setup() {
  createCanvas(960, 595);
  textFont("Georgia");

  // p5.js 2.x supports awaiting loadImage in async setup.
  createInterface();
  loadSounds();
  const filenames = ["moon_dream.jpg", "eclipse.jpg", "moon_engraving.jpg",
    "saturn.jpg", "solar_eclipse.jpg", "apollo.jpg"];
  try {
    // Load the six pictures one at a time.
    for (let name of filenames) {
      let picture = await loadImage("assets/" + name);
      archiveImages.push(picture);
    }
    moonImage = archiveImages[0];
  } catch (error) {
    loadError = "An illustration could not load. Check the six files in assets/.";
    console.error(error);
    return;
  }

  // Create 100 animated stars
  for (let i = 0; i < 100; i++) {
    stars.push({
      x: random(40, 920),
      y: random(40, 550),
      size: random(1, 3),
      phase: random(TWO_PI)
    });
  }

  imagesLoaded = true;
}

// MAIN DRAW FUNCTION

function draw() {
  background(233, 220, 193);

  // Dark night sky
  noStroke();
  fill(21, 27, 28);
  rect(25, 25, 910, 545);

  // Draw animated stars
  drawStars();

  if (!imagesLoaded) {
    fill(246, 232, 201);
    textSize(22);
    text(loadError || "Loading illustrations...", 75, 200, 800, 100);
    return;
  }

  // Display current scene
  if (scene === "title") {
  drawTitle();
} else if (scene === "archive") {
  drawArchive();
} else if (scene === "landing") {
  drawLanding();
}
}

// ANIMATED STARS

function drawStars() {
  noStroke();

  for (let star of stars) {
    let starAlpha = 155 + 90 *
      sin(frameCount * 0.025 + star.phase);

    fill(245, 230, 195, starAlpha);
    circle(star.x, star.y, star.size);
  }
}

// TITLE SCREEN

function drawTitle() {
  fill(246, 232, 201);
  textStyle(BOLD);
  textSize(66);

  text("ONE", 75, 200);
  text("SMALL", 75, 277);
  text("STEP", 75, 354);

  textStyle(NORMAL);

  // Floating animation
  let floating = sin(frameCount * 0.01) * 35;

  // Mouse hover effect
  let hovering =
    mouseX > 610 && mouseX < 861 &&
    mouseY > 85 + floating && mouseY < 453 + floating;

  if (hovering) {
    drawIllustration(
      moonImage, 600, 75 + floating, 271, 388
    );
  } else {
    drawIllustration(
      moonImage, 610, 85 + floating, 251, 368
    );
  }

  // Open book button
  fill(246, 232, 190);
  rect(75, 435, 250, 48);

  fill(21, 27, 28);
  textSize(17);
  text("OPEN THE BOOK", 91, 465);
}

// ARCHIVE BOOK

function drawArchive() {
  noStroke();

  // Vintage page background
  fill(233, 220, 193);
  rect(50, 50, 860, 490);

  // Display current illustration
  drawIllustration(
    archiveImages[currentPage],
    80, 75, 285, 418
  );

  // Page title
  fill(21, 27, 28);
  textStyle(NORMAL);
  textSize(29);
  text(pageTitles[currentPage], 400, 145);

  // Page description
  textSize(18);
  text(pageDescriptions[currentPage], 400, 215);

  // Page number
  textSize(14);
  text(
    "PAGE " + (currentPage + 1) +
    " OF " + archiveImages.length,
    400, 300
  );

  // Previous button
  fill(21, 27, 28);
  rect(400, 350, 110, 45);

  fill(233, 220, 193);
  textSize(16);
  text("PREVIOUS", 412, 378);

  // Next button
  fill(21, 27, 28);
  rect(530, 350, 110, 45);

  fill(233, 220, 193);
  text(currentPage === archiveImages.length - 1 ? "LAND →" : "NEXT", 547, 378);

  // Back button
  fill(21, 27, 28);
  rect(400, 420, 240, 45);

  fill(233, 220, 193);
  text("BACK TO TITLE", 420, 449);
}

// DISPLAY IMAGES WITHOUT STRETCHING

function drawIllustration(img, x, y, w, h) {
  if (!img) {
    return;
  }

  let scaleFactor = min(
    w / img.width,
    h / img.height
  );

  let newWidth = img.width * scaleFactor;
  let newHeight = img.height * scaleFactor;

  let newX = x + (w - newWidth) / 2;
  let newY = y + (h - newHeight) / 2;

  image(img, newX, newY, newWidth, newHeight);
}

// MOUSE AND KEYBOARD INTERACTIONS

function mousePressed() {
  if (!imagesLoaded) return;
  startAudio();
  if (scene === "title") {
    if (inside(75, 435, 250, 48)) {
      scene = "archive";
      currentPage = 0;
      playEffect("page");
    }
  } else if (scene === "archive") {
    if (inside(400, 350, 110, 45)) {
      if (currentPage > 0) { currentPage--; playEffect("page"); }
    } else if (inside(530, 350, 110, 45)) {
      nextPage();
    } else if (inside(400, 420, 240, 45)) {
      returnToTitle();
    }
  } else if (scene === "landing") {
    if (landingStatus !== "flying") {
      if (inside(310, 325, 160, 44)) resetLanding();
      else if (inside(490, 325, 160, 44)) returnToTitle();
    } else if (paused && inside(390, 325, 180, 44)) {
      togglePause();
    }
  }
}

function inside(x, y, w, h) {
  return mouseX >= x && mouseX <= x + w && mouseY >= y && mouseY <= y + h;
}

function nextPage() {
  playEffect("page");
  if (currentPage < archiveImages.length - 1) currentPage++;
  else resetLanding();
}

function keyPressed(event) {
  // Do not hijack Enter/Space on the accessible HTML buttons and link.
  if (event && /BUTTON|A|INPUT/.test(event.target.tagName)) return;
  if (!imagesLoaded) return;
  startAudio();
  if (key === "m" || key === "M") toggleSound();
  else if (key === "Escape") returnToTitle();
  else if (scene === "title" && key === "Enter") {
    scene = "archive"; currentPage = 0; playEffect("page");
  } else if (scene === "archive") {
    if (key === "ArrowRight" || key === "Enter") nextPage();
    else if (key === "ArrowLeft" && currentPage > 0) { currentPage--; playEffect("page"); }
  } else if (scene === "landing") {
    if (key === "r" || key === "R") resetLanding();
    else if (key === "p" || key === "P") togglePause();
  }
  if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Enter", " "].includes(key)) return false;
}

// LANDING GAME

function resetLanding() {
  scene = "landing";
  shipX = 480;
  shipY = 100;
  padTime = 0;
  padLeft = 480 - padWidth / 2;
  padRight = 480 + padWidth / 2;
  velocityX = 0;
  velocityY = 0;
  fuel = 100;
  landingStatus = "flying";
  resultMessage = "";
  touchdownSpeed = 0;
  isThrusting = false;
  paused = false;
  attempts++;
  startAudio();
  setEngineSound(false);
}

function returnToTitle() {
  scene = "title";
  currentPage = 0;
  paused = false;
  startAudio();
  isThrusting = false;
  setEngineSound(false);
}

function togglePause() {
  if (scene !== "landing" || landingStatus !== "flying") return;
  paused = !paused;
  updateSoundLevel();
  if (paused) { isThrusting = false; setEngineSound(false); }
}

function drawLanding() {
  moveShip();
  noStroke();
  fill(125, 123, 115);
  rect(25, groundY, 910, 65);
  // A few fixed craters give the surface texture without visual jitter.
  fill(100, 100, 94);
  for (let x = 90; x < 920; x += 135) ellipse(x, 539 + 8 * sin(x), 53, 12);
  fill(180, 220, 165);
  rect(padLeft, padY, padRight - padLeft, 6);

  push();
  translate(shipX, shipY);
  fill(landingStatus === "crashed" ? color(175, 110, 90) : color(233, 220, 193));
  stroke(100, 100, 100);
  strokeWeight(2);
  triangle(0, -25, -15, 15, 15, 15);
  fill(110, 160, 185);
  circle(0, 0, 12);
  stroke(233, 220, 193);
  line(-12, 10, -legWidth, legHeight);
  line(12, 10, legWidth, legHeight);
  if (isThrusting && !paused && landingStatus === "flying") {
    noStroke();
    fill(255, 170, 80);
    triangle(-7, 16, 7, 16, 0, 35 + 8 * sin(frameCount * 0.9));
  }
  pop();

  noStroke();
  fill(246, 232, 201);
  textSize(16);
  text("FUEL: " + floor(fuel) + "%", 65, 65);
  fill(abs(velocityY) <= safeVerticalSpeed ? color(180, 220, 165) : color(242, 169, 129));
  text("DESCENT: " + velocityY.toFixed(2) + " / MAX 1.20", 65, 92);
  fill(abs(velocityX) <= safeHorizontalSpeed ? color(180, 220, 165) : color(242, 169, 129));
  text("DRIFT: " + abs(velocityX).toFixed(2) + " / MAX 0.70", 65, 119);
  fill(246, 232, 201);
  textAlign(RIGHT);
  text("ATTEMPT " + attempts, 895, 65);
  textAlign(LEFT);
  if (fuel === 0 && landingStatus === "flying") text("OUT OF FUEL — COASTING", 65, 146);
  if (landingStatus !== "flying") drawResult();
  else if (paused) drawPauseScreen();

  // Quiet instructions, visible only during the landing game.
  push();
  noStroke();
  fill(21, 27, 28, 160);
  textStyle(NORMAL);
  textAlign(CENTER, CENTER);
  textSize(11);
  text("← → steer   ·   ↑ thrust / brake   ·   ↓ descend   ·   R retry   ·   P pause", 480, 583);
  pop();
}

function moveShip() {
  // Nothing moves after a landing/crash or while paused.
  if (landingStatus !== "flying" || paused) {
    isThrusting = false;
    setEngineSound(false);
    return;
  }

  // dt is about 1 at 60 fps; it keeps movement similar on other computers.
  let dt = constrain(deltaTime / 16.667, 0, 2);
  movePad(dt);
  velocityY += gravity * dt;
  isThrusting = false;

  if (fuel > 0) {
    if (keyIsDown(LEFT_ARROW)) {
      velocityX -= 0.04 * dt;
      fuel -= 0.04 * dt;
    }
    if (keyIsDown(RIGHT_ARROW)) {
      velocityX += 0.04 * dt;
      fuel -= 0.04 * dt;
    }
    if (keyIsDown(UP_ARROW) && fuel > 0) {
      velocityY -= 0.09 * dt;
      fuel -= 0.15 * dt;
      isThrusting = true;
    }
  }
  if (keyIsDown(DOWN_ARROW)) velocityY += 0.03 * dt;
  fuel = max(0, fuel);

  shipX += velocityX * dt;
  shipY += velocityY * dt;
  velocityX *= pow(0.99, dt);

  if (shipX < 55 || shipX > 905) {
    shipX = constrain(shipX, 55, 905);
    velocityX = 0;
  }
  if (shipY < 55) {
    shipY = 55;
    velocityY = max(0, velocityY);
  }

  checkLanding();
  setEngineSound(isThrusting);
}

function movePad(dt) {
  padTime += dt / 60;
  let offset = padTravel * sin(TWO_PI * padTime / padPeriod);
  padLeft = 480 - padWidth / 2 + offset;
  padRight = padLeft + padWidth;
}

function checkLanding() {
  // The same padLeft/padRight values draw the pad and check the landing.
  let onPad = shipX - legWidth >= padLeft && shipX + legWidth <= padRight;
  let touchesPad = shipX + legWidth >= padLeft && shipX - legWidth <= padRight;
  let surface = groundY;
  if (touchesPad) surface = padY;
  if (shipY + legHeight < surface) return;

  shipY = surface - legHeight;
  touchdownSpeed = abs(velocityY);
  if (onPad) {
    if (touchdownSpeed <= safeVerticalSpeed && abs(velocityX) <= safeHorizontalSpeed) {
      landingStatus = "landed";
      resultMessage = "A gentle landing. Imagination became reality.";
      playEffect("success");
    } else {
      landingStatus = "crashed";
      resultMessage = "Too fast. Use short upward thrusts and reduce sideways drift.";
      playEffect("crash");
    }
  } else {
    landingStatus = "crashed";
    resultMessage = "Missed the pad. Keep both landing feet inside the green zone.";
    playEffect("crash");
  }
  velocityX = 0;
  velocityY = 0;
  isThrusting = false;
}

function drawResult() {
  fill(21, 27, 28, 238);
  rect(190, 170, 580, 225);
  stroke(233, 220, 193, 130);
  noFill();
  rect(198, 178, 564, 209);
  noStroke();
  fill(246, 232, 201);
  textAlign(CENTER);
  textSize(32);
  text(landingStatus === "landed" ? "ONE SMALL STEP." : "TRY ANOTHER APPROACH.", 480, 222);
  textSize(16);
  text(resultMessage, 225, 246, 510, 55);
  drawButton("TRY AGAIN", 310, 325, 160, 44);
  drawButton("BACK TO TITLE", 490, 325, 160, 44);
  textAlign(LEFT);
}

function drawPauseScreen() {
  fill(21, 27, 28, 235);
  rect(270, 205, 420, 190);
  fill(246, 232, 201);
  textAlign(CENTER);
  textSize(30);
  text("MISSION PAUSED", 480, 255);
  textSize(16);
  text("Your ship is waiting for you.", 480, 290);
  drawButton("RESUME", 390, 325, 180, 44);
  textAlign(LEFT);
}

function drawButton(label, x, y, w, h) {
  noStroke();
  fill(inside(x, y, w, h) ? color(255, 244, 215) : color(233, 220, 193));
  rect(x, y, w, h);
  fill(21, 27, 28);
  textAlign(CENTER, CENTER);
  textSize(15);
  text(label, x + w / 2, y + h / 2);
  textAlign(LEFT, BASELINE);
}

// Only one external photo-archive link below the canvas.
function createInterface() {
  const bar = createDiv();
  bar.id("mission-controls");
  bar.style("max-width", "960px");
  bar.style("padding", "14px 0");
  const link = createA("https://pdimagearchive.org", "Photos: pdimagearchive.org", "_blank");
  link.parent(bar);
  link.attribute("rel", "noopener noreferrer");
  window.addEventListener("blur", () => {
    if (scene === "landing" && landingStatus === "flying" && !paused) togglePause();
    setEngineSound(false);
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden && scene === "landing" && landingStatus === "flying" && !paused) togglePause();
    updateSoundLevel();
  });
}

// SOUND: ordinary audio files, rather than building synthesizers in JavaScript.
function loadSounds() {
  music = new Audio("assets/music.wav");
  engineSound = new Audio("assets/engine.wav");
  pageSound = new Audio("assets/page.wav");
  successSound = new Audio("assets/success.wav");
  crashSound = new Audio("assets/crash.wav");
  sounds = [music, engineSound, pageSound, successSound, crashSound];
  music.loop = true;
  engineSound.loop = true;
  music.volume = 0.3;
  engineSound.volume = 0.2;
  pageSound.volume = 0.3;
  successSound.volume = 0.4;
  crashSound.volume = 0.3;
}

function playSound(sound) {
  if (soundEnabled && !document.hidden) {
    // A browser may block playback before a click. Keep the game running.
    sound.play().catch(function () {});
  }
}

function startAudio() {
  if (music && music.paused && !paused) playSound(music);
}

function playEffect(kind) {
  let sound = pageSound;
  if (kind === "success") sound = successSound;
  else if (kind === "crash") sound = crashSound;
  sound.currentTime = 0;
  playSound(sound);
}

function setEngineSound(on) {
  if (on && soundEnabled && !document.hidden) {
    if (engineSound.paused) playSound(engineSound);
  } else {
    engineSound.pause();
  }
}

function updateSoundLevel() {
  for (let sound of sounds) sound.muted = !soundEnabled || document.hidden;
  if (paused || document.hidden) music.pause();
  else startAudio();
}

function toggleSound() {
  soundEnabled = !soundEnabled;
  updateSoundLevel();
}
