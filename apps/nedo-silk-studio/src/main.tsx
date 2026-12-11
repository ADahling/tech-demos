import { createRoot } from "react-dom/client"

import "./index.css"
import App from "./App.tsx"

// No StrictMode: its dev-only double-mount would race two WebGPU renderers
// on the same canvas while the first async boot is still in flight.
createRoot(document.getElementById("root")!).render(<App />)
