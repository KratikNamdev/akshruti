import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import "./styles/base.css";
import "./styles/hero.css";
import "./styles/welcome.css";
import "./styles/programme.css";
import "./styles/dress.css";
import "./styles/destination.css";
import "./styles/timeline.css";
import "./styles/celebration.css";
import "./styles/instagram.css";
import "./styles/closing.css";
import "./styles/ops.css";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
