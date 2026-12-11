import { createRoot } from "react-dom/client"

import App from "./App.tsx"
import "./index.css"

// No StrictMode: a dev double-mount would start two LiteMatte runtimes against
// the same TF.js WASM backend while the first load is still in flight.
createRoot(document.getElementById("root")!).render(<App />)
