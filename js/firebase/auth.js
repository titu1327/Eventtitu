import { auth, db, isFirebaseConfigured, getMissingFirebaseConfigValues } from "./config.js";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
  sendPasswordResetEmail,
  sendEmailVerification,
  setPersistence,
  updateProfile,
  browserLocalPersistence,
  browserSessionPersistence
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import { doc, setDoc, getDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
import {
  firebaseErrorMessage,
  isNetworkError,
  logFirebaseError,
  withFirebaseTimeout
} from "./errors.js";

function showToast(message, type = "error", action) {
  const region = document.getElementById("toast-region");
  if (!region) return;
  const el = document.createElement("div");
  el.className = `toast ${type}`;
  const icon = document.createElement("i");
  icon.dataset.lucide = type === "success" ? "circle-check" : "circle-alert";
  const text = document.createElement("span");
  text.textContent = message;
  el.append(icon, text);
  if (action) {
    const button = document.createElement("button");
    button.className = "button button-ghost";
    button.type = "button";
    button.textContent = action.label;
    button.addEventListener("click", async () => {
      button.disabled = true;
      try {
        await action.run();
        el.remove();
      } catch (error) {
        logFirebaseError("Profile recovery failed", error);
        text.textContent = firebaseErrorMessage(error, "Profile setup");
        button.disabled = false;
      }
    });
    el.appendChild(button);
  }
  region.appendChild(el);
  if (window.lucide) lucide.createIcons();
  if (!action) setTimeout(() => el.remove(), 5000);
}

function getPendingProfile(user) {
  try {
    const raw = sessionStorage.getItem("eventora_pending_profile");
    if (!raw) return {};
    const pending = JSON.parse(raw);
    if (pending.uid !== user.uid || pending.email !== user.email) return {};
    return pending;
  } catch (error) {
    logFirebaseError("Could not read pending profile recovery data", error);
    return {};
  }
}

function savePendingProfile(profile) {
  try {
    sessionStorage.setItem("eventora_pending_profile", JSON.stringify(profile));
  } catch (error) {
    logFirebaseError("Could not persist profile recovery details in this browser session", error);
  }
}

function clearPendingProfile() {
  try {
    sessionStorage.removeItem("eventora_pending_profile");
  } catch (error) {
    logFirebaseError("Could not clear profile recovery details from this browser session", error);
  }
}

async function ensureUserDocument(user, extra = {}) {
  const ref = doc(db, "users", user.uid);
  const pending = getPendingProfile(user);
  const details = { ...pending, ...extra };

  for (let attempt = 0; attempt < 3; attempt += 1) {
    try {
      const existing = await withFirebaseTimeout(getDoc(ref));
      if (existing.exists()) {
        clearPendingProfile();
        return existing.data();
      }

      const fullName = details.fullName || details.name || user.displayName || "";
      const profile = {
        uid: user.uid,
        fullName,
        name: fullName,
        email: user.email,
        photoURL: user.photoURL || "",
        role: details.role || "organizer",
        phone: details.phone || "",
        country: details.country || "",
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      };
      await withFirebaseTimeout(setDoc(ref, profile));
      clearPendingProfile();
      return profile;
    } catch (error) {
      if (!isNetworkError(error) || attempt === 2) throw error;
      await new Promise(resolve => setTimeout(resolve, 300 * (attempt + 1)));
    }
  }
  throw new Error("User profile setup did not complete.");
}

function routeByRole(profile) {
  const params = new URLSearchParams(location.search);
  const returnTo = params.get("return");
  if (returnTo) {
    const destination = new URL(returnTo, location.origin);
    if (destination.origin === location.origin) {
      window.location.href = destination.href;
      return;
    }
  }
  const routes = {
    organizer: "/organizer/dashboard.html",
    owner: "/owner/dashboard.html",
    venueOwner: "/owner/dashboard.html",
    admin: "/admin/dashboard.html"
  };
  window.location.href = routes[profile.role] || routes.organizer;
}

document.querySelectorAll(".role-option").forEach(option => {
  option.addEventListener("click", () => {
    document.querySelectorAll(".role-option").forEach(el => el.classList.remove("selected"));
    option.classList.add("selected");
  });

  const authParams = new URLSearchParams(location.search);
  const registerLink = document.getElementById("login-register-link");
  if (registerLink) registerLink.href = `register.html${authParams.size ? `?${authParams}` : ""}`;
  const loginLink = document.getElementById("register-login-link");
  if (loginLink) loginLink.href = `login.html${authParams.size ? `?${authParams}` : ""}`;
  if (authParams.get("role") === "owner") {
    const ownerRole = document.querySelector('input[name="role"][value="owner"]');
    if (ownerRole) {
      ownerRole.checked = true;
      ownerRole.closest(".role-option")?.classList.add("selected");
      document.querySelector('input[name="role"][value="organizer"]')?.closest(".role-option")?.classList.remove("selected");
    }
  }
});

function configurationMessage() {
  const missing = getMissingFirebaseConfigValues();
  return missing.length
    ? `Firebase setup is incomplete. Add these Web App values in js/firebase/config.js: ${missing.join(", ")}.`
    : "Firebase is configured, but its Authentication provider or project settings need attention.";
}

const loginForm = document.getElementById("login-form");
if (loginForm) {
  loginForm.addEventListener("submit", async event => {
    event.preventDefault();
    if (!isFirebaseConfigured()) {
      showToast(configurationMessage());
      return;
    }
    const submit = loginForm.querySelector("[type=submit]");
    submit.disabled = true;
    try {
      const data = new FormData(loginForm);
      const remember = loginForm.querySelector("[name=remember]");
      await setPersistence(auth, remember?.checked ? browserLocalPersistence : browserSessionPersistence);
      const email = String(data.get("email") || "").trim();
      const credential = await signInWithEmailAndPassword(auth, email, data.get("password"));
      let profile;
      try {
        profile = await ensureUserDocument(credential.user);
      } catch (error) {
        logFirebaseError("Could not load or create the Firestore user profile after login", error);
        showToast(firebaseErrorMessage(error, "User profile setup"));
        return;
      }
      routeByRole(profile);
    } catch (error) {
      logFirebaseError("Email/password login failed", error);
      showToast(firebaseErrorMessage(error, "Login"));
    } finally {
      submit.disabled = false;
    }
  });
}

const googleLogin = document.getElementById("google-login");
if (googleLogin) {
  googleLogin.addEventListener("click", async () => {
    if (!isFirebaseConfigured()) {
      showToast(configurationMessage());
      return;
    }
    try {
      const credential = await signInWithPopup(auth, new GoogleAuthProvider());
      let profile;
      try {
        profile = await ensureUserDocument(credential.user);
      } catch (error) {
        logFirebaseError("Could not load or create the Firestore user profile after Google sign-in", error);
        showToast(firebaseErrorMessage(error, "User profile setup"));
        return;
      }
      routeByRole(profile);
    } catch (error) {
      logFirebaseError("Google sign-in failed", error);
      showToast(firebaseErrorMessage(error, "Google sign-in"));
    }
  });
}

const registerForm = document.getElementById("register-form");
if (registerForm) {
  registerForm.addEventListener("submit", async event => {
    event.preventDefault();
    if (!isFirebaseConfigured()) {
      showToast(configurationMessage());
      return;
    }
    const submit = registerForm.querySelector("[type=submit]");
    const data = new FormData(registerForm);
    let role;
    role = data.get("role");
    if (role !== "organizer" && role !== "owner" && role !== "venueOwner") {
      showToast("Please select a valid account role.");
      return;
    }
    const name = String(data.get("name") || "").trim();
    if (!name) {
      showToast("Please enter your full name.");
      return;
    }
    if (data.get("password") !== data.get("confirmPassword")) {
      showToast("Passwords do not match.");
      return;
    }
    submit.disabled = true;
    try {
      const email = String(data.get("email") || "").trim();
      let user = auth.currentUser;
      if (user && user.email !== email) {
        showToast("Log out of the current account before registering a different email.");
        return;
      }
      const profileDetails = {
        uid: user?.uid,
        email,
        fullName: name,
        role,
        phone: String(data.get("phone") || ""),
        country: String(data.get("country") || "")
      };
      try {
        if (!user) {
          const credential = await createUserWithEmailAndPassword(auth, email, data.get("password"));
          user = credential.user;
        }
      } catch (error) {
        logFirebaseError("Firebase Authentication registration failed", error);
        showToast(firebaseErrorMessage(error, "Registration"));
        return;
      }

      profileDetails.uid = user.uid;
      savePendingProfile(profileDetails);
      try {
        await updateProfile(user, { displayName: name });
      } catch (error) {
        logFirebaseError("Could not set the Firebase Auth display name", error);
      }

      let profile;
      try {
        profile = await ensureUserDocument(user, profileDetails);
      } catch (error) {
        logFirebaseError("Firebase account exists, but its Firestore profile could not be saved", error);
        showToast(
          "Your account exists, but profile setup did not finish. Retry here; this will not create another account.",
          "error",
          {
            label: "Retry profile setup",
            run: async () => {
              const recoveredProfile = await ensureUserDocument(user, profileDetails);
              try {
                await sendEmailVerification(user);
              } catch (verificationError) {
                logFirebaseError("Profile recovered, but verification email could not be sent", verificationError);
              }
              routeByRole(recoveredProfile);
            }
          }
        );
        return;
      }

      try {
        await sendEmailVerification(user);
        showToast("Account created. Verification email sent.", "success");
        setTimeout(() => routeByRole(profile), 800);
      } catch (error) {
        logFirebaseError("Account and profile were created, but verification email could not be sent", error);
        showToast(`Your account is ready, but verification email could not be sent: ${firebaseErrorMessage(error, "Email verification")}`);
        setTimeout(() => routeByRole(profile), 1200);
      }
    } finally {
      submit.disabled = false;
    }
  });
}

const forgotForm = document.getElementById("forgot-form");
if (forgotForm) {
  forgotForm.addEventListener("submit", async event => {
    event.preventDefault();
    if (!isFirebaseConfigured()) {
      showToast(configurationMessage());
      return;
    }
    try {
      const email = new FormData(forgotForm).get("email");
      await sendPasswordResetEmail(auth, String(email || "").trim());
      showToast("Password reset email sent.", "success");
      forgotForm.reset();
    } catch (error) {
      logFirebaseError("Password reset failed", error);
      showToast(firebaseErrorMessage(error, "Password reset"));
    }
  });
}
