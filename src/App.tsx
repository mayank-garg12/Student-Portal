import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useEffect } from "react";
import { Navigate, Outlet, Route, Routes, useLocation } from "react-router-dom";
import { Footer } from "./components/product/Footer";
import { Nav } from "./components/product/Nav";
import { easeOut } from "./motion/primitives";
import { Demo } from "./pages/Demo";
import { Landing } from "./pages/Landing";
import { Privacy, Terms } from "./pages/Legal";
import { SignIn } from "./pages/SignIn";

function ScrollManager() {
  const { pathname, hash, key } = useLocation();
  const reduce = useReducedMotion();
  useEffect(() => {
    if (hash) {
      const id = decodeURIComponent(hash.slice(1));
      const t = window.setTimeout(() => {
        document
          .getElementById(id)
          ?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
      }, 60);
      return () => window.clearTimeout(t);
    }
    window.scrollTo(0, 0);
  }, [pathname, hash, key, reduce]);
  return null;
}

function SiteLayout() {
  const { pathname } = useLocation();
  const reduce = useReducedMotion();
  return (
    <>
      <Nav />
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={pathname}
          initial={reduce ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduce ? undefined : { opacity: 0, y: -6 }}
          transition={{ duration: 0.28, ease: easeOut }}
        >
          <Outlet />
        </motion.div>
      </AnimatePresence>
      <Footer />
    </>
  );
}

export default function App() {
  return (
    <>
      <ScrollManager />
      <Routes>
        <Route element={<SiteLayout />}>
          <Route path="/" element={<Landing />} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="/terms" element={<Terms />} />
        </Route>
        <Route path="/demo" element={<Demo />} />
        <Route path="/sign-in" element={<SignIn />} />
        <Route path="/trust" element={<Navigate to="/#trust" replace />} />
        <Route path="/privacy-policy" element={<Navigate to="/privacy" replace />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}
