import React, { Suspense, lazy, useState, useCallback } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { MotionConfig } from "framer-motion";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "./App.css";
import Navbar from "./components/Navbar";
import IntroCurtain from "./components/IntroCurtain";
import HomePage from "./pages/HomePage";

const WorldPage = lazy(() => import("./pages/WorldPage"));

const WorldFallback = () => (
  <div className="min-h-[100svh] bg-canvas text-ink flex items-center justify-center font-mono text-xs uppercase tracking-widest">
    Loading World...
  </div>
);

function App() {
  const [introDone, setIntroDone] = useState(false);
  const [theme, setTheme] = useState(() => {
    try {
      return document.documentElement.dataset.theme === "light" ? "light" : "dark";
    } catch {
      return "dark";
    }
  });

  const handleIntroComplete = useCallback(() => {
    setIntroDone(true);
  }, []);

  const isWorldRoute =
    typeof window !== "undefined" && window.location.pathname === "/world";

  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <div className="App min-h-[100svh] bg-canvas text-ink selection:bg-ink selection:text-canvas">
          {!isWorldRoute && <IntroCurtain onComplete={handleIntroComplete} />}
          <Navbar theme={theme} onThemeChange={setTheme} />
          <Routes>
            <Route path="/" element={<HomePage introDone={introDone} />} />
            <Route
              path="/world"
              element={
                <Suspense fallback={<WorldFallback />}>
                  <WorldPage />
                </Suspense>
              }
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
          <ToastContainer theme={theme} position="bottom-right" />
        </div>
      </BrowserRouter>
    </MotionConfig>
  );
}

export default App;
