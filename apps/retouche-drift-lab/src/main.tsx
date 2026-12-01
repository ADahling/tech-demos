import "retouche-dev/instrument"

import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import { Retouche } from "retouche-dev"

import App from "./App.tsx"
import config from "../retouche.config.ts"
import "./index.css"

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
    <Retouche config={config} />
  </StrictMode>,
)
