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
    return {
      type: "canon",
      name: data.get("canonCharacter"),
      age: "—",
      pronouns: "—",
      schoolYear: "—",
      home: "—"
    };
  }
  return {
    type: "oc",
    name: String(data.get("name") || "").trim(),
    age: String(data.get("age") || ""),
    birthday: String(data.get("birthday") || ""),
    pronouns: String(data.get("pronouns") || "").trim(),
    hair: String(data.get("hair") || "").trim(),
    eyes: String(data.get("eyes") || "").trim(),
    clothing: String(data.get("clothing") || "").trim(),
    family: String(data.get("family") || "").trim(),
    schoolYear: String(data.get("schoolYear") || ""),
    home: String(data.get("home") || "").trim(),
    personality: String(data.get("personality") || "").trim()
  };
}

function updatePreview() {
  const character = getCharacterFromForm();
  $("#preview-name").textContent = character.name || "Your character";
  $("#preview-type").textContent = character.type === "canon" ? "Established character" : "Original character";
  $("#preview-age").textContent = character.age || "—";
  $("#preview-pronouns").textContent = character.pronouns || "—";
  $("#preview-school").textContent = character.schoolYear || "—";
  $("#preview-home").textContent = character.home || "—";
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
  try {
    localStorage.setItem("beyondTheLostCities.character", JSON.stringify(character));
  } catch (error) {
    statusMessage.textContent = "This browser couldn't save the character. Check your browser storage settings.";
    return;
  }
  $("#saved-heading").textContent = `Welcome to the Lost Cities, ${character.name}.`;
  $("#saved-description").textContent = character.type === "canon"
    ? `You've chosen to play as ${character.name}. This prototype saves your selection locally.`
    : `Your original character, ${character.name}, has been created. Their details are saved in this browser.`;
  showScreen(savedScreen);
});

updatePreview();

// Restore a previously saved character as a lightweight prototype convenience.
try {
  const saved = JSON.parse(localStorage.getItem("beyondTheLostCities.character") || "null");
  if (saved && saved.type === "oc") {
    for (const [key, value] of Object.entries(saved)) {
      const field = form.elements.namedItem(key);
      if (field && typeof value === "string") field.value = value;
    }
    updatePreview();
  }
} catch {
  // Ignore malformed or unavailable local storage; the creator still works.
}