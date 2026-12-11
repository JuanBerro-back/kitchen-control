import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";

const isLocalMode =
  import.meta.env.VITE_LOCAL_MODE === "true" ||
  (typeof window !== "undefined" && window.location.protocol === "file:");

async function bootstrap() {
  if (isLocalMode) {
    const { installLocalBackend } = await import("./lib/local-backend");
    installLocalBackend();
  }

  createRoot(document.getElementById("root")!).render(<App />);
}

void bootstrap();
