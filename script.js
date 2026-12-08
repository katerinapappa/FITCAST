// ===============================
// FITCAST - script.js (HW2 version)
// ===============================

// ---------- Storage ----------

function loadFromStorage(key) {
  try {
    return JSON.parse(localStorage.getItem(key) || "[]");
  } catch (error) {
    return [];
  }
}

function saveToStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (error) {
    alert("Your device storage is full. Try removing some items or looks.");
    return false;
  }
}

let wardrobeItems = loadFromStorage("fitcastWardrobe");
let savedLooks = loadFromStorage("fitcastLooks");
let currentOutfit = [];
let currentOccasion = "";
let currentWeather = "";

// Older items (from HW1) had no short name / warmth / id. Give them defaults.
wardrobeItems = wardrobeItems.map((item, index) => ({
  id: item.id || Date.now() + index,
  name: cleanName(item.name) || item.category,
  category: item.category,
  warmth: item.warmth || "Any",
  image: item.image
}));

function saveWardrobeData() {
  return saveToStorage("fitcastWardrobe", wardrobeItems);
}

function saveLooksData() {
  return saveToStorage("fitcastLooks", savedLooks);
}

// ---------- Helpers ----------

// "IMG_2034.jpg" -> "IMG 2034"
function cleanName(text) {
  if (!text) return "";
  return text.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " ").trim().slice(0, 30);
}

// Stops user text from breaking the page
function escapeHTML(text) {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function randomFrom(list) {
  return list[Math.floor(Math.random() * list.length)];
}

function readImageAsDataURL(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

// One card = photo + short name + category
function clothingCardHTML(item, extraHTML = "") {
  return `
    <div class="clothing-card">
      <img src="${item.image}" alt="${escapeHTML(item.name)}">
      <p class="item-name">${escapeHTML(item.name)}</p>
      <p class="item-category">${escapeHTML(item.category)}</p>
      ${extraHTML}
    </div>
  `;
}

// ---------- Screens ----------

function startApp() {
  const hero = document.querySelector(".hero");

  hero.innerHTML = `
    <div class="hero-label">✦ LET'S GET DRESSED</div>
    <h1>What is your<br><span>plan today?</span></h1>
    <p class="description">
      Tell us where you're going and we'll find
      the perfect outfit from your wardrobe.
    </p>

    <div class="choices">
      <label for="occasion">WHERE ARE YOU GOING?</label>
      <select id="occasion">
        <option>University</option>
        <option>Work</option>
        <option>Date</option>
        <option>Party</option>
        <option>Walk</option>
      </select>

      <label for="weather">WHAT'S THE WEATHER LIKE?</label>
      <select id="weather">
        <option>Sunny</option>
        <option>Cloudy</option>
        <option>Rainy</option>
        <option>Cold</option>
      </select>

      <button class="start-button" onclick="generateOutfit()">
        Find my outfit →
      </button>

      <button class="secondary-button" onclick="showWardrobe()">
        My Wardrobe
      </button>

      <button class="secondary-button" onclick="showMyLooks()">
        My Looks ♡
      </button>
    </div>
  `;

  // Keep the last choices selected when the user comes back
  if (currentOccasion) document.getElementById("occasion").value = currentOccasion;
  if (currentWeather) document.getElementById("weather").value = currentWeather;
}

function showWardrobe() {
  const hero = document.querySelector(".hero");

  hero.innerHTML = `
    <div class="hero-label">✦ YOUR PERSONAL COLLECTION</div>
    <h1>My <span>Wardrobe.</span></h1>
    <p class="description">
      Give the item a short name, pick its category,
      then choose a photo.
    </p>

    <div class="wardrobe-upload">
      <input
        type="text"
        id="clothingName"
        maxlength="30"
        placeholder="Short name, e.g. White linen shirt"
      />

      <select id="clothingCategory">
        <option value="Tops">Tops</option>
        <option value="Bottoms">Bottoms</option>
        <option value="Dresses">Dresses</option>
        <option value="Shoes">Shoes</option>
        <option value="Outerwear">Outerwear</option>
        <option value="Accessories">Accessories</option>
      </select>

      <select id="clothingWarmth">
        <option value="Any">Good for any weather</option>
        <option value="Warm">Light – for warm, sunny days</option>
        <option value="Mild">Medium – for cloudy or rainy days</option>
        <option value="Cold">Warm – for cold days</option>
      </select>

      <label for="clothingPhoto" class="upload-area">
        <span class="upload-icon">＋</span>
        <strong>Add a clothing item</strong>
        <small>Choose a photo from your device</small>
      </label>

      <input
        type="file"
        id="clothingPhoto"
        accept="image/*"
        onchange="addClothing(event)"
        hidden
      />
    </div>

    <div class="wardrobe-grid" id="wardrobeGrid"></div>

    <button class="secondary-button" onclick="startApp()">
      ← Back
    </button>
  `;

  displayWardrobe();
}

async function addClothing(event) {
  const file = event.target.files[0];
  if (!file) return;

  if (!file.type.startsWith("image/")) {
    alert("Please choose an image.");
    return;
  }

  const nameInput = document.getElementById("clothingName");
  const category = document.getElementById("clothingCategory").value;
  const warmth = document.getElementById("clothingWarmth").value;
  const name = nameInput.value.trim() || cleanName(file.name) || category;

  try {
    const imageURL = await readImageAsDataURL(file);

    wardrobeItems.push({
      id: Date.now(),
      name: name,
      category: category,
      warmth: warmth,
      image: imageURL
    });

    if (!saveWardrobeData()) {
      wardrobeItems.pop();
      return;
    }

    displayWardrobe();
    nameInput.value = "";
    event.target.value = "";
  } catch (error) {
    alert("The image could not be saved.");
  }
}

function displayWardrobe() {
  const grid = document.getElementById("wardrobeGrid");
  if (!grid) return;

  if (wardrobeItems.length === 0) {
    grid.innerHTML = `
      <p class="empty-wardrobe">
        Your wardrobe is waiting for its first item!
      </p>
    `;
    return;
  }

  grid.innerHTML = wardrobeItems.map((item, index) =>
    clothingCardHTML(item, `
      <button onclick="removeClothing(${index})">Remove</button>
    `)
  ).join("");
}

function removeClothing(index) {
  wardrobeItems.splice(index, 1);
  saveWardrobeData();
  displayWardrobe();
}

// ---------- Outfit generator ----------

// How each weather changes the outfit
const WEATHER_RULES = {
  Sunny: {
    warmth: ["Warm", "Any"],
    outerwear: "none",          // no jacket on a sunny day
    accessory: true,            // e.g. sunglasses, hat
    tip: "Light pieces, no jacket – and an accessory for the sun."
  },
  Cloudy: {
    warmth: ["Mild", "Warm", "Any"],
    outerwear: "light",         // a light jacket just in case
    accessory: false,
    tip: "Comfortable layers with a light jacket, just in case."
  },
  Rainy: {
    warmth: ["Mild", "Cold", "Any"],
    outerwear: "always",
    accessory: false,
    tip: "Medium-weight pieces and a coat to stay dry."
  },
  Cold: {
    warmth: ["Cold", "Any"],
    outerwear: "always",
    accessory: true,            // e.g. scarf, beanie
    tip: "Your warmest pieces, a coat and a cosy accessory."
  }
};

// Pick an item of a category, preferring items that suit the weather
function pickItem(category, allowedWarmth) {
  const all = wardrobeItems.filter(item => item.category === category);
  if (all.length === 0) return null;

  const suitable = all.filter(item => allowedWarmth.includes(item.warmth));
  return randomFrom(suitable.length > 0 ? suitable : all);
}

function hasCategory(category) {
  return wardrobeItems.some(item => item.category === category);
}

function generateOutfit() {
  const occasionSelect = document.getElementById("occasion");
  const weatherSelect = document.getElementById("weather");

  // "Generate another look" has no selects on screen, so reuse the last choice
  const occasion = occasionSelect ? occasionSelect.value : currentOccasion;
  const weather = weatherSelect ? weatherSelect.value : currentWeather;
  currentOccasion = occasion;
  currentWeather = weather;

  const hero = document.querySelector(".hero");

  if (wardrobeItems.length === 0) {
    hero.innerHTML = `
      <div class="hero-label">✦ YOUR FITCAST LOOK</div>
      <h1>First, add<br><span>your clothes.</span></h1>
      <p class="description">
        Your wardrobe is empty! Add some clothing items
        so FITCAST can create your outfits.
      </p>
      <button class="start-button" onclick="showWardrobe()">
        Add clothes →
      </button>
    `;
    return;
  }

  const rule = WEATHER_RULES[weather];

  // 1. ONE outfit: either a dress OR a top + bottoms (never both)
  const dressFriendly = occasion === "Date" || occasion === "Party";
  const hasSeparates = hasCategory("Tops") || hasCategory("Bottoms");
  let chanceOfDress = dressFriendly ? 0.6 : 0;
  if (dressFriendly && weather === "Sunny") chanceOfDress = 0.8;

  // Only choose a dress if there is one that suits today's weather
  const hasSuitableDress = wardrobeItems.some(
    item => item.category === "Dresses" && rule.warmth.includes(item.warmth)
  );

  const useDress =
    hasCategory("Dresses") &&
    (!hasSeparates || (hasSuitableDress && Math.random() < chanceOfDress));

  let categories = useDress
    ? ["Dresses", "Shoes"]
    : ["Tops", "Bottoms", "Shoes"];

  // 2. The weather changes the extra pieces
  const wantsOuterwear =
    rule.outerwear === "always" ||
    (rule.outerwear === "light" && (occasion === "Work" || Math.random() < 0.7));

  if (wantsOuterwear) categories.push("Outerwear");

  // 3. Accessories: always for a party, and when the weather asks for one
  if (occasion === "Party" || rule.accessory) categories.push("Accessories");

  // Light jacket on cloudy days = not the heaviest coat
  const selectedItems = categories
    .map(category => {
      if (category === "Outerwear" && rule.outerwear === "light") {
        return pickItem(category, ["Mild", "Warm", "Any"]);
      }
      return pickItem(category, rule.warmth);
    })
    .filter(item => item !== null);

  // BUG FIX: before, currentOutfit was emptied here, so "Save this look" did nothing
  currentOutfit = [...selectedItems];

  const missing = categories.filter(
    category => !selectedItems.some(item => item.category === category)
  );

  hero.innerHTML = `
    <div class="hero-label">✦ YOUR PERSONAL STYLE FORECAST</div>
    <h1>Your <span>look.</span></h1>
    <p class="description">
      A look for ${occasion.toLowerCase()} on a ${weather.toLowerCase()} day.<br>
      <em>${rule.tip}</em>
    </p>

    <div class="outfit-grid">
      ${selectedItems.map(item => clothingCardHTML(item)).join("")}
    </div>

    ${missing.length > 0 ? `
      <p class="hint">
        Tip: add ${missing.join(", ").toLowerCase()} to your wardrobe
        for a complete look.
      </p>` : ""}

    <div class="look-actions">
      <button class="start-button" onclick="generateOutfit()">
        Generate another look ↻
      </button>

      <button class="secondary-button" id="saveLookButton" onclick="saveCurrentLook()">
        Save this look ♡
      </button>

      <button class="secondary-button" onclick="showWardrobe()">
        My Wardrobe
      </button>

      <button class="secondary-button" onclick="showMyLooks()">
        My Looks ♡
      </button>

      <button class="secondary-button" onclick="startApp()">
        Change preferences
      </button>
    </div>
  `;
}

// ---------- Saved looks ----------

function saveCurrentLook() {
  if (currentOutfit.length === 0) return;

  savedLooks.push({
    items: currentOutfit.map(item => ({ ...item })),
    occasion: currentOccasion,
    weather: currentWeather,
    date: new Date().toLocaleDateString()
  });

  if (!saveLooksData()) {
    savedLooks.pop();
    return;
  }

  // Show it clearly on the button instead of a pop-up
  const button = document.getElementById("saveLookButton");
  if (button) {
    button.textContent = "Saved to My Looks ✓";
    button.disabled = true;
    button.classList.add("saved");
  }

  currentOutfit = []; // so the same look is not saved twice
}

function showMyLooks() {
  const hero = document.querySelector(".hero");

  hero.innerHTML = `
    <div class="hero-label">✦ YOUR STYLE COLLECTION</div>
    <h1>My <span>Looks.</span></h1>

    <p class="description">
      Your favourite outfits, all in one place.
    </p>

    <div class="looks-list" id="savedLooksGrid"></div>

    <button class="secondary-button" onclick="startApp()">
      ← Back
    </button>
  `;

  const grid = document.getElementById("savedLooksGrid");

  if (savedLooks.length === 0) {
    grid.innerHTML = `
      <p class="empty-wardrobe">
        No saved looks yet. Create your first outfit!
      </p>
    `;
    return;
  }

  grid.innerHTML = savedLooks.map((look, index) => `
    <div class="look-card">
      <div class="look-header">
        <strong>LOOK ${index + 1}</strong>
        <small>
          ${look.occasion ? escapeHTML(look.occasion) + " · " + escapeHTML(look.weather) + " · " : ""}
          ${escapeHTML(look.date)}
        </small>
      </div>

      <div class="outfit-grid">
        ${look.items.map(item => clothingCardHTML(item)).join("")}
      </div>

      <button class="secondary-button" onclick="deleteLook(${index})">
        Remove look
      </button>
    </div>
  `).join("");
}

function deleteLook(index) {
  savedLooks.splice(index, 1);
  saveLooksData();
  showMyLooks();
}
