import { auth, db, isFirebaseConfigured } from "./config.js";
import {
  onAuthStateChanged,
  sendPasswordResetEmail,
  signOut
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  updateDoc,
  where
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
import { firebaseErrorMessage, logFirebaseError, withFirebaseTimeout } from "./errors.js";

const page = document.body.dataset.dashboardPage;
const role = document.body.dataset.dashboardRole;
const root = document.getElementById("dashboard-section-root");
const toastRegion = document.getElementById("toast-region");

class FormValidationError extends Error {}

const menus = {
  organizer: [
    ["Overview", "dashboard.html", "layout-dashboard"],
    ["Create event", "create-event.html", "circle-plus"],
    ["My events", "my-events.html", "calendar-days"],
    ["My bookings", "my-bookings.html", "book-open"],
    ["Favorites", "favorites.html", "heart"],
    ["Budget", "budget.html", "wallet-cards"],
    ["Notifications", "notifications.html", "bell"],
    ["Profile", "profile.html", "user"],
    ["Settings", "settings.html", "settings"]
  ],
  owner: [
    ["Overview", "dashboard.html", "layout-dashboard"],
    ["Add venue", "add-venue.html", "circle-plus"],
    ["My venues", "my-venues.html", "building-2"],
    ["Booking requests", "booking-requests.html", "book-open"],
    ["Availability", "availability.html", "calendar-days"],
    ["Reviews", "reviews.html", "star"],
    ["Earnings", "earnings.html", "badge-dollar-sign"],
    ["Notifications", "notifications.html", "bell"],
    ["Profile", "profile.html", "user"],
    ["Settings", "settings.html", "settings"]
  ],
  admin: [
    ["Overview", "dashboard.html", "layout-dashboard"],
    ["Users", "users.html", "users"],
    ["Venues", "venues.html", "building-2"],
    ["Events", "events.html", "calendar-days"],
    ["Bookings", "bookings.html", "book-open"],
    ["Reviews", "reviews.html", "star"],
    ["Reports", "reports.html", "flag"],
    ["Settings", "settings.html", "settings"]
  ]
};

const titles = {
  "create-event": "Create event",
  "my-events": "My events",
  "my-bookings": "My bookings",
  favorites: "Favorites",
  budget: "Budget",
  notifications: "Notifications",
  profile: "Profile",
  settings: "Settings",
  "add-venue": "Add venue",
  "my-venues": "My venues",
  "booking-requests": "Booking requests",
  availability: "Availability",
  reviews: "Reviews",
  earnings: "Earnings",
  users: "Users",
  venues: "Venues",
  events: "Events",
  bookings: "Bookings",
  reports: "Reports"
};

function toast(message, type = "error") {
  if (!toastRegion) return;
  const item = document.createElement("div");
  item.className = `toast ${type}`;
  item.textContent = message;
  toastRegion.appendChild(item);
  window.setTimeout(() => item.remove(), 5000);
}

function node(tag, text, className) {
  const element = document.createElement(tag);
  if (text !== undefined) element.textContent = text;
  if (className) element.className = className;
  return element;
}

function button(text, onClick, className = "button button-primary") {
  const element = node("button", text, className);
  element.type = "button";
  element.addEventListener("click", onClick);
  return element;
}

function field(form, labelText, name, type = "text", required = false, options = {}) {
  const label = node("label", labelText);
  let input;
  if (type === "textarea") {
    input = document.createElement("textarea");
    input.rows = 4;
  } else if (type === "select") {
    input = document.createElement("select");
    (options.values || []).forEach(value => {
      const option = node("option", value);
      option.value = value;
      input.appendChild(option);
    });
  } else {
    input = document.createElement("input");
    input.type = type;
  }
  input.name = name;
  input.required = required;
  if (options.min !== undefined) input.min = String(options.min);
  if (options.step !== undefined) input.step = String(options.step);
  if (options.placeholder) input.placeholder = options.placeholder;
  label.appendChild(input);
  form.appendChild(label);
  return input;
}

function setBusy(form, busy, busyText = "Saving...") {
  const submit = form.querySelector('[type="submit"]');
  if (!submit) return;
  if (busy) {
    submit.dataset.originalText = submit.textContent;
    submit.textContent = busyText;
  } else {
    submit.textContent = submit.dataset.originalText || "Save";
  }
  submit.disabled = busy;
}

async function submitForm(form, action, successText) {
  if (!form.reportValidity()) return;
  setBusy(form, true);
  try {
    await action(new FormData(form));
    toast(successText, "success");
    form.reset();
  } catch (error) {
    if (error instanceof FormValidationError) {
      toast(error.message);
    } else {
      logFirebaseError(`${titles[page] || page} action failed`, error);
      toast(firebaseErrorMessage(error, titles[page] || "Save"));
    }
  } finally {
    setBusy(form, false);
  }
}

function sectionPanel(title) {
  const panel = node("section", undefined, "dashboard-panel");
  panel.appendChild(node("h2", title));
  const content = root.querySelector(".dashboard-content") || root;
  content.appendChild(panel);
  return panel;
}

function showEmpty(panel, text) {
  const empty = node("div", undefined, "empty-state");
  empty.appendChild(node("p", text));
  panel.appendChild(empty);
}

function showRetry(message) {
  root.replaceChildren();
  const panel = sectionPanel("Could not load this page");
  panel.appendChild(node("p", message));
  panel.appendChild(button("Retry", () => window.location.reload()));
}

function createFrame(user, profile) {
  const shell = node("div", undefined, "dashboard-shell");
  const aside = node("aside", undefined, "sidebar");
  const brand = node("a", undefined, "brand");
  brand.href = "../index.html";
  const brandMark = node("span", undefined, "brand-mark");
  const brandImage = node("img");
  brandImage.src = "../assets/eventora-brand-icon.jpg";
  brandImage.alt = "";
  brandImage.setAttribute("aria-hidden", "true");
  brandMark.appendChild(brandImage);
  brand.append(brandMark, node("span", "Eventora"));
  aside.appendChild(brand);

  const nav = node("nav", undefined, "sidebar-nav");
  nav.setAttribute("aria-label", "Dashboard navigation");
  (menus[role] || []).forEach(([label, href, icon]) => {
    const link = node("a");
    link.href = href;
    if (href === `${page}.html`) link.classList.add("active");
    const glyph = node("i");
    glyph.dataset.lucide = icon;
    link.append(glyph, document.createTextNode(label));
    nav.appendChild(link);
  });
  aside.appendChild(nav);
  aside.appendChild(button("Logout", async event => {
    const target = event.currentTarget;
    target.disabled = true;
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
      logFirebaseError("Dashboard logout failed", error);
      toast(firebaseErrorMessage(error, "Logout"));
      target.disabled = false;
    }
  }, "button button-ghost"));

  const main = node("main", undefined, "dashboard-main");
  const topbar = node("header", undefined, "dashboard-topbar");
  const menuToggle = button("", () => aside.classList.toggle("open"), "icon-button sidebar-toggle");
  menuToggle.setAttribute("aria-label", "Toggle dashboard navigation");
  const menuIcon = node("i");
  menuIcon.dataset.lucide = "menu";
  menuToggle.appendChild(menuIcon);
  topbar.appendChild(menuToggle);
  const themeToggle = button("", () => {}, "icon-button theme-toggle");
  themeToggle.setAttribute("aria-label", "Switch theme");
  const themeIcon = node("i");
  themeIcon.dataset.lucide = document.documentElement.dataset.theme === "dark" ? "sun" : "moon";
  themeToggle.appendChild(themeIcon);
  topbar.appendChild(themeToggle);
  const name = node("strong", profile.fullName || profile.name || user.email || "Eventora");
  name.id = "dashboard-name";
  topbar.appendChild(name);
  main.appendChild(topbar);
  const content = node("section", undefined, "dashboard-content");
  content.appendChild(node("h1", titles[page] || "Dashboard"));
  main.appendChild(content);
  shell.append(aside, main);
  root.replaceChildren(shell);
  if (window.lucide) window.lucide.createIcons();
  return content;
}

async function readOwned(collectionName, fieldName, uid) {
  const result = await getDocs(query(
    collection(db, collectionName),
    where(fieldName, "==", uid)
  ));
  return result.docs.map(snapshot => ({ id: snapshot.id, ...snapshot.data() }));
}

function addRecordList(content, heading, records, getTitle, getDetail, action) {
  const panel = node("section", undefined, "dashboard-panel");
  panel.appendChild(node("h2", heading));
  if (!records.length) {
    showEmpty(panel, "No records to display yet.");
  } else {
    const list = node("div", undefined, "dashboard-record-list");
    records.forEach(record => {
      const item = node("article", undefined, "dashboard-record");
      const copy = node("div");
      copy.append(node("strong", getTitle(record)), node("p", getDetail(record)));
      item.appendChild(copy);
      if (action) {
        const control = action(record);
        if (control) item.appendChild(control);
      }
      list.appendChild(item);
    });
    panel.appendChild(list);
  }
  content.appendChild(panel);
  return panel;
}

function bookingAction(record, label, status) {
  return button(label, async event => {
    const target = event.currentTarget;
    target.disabled = true;
    try {
      await updateDoc(doc(db, "bookings", record.id), {
        status,
        updatedAt: serverTimestamp()
      });
      record.status = status;
      toast(`Booking ${status}.`, "success");
      target.replaceWith(node("span", status));
    } catch (error) {
      logFirebaseError("Booking status update failed", error);
      toast(firebaseErrorMessage(error, "Booking update"));
      target.disabled = false;
    }
  }, "button button-ghost");
}

function addCreateEvent(content, user) {
  const panel = sectionPanel("Event details");
  const form = node("form", undefined, "form-grid");
  field(form, "Event title", "title", "text", true);
  field(form, "Description", "description", "textarea");
  field(form, "Event date", "eventDate", "date", true);
  field(form, "Start time", "startTime", "time");
  field(form, "End time", "endTime", "time");
  field(form, "Location", "place", "text", true);
  field(form, "Category", "category");
  field(form, "Capacity", "capacity", "number", false, { min: 1, step: 1 });
  field(form, "Ticket price (BDT)", "ticketPrice", "number", false, { min: 0, step: 0.01 });
  field(form, "Registration URL", "registrationUrl", "url");
  const submit = node("button", "Save event", "button button-primary");
  submit.type = "submit";
  form.appendChild(submit);
  form.addEventListener("submit", event => {
    event.preventDefault();
    submitForm(form, async data => {
      const start = String(data.get("startTime") || "");
      const end = String(data.get("endTime") || "");
      if (start && end && start >= end) throw new FormValidationError("End time must be later than start time.");
      const eventDate = String(data.get("eventDate") || "");
      if (eventDate && eventDate < new Date().toISOString().slice(0, 10)) {
        throw new FormValidationError("Choose a future event date.");
      }
      const record = {
        organizerId: user.uid,
        title: String(data.get("title")).trim(),
        description: String(data.get("description") || "").trim(),
        eventDate,
        startTime: start,
        endTime: end,
        place: String(data.get("place") || "").trim(),
        category: String(data.get("category") || "").trim(),
        status: "draft",
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      };
      const capacity = Number(data.get("capacity"));
      const ticketPrice = Number(data.get("ticketPrice"));
      if (data.get("capacity")) record.capacity = capacity;
      if (data.get("ticketPrice")) record.ticketPrice = ticketPrice;
      const registrationUrl = String(data.get("registrationUrl") || "").trim();
      if (registrationUrl) record.registrationUrl = registrationUrl;
      await addDoc(collection(db, "events"), record);
    }, "Draft event saved.");
  });
  panel.appendChild(form);
}

function addVenueForm(content, user) {
  const panel = sectionPanel("Venue details");
  const form = node("form", undefined, "form-grid");
  field(form, "Venue name", "name", "text", true);
  field(form, "Area", "area", "text", true);
  field(form, "Category", "category", "text", true);
  field(form, "Address", "address");
  field(form, "City", "city");
  field(form, "Description", "description", "textarea");
  field(form, "Starting price (BDT)", "price", "number", false, { min: 0, step: 0.01 });
  field(form, "Maximum capacity", "capacity", "number", false, { min: 1, step: 1 });
  field(form, "Facilities (comma separated)", "facilities");
  field(form, "Image URL", "image", "url");
  const submit = node("button", "Submit venue for review", "button button-primary");
  submit.type = "submit";
  form.appendChild(submit);
  form.addEventListener("submit", event => {
    event.preventDefault();
    submitForm(form, async data => {
      const record = {
        ownerId: user.uid,
        name: String(data.get("name")).trim(),
        area: String(data.get("area")).trim(),
        category: String(data.get("category")).trim(),
        status: "pending",
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      };
      for (const key of ["address", "city", "description", "image"]) {
        const value = String(data.get(key) || "").trim();
        if (value) record[key] = value;
      }
      if (data.get("price")) record.price = Number(data.get("price"));
      if (data.get("capacity")) record.capacity = Number(data.get("capacity"));
      const facilities = String(data.get("facilities") || "")
        .split(",").map(value => value.trim()).filter(Boolean).slice(0, 50);
      if (facilities.length) record.facilities = facilities;
      await addDoc(collection(db, "venues"), record);
    }, "Venue submitted for administrator review.");
  });
  panel.appendChild(form);
}

function addProfileForm(content, user, profile) {
  const panel = sectionPanel("Account profile");
  const form = node("form", undefined, "form-grid");
  field(form, "Full name", "fullName", "text", true).value = profile.fullName || profile.name || "";
  const email = field(form, "Email address", "email", "email");
  email.value = profile.email || user.email || "";
  email.readOnly = true;
  field(form, "Phone", "phone").value = profile.phone || "";
  field(form, "Country", "country").value = profile.country || "";
  const submit = node("button", "Save profile", "button button-primary");
  submit.type = "submit";
  form.appendChild(submit);
  form.addEventListener("submit", event => {
    event.preventDefault();
    submitForm(form, async data => {
      const fullName = String(data.get("fullName") || "").trim();
      const update = {
        fullName,
        name: fullName,
        photoURL: user.photoURL || "",
        phone: String(data.get("phone") || "").trim(),
        country: String(data.get("country") || "").trim(),
        updatedAt: serverTimestamp()
      };
      await updateDoc(doc(db, "users", user.uid), update);
      profile.fullName = fullName;
      profile.name = fullName;
      const headerName = document.getElementById("dashboard-name");
      if (headerName) headerName.textContent = fullName;
    }, "Profile updated.");
  });
  panel.appendChild(form);
}

async function renderPage(content, user, profile) {
  if (page === "create-event") return addCreateEvent(content, user);
  if (page === "add-venue") return addVenueForm(content, user);
  if (page === "profile") return addProfileForm(content, user, profile);
  if (page === "settings") {
    const panel = sectionPanel("Account security");
    panel.appendChild(node("p", `Password reset instructions will be sent to ${user.email || "your account email"}.`));
    panel.appendChild(button("Send password reset email", async event => {
      const target = event.currentTarget;
      target.disabled = true;
      try {
        await sendPasswordResetEmail(auth, user.email);
        toast("Password reset email sent.", "success");
      } catch (error) {
        logFirebaseError("Password reset from dashboard failed", error);
        toast(firebaseErrorMessage(error, "Password reset"));
      } finally {
        target.disabled = false;
      }
    }));
    return;
  }
  if (page === "my-events") {
    const records = await readOwned("events", "organizerId", user.uid);
    return addRecordList(content, "Events created by you", records,
      record => record.title || "Untitled event",
      record => `${record.eventDate || "Date not set"} · ${record.status || "draft"}`);
  }
  if (page === "availability") {
    const records = await readOwned("venues", "ownerId", user.uid);
    return addRecordList(content, "Venue availability", records,
      record => record.name || "Untitled venue",
      record => record.isAvailable === false ? "Not available" : "Available for booking",
      record => button(record.isAvailable === false ? "Set available" : "Set unavailable", async event => {
        const target = event.currentTarget;
        target.disabled = true;
        const nextAvailability = record.isAvailable === false;
        try {
          await updateDoc(doc(db, "venues", record.id), {
            isAvailable: nextAvailability,
            updatedAt: serverTimestamp()
          });
          record.isAvailable = nextAvailability;
          toast(`Venue marked ${nextAvailability ? "available" : "unavailable"}.`, "success");
          target.textContent = nextAvailability ? "Set unavailable" : "Set available";
          target.disabled = false;
        } catch (error) {
          logFirebaseError("Venue availability update failed", error);
          toast(firebaseErrorMessage(error, "Availability update"));
          target.disabled = false;
        }
      }, "button button-ghost"));
  }
  if (page === "my-bookings" || page === "booking-requests" || page === "bookings") {
    const isOwnerView = role === "owner" || role === "admin";
    const fieldName = isOwnerView ? "ownerId" : "organizerId";
    const records = role === "admin"
      ? (await getDocs(collection(db, "bookings"))).docs.map(snapshot => ({ id: snapshot.id, ...snapshot.data() }))
      : await readOwned("bookings", fieldName, user.uid);
    const heading = page === "booking-requests" ? "Requests for your venues" :
        page === "my-bookings" ? "Your booking requests" : "All bookings";
    return addRecordList(content, heading, records,
      record => record.venueName || "Venue booking",
      record => `${record.eventDate || "Date not set"} · ${record.startTime || ""}–${record.endTime || ""} · ${record.status || "pending"}`,
      record => {
        if (role === "owner" && record.status === "pending") {
          const actions = node("div", undefined, "dashboard-record-actions");
          actions.append(
            bookingAction(record, "Accept", "accepted"),
            bookingAction(record, "Reject", "rejected")
          );
          return actions;
        }
        if (role === "owner" && record.status === "accepted") {
          return bookingAction(record, "Mark complete", "completed");
        }
        if (role === "organizer" && ["pending", "accepted"].includes(record.status)) {
          return bookingAction(record, "Cancel", "cancelled");
        }
        if (role === "admin" && ["pending", "accepted"].includes(record.status)) {
          return bookingAction(record, "Cancel", "cancelled");
        }
        return null;
      });
  }
  if (page === "my-venues" || page === "venues") {
    const records = role === "admin"
      ? (await getDocs(collection(db, "venues"))).docs.map(snapshot => ({ id: snapshot.id, ...snapshot.data() }))
      : await readOwned("venues", "ownerId", user.uid);
    return addRecordList(content, role === "admin" ? "All venues" : "Your venue listings", records,
      record => record.name || "Untitled venue",
      record => `${record.area || record.city || "Location not set"} · ${record.status || "pending"}`,
      record => role !== "admin" || !["pending", "rejected"].includes(record.status)
        ? null
        : button("Approve", async event => {
          const target = event.currentTarget;
          target.disabled = true;
          try {
            await updateDoc(doc(db, "venues", record.id), {
              status: "approved",
              updatedAt: serverTimestamp()
            });
            record.status = "approved";
            toast("Venue approved.", "success");
            target.replaceWith(node("span", "approved"));
          } catch (error) {
            logFirebaseError("Venue approval failed", error);
            toast(firebaseErrorMessage(error, "Venue approval"));
            target.disabled = false;
          }
        }, "button button-ghost"));
  }
  if (page === "favorites") {
    const records = await readOwned("favorites", "userId", user.uid);
    const panel = addRecordList(content, "Saved venues", records,
      record => record.venueName || `Venue ${record.venueId}`,
      record => record.venueId,
      record => button("Remove", async event => {
        const target = event.currentTarget;
        target.disabled = true;
        try {
          await deleteDoc(doc(db, "favorites", record.id));
          target.closest(".dashboard-record")?.remove();
          toast("Favorite removed.", "success");
        } catch (error) {
          logFirebaseError("Favorite removal failed", error);
          toast(firebaseErrorMessage(error, "Favorite removal"));
          target.disabled = false;
        }
      }, "button button-ghost"));
    const formPanel = sectionPanel("Save a venue");
    const form = node("form", undefined, "form-grid");
    field(form, "Venue document ID", "venueId", "text", true);
    const submit = node("button", "Add to favorites", "button button-primary");
    submit.type = "submit";
    form.appendChild(submit);
    form.addEventListener("submit", event => {
      event.preventDefault();
      submitForm(form, async data => {
        const venueId = String(data.get("venueId") || "").trim();
        const venue = await getDoc(doc(db, "venues", venueId));
        if (!venue.exists() || venue.data().status !== "approved") {
          throw new FormValidationError("Only an approved venue can be saved.");
        }
        await addDoc(collection(db, "favorites"), {
          userId: user.uid,
          venueId,
          createdAt: serverTimestamp()
        });
      }, "Venue added to favorites.");
    });
    formPanel.appendChild(form);
    return panel;
  }
  if (page === "budget") {
    const panel = sectionPanel("Add budget item");
    const form = node("form", undefined, "form-grid");
    field(form, "Item", "title", "text", true);
    field(form, "Amount", "amount", "number", true, { min: 0, step: 0.01 });
    field(form, "Currency", "currency", "select", true, { values: ["BDT", "USD", "GBP", "EUR"] });
    field(form, "Notes", "notes", "textarea");
    const submit = node("button", "Save budget item", "button button-primary");
    submit.type = "submit";
    form.appendChild(submit);
    form.addEventListener("submit", event => {
      event.preventDefault();
      submitForm(form, async data => addDoc(collection(db, "budgets"), {
        organizerId: user.uid,
        title: String(data.get("title")).trim(),
        amount: Number(data.get("amount")),
        currency: String(data.get("currency")),
        notes: String(data.get("notes") || "").trim(),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      }), "Budget item saved.");
    });
    panel.appendChild(form);
    const records = await readOwned("budgets", "organizerId", user.uid);
    return addRecordList(content, "Your budget items", records,
      record => record.title,
      record => `${record.currency} ${Number(record.amount || 0).toLocaleString()}${record.notes ? ` · ${record.notes}` : ""}`);
  }
  if (page === "notifications") {
    const records = await readOwned("notifications", "userId", user.uid);
    return addRecordList(content, "Your notifications", records,
      record => record.title || "Notification",
      record => record.message || "",
      record => record.read ? null : button("Mark read", async event => {
        const target = event.currentTarget;
        target.disabled = true;
        try {
          await updateDoc(doc(db, "notifications", record.id), { read: true });
          record.read = true;
          toast("Notification marked as read.", "success");
          target.replaceWith(node("span", "Read"));
        } catch (error) {
          logFirebaseError("Notification update failed", error);
          toast(firebaseErrorMessage(error, "Notification update"));
          target.disabled = false;
        }
      }, "button button-ghost"));
  }
  if (page === "reviews") {
    const records = role === "admin"
      ? (await getDocs(collection(db, "reviews"))).docs.map(snapshot => ({ id: snapshot.id, ...snapshot.data() }))
      : (await getDocs(query(collection(db, "reviews"), where("status", "==", "published"))))
        .docs.map(snapshot => ({ id: snapshot.id, ...snapshot.data() }));
    return addRecordList(content, role === "admin" ? "All reviews" : "Published venue reviews", records,
      record => `${record.rating || 0}/5 · ${record.venueId || "Venue"}`,
      record => record.comment || "No written feedback.",
      record => role !== "admin" || record.status !== "pending"
        ? null
        : button("Publish", async event => {
          const target = event.currentTarget;
          target.disabled = true;
          try {
            await updateDoc(doc(db, "reviews", record.id), {
              status: "published",
              updatedAt: serverTimestamp()
            });
            target.replaceWith(node("span", "published"));
            toast("Review published.", "success");
          } catch (error) {
            logFirebaseError("Review publication failed", error);
            toast(firebaseErrorMessage(error, "Review update"));
            target.disabled = false;
          }
        }, "button button-ghost"));
  }
  if (page === "earnings") {
    const records = await readOwned("bookings", "ownerId", user.uid);
    const completed = records.filter(record => record.status === "completed");
    const amount = completed.reduce((sum, record) => sum + Number(record.totalPrice || 0), 0);
    const panel = sectionPanel("Completed booking earnings");
    panel.appendChild(node("p", `BDT ${amount.toLocaleString()} across ${completed.length} completed booking${completed.length === 1 ? "" : "s"}.`));
    return addRecordList(content, "Completed bookings", completed,
      record => record.venueName || "Venue booking",
      record => `${record.eventDate || "Date not set"} · BDT ${Number(record.totalPrice || 0).toLocaleString()}`);
  }
  if (page === "users") {
    const records = (await getDocs(collection(db, "users"))).docs.map(snapshot => ({ id: snapshot.id, ...snapshot.data() }));
    return addRecordList(content, "Registered accounts", records,
      record => record.fullName || record.name || record.email || record.uid,
      record => `${record.email || ""} · ${record.role || "unassigned"}`);
  }
  if (page === "events") {
    const records = (await getDocs(collection(db, "events"))).docs.map(snapshot => ({ id: snapshot.id, ...snapshot.data() }));
    return addRecordList(content, "All events", records,
      record => record.title || "Untitled event",
      record => `${record.eventDate || "Date not set"} · ${record.status || "draft"}`,
      record => ["published", "pending", "draft"].includes(record.status)
        ? button("Cancel event", async event => {
          const target = event.currentTarget;
          target.disabled = true;
          try {
            await updateDoc(doc(db, "events", record.id), {
              status: "cancelled",
              updatedAt: serverTimestamp()
            });
            target.replaceWith(node("span", "cancelled"));
            toast("Event cancelled.", "success");
          } catch (error) {
            logFirebaseError("Event cancellation failed", error);
            toast(firebaseErrorMessage(error, "Event update"));
            target.disabled = false;
          }
        }, "button button-ghost")
        : null);
  }
  if (page === "reports") {
    const [users, venues, events, bookings] = await Promise.all([
      getDocs(collection(db, "users")),
      getDocs(collection(db, "venues")),
      getDocs(collection(db, "events")),
      getDocs(collection(db, "bookings"))
    ]);
    const panel = sectionPanel("Current platform totals");
    [
      ["Users", users.size],
      ["Venues", venues.size],
      ["Events", events.size],
      ["Bookings", bookings.size]
    ].forEach(([label, value]) => {
      const metric = node("div", undefined, "stat-card");
      metric.append(node("span", label), node("strong", String(value)));
      panel.appendChild(metric);
    });
    return;
  }
  const panel = sectionPanel(titles[page] || "Dashboard");
  showEmpty(panel, "No page content is configured for this dashboard route.");
}

if (!root) {
  throw new Error("Dashboard section root is missing.");
}

if (!isFirebaseConfigured()) {
  showRetry("Firebase configuration is missing. Check js/firebase/config.js.");
} else {
  onAuthStateChanged(auth, async user => {
    if (!user) {
      window.location.href = "../login.html";
      return;
    }
    root.replaceChildren(node("p", "Loading your account data...", "firebase-status"));
    try {
      const snapshot = await withFirebaseTimeout(getDoc(doc(db, "users", user.uid)));
      if (!snapshot.exists()) {
        showRetry("Your user profile is missing. Log in again to retry profile setup.");
        const login = node("a", "Return to login", "button button-primary");
        login.href = "../login.html";
        root.querySelector(".dashboard-panel")?.append(" ", login);
        return;
      }
      const profile = snapshot.data();
      const isOwner = profile.role === "owner" || profile.role === "venueOwner";
      const authorized = role === "owner" ? isOwner : profile.role === role;
      if (!authorized) {
        const routes = {
          organizer: "../organizer/dashboard.html",
          owner: "../owner/dashboard.html",
          venueOwner: "../owner/dashboard.html",
          admin: "../admin/dashboard.html"
        };
        window.location.href = routes[profile.role] || "../index.html";
        return;
      }
      const content = createFrame(user, profile);
      await withFirebaseTimeout(renderPage(content, user, profile));
    } catch (error) {
      logFirebaseError("Dashboard section could not load", error);
      showRetry(firebaseErrorMessage(error, "Dashboard data"));
    }
  }, error => {
    logFirebaseError("Dashboard session check failed", error);
    showRetry(firebaseErrorMessage(error, "Session check"));
  });
}
