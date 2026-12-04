
"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

type Pedido = {
  id: string;
  created_at: string;
  presentacion: string;
  tueste: string;
  gramos: number;
  cantidad: number;
  subtotal_mxn: number;
  entrega: string;
  direccion_entrega: string | null;
  costo_entrega_mxn: number;
  total_mxn: number;
  forma_pago: string;
  estado: string;
};

const formatoDinero = (cantidad: number) =>
  new Intl.NumberFormat("es-MX", {
    style: "currency",
    currency: "MXN",
  }).format(cantidad);

export default function TiendaPage() {
  const [modo, setModo] = useState<"registro" | "login">("registro");
  const [email, setEmail] = useState("");
  const [nombre, setNombre] = useState("");
  const [password, setPassword] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(false);

  const [sesionActiva, setSesionActiva] = useState(false);
  const [emailUsuario, setEmailUsuario] = useState("");
  const [usuarioId, setUsuarioId] = useState("");

  const [presentacion, setPresentacion] = useState("grano");
  const [tueste, setTueste] = useState("medio");
  const [gramos, setGramos] = useState(250);
  const [cantidad, setCantidad] = useState(1);
  const [entrega, setEntrega] = useState("recoger");
  const [direccion, setDireccion] = useState("");
  const [formaPago, setFormaPago] = useState("transferencia");

  const [pedidos, setPedidos] = useState<Pedido[]>([]);
  const [enviandoPedido, setEnviandoPedido] = useState(false);

  const precioBase = presentacion === "molido" ? 125 : 55;
  const subtotal = (precioBase * gramos * cantidad) / 500;
  const costoEntrega = entrega === "domicilio" ? 50 : 0;
  const total = subtotal + costoEntrega;

  async function cargarPedidos(userId: string) {
    if (!supabase) return;

    const { data, error: consultaError } = await supabase
      .from("pedidos_cafe")
      .select("*")
      .eq("cliente_id", userId)
      .order("created_at", { ascending: false });

    if (consultaError) {
      setError("No se pudieron cargar tus pedidos.");
      return;
    }

    setPedidos((data ?? []) as Pedido[]);
  }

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

    setUsuarioId(userId);
    setEmailUsuario(userEmail);
    setSesionActiva(true);
    await cargarPedidos(userId);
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
      setError("No se pudo conectar con el sistema.");
      return;
    }

    setCargando(true);
    setError("");
    setMensaje("");
    if (modo === "registro") {
    const { data, error: registroError } = await supabase.auth.signUp({
  email: email.trim(),
  password,
  options: {
  data: {
    nombre: nombre.trim(),
    rol: "cliente",
  },
},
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
          "Registro realizado. Revisa tu correo y confirma tu cuenta antes de iniciar sesión."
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
        setError("Correo o contraseña incorrectos.");
      } else if (data.user) {
        const esCliente = await comprobarCliente(
          data.user.id,
          data.user.email ?? email
        );

        if (!esCliente) {
          await supabase.auth.signOut();
          setError(
            "Esta cuenta no tiene el rol de cliente."
          );
        } else {
          setMensaje("¡Bienvenido a Granos Nobles!");
        }
      }
    }

    setCargando(false);
  }

  async function crearPedido(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!supabase || !usuarioId) return;

    if (entrega === "domicilio" && !direccion.trim()) {
      setError("Escribe la dirección de entrega.");
      return;
    }

    setEnviandoPedido(true);
    setError("");
    setMensaje("");

    const { error: pedidoError } = await supabase
      .from("pedidos_cafe")
      .insert({
        cliente_id: usuarioId,
        presentacion,
        tueste,
        gramos,
        cantidad,
        entrega,
        direccion_entrega:
          entrega === "domicilio" ? direccion.trim() : null,
        forma_pago: formaPago,
        estado: "pendiente",
      });

    if (pedidoError) {
      setError("No se pudo registrar el pedido: " + pedidoError.message);
    } else {
      setMensaje(
        "¡Pedido registrado! El administrador podrá revisarlo y confirmar los detalles."
      );
      setDireccion("");
      setCantidad(1);
      await cargarPedidos(usuarioId);
    }

    setEnviandoPedido(false);
  }

  async function cerrarSesion() {
    if (!supabase) return;

    await supabase.auth.signOut();
    setSesionActiva(false);
    setUsuarioId("");
    setEmailUsuario("");
    setPedidos([]);
    setEmail("");
    setPassword("");
    setMensaje("Has cerrado sesión correctamente.");
    setError("");
  }

  const etiqueta: React.CSSProperties = {
    display: "block",
    color: "#333",
    fontWeight: 600,
    marginBottom: "14px",
    fontSize: "14px",
  };

  const campo: React.CSSProperties = {
    display: "block",
    width: "100%",
    boxSizing: "border-box",
    padding: "12px",
    border: "1px solid #d8d8d0",
    borderRadius: "8px",
    marginTop: "7px",
    fontSize: "15px",
    background: "#fff",
  };

  const boton: React.CSSProperties = {
    background: "#526b4d",
    color: "#fff",
    border: "none",
    padding: "13px",
    borderRadius: "8px",
    cursor: "pointer",
    fontWeight: 600,
  };

  return (
    <main
      style={{
        minHeight: "100vh",
        background: "#f7f7f2",
        padding: "24px 16px",
        fontFamily: "Arial, sans-serif",
      }}
    >
      <div style={{ maxWidth: "850px", margin: "0 auto" }}>
       <header style={{ textAlign: "center", marginBottom: "28px" }}>
  <img
    src="/logo-principal.png"
    alt="Granos Nobles - Café con carácter"
    style={{
      display: "block",
      width: "min(100%, 320px)",
      height: "auto",
      margin: "0 auto 12px",
      objectFit: "contain",
    }}
  />
  <p style={{ color: "#666" }}>
    Café en grano y molido, preparado para ti
  </p>
</header>

        {!sesionActiva ? (
          <section style={tarjeta}>
            <div style={{ display: "flex", gap: "10px", marginBottom: "24px" }}>
              <button
                type="button"
                onClick={() => {
                  setModo("registro");
                  setMensaje("");
                  setError("");
                }}
                style={{
                  ...boton,
                  flex: 1,
                  background: modo === "registro" ? "#526b4d" : "#e9e9e2",
                  color: modo === "registro" ? "#fff" : "#444",
                }}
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
                style={{
                  ...boton,
                  flex: 1,
                  background: modo === "login" ? "#526b4d" : "#e9e9e2",
                  color: modo === "login" ? "#fff" : "#444",
                }}
              >
                Iniciar sesión
              </button>
            </div>

            <form onSubmit={enviarFormulario}>
              {modo === "registro" && (
  <label style={etiqueta}>
    Nombre completo
    <input
      type="text"
      required
      value={nombre}
      onChange={(e) => setNombre(e.target.value)}
      style={campo}
      placeholder="Nombre y apellidos"
    />
  </label>
)}
              <label style={etiqueta}>
                Correo electrónico
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  style={campo}
                  placeholder="tu@correo.com"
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
                  style={campo}
                  placeholder="Mínimo 6 caracteres"
                />
              </label>

              <button
                type="submit"
                disabled={cargando}
                style={{ ...boton, width: "100%" }}
              >
                {cargando
                  ? "Procesando..."
                  : modo === "registro"
                    ? "Crear mi cuenta"
                    : "Entrar a mi cuenta"}
              </button>
            </form>
          </section>
        ) : (
          <>
            <section style={tarjeta}>
              <div style={{ display: "flex", justifyContent: "space-between", gap: "12px", flexWrap: "wrap" }}>
                <div>
                  <h2 style={{ color: "#3f563b", marginTop: 0 }}>
                    ¡Hola!
                  </h2>
                  <p style={{ color: "#666", marginBottom: 0 }}>
                    {emailUsuario}
                  </p>
                </div>
                <button onClick={cerrarSesion} style={boton}>
                  Cerrar sesión
                </button>
              </div>
            </section>

            <section style={tarjeta}>
              <h2 style={{ color: "#3f563b", marginTop: 0 }}>
                Haz tu pedido
              </h2>

              <form onSubmit={crearPedido}>
                <div style={{
  marginBottom: 30,
}}>
  <h2 style={{
    color: "#263d25",
    fontSize: 28,
    marginBottom: 8,
  }}>
    Nuestros cafés
  </h2>

  <p style={{
    color: "#777",
    marginBottom: 20,
  }}>
    Selecciona tu presentación y personaliza tu pedido.
  </p>

  <div style={{
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 280px), 1fr))",
  gap: 24,
  marginTop: 24,
  alignItems: "stretch",
}}>
    <button
      type="button"
      onClick={() => setPresentacion("grano")}
      style={{
        padding: 16,
borderRadius: 22,
        border: presentacion === "grano"
          ? "3px solid #526b4d"
          : "1px solid #e5e5df",
        background: presentacion === "grano"
          ? "#f1f5ed"
          : "#fff",
        cursor: "pointer",
        textAlign: "center",
        boxShadow: presentacion === "grano"
          ? "0 5px 18px rgba(82,107,77,0.15)"
          : "0 3px 12px rgba(0,0,0,0.04)",
      }}
    >
      <img
        src="/cafe-grano.jpg"
        alt="Café en grano"
        style={{
  width: "100%",
  height: 250,
  objectFit: "cover",
  borderRadius: 16,
  display: "block",
  boxShadow: "0 5px 16px rgba(38, 61, 45, 0.12)",
  transition: "transform 0.3s ease",
}}
      />

      <h2 style={{ color: "#263d25", marginBottom: 5 }}>
        Café en grano
      </h2>

      <p style={{ color: "#777", margin: 5 }}>
        500 gramos
      </p>

      <strong style={{
        color: "#526b4d",
        fontSize: 30,
fontWeight: 800,
letterSpacing: "-0.5px",
      }}>
        {formatoDinero(55)}
      </strong>

      <div style={{
        marginTop: 16,
padding: 14,
borderRadius: 30,
fontSize: 15,
letterSpacing: "0.3px",
boxShadow: presentacion === "grano"
  ? "0 4px 12px rgba(82,107,77,0.22)"
  : "none",
        background: presentacion === "grano"
          ? "#526b4d"
          : "#f0f0e9",
        color: presentacion === "grano" ? "#fff" : "#333",
        fontWeight: 700,
      }}>
        {presentacion === "grano" ? "✓ Seleccionado" : "Seleccionar"}
      </div>
    </button>

    <button
      type="button"
      onClick={() => setPresentacion("molido")}
      style={{
        padding: 16,
borderRadius: 22,
        border: presentacion === "molido"
          ? "3px solid #526b4d"
          : "1px solid #e5e5df",
        background: presentacion === "molido"
          ? "#f1f5ed"
          : "#fff",
        cursor: "pointer",
        textAlign: "center",
        boxShadow: presentacion === "molido"
          ? "0 5px 18px rgba(82,107,77,0.15)"
          : "0 3px 12px rgba(0,0,0,0.04)",
      }}
    >
      <img
        src="/cafe-molido.jpg"
        alt="Café molido"
        style={{
  width: "100%",
  height: 250,
  objectFit: "cover",
  borderRadius: 16,
  display: "block",
  boxShadow: "0 5px 16px rgba(38, 61, 45, 0.12)",
  transition: "transform 0.3s ease",
}}
      />

      <h2 style={{ color: "#263d25", marginBottom: 5 }}>
        Café molido
      </h2>

      <p style={{ color: "#777", margin: 5 }}>
        500 gramos
      </p>

      <strong style={{
        color: "#526b4d",
        fontSize: 30,
fontWeight: 800,
letterSpacing: "-0.5px",
      }}>
        {formatoDinero(125)}
      </strong>

      <div style={{
        marginTop: 16,
padding: 14,
borderRadius: 30,
fontSize: 15,
letterSpacing: "0.3px",
boxShadow: presentacion === "molido"
  ? "0 4px 12px rgba(82,107,77,0.22)"
  : "none",
        background: presentacion === "molido"
          ? "#526b4d"
          : "#f0f0e9",
        color: presentacion === "molido" ? "#fff" : "#333",
        fontWeight: 700,
      }}>
        {presentacion === "molido" ? "✓ Seleccionado" : "Seleccionar"}
      </div>
    </button>
  </div>
</div>
              <div style={{
  display: "grid",
gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 200px), 1fr))",
gap: 20,
marginTop: 30,
marginBottom: 30,
alignItems: "end",
}}>
  <label style={etiqueta}>
    ☕ Tueste
    <select
      value={tueste}
      onChange={(e) => setTueste(e.target.value)}
      style={campo}
    >
      <option value="claro">Claro</option>
      <option value="medio">Medio</option>
      <option value="oscuro">Oscuro</option>
    </select>
  </label>

  <label style={etiqueta}>
    ⚖️ Gramaje
    <select
      value={gramos}
      onChange={(e) => setGramos(Number(e.target.value))}
      style={campo}
    >
      <option value={250}>250 gramos</option>
      <option value={500}>500 gramos</option>
      <option value={1000}>1 kilogramo</option>
    </select>
  </label>

  <label style={etiqueta}>
    📦 Cantidad
    <input
      type="number"
      min={1}
      max={50}
      value={cantidad}
      onChange={(e) =>
        setCantidad(Math.max(1, Number(e.target.value)))
      }
      style={campo}
    />
  </label>
</div>

                <h3 style={{ color: "#3f563b" }}>
                  Forma de entrega
                </h3>

                <label style={etiqueta}>
                  <input
                    type="radio"
                    name="entrega"
                    value="recoger"
                    checked={entrega === "recoger"}
                    onChange={() => setEntrega("recoger")}
                  />{" "}
                  Recoger en el local — Gratis
                </label>

                <label style={etiqueta}>
                  <input
                    type="radio"
                    name="entrega"
                    value="domicilio"
                    checked={entrega === "domicilio"}
                    onChange={() => setEntrega("domicilio")}
                  />{" "}
                  Entrega a domicilio — $50 MXN
                </label>

                {entrega === "domicilio" && (
                  <label style={etiqueta}>
                    Dirección de entrega
                    <textarea
                      required
                      value={direccion}
                      onChange={(e) => setDireccion(e.target.value)}
                      style={{ ...campo, minHeight: "85px" }}
                      placeholder="Calle, número, colonia y referencias"
                    />
                  </label>
                )}

                <h3 style={{ color: "#3f563b" }}>
                  Forma de pago
                </h3>

                <label style={etiqueta}>
                  <input
                    type="radio"
                    name="pago"
                    value="transferencia"
                    checked={formaPago === "transferencia"}
                    onChange={() => setFormaPago("transferencia")}
                  />{" "}
                  Transferencia bancaria
                </label>

                <label style={etiqueta}>
                  <input
                    type="radio"
                    name="pago"
                    value="contra_entrega"
                    checked={formaPago === "contra_entrega"}
                    onChange={() => setFormaPago("contra_entrega")}
                  />{" "}
                  Pago contra entrega
                </label>

                <div
                  style={{
                    background: "#f1f4ed",
                    padding: "18px",
                    borderRadius: "10px",
                    margin: "20px 0",
                  }}
                >
                  <div
  style={{
    background: "linear-gradient(135deg, #eef2e6 0%, #e2eadb 100%)",
padding: "26px",
borderRadius: "22px",
margin: "28px 0",
display: "flex",
justifyContent: "space-between",
alignItems: "center",
flexWrap: "wrap",
gap: 20,
border: "1px solid #d6e0ce",
boxShadow: "0 8px 24px rgba(38,61,45,0.08)",
  }}
>
  <div>
    <h3 style={{
      color: "#263d25",
      margin: "0 0 12px",
      fontSize: 21,
    }}>
      🛒 Total de tu pedido
    </h3>

    <p style={{ margin: "5px 0", color: "#666" }}>
      Subtotal: <strong>{formatoDinero(subtotal)}</strong>
    </p>

    <p style={{ margin: "5px 0", color: "#666" }}>
      Entrega: <strong>{formatoDinero(costoEntrega)}</strong>
    </p>
  </div>

 <strong style={{
  color: "#263d25",
  fontSize: 38,
  fontWeight: 800,
  letterSpacing: "-1px",
  textShadow: "0 2px 5px rgba(38,61,37,0.08)",
}}>
  {formatoDinero(total)}
</strong>
</div>
</div>
<button
  type="submit"
  disabled={enviandoPedido}
  style={{
    ...boton,
    width: "100%",
    padding: "17px",
    borderRadius: "30px",
    fontSize: "17px",
    background: "linear-gradient(135deg, #526b4d 0%, #263d2d 100%)",
boxShadow: "0 8px 20px rgba(38,61,45,0.25)",
letterSpacing: "0.5px",
fontWeight: 800,
transition: "all 0.25s ease",
  }}
>
  {enviandoPedido ? "Registrando pedido..." : "Realizar pedido"}
</button>
              </form>
            </section>

            <section style={tarjeta}>
              <h2 style={{ color: "#3f563b", marginTop: 0 }}>
                Mis pedidos
              </h2>

              {pedidos.length === 0 ? (
                <p style={{ color: "#666" }}>
                  Todavía no tienes pedidos registrados.
                </p>
              ) : (
                pedidos.map((pedido) => (
                  <article
                    key={pedido.id}
                    style={{
                      borderTop: "1px solid #e5e5df",
                      padding: "16px 0",
                    }}
                  >
                    <strong>
                      Pedido del{" "}
                      {new Date(pedido.created_at).toLocaleDateString("es-MX")}
                    </strong>
                    <p style={{ margin: "8px 0" }}>
                      {pedido.presentacion === "grano" ? "En grano" : "Molido"} ·{" "}
                      {pedido.gramos} g · {pedido.cantidad} bolsa(s)
                    </p>
                    <p style={{ margin: "8px 0" }}>
                      Tueste: {pedido.tueste} · Entrega:{" "}
                      {pedido.entrega === "domicilio" ? "A domicilio" : "Recoger"}
                    </p>
                    <p style={{ margin: "8px 0" }}>
                      Pago:{" "}
                      {pedido.forma_pago === "transferencia"
                        ? "Transferencia"
                        : "Contra entrega"}
                    </p>
                    <p style={{ margin: "8px 0" }}>
                      <p style={{
  margin: "12px 0",
  padding: "12px",
  borderRadius: "10px",
  background: "#eef2e6",
  color: "#3f563b",
}}>
  Estado de tu pedido:{" "}
  <strong>
    {{
      pendiente: "Pedido recibido",
      confirmado: "Compra confirmada",
      preparando: "Estamos preparando tu café",
      listo: "Listo para entregar",
      entregado: "Pedido entregado",
      cancelado: "Pedido cancelado",
    }[pedido.estado] || pedido.estado}
  </strong>
</p>
                    </p>
                    <strong style={{ color: "#3f563b" }}>
                      Total: {formatoDinero(Number(pedido.total_mxn))}
                    </strong>
                  </article>
                ))
              )}
            </section>
          </>
        )}

        {mensaje && (
          <p style={mensajeEstilo}>
            {mensaje}
          </p>
        )}

        {error && (
          <p style={errorEstilo}>
            {error}
          </p>
        )}
      </div>
    </main>
  );
}

const tarjeta: React.CSSProperties = {
  background: "#fff",
  padding: "24px",
  borderRadius: "14px",
  marginBottom: "20px",
  boxShadow: "0 5px 20px rgba(0,0,0,0.05)",
};

const mensajeEstilo: React.CSSProperties = {
  background: "#edf5e9",
  color: "#3f563b",
  padding: "14px",
  borderRadius: "8px",
};

const errorEstilo: React.CSSProperties = {
  background: "#fff0f0",
  color: "#a32626",
  padding: "14px",
  borderRadius: "8px",
};
