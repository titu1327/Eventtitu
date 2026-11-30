const messages = {
  "auth/configuration-not-found": "Firebase Authentication is not configured for this project. In Firebase Console, open Authentication > Sign-in method, enable the required provider, and verify this web app uses the project's configuration.",
  "auth/operation-not-allowed": "This sign-in method is disabled in Firebase Authentication. Enable it under Authentication > Sign-in method.",
  "auth/invalid-api-key": "Firebase rejected the configured API key. Verify the web app configuration in Firebase Console > Project settings > Your apps.",
  "auth/requests-to-this-api-are-blocked": "The Firebase API key restrictions are blocking this request. Review its API restrictions in Google Cloud Console.",
  "auth/email-already-in-use": "This email is already registered. Try logging in instead.",
  "auth/weak-password": "Choose a stronger password.",
  "auth/invalid-email": "Enter a valid email address.",
  "auth/network-request-failed": "Firebase could not reach the network. Check your connection and try again.",
  "auth/unauthorized-domain": "This website domain is not authorized. Add the current host under Firebase Authentication > Settings > Authorized domains.",
  "auth/user-not-found": "No account exists for this email.",
  "auth/wrong-password": "The email or password is incorrect.",
  "auth/invalid-credential": "The email or password is incorrect.",
  "auth/popup-closed-by-user": "Google sign-in was cancelled.",
  "auth/popup-blocked": "The browser blocked the Google sign-in popup. Allow popups and try again.",
  "auth/too-many-requests": "Too many attempts. Wait a little and try again.",
  "auth/app-not-authorized": "This web app is not authorized to use Firebase Authentication. Verify the app configuration in Firebase Console.",
  "auth/internal-error": "Firebase Authentication could not complete the request. Check the Firebase provider settings and try again.",
  "permission-denied": "Firebase denied this operation. Check your account permissions and Firestore security rules.",
  "unauthenticated": "Your session has expired. Log in and try again.",
  "unavailable": "Firebase is temporarily unavailable or the network connection was interrupted. Check your connection and retry.",
  "deadline-exceeded": "Firebase took too long to respond. Check your connection and retry.",
  "not-found": "The requested Firebase document could not be found.",
  "invalid-argument": "Some submitted information is invalid. Review the form and try again.",
  "failed-precondition": "Firebase could not complete this operation because the project is not ready or an index is missing."
};

export function firebaseErrorMessage(error, context = "Firebase operation") {
  const code = typeof error?.code === "string"
    ? error.code.replace(/^firestore\//, "")
    : "";
  if (messages[code]) return messages[code];
  return `${context} failed. Please try again.`;
}

export function logFirebaseError(context, error) {
  console.error(`[Eventora] ${context}`, error);
}

export function showFirebaseError(error, context, retry) {
  logFirebaseError(context, error);
  let region = document.getElementById("toast-region");
  if (!region) {
    region = document.createElement("div");
    region.id = "toast-region";
    region.className = "toast-region";
    region.setAttribute("aria-live", "polite");
    document.body.appendChild(region);
  }
  const toast = document.createElement("div");
  toast.className = "toast error";
  const message = document.createElement("span");
  message.textContent = firebaseErrorMessage(error, context);
  toast.appendChild(message);
  if (retry) {
    const button = document.createElement("button");
    button.className = "button button-ghost";
    button.type = "button";
    button.textContent = "Retry";
    button.addEventListener("click", async () => {
      button.disabled = true;
      try {
        await retry();
        toast.remove();
      } catch (retryError) {
        logFirebaseError(`${context} retry failed`, retryError);
        message.textContent = firebaseErrorMessage(retryError, context);
        button.disabled = false;
      }
    });
    toast.appendChild(button);
  }
  region.appendChild(toast);
  if (!retry) window.setTimeout(() => toast.remove(), 6000);
}

export function withFirebaseTimeout(operation, timeoutMs = 15000) {
  let timeoutId;
  const timeout = new Promise((resolve, reject) => {
    timeoutId = window.setTimeout(() => {
      const error = new Error("Firebase request timed out.");
      error.code = "deadline-exceeded";
      reject(error);
    }, timeoutMs);
  });
  return Promise.race([operation, timeout]).finally(() => window.clearTimeout(timeoutId));
}

export function isNetworkError(error) {
  return ["unavailable", "deadline-exceeded", "auth/network-request-failed"].includes(
    typeof error?.code === "string" ? error.code : ""
  );
}
