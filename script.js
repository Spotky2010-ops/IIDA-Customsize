const root = document.documentElement;
const fidgetButton = document.getElementById("fidgetButton");
const buttonLabel = document.getElementById("buttonLabel");
const clickCount = document.getElementById("clickCount");
const customPoints = document.getElementById("customPoints");
const clicksToNextPoint = document.getElementById("clicksToNextPoint");
const colorOptions = document.getElementById("colorOptions");
const fontOptions = document.getElementById("fontOptions");
const textInput = document.getElementById("textInput");
const characterCount = document.getElementById("characterCount");
const brightnessInput = document.getElementById("brightnessInput");
const brightnessValue = document.getElementById("brightnessValue");
const saveStatus = document.getElementById("saveStatus");
const soundToggle = document.getElementById("soundToggle");
const resetButton = document.getElementById("resetButton");

const storageKey = "fidget-lab-settings";
const defaultSettings = {
  count: 0,
  soundEnabled: true,
  colorIndex: 0,
  fontIndex: 0,
  brightness: 100,
  text: "PRESS"
};
const baseColors = [
  { name: "Orange", value: "#ff5c35" },
  { name: "Pink", value: "#ff4fa3" },
  { name: "Purple", value: "#8d63ff" },
  { name: "Blue", value: "#4d86ff" },
  { name: "Cyan", value: "#39c7d8" },
  { name: "Green", value: "#65d68b" },
  { name: "Lime", value: "#bedc53" },
  { name: "Yellow", value: "#ffc74a" },
  { name: "Red", value: "#ef4d58" },
  { name: "White", value: "#e8e8e8" }
];
const fontFamilies = [
  "Archivo Black",
  "DM Mono",
  "Fredoka",
  "Manrope",
  "Montserrat",
  "Playfair Display",
  "Roboto",
  "Space Grotesk",
  "Ubuntu",
  "Unbounded",
  "Abril Fatface",
  "Alegreya",
  "Alegreya Sans",
  "Alfa Slab One",
  "Anton",
  "Arvo",
  "Asap",
  "Assistant",
  "Barlow",
  "Barlow Condensed",
  "Bebas Neue",
  "Bitter",
  "Bodoni Moda",
  "Cabin",
  "Cairo",
  "Caveat",
  "Comfortaa",
  "Cormorant Garamond",
  "Crimson Text",
  "DM Sans",
  "DM Serif Display",
  "Dosis",
  "EB Garamond",
  "Exo 2",
  "Fira Code",
  "Fira Sans",
  "Fjalla One",
  "Gabarito",
  "Geist",
  "Great Vibes",
  "Heebo",
  "IBM Plex Mono",
  "IBM Plex Sans",
  "IBM Plex Serif",
  "Inconsolata",
  "Indie Flower",
  "Josefin Sans",
  "Kanit",
  "Karla",
  "Lato",
  "League Spartan",
  "Libre Baskerville",
  "Libre Franklin",
  "Lobster",
  "Lora",
  "Merriweather",
  "Merriweather Sans",
  "Mulish",
  "Nanum Gothic",
  "Noto Sans",
  "Noto Serif",
  "Nunito",
  "Nunito Sans",
  "Old Standard TT",
  "Oswald",
  "Outfit",
  "Oxygen",
  "Pacifico",
  "Permanent Marker",
  "Philosopher",
  "Poppins",
  "Prompt",
  "PT Sans",
  "PT Serif",
  "Quicksand",
  "Raleway",
  "Righteous",
  "Rubik",
  "Signika",
  "Silkscreen",
  "Source Code Pro",
  "Source Sans 3",
  "Source Serif 4",
  "Teko",
  "Titillium Web",
  "Tourney",
  "Varela Round",
  "Vollkorn",
  "Work Sans",
  "Zilla Slab"
];
const colors = createColors();
let audioContext;

function createColors() {
  const palette = [...baseColors];
  const usedColors = new Set(palette.map((color) => color.value));

  for (let hue = 0; palette.length < 90; hue += 4) {
    const value = hslToHex(hue % 360, 82, 58);
    if (!usedColors.has(value)) {
      usedColors.add(value);
      palette.push({ name: `Colour ${palette.length + 1}`, value });
    }
  }

  return palette;
}

function hslToHex(hue, saturation, lightness) {
  const sat = saturation / 100;
  const light = lightness / 100;
  const chroma = (1 - Math.abs(2 * light - 1)) * sat;
  const segment = hue / 60;
  const second = chroma * (1 - Math.abs((segment % 2) - 1));
  const [red, green, blue] =
    segment < 1 ? [chroma, second, 0] :
    segment < 2 ? [second, chroma, 0] :
    segment < 3 ? [0, chroma, second] :
    segment < 4 ? [0, second, chroma] :
    segment < 5 ? [second, 0, chroma] : [chroma, 0, second];
  const offset = light - chroma / 2;
  return `#${[red, green, blue]
    .map((channel) => Math.round((channel + offset) * 255).toString(16).padStart(2, "0"))
    .join("")}`;
}

function hexToRgb(hex) {
  const value = parseInt(hex.slice(1), 16);
  return `${value >> 16}, ${(value >> 8) & 255}, ${value & 255}`;
}

function setSaveStatus(message, failed = false) {
  saveStatus.textContent = message;
  saveStatus.classList.toggle("error", failed);
}

function loadSettings() {
  try {
    const saved = localStorage.getItem(storageKey);
    if (!saved) return { ...defaultSettings };

    const parsed = JSON.parse(saved);
    return {
      count: Number.isSafeInteger(parsed.count) && parsed.count >= 0 ? parsed.count : defaultSettings.count,
      soundEnabled: typeof parsed.soundEnabled === "boolean" ? parsed.soundEnabled : defaultSettings.soundEnabled,
      colorIndex: Number.isInteger(parsed.colorIndex) && parsed.colorIndex >= 0 && parsed.colorIndex < colors.length
        ? parsed.colorIndex
        : defaultSettings.colorIndex,
      fontIndex: Number.isInteger(parsed.fontIndex) && parsed.fontIndex >= 0 && parsed.fontIndex < fontFamilies.length
        ? parsed.fontIndex
        : defaultSettings.fontIndex,
      brightness: Number.isInteger(parsed.brightness) && parsed.brightness >= 50 && parsed.brightness <= 150
        ? parsed.brightness
        : defaultSettings.brightness,
      text: typeof parsed.text === "string" ? parsed.text.slice(0, 8) : defaultSettings.text
    };
  } catch (error) {
    setSaveStatus("SAVED SETTINGS COULD NOT BE LOADED", true);
    return { ...defaultSettings };
  }
}

let settings = loadSettings();

function saveSettings() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(settings));
    setSaveStatus("SAVED LOCALLY");
  } catch (error) {
    setSaveStatus("COULD NOT SAVE SETTINGS", true);
  }
}

function updateColor() {
  const color = colors[settings.colorIndex].value;
  root.style.setProperty("--accent", color);
  root.style.setProperty("--accent-rgb", hexToRgb(color));
}

function updateCounts() {
  clickCount.textContent = String(settings.count);
  customPoints.textContent = String(Math.floor(settings.count / 50));
  clicksToNextPoint.textContent = String(50 - (settings.count % 50));
}

function updateText() {
  textInput.value = settings.text;
  buttonLabel.textContent = settings.text.toUpperCase() || " ";
  characterCount.textContent = `${settings.text.length} / 8`;
}

function updateBrightness() {
  brightnessInput.value = String(settings.brightness);
  brightnessValue.textContent = `${settings.brightness}%`;
  root.style.setProperty("--button-brightness", `${settings.brightness}%`);
}

function renderOptions() {
  const colorFragment = document.createDocumentFragment();
  colors.forEach((color, index) => {
    const option = document.createElement("button");
    option.className = "swatch";
    option.type = "button";
    option.setAttribute("role", "radio");
    option.setAttribute("aria-label", color.name);
    option.setAttribute("aria-checked", String(index === settings.colorIndex));
    option.dataset.index = String(index);
    option.style.setProperty("--swatch", color.value);
    colorFragment.append(option);
  });
  colorOptions.append(colorFragment);

  const fontFragment = document.createDocumentFragment();
  fontFamilies.forEach((font, index) => {
    const option = document.createElement("button");
    option.className = "font-option";
    option.type = "button";
    option.setAttribute("role", "radio");
    option.setAttribute("aria-label", font);
    option.setAttribute("aria-checked", String(index === settings.fontIndex));
    option.dataset.index = String(index);
    option.style.fontFamily = `"${font}", sans-serif`;

    const preview = document.createElement("span");
    preview.className = "font-preview";
    preview.textContent = "Aa";
    const name = document.createElement("span");
    name.className = "font-name";
    name.textContent = font;
    option.append(preview, name);
    fontFragment.append(option);
  });
  fontOptions.append(fontFragment);

  const fontLink = document.createElement("link");
  fontLink.rel = "stylesheet";
  fontLink.href = `https://fonts.googleapis.com/css2?${fontFamilies
    .map((font) => `family=${encodeURIComponent(font)}`)
    .join("&")}&display=swap`;
  document.head.append(fontLink);
}

function updateActiveOptions(group, selectedIndex) {
  group.querySelectorAll("button").forEach((option, index) => {
    const selected = index === selectedIndex;
    option.classList.toggle("active", selected);
    option.setAttribute("aria-checked", String(selected));
  });
}

function renderSettings() {
  updateCounts();
  updateText();
  updateBrightness();
  updateColor();
  buttonLabel.style.fontFamily = `"${fontFamilies[settings.fontIndex]}", sans-serif`;
  soundToggle.classList.toggle("muted", !settings.soundEnabled);
  soundToggle.setAttribute("aria-pressed", String(settings.soundEnabled));
  updateActiveOptions(colorOptions, settings.colorIndex);
  updateActiveOptions(fontOptions, settings.fontIndex);
}

function playPop() {
  if (!settings.soundEnabled) return;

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

function releaseButton() {
  fidgetButton.classList.remove("pressed");
}

renderOptions();
renderSettings();

fidgetButton.addEventListener("pointerdown", () => {
  fidgetButton.classList.add("pressed");
});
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
  settings.count += 1;
  updateCounts();
  saveSettings();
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

colorOptions.addEventListener("click", (event) => {
  const option = event.target.closest(".swatch");
  if (!option) return;
  settings.colorIndex = Number(option.dataset.index);
  updateActiveOptions(colorOptions, settings.colorIndex);
  updateColor();
  saveSettings();
});

fontOptions.addEventListener("click", (event) => {
  const option = event.target.closest(".font-option");
  if (!option) return;
  settings.fontIndex = Number(option.dataset.index);
  updateActiveOptions(fontOptions, settings.fontIndex);
  buttonLabel.style.fontFamily = `"${fontFamilies[settings.fontIndex]}", sans-serif`;
  saveSettings();
});

textInput.addEventListener("input", () => {
  settings.text = textInput.value;
  updateText();
  saveSettings();
});

brightnessInput.addEventListener("input", () => {
  settings.brightness = Number(brightnessInput.value);
  updateBrightness();
  saveSettings();
});

soundToggle.addEventListener("click", () => {
  settings.soundEnabled = !settings.soundEnabled;
  soundToggle.classList.toggle("muted", !settings.soundEnabled);
  soundToggle.setAttribute("aria-pressed", String(settings.soundEnabled));
  saveSettings();
});

resetButton.addEventListener("click", () => {
  settings = { ...defaultSettings };
  renderSettings();
  saveSettings();
});
