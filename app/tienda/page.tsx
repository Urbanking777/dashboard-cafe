"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

export default function TiendaPage() {
  const [modo, setModo] = useState<"registro" | "login">("registro");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(false);
  const [sesionActiva, setSesionActiva] = useState(false);
  const [emailUsuario, setEmailUsuario] = useState("");

  async function comprobarCliente(userId: string, userEmail: string) {
    if (!supabase) return false;

    const { data, error: perfilError } = await supabase
      .from("perfiles")
      .select("rol")
      .eq("id", userId)
      .single();

    if (perfilError || data?.rol !== "cliente") {
      return false;
    }

    setEmailUsuario(userEmail);
    setSesionActiva(true);
    return true;
  }

  useEffect(() => {
    if (!supabase) return;

    let activo = true;

    async function revisarSesion() {
      const { data } = await supabase!.auth.getSession();
      const usuario = data.session?.user;

      if (usuario && activo) {
        const esCliente = await comprobarCliente(
          usuario.id,
          usuario.email ?? ""
        );

        if (!esCliente && activo) {
          setError("Esta sección es exclusiva para cuentas de clientes.");
        }
      }
    }

    void revisarSesion();

    return () => {
      activo = false;
    };
  }, []);

  async function enviarFormulario(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!supabase) {
      setError("No se pudo conectar con el sistema. Intenta más tarde.");
      return;
    }

    setCargando(true);
    setError("");
    setMensaje("");

    if (modo === "registro") {
      const { data, error: registroError } = await supabase.auth.signUp({
        email: email.trim(),
        password,
      });

      if (registroError) {
        setError(registroError.message);
      } else if (data.session && data.user) {
        const esCliente = await comprobarCliente(
          data.user.id,
          data.user.email ?? email
        );

        if (!esCliente) {
          await supabase.auth.signOut();
          setError("No se pudo verificar el perfil de cliente.");
        } else {
          setMensaje("¡Tu cuenta está lista!");
        }
      } else {
        setMensaje(
          "¡Registro realizado! Revisa tu correo electrónico y confirma tu cuenta antes de iniciar sesión."
        );
        setModo("login");
      }
    } else {
      const { data, error: loginError } =
        await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });

      if (loginError) {
        setError("Correo o contraseña incorrectos. Verifica tus datos.");
      } else if (data.user) {
        const esCliente = await comprobarCliente(
          data.user.id,
          data.user.email ?? email
        );

        if (!esCliente) {
          await supabase.auth.signOut();
          setError(
            "Esta cuenta no tiene el rol de cliente. Utiliza el acceso correspondiente."
          );
        } else {
          setMensaje("¡Bienvenido a Tienda Café!");
        }
      }
    }

    setCargando(false);
  }

  async function cerrarSesion() {
    if (!supabase) return;

    await supabase.auth.signOut();
    setSesionActiva(false);
    setEmailUsuario("");
    setEmail("");
    setPassword("");
    setMensaje("Has cerrado sesión correctamente.");
    setError("");
  }

  return (
    <main
      style={{
        minHeight: "100vh",
        background: "#f7f7f2",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "24px",
        fontFamily: "Arial, sans-serif",
      }}
    >
      <section
        style={{
          width: "100%",
          maxWidth: "430px",
          background: "#ffffff",
          padding: "32px",
          borderRadius: "18px",
          boxShadow: "0 8px 30px rgba(0,0,0,0.08)",
        }}
      >
        <div style={{ textAlign: "center", marginBottom: "28px" }}>
          <div style={{ fontSize: "42px" }}>☕</div>
          <h1 style={{ color: "#3f563b", margin: "8px 0" }}>
            Tienda Café
          </h1>
          <p style={{ color: "#666", margin: 0 }}>
            Tu café favorito, directo a tu puerta
          </p>
        </div>

        {sesionActiva ? (
          <div style={{ textAlign: "center" }}>
            <h2 style={{ color: "#3f563b" }}>¡Hola!</h2>
            <p>Has iniciado sesión como:</p>
            <strong>{emailUsuario}</strong>
            <p style={{ color: "#666", marginTop: "20px" }}>
              Próximamente podrás elegir tu café y realizar tus pedidos desde
              aquí.
            </p>
            <button
              onClick={cerrarSesion}
              style={botonSecundario}
            >
              Cerrar sesión
            </button>
          </div>
        ) : (
          <>
            <div
              style={{
                display: "flex",
                gap: "10px",
                marginBottom: "24px",
              }}
            >
              <button
                type="button"
                onClick={() => {
                  setModo("registro");
                  setMensaje("");
                  setError("");
                }}
                style={modo === "registro" ? botonActivo : botonPestana}
              >
                Crear cuenta
              </button>

              <button
                type="button"
                onClick={() => {
                  setModo("login");
                  setMensaje("");
                  setError("");
                }}
                style={modo === "login" ? botonActivo : botonPestana}
              >
                Iniciar sesión
              </button>
            </div>

            <form onSubmit={enviarFormulario}>
              <label style={etiqueta}>
                Correo electrónico
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="tu@correo.com"
                  style={campo}
                />
              </label>

              <label style={etiqueta}>
                Contraseña
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Mínimo 6 caracteres"
                  style={campo}
                />
              </label>

              <button
                type="submit"
                disabled={cargando}
                style={{
                  ...botonActivo,
                  width: "100%",
                  marginTop: "10px",
                  opacity: cargando ? 0.7 : 1,
                }}
              >
                {cargando
                  ? "Procesando..."
                  : modo === "registro"
                    ? "Crear mi cuenta"
                    : "Entrar a mi cuenta"}
              </button>
            </form>
          </>
        )}

        {mensaje && (
          <p
            style={{
              background: "#edf5e9",
              color: "#3f563b",
              padding: "12px",
              borderRadius: "8px",
              marginTop: "18px",
              fontSize: "14px",
            }}
          >
            {mensaje}
          </p>
        )}

        {error && (
          <p
            style={{
              background: "#fff0f0",
              color: "#a32626",
              padding: "12px",
              borderRadius: "8px",
              marginTop: "18px",
              fontSize: "14px",
            }}
          >
            {error}
          </p>
        )}
      </section>
    </main>
  );
}

const etiqueta: React.CSSProperties = {
  display: "block",
  color: "#333",
  fontWeight: 600,
  marginBottom: "16px",
  fontSize: "14px",
};

const campo: React.CSSProperties = {
  display: "block",
  width: "100%",
  boxSizing: "border-box",
  padding: "13px",
  border: "1px solid #d8d8d0",
  borderRadius: "8px",
  marginTop: "7px",
  fontSize: "15px",
};

const botonActivo: React.CSSProperties = {
  background: "#526b4d",
  color: "#fff",
  border: "none",
  padding: "13px",
  borderRadius: "8px",
  cursor: "pointer",
  fontWeight: 600,
};

const botonPestana: React.CSSProperties = {
  flex: 1,
  background: "#f0f0eb",
  color: "#444",
  border: "none",
  padding: "12px 8px",
  borderRadius: "8px",
  cursor: "pointer",
};

const botonSecundario: React.CSSProperties = {
  ...botonActivo,
  marginTop: "20px",
};
