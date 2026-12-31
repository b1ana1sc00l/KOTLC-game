const welcomeScreen = document.querySelector("#welcome-screen");
const creatorScreen = document.querySelector("#creator-screen");
const savedScreen = document.querySelector("#saved-screen");
const form = document.querySelector("#character-form");
const ocFields = document.querySelector("#oc-fields");
const canonFields = document.querySelector("#canon-fields");
const statusMessage = document.querySelector("#status-message");
let characterType = "oc";
const $ = (selector) => document.querySelector(selector);

function showScreen(screen) {
  [welcomeScreen, creatorScreen, savedScreen].forEach((item) => item.classList.add("hidden"));
  screen.classList.remove("hidden");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

$("#begin-button").addEventListener("click", () => showScreen(creatorScreen));
$("#back-button").addEventListener("click", () => showScreen(welcomeScreen));
$("#edit-character").addEventListener("click", () => showScreen(creatorScreen));
$("#restart-button").addEventListener("click", () => {
  form.reset();
  characterType = "oc";
  document.querySelectorAll("[data-character-type]").forEach((button) => {
    const selected = button.dataset.characterType === "oc";
    button.classList.toggle("selected", selected);
    button.setAttribute("aria-pressed", String(selected));
  });
  ocFields.classList.remove("hidden");
  canonFields.classList.add("hidden");
  $("#character-name").required = true;
  $("#character-age").required = true;
  updatePreview();
  showScreen(welcomeScreen);
});

document.querySelectorAll("[data-character-type]").forEach((button) => {
  button.addEventListener("click", () => {
    characterType = button.dataset.characterType;
    document.querySelectorAll("[data-character-type]").forEach((item) => {
      const selected = item === button;
      item.classList.toggle("selected", selected);
      item.setAttribute("aria-pressed", String(selected));
    });
    ocFields.classList.toggle("hidden", characterType !== "oc");
    canonFields.classList.toggle("hidden", characterType !== "canon");
    $("#character-name").required = characterType === "oc";
    $("#character-age").required = characterType === "oc";
    updatePreview();
  });
});

function getCharacterFromForm() {
  const data = new FormData(form);
  if (characterType === "canon") {
    return { type: "canon", name: String(data.get("canonCharacter") || "Sophie Foster"), age: "—", pronouns: "—", schoolYear: "—", home: "—", hairColour: "Silver", hairStyle: "Long wavy", eyeColour: "Blue", clothingStyle: "Everyday elven clothing" };
  }
  return {
    type: "oc",
    name: String(data.get("name") || "").trim(),
    age: String(data.get("age") || ""),
    birthday: String(data.get("birthday") || ""),
    pronouns: String(data.get("pronouns") || "").trim(),
    hairColour: String(data.get("hairColour") || ""),
    hairStyle: String(data.get("hairStyle") || ""),
    eyeColour: String(data.get("eyeColour") || ""),
    clothingStyle: String(data.get("clothingStyle") || ""),
    family: String(data.get("family") || "").trim(),
    schoolYear: String(data.get("schoolYear") || ""),
    home: String(data.get("home") || "").trim(),
    personality: String(data.get("personality") || "").trim()
  };
}

function applyAvatar(avatar, character) {
  const hair = (character.hairColour || "Silver").toLowerCase();
  const eyes = (character.eyeColour || "Blue").toLowerCase();
  const clothing = (character.clothingStyle || "Everyday elven clothing").toLowerCase();
  const hairMap = { silver:"#c7d2dc", blonde:"#e8ce83", "golden blonde":"#e7bd50", brown:"#79533d", "dark brown":"#493024", black:"#171923", red:"#a83d35", auburn:"#87452e", white:"#f0f0eb", blue:"#528acb", purple:"#8b6bc1" };
  const eyeMap = { blue:"#62b5e8", green:"#64b98c", brown:"#855b3d", hazel:"#a68a4b", grey:"#a8b4c1", amber:"#d89b38", violet:"#a77cdb", silver:"#c5d8e2" };
  const clothingMap = { "foxfire uniform":"#9eb5c7", "everyday elven clothing":"#547d8b", "formal / council attire":"#8272a6", "black swan-inspired outfit":"#344b58", "neverseen-inspired outfit":"#69465e", "travelling clothes":"#806b4d" };
  avatar.style.setProperty("--hair-colour", hairMap[hair] || "#8b78a8");
  avatar.style.setProperty("--eye-colour", eyeMap[eyes] || "#62b5e8");
  avatar.style.setProperty("--clothing-colour", clothingMap[clothing] || "#547d8b");
  avatar.dataset.hairStyle = (character.hairStyle || "Long wavy").toLowerCase().replaceAll(" ", "-");
}

function updatePreview() {
  const character = getCharacterFromForm();
  $("#preview-name").textContent = character.name || "Your character";
  $("#preview-type").textContent = character.type === "canon" ? "Established character" : "Original character";
  $("#preview-age").textContent = character.age || "—";
  $("#preview-pronouns").textContent = character.pronouns || "—";
  $("#preview-school").textContent = character.schoolYear || "—";
  const levelSelect = $("#school-year");
  const levelOption = levelSelect.options[levelSelect.selectedIndex];
  const levelInfo = $("#school-level-info");
  if (levelInfo && character.type === "oc") {
    levelInfo.textContent = levelOption && levelOption.dataset.tier
      ? levelOption.dataset.tier + " Tier · Typical ages " + levelOption.dataset.ages + " · " + levelOption.dataset.notes
      : "Foxfire has six Basic levels and two Elite levels.";
  }
  $("#preview-home").textContent = character.home || "—";
  applyAvatar($("#preview-avatar"), character);
  const looks = [character.hairColour, character.hairStyle, character.eyeColour, character.clothingStyle].filter(Boolean);
  $("#preview-appearance").textContent = looks.length ? looks.join(" · ") : "Choose appearance options to customise your character.";
}

function addDetail(container, label, value) {
  if (!value) return;
  const line = document.createElement("p");
  const strong = document.createElement("strong");
  strong.textContent = label + ": ";
  line.append(strong, document.createTextNode(value));
  container.append(line);
}

function showSavedCharacter(character) {
  $("#saved-heading").textContent = "Welcome to the Lost Cities, " + character.name + ".";
  $("#saved-description").textContent = character.type === "canon"
    ? "You have chosen to play as " + character.name + ". This prototype saves your selection locally."
    : "Your original character, " + character.name + ", has been created. Their profile is saved in this browser.";
  applyAvatar($("#saved-avatar"), character);
  const details = $("#saved-details");
  details.replaceChildren();
  addDetail(details, "Character", character.name);
  addDetail(details, "Type", character.type === "canon" ? "Established character" : "Original character");
  addDetail(details, "Age", character.age);
  addDetail(details, "Birthday", character.birthday);
  addDetail(details, "Pronouns", character.pronouns);
  addDetail(details, "Hair", [character.hairColour, character.hairStyle].filter(Boolean).join(", "));
  addDetail(details, "Eyes", character.eyeColour);
  addDetail(details, "Clothing", character.clothingStyle);
  addDetail(details, "Family", character.family);
  addDetail(details, "Foxfire", character.schoolYear);
  addDetail(details, "Home", character.home);
  addDetail(details, "Personality", character.personality);
}

form.addEventListener("input", updatePreview);
form.addEventListener("change", updatePreview);
form.addEventListener("submit", (event) => {
  event.preventDefault();
  const character = getCharacterFromForm();
  if (character.type === "oc" && (!character.name || !character.age)) {
    statusMessage.textContent = "Add a character name and age before saving.";
    return;
  }
  try { localStorage.setItem("beyondTheLostCities.character", JSON.stringify(character)); }
  catch (error) { statusMessage.textContent = "This browser could not save the character. Check your browser storage settings."; return; }
  showSavedCharacter(character);
  showScreen(savedScreen);
});

updatePreview();
try {
  const saved = JSON.parse(localStorage.getItem("beyondTheLostCities.character") || "null");
  if (saved && saved.type === "oc") {
    for (const [key, value] of Object.entries(saved)) {
      const field = form.elements.namedItem(key);
      if (field && typeof value === "string") field.value = value;
    }
    updatePreview();
  }
} catch { /* Ignore unavailable or malformed local storage. */ }