import { lazy, Suspense } from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { SiteProvider } from "./lib/site";
import WeddingPage from "./pages/WeddingPage";

const Ops = lazy(() => import("./pages/Ops"));

function NotFound() {
  return (
    <div className="page-error">
      <h1>404</h1>
      <p>Oops! Page not found</p>
      <a href="/">Return to Home</a>
    </div>
  );
}

export default function App() {
  return (
    <SiteProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<WeddingPage />} />
          <Route
            path="/ops"
            element={
              <Suspense fallback={<div className="page-error">Loading workspace…</div>}>
                <Ops />
              </Suspense>
            }
          />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </SiteProvider>
  );
}
