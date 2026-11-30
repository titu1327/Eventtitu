import { db, isFirebaseConfigured } from "./firebase/config.js";
import { doc, getDoc } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
import { showFirebaseError, withFirebaseTimeout } from "./firebase/errors.js";

async function loadFirestoreVenueDetails() {
  const venueId = new URLSearchParams(location.search).get("venueId");
  if (!venueId || !isFirebaseConfigured() || !db) return;

  try {
    const snapshot = await withFirebaseTimeout(getDoc(doc(db, "venues", venueId)));
    if (!snapshot.exists()) return;

    const venue = snapshot.data();
    document.title = `${venue.name || "Venue"} – Eventora`;
    document.getElementById("venue-name").textContent = venue.name || "Event venue";
    document.getElementById("venue-location").replaceChildren(
      Object.assign(document.createElement("i"), { dataset: { lucide: "map-pin" } }),
      document.createTextNode(` ${venue.address || venue.area || "Dhaka"}, ${venue.city || "Dhaka"}`)
    );
    const image = venue.images?.[0] || venue.image;
    if (image) {
      const imageUrl = new URL(image, location.href);
      if (imageUrl.protocol === "https:" || imageUrl.origin === location.origin) {
        document.getElementById("venue-image").style.backgroundImage = `url("${imageUrl.href}")`;
      }
    }
    const capacity = venue.capacity || venue.maxCapacity || "—";
    const price = venue.priceFrom ?? venue.price ?? "Contact for price";
    document.getElementById("venue-description").textContent =
      venue.description || `${venue.name || "This venue"} welcomes up to ${capacity} guests. Starting price: ৳${price}.`;
    const button = document.querySelector("#booking-form [type=submit]");
    if (button) button.dataset.ownerId = venue.ownerId || "";
    if (window.lucide) lucide.createIcons();
  } catch (error) {
    showFirebaseError(error, "Venue details", loadFirestoreVenueDetails);
  }
}

loadFirestoreVenueDetails();
