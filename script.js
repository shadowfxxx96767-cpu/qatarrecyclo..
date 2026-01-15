// ==================== PAGE NAVIGATION ====================
// Map button - just let it navigate to map.html normally
// Remove the JavaScript click handler since we want normal link behavior
const exploreMapBtn = document.getElementById("explore-map-btn");
if (exploreMapBtn) {
  // If it's a regular link to map.html, let it work normally
  // Remove any existing click handler
  exploreMapBtn.onclick = null;
  console.log("Map button will navigate to map.html");
}

// Back to home functionality - these still work for the hidden map page
const backToHomeBtn = document.getElementById("back-to-home");
if (backToHomeBtn) {
  backToHomeBtn.addEventListener("click", function (e) {
    e.preventDefault();
    document.getElementById("map-page").style.display = "none";
    document.getElementById("homepage").style.display = "block";
  });
}

const backToHome2 = document.getElementById("back-to-home-2");
if (backToHome2) {
  backToHome2.addEventListener("click", function (e) {
    e.preventDefault();
    document.getElementById("map-page").style.display = "none";
    document.getElementById("homepage").style.display = "block";
  });
}

const backToHomeFooter = document.getElementById("back-to-home-footer");
if (backToHomeFooter) {
  backToHomeFooter.addEventListener("click", function (e) {
    e.preventDefault();
    document.getElementById("map-page").style.display = "none";
    document.getElementById("homepage").style.display = "block";
  });
}

// ==================== CLEAN UP DUPLICATE IDS ====================
// You have 3 buttons with same ID "browse-resources-btn" - fix this!
// Check console for warnings
const duplicateButtons = document.querySelectorAll("#browse-resources-btn");
if (duplicateButtons.length > 1) {
  console.warn(
    `⚠️ Found ${duplicateButtons.length} buttons with same ID "browse-resources-btn"`
  );
  console.warn("IDs must be unique! Change them to:");
  console.warn("1. explore-map-btn (for map)");
  console.warn("2. browse-resources-btn (for resources)");
  console.warn("3. view-dashboard-btn (for dashboard)");
}

// ==================== NAVIGATION FUNCTIONALITY ====================
document.querySelectorAll("nav a").forEach((link) => {
  link.addEventListener("click", function (e) {
    // Only handle navigation if we're on the homepage
    if (document.getElementById("homepage").style.display !== "none") {
      e.preventDefault();

      // Remove active class from all links
      document
        .querySelectorAll("nav a")
        .forEach((a) => a.classList.remove("active"));

      // Add active class to clicked link
      this.classList.add("active");

      // Get the target section ID
      const targetId = this.getAttribute("href").substring(1);

      // Scroll to the target section
      if (targetId === "home") {
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else {
        const targetSection = document.getElementById(targetId);
        if (targetSection) {
          const offsetTop = targetSection.offsetTop - 80; // Account for header height
          window.scrollTo({ top: offsetTop, behavior: "smooth" });
        }
      }
    }
  });
});

// Update active nav link based on scroll position (homepage only)
window.addEventListener("scroll", function () {
  // Only update if we're on the homepage
  if (document.getElementById("homepage").style.display !== "none") {
    const sections = document.querySelectorAll("section[id]");
    const navLinks = document.querySelectorAll("nav a");

    let currentSection = "";

    sections.forEach((section) => {
      const sectionTop = section.offsetTop - 100;
      const sectionHeight = section.clientHeight;
      if (scrollY >= sectionTop && scrollY < sectionTop + sectionHeight) {
        currentSection = section.getAttribute("id");
      }
    });

    navLinks.forEach((link) => {
      link.classList.remove("active");
      if (
        link.getAttribute("href") === `#${currentSection}` ||
        (currentSection === "" && link.getAttribute("href") === "#home")
      ) {
        link.classList.add("active");
      }
    });
  }
});

// ==================== FIREBASE SEARCH FUNCTIONALITY ====================
async function performSearch(searchTerm) {
  const term = searchTerm.trim().toLowerCase();

  if (!term) {
    alert("Please enter something to search for");
    return;
  }

  console.log(`🔍 Searching for: "${term}"`);

  try {
    // First check if Firebase is available
    if (typeof firebase === "undefined") {
      throw new Error("Firebase not loaded");
    }

    // Check if db exists
    if (!db) {
      console.error("db is not defined. Checking Firebase...");

      // Try to initialize if not done
      if (!firebase.apps.length) {
        console.log("Initializing Firebase...");
        firebase.initializeApp(firebaseConfig);
      }

      // Try to get db again
      const db = firebase.firestore();
      if (!db) {
        throw new Error("Could not connect to database");
      }
    }

    console.log("Database connected, searching...");

    // Simple test: get all materials first
    const snapshot = await db.collection("materials").get();

    if (snapshot.empty) {
      alert("Database is empty! No materials found.");
      return;
    }

    console.log(`Found ${snapshot.size} total items in database`);

    // Search through all items
    const results = [];
    snapshot.forEach((doc) => {
      const data = doc.data();
      console.log(`Checking: ${data.name}`, data.keywords);

      // Check if search term matches
      if (
        data.name.toLowerCase().includes(term) ||
        (data.keywords &&
          data.keywords.some((keyword) => keyword.toLowerCase().includes(term)))
      ) {
        results.push({ id: doc.id, ...data });
      }
    });

    if (results.length > 0) {
      showSearchAlert(results, term);
    } else {
      // Show what's available
      const availableItems = [];
      snapshot.forEach((doc) => {
        availableItems.push(doc.data().name);
      });

      alert(
        `No results for "${searchTerm}".\n\nAvailable items:\n${availableItems
          .map((item) => `• ${item}`)
          .join("\n")}`
      );
    }
  } catch (error) {
    console.error("Search error details:", error);

    // More specific error messages
    if (error.message.includes("permission")) {
      alert("Database permission error. Check Firebase rules.");
    } else if (error.message.includes("Firebase not loaded")) {
      alert("Firebase not loaded. Refresh the page.");
    } else {
      alert(`Search error: ${error.message}\n\nTry: plastic, batteries, glass`);
    }
  }
}

function showSearchAlert(results, searchTerm) {
  const firstResult = results[0];

  const message = `🔍 Search results for "${searchTerm}":

📦 **${firstResult.name}**
🗂️ Category: ${firstResult.category}

♻️ **Disposal Instructions:**
${firstResult.disposal_instruction}

💡 **Recycling Tips:**
${firstResult.recycling_tips}


${results.length > 1 ? `\n📋 Found ${results.length} total results.` : ""}`;

  alert(message);
}

function showNoResultsAlert(searchTerm) {
  alert(
    `No results found for "${searchTerm}".\n\nTry searching for: plastic, batteries, glass, electronics, or clothing.`
  );
}

// ==================== FIREBASE AUTH FUNCTIONS ====================
function showAuthModal(tab = "signin") {
  document.getElementById("auth-modal").style.display = "block";
  switchAuthTab(tab);
}

function hideAuthModal() {
  document.getElementById("auth-modal").style.display = "none";
  // Clear form errors
  document.getElementById("signin-error").textContent = "";
  document.getElementById("signup-error").textContent = "";
}

function switchAuthTab(tab) {
  // Update tabs
  document
    .querySelectorAll(".auth-tab")
    .forEach((t) => t.classList.remove("active"));
  document
    .querySelector(`.auth-tab[data-tab="${tab}"]`)
    .classList.add("active");

  // Update forms
  document
    .querySelectorAll(".auth-form")
    .forEach((f) => f.classList.remove("active"));
  document.getElementById(`${tab}-form`).classList.add("active");

  // Update modal title
  document.getElementById("auth-modal-title").textContent =
    tab === "signin" ? "Sign In" : "Create Account";
}

// Sign Up Function
function signUp(email, password, name) {
  auth
    .createUserWithEmailAndPassword(email, password)
    .then((userCredential) => {
      // Update user profile
      const user = userCredential.user;
      return user.updateProfile({
        displayName: name,
      });
    })
    .then(() => {
      hideAuthModal();
      updateUIForLoggedInUser();
    })
    .catch((error) => {
      document.getElementById("signup-error").textContent = error.message;
    });
}

// Sign In Function
function signIn(email, password) {
  auth
    .signInWithEmailAndPassword(email, password)
    .then(() => {
      hideAuthModal();
      updateUIForLoggedInUser();
    })
    .catch((error) => {
      document.getElementById("signin-error").textContent = error.message;
    });
}

// Logout Function
function logout() {
  auth
    .signOut()
    .then(() => {
      updateUIForLoggedOutUser();
    })
    .catch((error) => {
      console.error("Logout error:", error);
    });
}

// Update UI based on auth state
function updateUIForLoggedInUser(user) {
  if (!user) user = auth.currentUser;

  document.getElementById("user-not-logged-in").style.display = "none";
  document.getElementById("user-logged-in").style.display = "flex";

  const greeting = user.displayName || user.email.split("@")[0];
  document.getElementById(
    "user-greeting"
  ).textContent = `Welcome, ${greeting}!`;
}

function updateUIForLoggedOutUser() {
  document.getElementById("user-not-logged-in").style.display = "block";
  document.getElementById("user-logged-in").style.display = "none";
}

// ==================== EVENT LISTENERS SETUP ====================
function setupAuthEventListeners() {
  // Modal open buttons
  document
    .getElementById("signin-btn")
    .addEventListener("click", () => showAuthModal("signin"));
  document
    .getElementById("signup-btn")
    .addEventListener("click", () => showAuthModal("signup"));

  // Modal close
  document
    .querySelector(".close-modal")
    .addEventListener("click", hideAuthModal);
  window.addEventListener("click", (e) => {
    if (e.target.id === "auth-modal") hideAuthModal();
  });

  // Tab switching
  document.querySelectorAll(".auth-tab").forEach((tab) => {
    tab.addEventListener("click", () => switchAuthTab(tab.dataset.tab));
  });

  // Form submissions
  document.getElementById("signup-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("signup-name").value;
    const email = document.getElementById("signup-email").value;
    const password = document.getElementById("signup-password").value;
    signUp(email, password, name);
  });

  document.getElementById("signin-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const email = document.getElementById("signin-email").value;
    const password = document.getElementById("signin-password").value;
    signIn(email, password);
  });

  // Logout button
  document.getElementById("logout-btn").addEventListener("click", logout);

  // Auth state observer
  auth.onAuthStateChanged((user) => {
    if (user) {
      updateUIForLoggedInUser(user);
    } else {
      updateUIForLoggedOutUser();
    }
  });
}

function setupSearchEventListeners() {
  // Get search elements
  const searchButton = document.querySelector(".search-btn");
  const searchInput = document.querySelector(".search-box");

  if (searchButton && searchInput) {
    // Button click
    searchButton.addEventListener("click", () => {
      performSearch(searchInput.value);
    });

    // Enter key
    searchInput.addEventListener("keypress", (e) => {
      if (e.key === "Enter") {
        performSearch(searchInput.value);
      }
    });
  }
}

// ==================== INITIALIZE EVERYTHING ====================
document.addEventListener("DOMContentLoaded", function () {
  console.log("DOM loaded, initializing...");

  // Setup auth event listeners
  setupAuthEventListeners();

  // Setup search event listeners
  setupSearchEventListeners();

  // Check Firebase after a short delay
  setTimeout(() => {
    if (typeof firebase !== "undefined") {
      console.log("Firebase loaded:", firebase.apps.length > 0);

      // Test connection
      if (db) {
        console.log("Database ready:", db);

        // Quick test query
        db.collection("materials")
          .get()
          .then((snap) => console.log(`Database has ${snap.size} items`))
          .catch((err) => console.error("Database test failed:", err));
      }
    } else {
      console.error("Firebase not loaded!");
    }
  }, 1000);
});
// Personal Reminders System (Local Storage - No Firebase needed)
let userReminders = [];

document.addEventListener("DOMContentLoaded", function () {
  loadReminders();
  setupRemindersUI();
});

function setupRemindersUI() {
  // Clear all reminders
  document
    .getElementById("clear-reminders-btn")
    .addEventListener("click", function () {
      if (
        userReminders.length > 0 &&
        confirm("Are you sure you want to clear all reminders?")
      ) {
        userReminders = [];
        saveReminders();
        displayReminders();
      }
    });
}

function deleteReminder(id) {
  userReminders = userReminders.filter((reminder) => reminder.id !== id);
  saveReminders();
  displayReminders();
}

function saveReminders() {
  // Save to localStorage (browser storage)
  localStorage.setItem("userRecyclingReminders", JSON.stringify(userReminders));
}

function loadReminders() {
  const saved = localStorage.getItem("userRecyclingReminders");
  if (saved) {
    userReminders = JSON.parse(saved);
  }
  displayReminders();
}

function displayReminders() {
  const container = document.getElementById("reminders-list");
  container.innerHTML = "";

  if (userReminders.length === 0) {
    container.innerHTML =
      '<li>No reminders yet. Click "Add New Reminder" to create your first personal reminder!</li>';
    return;
  }

  userReminders.forEach((reminder) => {
    const li = document.createElement("li");
    li.style.marginBottom = "10px";
    li.style.padding = "10px";
    li.style.background = "white";
    li.style.borderRadius = "6px";
    li.style.display = "flex";
    li.style.justifyContent = "space-between";
    li.style.alignItems = "center";

    li.innerHTML = `
      <div>
        <div style="font-weight: 500;">${reminder.text}</div>
        <small style="color: #666; font-size: 0.8rem;">Added: ${reminder.createdAt}</small>
      </div>
      <button class="delete-reminder" data-id="${reminder.id}" style="background: none; border: none; color: #b30c3e; cursor: pointer; padding: 5px;">
        <i class="fas fa-trash"></i>
      </button>
    `;

    container.appendChild(li);
  });

  // Add delete event listeners
  document.querySelectorAll(".delete-reminder").forEach((button) => {
    button.addEventListener("click", function () {
      const id = parseInt(this.getAttribute("data-id"));
      deleteReminder(id);
    });
  });
}
