import { auth, db, isFirebaseConfigured } from "./config.js";
import { onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import { doc, getDoc } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
import { firebaseErrorMessage, logFirebaseError } from "./errors.js";

if (!window.eventoraHeaderInitialized) {
  window.eventoraHeaderInitialized = true;

  function initializeHeader() {
    const topbar = document.querySelector(".topbar");
    if (!topbar) return;

    const navWrap = topbar.querySelector(".nav-wrap");
    if (!navWrap) return;
    let nav = navWrap.querySelector(".desktop-nav");
    let navActions = navWrap.querySelector(".nav-actions");

    if (!navActions) {
      navActions = document.createElement("div");
      navActions.className = "nav-actions";
      navWrap.appendChild(navActions);
    }

    let themeToggle = navActions.querySelector(".theme-toggle");
    if (!themeToggle) {
      themeToggle = document.createElement("button");
      themeToggle.className = "icon-button theme-toggle";
      themeToggle.type = "button";
      navActions.prepend(themeToggle);
    }

    if (!nav) {
      nav = document.createElement("nav");
      nav.className = "desktop-nav";
      nav.setAttribute("aria-label", "Primary navigation");
      const links = [
        ["Home", "index.html"],
        ["Venues", "venues.html"],
        ["Events", "events.html"],
        ["How it works", "how-it-works.html"],
        ["About", "about.html"]
      ];
      links.forEach(([label, href]) => {
        const link = document.createElement("a");
        link.href = href;
        link.textContent = label;
        if (location.pathname.endsWith(`/${href}`) ||
            (href === "index.html" && location.pathname.endsWith("/"))) {
          link.classList.add("active");
        }
        nav.appendChild(link);
      });
      navWrap.insertBefore(nav, navActions);
    }

    let menuToggle = navActions.querySelector(".menu-toggle");
    if (!menuToggle) {
      menuToggle = document.createElement("button");
      menuToggle.className = "icon-button menu-toggle";
      menuToggle.type = "button";
      menuToggle.setAttribute("aria-label", "Open menu");
      menuToggle.innerHTML = '<i data-lucide="menu"></i>';
      navActions.appendChild(menuToggle);
      if (window.lucide) lucide.createIcons();
    }
    menuToggle.setAttribute("aria-expanded", "false");

    const clearAuthControls = () => {
      navActions.querySelectorAll(
        '[data-eventora-auth], .login-link, .register-link, a[href="login.html"], a[href="register.html"]'
      ).forEach(element => element.remove());
      nav.querySelectorAll("[data-eventora-auth]").forEach(element => element.remove());
    };

    const placeMobileAuthControls = () => {
      if (nav.classList.contains("open") && window.matchMedia("(max-width: 980px)").matches) {
        navActions.querySelectorAll("[data-eventora-auth]").forEach(element => nav.appendChild(element));
      }
    };

    async function updateNavigation(user) {
      clearAuthControls();
      const generation = ++updateNavigation.generation;

      if (!user) {
        const login = document.createElement("a");
        login.className = "button button-ghost login-link";
        login.dataset.eventoraAuth = "guest";
        login.href = "login.html";
        login.textContent = "Log in";

        const register = document.createElement("a");
        register.className = "button button-primary register-link";
        register.dataset.eventoraAuth = "guest";
        register.href = "register.html";
        register.textContent = "Get started";
        navActions.insertBefore(login, menuToggle);
        navActions.insertBefore(register, menuToggle);
        placeMobileAuthControls();
        return;
      }

      let role = null;
      let profileError = null;
      try {
        const profile = await getDoc(doc(db, "users", user.uid));
        if (profile.exists()) role = profile.data().role;
      } catch (error) {
        logFirebaseError("Could not load the authenticated user's role for navigation", error);
        profileError = error;
      }
      if (generation !== updateNavigation.generation) return;

      const notice = document.createElement("span");
      notice.dataset.eventoraAuth = "user";
      notice.className = "nav-account-status";
      if (!["organizer", "owner", "venueOwner", "admin"].includes(role)) {
        notice.textContent = profileError
          ? firebaseErrorMessage(profileError, "Account profile")
          : role
          ? "Your account role is not recognized. Contact support."
          : "Account profile is missing.";
        const retry = document.createElement("button");
        retry.type = "button";
        retry.className = "button button-ghost";
        retry.textContent = "Retry";
        retry.addEventListener("click", () => window.location.reload());
        notice.append(" ", retry);
        if (!role && !profileError) {
          const login = document.createElement("a");
          login.className = "button button-ghost";
          login.href = "login.html";
          login.textContent = "Finish setup";
          notice.append(" ", login);
        }
        navActions.insertBefore(notice, menuToggle);
      }

      const logout = document.createElement("button");
      logout.type = "button";
      logout.className = "button button-primary";
      logout.dataset.eventoraAuth = "user";
      logout.textContent = "Logout";
      logout.addEventListener("click", async () => {
        logout.disabled = true;
        try {
          await signOut(auth);
          try {
            sessionStorage.removeItem("eventora_pending_booking");
            localStorage.removeItem("eventora_pending_booking");
          } catch (error) {
            logFirebaseError("Could not clear the pending booking from browser storage", error);
          }
          window.location.href = "index.html";
        } catch (error) {
          logFirebaseError("Could not sign out of Eventora", error);
          logout.disabled = false;
          notice.textContent = firebaseErrorMessage(error, "Logout");
          if (!notice.isConnected) navActions.insertBefore(notice, logout);
        }
      });

      if (!["organizer", "owner", "venueOwner", "admin"].includes(role)) {
        navActions.insertBefore(logout, menuToggle);
        placeMobileAuthControls();
        return;
      }

      const dashboard = document.createElement("a");
      dashboard.className = "button button-ghost";
      dashboard.dataset.eventoraAuth = "user";
      dashboard.href = role === "admin" ? "admin/dashboard.html" :
        role === "owner" || role === "venueOwner" ? "owner/dashboard.html" : "organizer/dashboard.html";
      dashboard.textContent = role === "admin" ? "Admin Dashboard" : "Dashboard";

      navActions.insertBefore(dashboard, menuToggle);
      navActions.insertBefore(logout, menuToggle);
      placeMobileAuthControls();
    }
    updateNavigation.generation = 0;

    if (!menuToggle.dataset.eventoraInitialized) {
      menuToggle.dataset.eventoraInitialized = "true";
      menuToggle.addEventListener("click", () => {
        const open = nav.classList.toggle("open");
        menuToggle.setAttribute("aria-expanded", String(open));
        menuToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
        menuToggle.innerHTML = `<i data-lucide="${open ? "x" : "menu"}"></i>`;
        if (open && window.matchMedia("(max-width: 980px)").matches) {
          navActions.querySelectorAll("[data-eventora-auth]").forEach(element => nav.appendChild(element));
        } else {
          nav.querySelectorAll("[data-eventora-auth]").forEach(element => navActions.insertBefore(element, menuToggle));
        }
        if (window.lucide) lucide.createIcons();
      });
    }

    if (isFirebaseConfigured() && auth) {
      onAuthStateChanged(auth, updateNavigation, error => {
        logFirebaseError("Firebase session navigation could not be initialized", error);
        const user = auth.currentUser;
        if (user) {
          clearAuthControls();
          const notice = document.createElement("span");
          notice.dataset.eventoraAuth = "user";
          notice.className = "nav-account-status";
          notice.textContent = firebaseErrorMessage(error, "Session check");
          navActions.insertBefore(notice, menuToggle);
        }
      });
    } else {
      updateNavigation(null);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initializeHeader, { once: true });
  } else {
    initializeHeader();
  }
}
