import { auth, db, isFirebaseConfigured, getMissingFirebaseConfigValues } from "./config.js";
import { onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  where
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
import { firebaseErrorMessage, logFirebaseError, withFirebaseTimeout } from "./errors.js";

const content = document.querySelector(".dashboard-content");
const status = document.createElement("div");
status.className = "firebase-status";
status.setAttribute("role", "status");
status.style.cssText = "margin-bottom:18px;padding:14px 16px;border:1px solid var(--border);border-radius:10px;background:var(--surface);color:var(--text);font-size:14px";
status.hidden = true;
content?.prepend(status);

function showStatus(message, canRetry = false) {
  status.replaceChildren(document.createTextNode(message));
  if (canRetry) {
    const retry = document.createElement("button");
    retry.className = "button button-ghost";
    retry.type = "button";
    retry.textContent = "Retry";
    retry.addEventListener("click", () => window.location.reload());
    status.append(" ", retry);
  }
  status.hidden = false;
}

function showProfileRecovery() {
  showStatus("Your user profile is missing. Return to login to retry profile setup.");
  const login = document.createElement("a");
  login.className = "button button-primary";
  login.href = "../login.html";
  login.textContent = "Return to login";
  status.append(" ", login);
}

function updateStat(id, value) {
  const element = document.getElementById(id);
  if (element) element.textContent = String(value);
}

function updateOverviewPanel(index, records, emptyMessage, titleFor, detailFor) {
  const panel = document.querySelectorAll(".dashboard-grid .dashboard-panel")[index];
  if (!panel) return;
  const empty = panel.querySelector(".empty-state");
  if (!empty) return;
  if (!records.length) {
    const message = empty.querySelector("p");
    if (message) message.textContent = emptyMessage;
    return;
  }
  const list = document.createElement("div");
  list.className = "dashboard-record-list";
  records.slice(0, 5).forEach(record => {
    const item = document.createElement("article");
    item.className = "dashboard-record";
    const copy = document.createElement("div");
    const title = document.createElement("strong");
    title.textContent = titleFor(record);
    const detail = document.createElement("p");
    detail.textContent = detailFor(record);
    copy.append(title, detail);
    item.appendChild(copy);
    list.appendChild(item);
  });
  empty.replaceWith(list);
}

async function loadOverview(user, role) {
  showStatus("Loading your dashboard data...");
  if (role === "organizer") {
    const [events, bookings] = await Promise.all([
      getDocs(query(collection(db, "events"), where("organizerId", "==", user.uid))),
      getDocs(query(collection(db, "bookings"), where("organizerId", "==", user.uid)))
    ]);
    const today = new Date().toISOString().slice(0, 10);
    const eventRecords = events.docs.map(item => ({ id: item.id, ...item.data() }));
    const upcoming = eventRecords.filter(item => item.eventDate >= today);
    const bookingRecords = bookings.docs.map(item => ({ id: item.id, ...item.data() }));
    updateStat("stat-events", events.size);
    updateStat("stat-upcoming", upcoming.length);
    updateStat("stat-bookings", bookings.size);
    updateStat("stat-pending", bookingRecords.filter(item => item.status === "pending").length);
    updateOverviewPanel(0, bookingRecords, "No recent activity yet.",
      item => item.venueName || "Venue booking",
      item => `${item.eventDate || "Date not set"} · ${item.status || "pending"}`);
    updateOverviewPanel(1, upcoming, "Your upcoming events will appear here.",
      item => item.title || "Untitled event",
      item => `${item.eventDate || "Date not set"} · ${item.status || "draft"}`);
  } else if (role === "owner" || role === "venueOwner") {
    const [venues, bookings] = await Promise.all([
      getDocs(query(collection(db, "venues"), where("ownerId", "==", user.uid))),
      getDocs(query(collection(db, "bookings"), where("ownerId", "==", user.uid)))
    ]);
    const venueRecords = venues.docs.map(item => ({ id: item.id, ...item.data() }));
    const bookingRecords = bookings.docs.map(item => ({ id: item.id, ...item.data() }));
    updateStat("stat-events", venueRecords.filter(item => item.status === "approved").length);
    updateStat("stat-bookings", bookingRecords.filter(item => item.status === "pending").length);
    updateStat("stat-upcoming", bookingRecords.filter(item => item.status === "accepted").length);
    const earnings = bookingRecords.reduce((sum, item) => {
      return item.status === "completed" ? sum + Number(item.totalPrice || 0) : sum;
    }, 0);
    const amount = document.querySelector(".stat-grid .stat-card:nth-child(4) strong");
    if (amount) amount.textContent = `৳${earnings.toLocaleString()}`;
    updateOverviewPanel(0, bookingRecords.filter(item => item.status === "pending"),
      "New booking requests will appear here.",
      item => item.venueName || "Venue booking",
      item => `${item.eventDate || "Date not set"} · ${item.status || "pending"}`);
    updateOverviewPanel(1, venueRecords, "No venues listed yet.",
      item => item.name || "Untitled venue",
      item => `${item.area || item.city || "Location not set"} · ${item.status || "pending"}`);
  } else if (role === "admin") {
    const [users, venues, events] = await Promise.all([
      getDocs(collection(db, "users")),
      getDocs(collection(db, "venues")),
      getDocs(collection(db, "events"))
    ]);
    const venueRecords = venues.docs.map(item => ({ id: item.id, ...item.data() }));
    updateStat("stat-events", users.size);
    updateStat("stat-bookings", venues.size);
    updateStat("stat-pending", venueRecords.filter(item => item.status === "pending").length);
    updateStat("stat-upcoming", events.size);
    updateOverviewPanel(0, venueRecords.filter(item => item.status === "pending"),
      "No pending venue approvals.",
      item => item.name || "Untitled venue",
      item => `${item.area || item.city || "Location not set"} · Pending`);
    const reportMessage = document.querySelectorAll(".dashboard-grid .dashboard-panel")[1]?.querySelector(".empty-state p");
    if (reportMessage) reportMessage.textContent = `${users.size} users · ${venues.size} venues · ${events.size} events.`;
  }
  status.hidden = true;
}

document.querySelectorAll(".sidebar-toggle").forEach(button => {
  button.addEventListener("click", () => document.querySelector(".sidebar")?.classList.toggle("open"));
});

document.querySelectorAll("[data-eventora-logout]").forEach(button => {
  button.addEventListener("click", async () => {
    button.disabled = true;
    try {
      await signOut(auth);
      try {
        sessionStorage.removeItem("eventora_pending_booking");
        localStorage.removeItem("eventora_pending_booking");
      } catch (error) {
        logFirebaseError("Could not clear the pending booking from browser storage", error);
      }
      window.location.href = "../index.html";
    } catch (error) {
      logFirebaseError("Logout failed", error);
      showStatus(firebaseErrorMessage(error, "Logout"), true);
      button.disabled = false;
    }
  });
});

if (!isFirebaseConfigured()) {
  showStatus(`Firebase configuration is missing: ${getMissingFirebaseConfigValues().join(", ")}.`, false);
} else {
  let authResolved = false;
  const authTimeout = window.setTimeout(() => {
    if (!authResolved) showStatus("Checking your Firebase session is taking longer than expected.", true);
  }, 10000);

  onAuthStateChanged(auth, async user => {
    authResolved = true;
    window.clearTimeout(authTimeout);
    if (!user) {
      window.location.href = "../login.html";
      return;
    }

    try {
      const profile = await withFirebaseTimeout(getDoc(doc(db, "users", user.uid)));
      if (!profile.exists()) {
        showProfileRecovery();
        return;
      }

      const data = profile.data();
      const role = data.role;
      const path = location.pathname.toLowerCase();
      const required = path.includes("/admin/")
        ? "admin"
        : path.includes("/owner/")
          ? "owner"
          : "organizer";
      const isOwnerRole = role === "owner" || role === "venueOwner";
      const authorized = required === "owner"
        ? isOwnerRole
        : role === required;

      if (!authorized) {
        const routes = {
          organizer: "../organizer/dashboard.html",
          owner: "../owner/dashboard.html",
          venueOwner: "../owner/dashboard.html",
          admin: "../admin/dashboard.html"
        };
        window.location.href = routes[role] || "../index.html";
        return;
      }

      const name = document.getElementById("dashboard-name");
      if (name) name.textContent = data.fullName || data.name || user.email || "Eventora";
      const extraLinks = role === "owner" || role === "venueOwner"
        ? [["Notifications", "notifications.html", "bell"], ["Settings", "settings.html", "settings"]]
        : role === "admin"
          ? [["Reviews", "reviews.html", "star"]]
          : [];
      const sidebarNav = document.querySelector(".sidebar-nav");
      extraLinks.forEach(([label, href, icon]) => {
        if (!sidebarNav || sidebarNav.querySelector(`a[href="${href}"]`)) return;
        const link = document.createElement("a");
        link.href = href;
        const glyph = document.createElement("i");
        glyph.dataset.lucide = icon;
        link.append(glyph, document.createTextNode(label));
        sidebarNav.appendChild(link);
      });
      if (window.lucide && extraLinks.length) window.lucide.createIcons();
      status.hidden = true;
      try {
        await withFirebaseTimeout(loadOverview(user, role));
      } catch (error) {
        logFirebaseError("Dashboard data could not be loaded", error);
        showStatus(firebaseErrorMessage(error, "Dashboard data"), true);
      }
    } catch (error) {
      logFirebaseError("Dashboard access check failed", error);
      showStatus(firebaseErrorMessage(error, "Dashboard access check"), true);
    }
  }, error => {
    authResolved = true;
    window.clearTimeout(authTimeout);
    logFirebaseError("Firebase authentication state check failed", error);
    showStatus(firebaseErrorMessage(error, "Session check"), true);
  });
}
