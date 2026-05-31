/* ============================================================
   Fundares · AuthContext
   ------------------------------------------------------------
   Único responsable de la sesión:
   - Escucha onAuthStateChanged
   - Resuelve el usuario por UID (no por correo)
   - Valida con zod; si el doc no existe, está inactivo o es
     inválido, hace signOut limpio
   - Expone signIn() y logout() para componentes hijos
   ============================================================ */
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
} from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { auth, db } from "./firebase";
import { UsuarioSchema } from "./schemas";

const AuthContext = createContext(null);

/** Lee usuarios/{uid} y lo valida. Lanza si no se puede usar. */
async function loadUsuario(fbUser) {
  const snap = await getDoc(doc(db, "usuarios", fbUser.uid));
  if (!snap.exists()) {
    const err = new Error("Tu cuenta aún no tiene perfil asignado.");
    err.code = "USER_DOC_NOT_FOUND";
    throw err;
  }
  const parsed = UsuarioSchema.safeParse({ id: snap.id, ...snap.data() });
  if (!parsed.success) {
    console.error("[auth] usuario inválido:", parsed.error.format());
    const err = new Error("El perfil de tu cuenta tiene un formato inválido.");
    err.code = "USER_DOC_INVALID";
    throw err;
  }
  if (!parsed.data.activo) {
    const err = new Error("Tu cuenta está desactivada.");
    err.code = "USER_INACTIVE";
    throw err;
  }
  return parsed.data;
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  // "loading" mientras Firebase resuelve el estado inicial; "ready" después.
  const [status, setStatus] = useState("loading");

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      if (!fbUser) {
        setUser(null);
        setStatus("ready");
        return;
      }
      try {
        const u = await loadUsuario(fbUser);
        setUser(u);
      } catch (err) {
        // sesión Firebase válida pero perfil inutilizable: cerramos sesión
        console.warn("[auth] sesión cerrada:", err.code || err.message);
        await signOut(auth);
        setUser(null);
      }
      setStatus("ready");
    });
    return unsub;
  }, []);

  const signIn = useCallback(async (email, password) => {
    const cred = await signInWithEmailAndPassword(auth, email, password);
    try {
      const u = await loadUsuario(cred.user);
      setUser(u);
      return u;
    } catch (err) {
      // credenciales válidas pero perfil mal → no dejamos sesión colgada
      await signOut(auth);
      throw err;
    }
  }, []);

  const logout = useCallback(async () => {
    await signOut(auth);
    // el listener se encarga de poner user en null
  }, []);

  return (
    <AuthContext.Provider value={{ user, status, signIn, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth debe usarse dentro de <AuthProvider>");
  return ctx;
}
