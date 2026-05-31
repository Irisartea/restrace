import { useState } from "react";
import { signInWithEmailAndPassword } from "firebase/auth";
import { collection, query, where, getDocs } from "firebase/firestore";
import { auth, db } from "../../lib/firebase";
import Isotipo from "../brand/Isotipo";
import Button from "../ui/Button";
import "./LoginModal.css";

export default function LoginModal({ onClose, onSuccess }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      // 1. Autenticar con Firebase Auth
      const cred = await signInWithEmailAndPassword(
        auth,
        email.trim(),
        password,
      );

      // 2. Buscar el rol en Firestore → colección "usuarios", campo "correo"
      const q = query(
        collection(db, "usuarios"),
        where("correo", "==", email.trim()),
      );
      const snap = await getDocs(q);

      if (snap.empty) {
        setError(
          "Tu cuenta existe pero no está registrada en el sistema Fundares.",
        );
        await auth.signOut();
        setLoading(false);
        return;
      }

      const userData = snap.docs[0].data();
      onSuccess({
        uid: cred.user.uid,
        email: cred.user.email,
        rol: userData.rol,
        empresaId: userData.empresaId || null,
        nombre: userData.nombre || cred.user.email,
      });
    } catch (err) {
      console.error("Login error:", err.code, err.message);
      if (
        err.code === "auth/user-not-found" ||
        err.code === "auth/wrong-password" ||
        err.code === "auth/invalid-credential"
      ) {
        setError("Correo o contraseña incorrectos.");
      } else if (err.code === "auth/too-many-requests") {
        setError("Demasiados intentos. Esperá un momento e intentá de nuevo.");
      } else {
        setError("Error al iniciar sesión. Intentá de nuevo.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleOverlayClick = (e) => {
    if (e.target === e.currentTarget) onClose();
  };

  return (
    <div className="login-overlay" onClick={handleOverlayClick}>
      <div className="login-card">
        <button
          className="login-card__close"
          onClick={onClose}
          aria-label="Cerrar"
        >
          ×
        </button>

        <Isotipo className="login-card__iso" />
        <h2>Iniciar sesión</h2>
        <p className="login-card__sub">Ingresá con tu cuenta de Fundares</p>

        {error && <div className="login-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="login-field">
            <label htmlFor="login-email">Correo electrónico</label>
            <input
              id="login-email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="tu@empresa.com"
            />
          </div>

          <div className="login-field">
            <label htmlFor="login-pass">Contraseña</label>
            <input
              id="login-pass"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
            />
          </div>

          <Button type="submit" disabled={loading}>
            {loading ? "Ingresando…" : "Iniciar sesión"}
          </Button>
        </form>
      </div>
    </div>
  );
}
