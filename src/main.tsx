import { createRoot } from "react-dom/client";
// import VConsole from "vconsole";
import App from "./App.tsx";
import "./index.css";

// Initialize vConsole for mobile debugging
// if (import.meta.env.DEV) {
//   new VConsole();
// }

createRoot(document.getElementById("root")!).render(<App />);
