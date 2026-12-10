import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { GpaCalculator } from "./components/GpaCalculator.tsx";
import "./styles.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <GpaCalculator />
  </StrictMode>,
);
