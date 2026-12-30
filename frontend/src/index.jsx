import React from "react";
import ReactDOM from "react-dom/client";
import "@/index.css";
import "./workshop.css";
import App from "@/App";

const root = document.getElementById("root");
const app = (
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

// Prerendered pages use Indonesian and an empty cart. Render personalized visits directly.
function canHydrate() {
  if (!root.hasChildNodes() || new URLSearchParams(location.search).has("service")) return false;
  try {
    return localStorage.getItem("tomspeed_lang") !== "en" && !localStorage.getItem("tomspeed_cart");
  } catch {
    return true;
  }
}

if (canHydrate()) ReactDOM.hydrateRoot(root, app);
else ReactDOM.createRoot(root).render(app);
