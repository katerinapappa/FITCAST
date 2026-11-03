let wardrobeItems = JSON.parse(
  localStorage.getItem("fitcastWardrobe") || "[]"
);

let savedLooks = JSON.parse(
  localStorage.getItem("fitcastLooks") || "[]"
);

let currentOutfit = [];

function saveWardrobeData() {
  localStorage.setItem(
    "fitcastWardrobe",
    JSON.stringify(wardrobeItems)
  );
}

function saveLooksData() {
  localStorage.setItem(
    "fitcastLooks",
    JSON.stringify(savedLooks)
  );
}

function readImageAsDataURL(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(reader.error);

    reader.readAsDataURL(file);
  });
}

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
}

function showWardrobe() {
  const hero = document.querySelector(".hero");

  hero.innerHTML = `
    <div class="hero-label">✦ YOUR PERSONAL COLLECTION</div>
    <h1>My <span>Wardrobe.</span></h1>
    <p class="description">
      Add your clothes and build your digital wardrobe.
    </p>

    <div class="wardrobe-upload">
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

      <select id="clothingCategory">
        <option value="Tops">Tops</option>
        <option value="Bottoms">Bottoms</option>
        <option value="Dresses">Dresses</option>
        <option value="Shoes">Shoes</option>
        <option value="Outerwear">Outerwear</option>
        <option value="Accessories">Accessories</option>
      </select>
    </div>

    <div class="wardrobe-grid" id="wardrobeGrid">
      <p class="empty-wardrobe">
        Your wardrobe is waiting for its first item!
      </p>
    </div>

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

  const category = document.getElementById("clothingCategory").value;

  try {
    const imageURL = await readImageAsDataURL(file);

    wardrobeItems.push({
      name: file.name,
      category: category,
      image: imageURL
    });

    saveWardrobeData();
    displayWardrobe();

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

  grid.innerHTML = wardrobeItems.map((item, index) => `
    <div class="clothing-card">
      <img src="${item.image}" alt="${item.category}">
      <p>${item.category}</p>
      <button onclick="removeClothing(${index})">
        Remove
      </button>
    </div>
  `).join("");
}

function removeClothing(index) {
  wardrobeItems.splice(index, 1);
  saveWardrobeData();
  displayWardrobe();
}

function generateOutfit() {
    const occasion = document.getElementById("occasion").value;
  const weather = document.getElementById("weather").value;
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

  const categories = [...new Set(wardrobeItems.map(item => item.category))];

  let suggestions = [];

  if (occasion === "University") {
    suggestions = ["Tops", "Bottoms", "Shoes"];
  } else if (occasion === "Work") {
    suggestions = ["Tops", "Bottoms", "Shoes", "Outerwear"];
  } else if (occasion === "Date") {
    suggestions = ["Dresses", "Tops", "Bottoms", "Shoes"];
  } else if (occasion === "Party") {
    suggestions = ["Dresses", "Tops", "Bottoms", "Accessories"];
  } else {
    suggestions = ["Tops", "Bottoms", "Shoes", "Outerwear"];
  }

  let selectedItems = [];

  suggestions.forEach(category => {
    const matches = wardrobeItems.filter(item => item.category === category);
    if (matches.length > 0) {
      selectedItems.push(matches[Math.floor(Math.random() * matches.length)]);
    }
  });
currentOutfit = [...selectedItems];
  if (weather === "Rainy" || weather === "Cold") {
    const outerwear = wardrobeItems.filter(item => item.category === "Outerwear");
    if (outerwear.length > 0 && !selectedItems.includes(outerwear[0])) {
      selectedItems.push(outerwear[0]);
    }
  }
currentOutfit = [];
  hero.innerHTML = `
    <div class="hero-label">✦ YOUR PERSONAL STYLE FORECAST</div>
    <h1>Your <span>look.</span></h1>
    <p class="description">
      A look for ${occasion.toLowerCase()} on a ${weather.toLowerCase()} day.
    </p>

    <div class="outfit-grid">
      ${selectedItems.map(item => `
        <div class="clothing-card">
          <img src="${item.image}" alt="${item.category}">
          <p>${item.category}</p>
        </div>
      `).join("")}
    </div>

    <p class="description">
      Your outfit is created from your own wardrobe.
    </p>

    <button class="start-button" onclick="generateOutfit()">
  Generate another look ↻
</button>

<button class="secondary-button" onclick="saveCurrentLook()">
  Save this look ♡
</button

    <button class="secondary-button" onclick="showWardrobe()">
      My Wardrobe
    </button>

    <button class="secondary-button" onclick="startApp()">
      Change preferences
    </button>
  `;
}
function saveCurrentLook() {
  if (currentOutfit.length === 0) return;

  savedLooks.push({
    items: [...currentOutfit],
    date: new Date().toLocaleDateString()
  });
saveLooksData ();
  alert("Your look has been saved! ♡");
}

function showMyLooks() {
  const hero = document.querySelector(".hero");

  hero.innerHTML = `
    <div class="hero-label">✦ YOUR STYLE COLLECTION</div>
    <h1>My <span>Looks.</span></h1>

    <p class="description">
      Your favourite outfits, all in one place.
    </p>

    <div class="outfit-grid" id="savedLooksGrid"></div>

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
    <div class="clothing-card">
      <p>LOOK ${index + 1}</p>
      ${look.items.map(item => `
        <img src="${item.image}" alt="${item.category}">
        <p>${item.category}</p>
      `).join("")}
      <small>${look.date}</small>
      <button onclick="deleteLook(${index})">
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

async function previewOutfit(event) {
  const file = event.target.files[0];
  if (!file) return;

  try {
    const imageURL = await readImageAsDataURL(file);
    const preview = document.getElementById("outfitPreview");

    preview.innerHTML = `
      <div class="outfit-upload-preview">
        <h3>Your outfit photo</h3>
        <img src="${imageURL}" alt="Uploaded outfit">

        <p>Which items are included in this outfit?</p>

        <div class="outfit-categories">
          <label><input type="checkbox" value="Tops"> Tops</label>
          <label><input type="checkbox" value="Bottoms"> Bottoms</label>
          <label><input type="checkbox" value="Dresses"> Dresses</label>
          <label><input type="checkbox" value="Shoes"> Shoes</label>
          <label><input type="checkbox" value="Outerwear"> Outerwear</label>
          <label><input type="checkbox" value="Accessories"> Accessories</label>
        </div>

        <button class="start-button"
          onclick="saveOutfitItems('${imageURL}')">
          Add items to my wardrobe →
        </button>
      </div>
    `;
  } catch (error) {
    alert("The image could not be loaded.");
  }
}
function saveOutfitItems(imageURL) {
  const selected = [
    ...document.querySelectorAll(
      ".outfit-categories input:checked"
    )
  ].map(input => input.value);

  if (selected.length === 0) {
    alert("Please select at least one clothing category.");
    return;
  }

  selected.forEach(category => {
    wardrobeItems.push({
      name: category,
      category: category,
      image: imageURL
    });
  });

  saveWardrobeData();
  showWardrobe();
}
