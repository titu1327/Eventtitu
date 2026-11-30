import { auth, db, isFirebaseConfigured } from "./config.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  where
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
import { logFirebaseError, showFirebaseError, withFirebaseTimeout } from "./errors.js";

let currentUser = null;
let favorites = new Map();
let favoritesReady = false;

function getVenueId(button) {
  if (button.dataset.venueId) return button.dataset.venueId;
  const card = button.closest(".venue-card");
  const name = button.dataset.venue || card?.querySelector("h3")?.textContent;
  const venue = window.EventoraData?.venues?.find(item => item.name === name);
  if (venue?.id) button.dataset.venueId = venue.id;
  return button.dataset.venueId || "";
}

function showMessage(message, type = "error") {
  const region = document.getElementById("toast-region");
  if (!region) return;
  const item = document.createElement("div");
  item.className = `toast ${type}`;
  const text = document.createElement("span");
  text.textContent = message;
  item.appendChild(text);
  region.appendChild(item);
  window.setTimeout(() => item.remove(), 5000);
}

function renderFavoriteState() {
  document.querySelectorAll(".favorite-button").forEach(button => {
    const active = favorites.has(getVenueId(button));
    button.classList.toggle("active", active);
    button.setAttribute("aria-pressed", String(active));
  });
}

async function loadFavorites(user) {
  if (!user || !db) {
    favorites = new Map();
    favoritesReady = true;
    renderFavoriteState();
    return;
  }
  const snapshot = await withFirebaseTimeout(getDocs(query(
    collection(db, "favorites"),
    where("userId", "==", user.uid)
  )));
  favorites = new Map(snapshot.docs.map(item => [item.data().venueId, item.id]));
  favoritesReady = true;
  renderFavoriteState();
}

document.addEventListener("click", async event => {
  const target = event.target instanceof Element
    ? event.target.closest(".favorite-button")
    : null;
  if (!target) return;
  event.preventDefault();
  event.stopPropagation();

  const user = currentUser;
  if (!user) {
    showMessage("Log in to save venues to your favorites.");
    return;
  }
  if (!isFirebaseConfigured() || !db) {
    showMessage("Favorites are unavailable because Firebase is not configured.");
    return;
  }
  const venueId = getVenueId(target);
  if (!venueId) {
    showMessage("This venue is missing its listing ID and cannot be saved.");
    return;
  }

  target.disabled = true;
  try {
    if (!favoritesReady) await loadFavorites(user);
    if (currentUser?.uid !== user.uid) return;
    const existingId = favorites.get(venueId);
    if (existingId) {
      await deleteDoc(doc(db, "favorites", existingId));
      favorites.delete(venueId);
      showMessage("Venue removed from favorites.", "success");
    } else {
      const venue = await withFirebaseTimeout(getDoc(doc(db, "venues", venueId)));
      if (!venue.exists() || venue.data().status !== "approved") {
        showMessage("Only approved Firebase venue listings can be saved.");
        return;
      }
      const favorite = await addDoc(collection(db, "favorites"), {
        userId: user.uid,
        venueId,
        createdAt: serverTimestamp()
      });
      favorites.set(venueId, favorite.id);
      showMessage("Venue added to favorites.", "success");
    }
    renderFavoriteState();
  } catch (error) {
    showFirebaseError(error, "Favorite update", () => loadFavorites(currentUser));
  } finally {
    target.disabled = false;
  }
});

if (isFirebaseConfigured() && auth) {
  onAuthStateChanged(auth, user => {
    currentUser = user;
    favoritesReady = false;
    loadFavorites(user).catch(error => showFirebaseError(error, "Favorites", () => loadFavorites(currentUser)));
  }, error => {
    logFirebaseError("Favorites session check failed", error);
    showFirebaseError(error, "Favorites");
  });
}

new MutationObserver(renderFavoriteState).observe(document.body, {
  childList: true,
  subtree: true
});
