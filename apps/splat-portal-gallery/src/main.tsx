import { createRoot } from "react-dom/client"
import "./index.css"
import App from "./App.tsx"

// No StrictMode: its double-mount in dev would boot the GPU engine and start
// multi-megabyte scene downloads twice.
createRoot(document.getElementById("root")!).render(<App />)
