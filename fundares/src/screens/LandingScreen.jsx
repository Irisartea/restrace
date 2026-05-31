import { useState } from "react";
import Preloader from "../components/effects/Preloader";
import Navbar from "../components/navbar/Navbar";
import Hero from "../features/landing/sections/Hero";
import IfirStatement from "../features/landing/sections/IfirStatement";
import TopThree from "../features/landing/sections/TopThree";
import Footer from "../features/landing/sections/Footer";
import LoginModal from "../components/auth/LoginModal";

/**
 * Pantalla pública. Maneja su propio estado del modal de login.
 * Cuando el login termina, el AuthProvider actualiza al usuario
 * y <PublicEntry> en App.jsx redirige a /admin o /empresa.
 */
export default function LandingScreen() {
  const [loginOpen, setLoginOpen] = useState(false);

  return (
    <>
      <Preloader />
      <Navbar onLogin={() => setLoginOpen(true)} />
      <main>
        <Hero />
        <IfirStatement />
        <TopThree />
      </main>
      <Footer />
      {loginOpen && <LoginModal onClose={() => setLoginOpen(false)} />}
    </>
  );
}
