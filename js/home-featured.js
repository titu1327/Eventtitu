import { db, isFirebaseConfigured } from "./firebase/config.js";
import { collection, getDocs, query, where } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
import { showFirebaseError, withFirebaseTimeout } from "./firebase/errors.js";

async function loadFeaturedVenues() {
  if (!isFirebaseConfigured() || !db) return;

  try {
    const approvedVenues = await withFirebaseTimeout(getDocs(
      query(collection(db, "venues"), where("status", "==", "approved"))
    ));
    const bestVenues = approvedVenues.docs
      .map(document => ({ id: document.id, ...document.data() }))
      .filter(venue => venue.isAvailable !== false && venue.availabilityStatus !== "unavailable")
      .sort((first, second) => {
        const ratingDifference = Number(second.rating || second.averageRating || 0) -
          Number(first.rating || first.averageRating || 0);
        if (ratingDifference !== 0) return ratingDifference;
        return Number(second.reviewCount || 0) - Number(first.reviewCount || 0);
      })
      .slice(0, 4);

    if (bestVenues.length) {
      window.EventoraData.renderFeaturedVenues(bestVenues);
    }
  } catch (error) {
    showFirebaseError(error, "Featured venues", loadFeaturedVenues);
  }
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", loadFeaturedVenues, { once: true });
} else {
  loadFeaturedVenues();
}
