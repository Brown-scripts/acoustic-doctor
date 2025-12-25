import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";
import { injectBrandColors } from "./config/brand";

// Initialize brand variables
injectBrandColors();

createRoot(document.getElementById("root")!).render(<App />);