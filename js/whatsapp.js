import { CONTACT_CONFIG } from "./config/contact.js";

function initializeWhatsAppButton() {
  if (!CONTACT_CONFIG.whatsappURL ||
      !CONTACT_CONFIG.whatsappNumber ||
      CONTACT_CONFIG.whatsappNumber === "REPLACE_WITH_NUMBER") {
    return;
  }
  if (document.getElementById("eventora-whatsapp")) return;

  const link = document.createElement("a");
  link.id = "eventora-whatsapp";
  link.className = "whatsapp-float";
  link.href = CONTACT_CONFIG.whatsappURL;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  link.setAttribute("aria-label", "Chat with Eventora");
  link.dataset.tooltip = "Chat with Eventora";
  link.innerHTML = `
    <svg viewBox="0 0 32 32" aria-hidden="true">
      <path fill="currentColor" d="M16 3A12.9 12.9 0 0 0 5.1 22.8L3.2 29l6.4-1.8A13 13 0 1 0 16 3Zm0 23.7a10.7 10.7 0 0 1-5.5-1.5l-.4-.2-3.8 1 1-3.7-.3-.4A10.7 10.7 0 1 1 16 26.7Zm5.9-8c-.3-.2-1.9-.9-2.2-1-.3-.1-.5-.2-.8.2-.2.3-.9 1-1.1 1.2-.2.2-.4.2-.7.1-.3-.2-1.3-.5-2.5-1.6-.9-.8-1.6-1.8-1.7-2.1-.2-.3 0-.5.1-.7l.5-.6.3-.6c.1-.2.1-.4 0-.6l-1-2.3c-.3-.6-.6-.5-.8-.5h-.7c-.2 0-.6.1-.9.4-.3.3-1.2 1.2-1.2 2.9s1.2 3.4 1.4 3.6c.2.3 2.4 3.7 5.9 5.2.8.4 1.5.6 2 .7.8.3 1.6.2 2.2.1.7-.1 1.9-.8 2.2-1.5.3-.7.3-1.3.2-1.5-.1-.1-.3-.2-.6-.3Z"/>
    </svg>`;
  document.body.appendChild(link);
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initializeWhatsAppButton, { once: true });
} else {
  initializeWhatsAppButton();
}
