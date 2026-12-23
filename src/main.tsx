import "@fontsource/barlow/latin-400.css";
import "@fontsource/barlow/latin-600.css";
import "@fontsource/barlow-condensed/latin-800-italic.css";
import { createRoot } from "react-dom/client";
import { App } from "./App";
import "./estilos/variaveis.css";
import "./estilos/global.css";
createRoot(document.getElementById("root")!).render(<App />);
