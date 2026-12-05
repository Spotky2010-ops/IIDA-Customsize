const root = document.documentElement;
const fidgetButton = document.getElementById("fidgetButton");
const buttonLabel = document.getElementById("buttonLabel");
const clickCount = document.getElementById("clickCount");
const textInput = document.getElementById("textInput");
const characterCount = document.getElementById("characterCount");
const soundToggle = document.getElementById("soundToggle");
const resetButton = document.getElementById("resetButton");

let count = 0;
let soundEnabled = true;
let audioContext;

function hexToRgb(hex) {
  const value = parseInt(hex.slice(1), 16);
  return `${value >> 16}, ${(value >> 8) & 255}, ${value & 255}`;
}

function playPop() {
  if (!soundEnabled) return;

  audioContext ??= new (window.AudioContext || window.webkitAudioContext)();
  const oscillator = audioContext.createOscillator();
  const gain = audioContext.createGain();
  oscillator.type = "sine";
  oscillator.frequency.setValueAtTime(150, audioContext.currentTime);
  oscillator.frequency.exponentialRampToValueAtTime(70, audioContext.currentTime + 0.07);
  gain.gain.setValueAtTime(0.12, audioContext.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + 0.08);
  oscillator.connect(gain);
  gain.connect(audioContext.destination);
  oscillator.start();
  oscillator.stop(audioContext.currentTime + 0.08);
}

fidgetButton.addEventListener("pointerdown", () => {
  fidgetButton.classList.add("pressed");
});

function releaseButton() {
  fidgetButton.classList.remove("pressed");
}

fidgetButton.addEventListener("pointerup", releaseButton);
fidgetButton.addEventListener("pointerleave", releaseButton);
fidgetButton.addEventListener("keydown", (event) => {
  if (event.key === " " || event.key === "Enter") {
    fidgetButton.classList.add("pressed");
  }
});
fidgetButton.addEventListener("keyup", (event) => {
  if (event.key === " " || event.key === "Enter") {
    releaseButton();
  }
});

fidgetButton.addEventListener("click", () => {
  count += 1;
  clickCount.textContent = String(count);
  playPop();
  fidgetButton.animate(
    [
      { transform: "rotate(0deg) scale(1)" },
      { transform: "rotate(-2deg) scale(0.98)" },
      { transform: "rotate(2deg) scale(1)" },
      { transform: "rotate(0deg) scale(1)" }
    ],
    { duration: 170, easing: "ease-out" }
  );
});

document.querySelectorAll(".swatch").forEach((swatch) => {
  swatch.addEventListener("click", () => {
    document.querySelectorAll(".swatch").forEach((item) => {
      item.classList.remove("active");
      item.setAttribute("aria-checked", "false");
    });
    swatch.classList.add("active");
    swatch.setAttribute("aria-checked", "true");
    const color = swatch.dataset.color;
    root.style.setProperty("--accent", color);
    root.style.setProperty("--accent-rgb", hexToRgb(color));
  });
});

document.querySelectorAll(".font-option").forEach((fontOption) => {
  fontOption.addEventListener("click", () => {
    document.querySelectorAll(".font-option").forEach((item) => {
      item.classList.remove("active");
      item.setAttribute("aria-checked", "false");
    });
    fontOption.classList.add("active");
    fontOption.setAttribute("aria-checked", "true");
    buttonLabel.style.fontFamily = `"${fontOption.dataset.font}", sans-serif`;
  });
});

textInput.addEventListener("input", () => {
  const value = textInput.value.toUpperCase();
  buttonLabel.textContent = value || " ";
  characterCount.textContent = `${value.length} / 8`;
});

soundToggle.addEventListener("click", () => {
  soundEnabled = !soundEnabled;
  soundToggle.classList.toggle("muted", !soundEnabled);
  soundToggle.setAttribute("aria-pressed", String(soundEnabled));
});

resetButton.addEventListener("click", () => {
  count = 0;
  clickCount.textContent = "0";
  textInput.value = "PRESS";
  buttonLabel.textContent = "PRESS";
  buttonLabel.style.fontFamily = '"Archivo Black", sans-serif';
  characterCount.textContent = "5 / 8";

  document.querySelectorAll(".swatch").forEach((item, index) => {
    item.classList.toggle("active", index === 0);
    item.setAttribute("aria-checked", String(index === 0));
  });
  root.style.setProperty("--accent", "#ff5c35");
  root.style.setProperty("--accent-rgb", "255, 92, 53");

  document.querySelectorAll(".font-option").forEach((item, index) => {
    item.classList.toggle("active", index === 0);
    item.setAttribute("aria-checked", String(index === 0));
  });
});
