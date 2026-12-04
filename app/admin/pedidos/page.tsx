
"use client";

import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

type Pedido = {
  id: string;
  cliente_id: string;
  cliente_email?: string;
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

const estados = [
  "pendiente",
  "confirmado",
  "preparando",
  "listo",
  "entregado",
  "cancelado",
];

const dinero = (valor: number) =>
  new Intl.NumberFormat("es-MX", {
    style: "currency",
    currency: "MXN",
  }).format(valor);

export default function AdministrarPedidosPage() {
  const [pedidos, setPedidos] = useState<Pedido[]>([]);
  const [cargando, setCargando] = useState(true);
  const [admin, setAdmin] = useState(false);
  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [actualizando, setActualizando] = useState("");

  const cargarPedidos = useCallback(async () => {
    if (!supabase) return;

    setCargando(true);
    setError("");

    const { data: sesionData } = await supabase.auth.getSession();
    const usuario = sesionData.session?.user;

    if (!usuario) {
      setAdmin(false);
      setCargando(false);
      return;
    }

    const { data: perfil, error: perfilError } = await supabase
      .from("perfiles")
      .select("rol")
      .eq("id", usuario.id)
      .single();

    if (perfilError || perfil?.rol !== "admin") {
      setAdmin(false);
      setCargando(false);
      return;
    }

    setAdmin(true);

    const { data, error: pedidosError } = await supabase
      .from("pedidos_cafe")
      .select("*")
      .order("created_at", { ascending: false });

    if (pedidosError) {
      setError("No se pudieron cargar los pedidos: " + pedidosError.message);
      setCargando(false);
      return;
    }

    const lista = (data ?? []) as Pedido[];
    const idsClientes = [...new Set(lista.map((p) => p.cliente_id))];

   
const clientes: Record<string, string> = {};

if (idsClientes.length > 0) {
  const { data: perfiles, error: perfilesError } = await supabase
    .from("perfiles")
    .select("id, email, nombre")
    .in("id", idsClientes);

  if (perfilesError) {
    setError("No se pudieron consultar los nombres: " + perfilesError.message);
    setCargando(false);
    return;
  }

  for (const perfil of perfiles ?? []) {
    clientes[perfil.id] =
      perfil.nombre?.trim() ||
      perfil.email ||
      "Nombre no disponible";
  }
}

setPedidos(
  lista.map((pedido) => ({
    ...pedido,
    cliente_email:
      clientes[pedido.cliente_id] || "Nombre no disponible",
  }))
);


    setCargando(false);
  }, []);

  useEffect(() => {
    void cargarPedidos();
  }, [cargarPedidos]);

  async function cambiarEstado(id: string, nuevoEstado: string) {
    if (!supabase) return;

    setActualizando(id);
    setError("");
    setMensaje("");

    const { error: actualizarError } = await supabase
      .from("pedidos_cafe")
      .update({ estado: nuevoEstado })
      .eq("id", id);

    if (actualizarError) {
      setError("No se pudo actualizar el pedido: " + actualizarError.message);
    } else {
      setMensaje("El estado del pedido se actualizó correctamente.");
      await cargarPedidos();
    }

    setActualizando("");
  }

  const tarjeta: React.CSSProperties = {
    background: "#fff",
    padding: "22px",
    borderRadius: "14px",
    marginBottom: "18px",
    boxShadow: "0 5px 20px rgba(0,0,0,0.05)",
  };

  const campo: React.CSSProperties = {
    width: "100%",
    maxWidth: "260px",
    padding: "11px",
    border: "1px solid #d8d8d0",
    borderRadius: "8px",
    background: "#fff",
    fontSize: "14px",
  };

  return (
    <main
      style={{
        minHeight: "100vh",
        background: "#f7f7f2",
        padding: "28px 16px",
        fontFamily: "Arial, sans-serif",
      }}
    >
      <div style={{ maxWidth: "900px", margin: "0 auto" }}>
        <h1 style={{ color: "#3f563b" }}>Administrar pedidos</h1>
        <p style={{ color: "#666" }}>
          Consulta y administra las compras de tus clientes.
        </p>

        {cargando ? (
          <section style={tarjeta}>Cargando pedidos...</section>
        ) : !admin ? (
          <section style={tarjeta}>
            <h2 style={{ color: "#a32626" }}>Acceso restringido</h2>
            <p>
              Esta sección es exclusiva para el administrador. Inicia sesión
              con tu cuenta administrativa.
            </p>
          </section>
        ) : (
          <>
            <section style={tarjeta}>
              <h2 style={{ color: "#3f563b", marginTop: 0 }}>
                Resumen de pedidos
              </h2>
              <p>
                Pedidos registrados: <strong>{pedidos.length}</strong>
              </p>
              <p>
                Pendientes:{" "}
                <strong>
                  {pedidos.filter((p) => p.estado === "pendiente").length}
                </strong>
              </p>
            </section>

            {pedidos.length === 0 ? (
              <section style={tarjeta}>
                Todavía no hay pedidos registrados.
              </section>
            ) : (
              pedidos.map((pedido) => (
                <section key={pedido.id} style={tarjeta}>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      flexWrap: "wrap",
                      gap: "10px",
                    }}
                  >
                    <h2 style={{ color: "#3f563b", marginTop: 0 }}>
                      Pedido #{pedido.id.slice(0, 8)}
                    </h2>
                    <strong>
                      {new Date(pedido.created_at).toLocaleString("es-MX")}
                    </strong>
                  </div>

                  <p>
                    <strong>Cliente:</strong> {pedido.cliente_email}
                  </p>

                  <p>
                    <strong>Producto:</strong>{" "}
                    {pedido.presentacion === "grano"
                      ? "Café en grano"
                      : "Café molido"}
                  </p>

                  <p>
                    <strong>Tueste:</strong> {pedido.tueste}
                  </p>

                  <p>
                    <strong>Gramaje:</strong> {pedido.gramos} g
                  </p>

                  <p>
                    <strong>Cantidad:</strong> {pedido.cantidad} bolsa(s)
                  </p>

                  <p>
                    <strong>Entrega:</strong>{" "}
                    {pedido.entrega === "domicilio"
                      ? "A domicilio"
                      : "Recoger en el local"}
                  </p>

                  {pedido.entrega === "domicilio" && (
                    <p>
                      <strong>Dirección:</strong>{" "}
                      {pedido.direccion_entrega}
                    </p>
                  )}

                  <p>
                    <strong>Forma de pago:</strong>{" "}
                    {pedido.forma_pago === "transferencia"
                      ? "Transferencia bancaria"
                      : "Pago contra entrega"}
                  </p>

                  <p>Subtotal: {dinero(Number(pedido.subtotal_mxn))}</p>
                  <p>
                    Costo de entrega:{" "}
                    {dinero(Number(pedido.costo_entrega_mxn))}
                  </p>

                  <h3 style={{ color: "#3f563b" }}>
                    Total: {dinero(Number(pedido.total_mxn))}
                  </h3>

                  <div style={{ marginTop: "18px" }}>
                    <label
                      style={{
                        display: "block",
                        fontWeight: 600,
                        marginBottom: "8px",
                      }}
                    >
                      Estado del pedido
                    </label>

                    <select
                      value={pedido.estado}
                      disabled={actualizando === pedido.id}
                      onChange={(e) =>
                        cambiarEstado(pedido.id, e.target.value)
                      }
                      style={campo}
                    >
                      {estados.map((estado) => (
                        <option key={estado} value={estado}>
                          {estado.charAt(0).toUpperCase() + estado.slice(1)}
                        </option>
                      ))}
                    </select>

                    {actualizando === pedido.id && (
                      <p>Actualizando...</p>
                    )}
                  </div>
                </section>
              ))
            )}
          </>
        )}

        {mensaje && (
          <p
            style={{
              background: "#edf5e9",
              color: "#3f563b",
              padding: "14px",
              borderRadius: "8px",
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
              padding: "14px",
              borderRadius: "8px",
            }}
          >
            {error}
          </p>
        )}
      </div>
    </main>
  );
}
