import { auth, db, isFirebaseConfigured } from "./config.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import {
  addDoc,
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  where,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
import { firebaseErrorMessage, logFirebaseError, withFirebaseTimeout } from "./errors.js";

const form = document.getElementById("booking-form");
if (!form) {
  throw new Error("Booking form is missing.");
}

const params = new URLSearchParams(location.search);
const venueName = params.get("name") || "The Royal Convention Hall";
let currentUser = null;
let submitting = false;

function toast(message, type = "success") {
  const region = document.getElementById("toast-region");
  if (!region) return;
  const el = document.createElement("div");
  el.className = `toast ${type}`;
  const icon = document.createElement("i");
  icon.dataset.lucide = type === "success" ? "circle-check" : "circle-alert";
  const text = document.createElement("span");
  text.textContent = message;
  el.append(icon, text);
  region.appendChild(el);
  if (window.lucide) lucide.createIcons();
  setTimeout(() => el.remove(), 4000);
}

function createAuthModal() {
  if (document.getElementById("login-required-modal")) return;
  const modal = document.createElement("div");
  modal.id = "login-required-modal";
  modal.className = "auth-modal-backdrop";
  modal.hidden = true;
  modal.innerHTML = `
    <div class="auth-modal" role="dialog" aria-modal="true" aria-labelledby="login-required-title">
      <button class="icon-button auth-modal-close" type="button" aria-label="Close"><i data-lucide="x"></i></button>
      <div class="auth-modal-icon"><i data-lucide="lock-keyhole"></i></div>
      <h2 id="login-required-title">Login Required</h2>
      <p>Please sign in or create an account to book your preferred venue on Eventora.</p>
      <div class="auth-modal-actions">
        <a class="button button-primary" id="auth-modal-login" href="#">Login</a>
        <a class="button button-secondary" id="auth-modal-register" href="#">Create Account</a>
      </div>
    </div>`;
  document.body.appendChild(modal);
  if (window.lucide) lucide.createIcons();
}

function savePendingBooking() {
  const data = new FormData(form);
  try {
    sessionStorage.setItem("eventora_pending_booking", JSON.stringify({
      venueName,
      venueId: params.get("venueId") || venueName,
      eventDate: data.get("eventDate"),
      startTime: data.get("startTime"),
      endTime: data.get("endTime"),
      guestCount: Number(data.get("guestCount"))
    }));
  } catch (error) {
    logFirebaseError("Could not save the pending booking in browser storage", error);
  }
}

function restorePendingBooking() {
  try {
    const raw = sessionStorage.getItem("eventora_pending_booking");
    if (!raw) return;
    const booking = JSON.parse(raw);
    if (booking.venueName !== venueName) return;
    if (booking.eventDate) form.querySelector("[name=eventDate]").value = booking.eventDate;
    if (booking.startTime) form.querySelector("[name=startTime]").value = booking.startTime;
    if (booking.endTime) form.querySelector("[name=endTime]").value = booking.endTime;
    if (booking.guestCount) form.querySelector("[name=guestCount]").value = booking.guestCount;
  } catch (error) {
    logFirebaseError("Could not restore pending booking", error);
  }
}

function showAuthModal() {
  createAuthModal();
  savePendingBooking();
  const modal = document.getElementById("login-required-modal");
  const returnUrl = `venue-details.html?name=${encodeURIComponent(venueName)}${params.get("venueId") ? `&venueId=${encodeURIComponent(params.get("venueId"))}` : ""}`;
  modal.querySelector("#auth-modal-login").href = `login.html?return=${encodeURIComponent(returnUrl)}`;
  modal.querySelector("#auth-modal-register").href = `register.html?return=${encodeURIComponent(returnUrl)}`;
  modal.hidden = false;
  modal.querySelector(".auth-modal-close").onclick = () => {
    modal.hidden = true;
  };
  modal.onclick = event => {
    if (event.target === modal) modal.hidden = true;
  };
  modal.querySelector("#auth-modal-login").focus();
}

function validateBooking(data) {
  const venueId = params.get("venueId") || venueName;
  const eventDate = data.get("eventDate");
  const startTime = data.get("startTime");
  const endTime = data.get("endTime");
  const guestCount = Number(data.get("guestCount"));
  if (!venueId) return "Venue information is missing.";
  if (!eventDate) return "Please select an event date.";
  if (!startTime || !endTime) return "Please select the start and end times.";
  if (startTime >= endTime) return "End time must be later than start time.";
  if (!Number.isInteger(guestCount) || guestCount < 1) return "Please enter a valid guest count.";
  if (new Date(`${eventDate}T${startTime}`) <= new Date()) return "Please choose a future event date and time.";
  return null;
}

form.addEventListener("submit", async event => {
  event.preventDefault();
  if (submitting) return;
  if (!currentUser) {
    showAuthModal();
    return;
  }
  if (!isFirebaseConfigured()) {
    toast("Firebase is not configured. Contact the administrator.", "error");
    return;
  }

  const data = new FormData(form);
  const error = validateBooking(data);
  if (error) {
    toast(error, "error");
    return;
  }

  submitting = true;
  const submit = form.querySelector("[type=submit]");
  const originalText = submit.textContent;
  submit.disabled = true;
  submit.textContent = "Submitting...";

  try {
    const venueId = params.get("venueId") || venueName;
    const eventDate = data.get("eventDate");
    const startTime = data.get("startTime");
    const endTime = data.get("endTime");

    const venueSnapshot = await withFirebaseTimeout(getDoc(doc(db, "venues", venueId)));
    if (!venueSnapshot.exists() || venueSnapshot.data().status !== "approved") {
      toast("This venue is not currently available for booking.", "error");
      return;
    }
    const ownerId = venueSnapshot.data().ownerId;
    if (typeof ownerId !== "string" || !ownerId) {
      toast("This venue is missing its owner information. Please contact support.", "error");
      return;
    }

    const duplicateQuery = query(
      collection(db, "bookings"),
      where("organizerId", "==", currentUser.uid),
      where("venueId", "==", venueId),
      where("eventDate", "==", eventDate),
      where("status", "in", ["pending", "accepted"])
    );
    const duplicates = await withFirebaseTimeout(getDocs(duplicateQuery));
    if (!duplicates.empty) {
      toast("You already have an active booking request for this venue and date.", "error");
      return;
    }

    await addDoc(collection(db, "bookings"), {
      organizerId: currentUser.uid,
      ownerId,
      venueId,
      venueName,
      eventId: "",
      eventDate,
      startTime,
      endTime,
      guestCount: Number(data.get("guestCount")),
      totalPrice: 0,
      status: "pending",
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });
    try {
      sessionStorage.removeItem("eventora_pending_booking");
    } catch (error) {
      logFirebaseError("Could not clear the pending booking from browser storage", error);
    }
    form.reset();
    toast("Booking request submitted successfully.");
  } catch (error) {
    logFirebaseError("Booking submission failed", error);
    toast(firebaseErrorMessage(error, "Booking submission"), "error");
  } finally {
    submitting = false;
    submit.disabled = false;
    submit.textContent = originalText;
  }
});

if (isFirebaseConfigured()) {
  onAuthStateChanged(auth, user => {
    currentUser = user;
  });
  restorePendingBooking();
} else {
  currentUser = null;
}
