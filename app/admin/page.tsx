
"use client";

import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import {
  Coffee,
  DollarSign,
  Package,
  ShoppingBag,
  RefreshCw,
  AlertCircle,
  LogOut,
  Pencil,
  Trash2,
  Plus,
  LockKeyhole,
} from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { supabase, supabaseConfigured } from "@/lib/supabase";
import type { Venta } from "@/types/venta";
type Pedido = {
  id: number | string;
  cliente_id: string;
  cliente_nombre?: string;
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
const money = (value: number) =>
  new Intl.NumberFormat("es-MX", {
    style: "currency",
    currency: "MXN",
  }).format(value);

const calcularTotal = (
  presentacion: "grano" | "molido",
  gramos: number,
  cantidad: number
) => {
  const precioPorGramo = presentacion === "molido" ? 125 / 500 : 55 / 500;
  return precioPorGramo * gramos * cantidad;
};

export default function Home() {
  const [ventas, setVentas] = useState<Venta[]>([]);
  const [pedidos, setPedidos] = useState<Pedido[]>([]);
const [loadingPedidos, setLoadingPedidos] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");

  const [usuario, setUsuario] = useState("");
  const [password, setPassword] = useState("");
  const [admin, setAdmin] = useState(false);
  const [guardando, setGuardando] = useState(false);

  const [presentacion, setPresentacion] = useState<"grano" | "molido">("molido");
  const [tueste, setTueste] = useState<"claro" | "medio" | "oscuro">("medio");
  const [gramos, setGramos] = useState(500);
  const [cantidad, setCantidad] = useState(1);
  const [ventaEditando, setVentaEditando] = useState<number | null>(null);

  const totalCalculado = calcularTotal(presentacion, gramos, cantidad);
  
const [semanaSeleccionada, setSemanaSeleccionada] = useState(() => {
  const hoy = new Date();
  const dia = hoy.getDay() || 7;
  hoy.setDate(hoy.getDate() - dia + 1);
  return hoy.toISOString().slice(0, 10);
});

const [mesSeleccionado, setMesSeleccionado] = useState(() => {
  return new Date().toISOString().slice(0, 7);
});

const inicioSemana = new Date(`${semanaSeleccionada}T00:00:00`);
const finSemana = new Date(inicioSemana);
finSemana.setDate(finSemana.getDate() + 7);

const ventasSemana = ventas.filter((v) => {
  const fecha = new Date(v.created_at);
  return fecha >= inicioSemana && fecha < finSemana;
});

const ventasMes = ventas.filter((v) => {
  const fecha = new Date(v.created_at);
  const [anio, mes] = mesSeleccionado.split("-").map(Number);

  return (
    fecha.getFullYear() === anio &&
    fecha.getMonth() + 1 === mes
  );
});

const calcularResumenPeriodo = (lista: Venta[]) => ({
  ingresos: lista.reduce((suma, v) => suma + Number(v.total_mxn), 0),
  bolsas: lista.reduce((suma, v) => suma + Number(v.cantidad), 0),
  grano: lista
    .filter((v) => v.presentacion === "grano")
    .reduce((suma, v) => suma + Number(v.cantidad), 0),
  molido: lista
    .filter((v) => v.presentacion === "molido")
    .reduce((suma, v) => suma + Number(v.cantidad), 0),
});

const resumenSemana = calcularResumenPeriodo(ventasSemana);
const resumenMes = calcularResumenPeriodo(ventasMes);

const exportarExcel = async (
  tipo: "semanal" | "mensual",
  lista: Venta[]
) => {
  try {
    const ExcelJS = await import("exceljs");
    const libro = new ExcelJS.Workbook();
    const hoja = libro.addWorksheet("Ventas");

    hoja.columns = [
      { header: "Fecha", key: "fecha", width: 22 },
      { header: "Presentación", key: "presentacion", width: 18 },
      { header: "Tueste", key: "tueste", width: 15 },
      { header: "Gramos", key: "gramos", width: 12 },
      { header: "Cantidad", key: "cantidad", width: 12 },
      { header: "Importe (MXN)", key: "total", width: 18 },
    ];

    hoja.getRow(1).font = { bold: true };

    lista.forEach((venta) => {
      hoja.addRow({
        fecha: new Date(venta.created_at).toLocaleString("es-MX"),
        presentacion: venta.presentacion,
        tueste: venta.tueste,
        gramos: venta.gramos,
        cantidad: venta.cantidad,
        total: Number(venta.total_mxn),
      });
    });

    hoja.autoFilter = "A1:F1";
    hoja.getColumn("total").numFmt = '"$"#,##0.00';

    const contenido = await libro.xlsx.writeBuffer();
    const archivo = new Blob([contenido as BlobPart], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });

    const url = URL.createObjectURL(archivo);
    const enlace = document.createElement("a");
    enlace.href = url;
    enlace.download = `ventas-${tipo}.xlsx`;
    enlace.click();
    URL.revokeObjectURL(url);

    setMensaje("Archivo de Excel descargado correctamente.");
  } catch (error) {
    console.error(error);
    setError("No se pudo generar el archivo de Excel.");
  }
};


  const comprobarAdmin = useCallback(async (userId: string) => {
    if (!supabase) return false;

    const { data, error: perfilError } = await supabase
      .from("perfiles")
      .select("rol")
      .eq("id", userId)
      .single();

    if (perfilError || data?.rol !== "admin") {
      return false;
    }

    return true;
  }, []);



const cargarVentas = useCallback(async () => {
  if (!supabase) {
    setVentas([]);
    setLoading(false);
    return;
  }

  setLoading(true);
  setError("");

  const { data: sesionData } = await supabase.auth.getSession();
  const usuarioActual = sesionData.session?.user;

  if (!usuarioActual) {
    setVentas([]);
    setLoading(false);
    return;
  }

  const esAdmin = await comprobarAdmin(usuarioActual.id);

  if (!esAdmin) {
    setVentas([]);
    setLoading(false);
    return;
  }

  let todasLasVentas: Venta[] = [];
  let desde = 0;
  const tamanoBloque = 1000;
  let continuar = true;

  while (continuar) {
    const { data, error: queryError } = await supabase
      .from("ventas_cafe")
      .select("*")
      .order("created_at", { ascending: false })
      .range(desde, desde + tamanoBloque - 1);

    if (queryError) {
      setError(queryError.message);
      continuar = false;
      break;
    }

    const bloque = (data ?? []) as Venta[];
    todasLasVentas = [...todasLasVentas, ...bloque];

    if (bloque.length < tamanoBloque) {
      continuar = false;
    } else {
      desde += tamanoBloque;
    }
  }

  setVentas(todasLasVentas);
  setLoading(false);
}, [comprobarAdmin]);
const cargarPedidos = useCallback(async () => {
  if (!supabase) {
    setPedidos([]);
    setLoadingPedidos(false);
    return;
  }

  setLoadingPedidos(true);

  const { data: sesionData } = await supabase.auth.getSession();
  const usuarioActual = sesionData.session?.user;

  if (!usuarioActual) {
    setPedidos([]);
    setLoadingPedidos(false);
    return;
  }

  const esAdmin = await comprobarAdmin(usuarioActual.id);

  if (!esAdmin) {
    setPedidos([]);
    setLoadingPedidos(false);
    return;
  }

  const { data, error: queryError } = await supabase
    .from("pedidos_cafe")
    .select("*")
    .order("created_at", { ascending: false });

    if (queryError) {
    setError(queryError.message);
    setPedidos([]);
  } else {
    const lista = (data ?? []) as Pedido[];
    const idsClientes = [...new Set(lista.map((p) => p.cliente_id))];

    const nombres: Record<string, string> = {};

    if (idsClientes.length > 0) {
      const { data: perfiles, error: perfilesError } = await supabase
        .from("perfiles")
        .select("id, nombre, email")
        .in("id", idsClientes);

      if (perfilesError) {
        setError("No se pudieron consultar los clientes: " + perfilesError.message);
        setPedidos(lista);
        setLoadingPedidos(false);
        return;
      }

      for (const perfil of perfiles ?? []) {
        nombres[perfil.id] =
          perfil.nombre?.trim() ||
          perfil.email ||
          "Nombre no disponible";
      }
    }

    setPedidos(
      lista.map((pedido) => ({
        ...pedido,
        cliente_nombre:
          nombres[pedido.cliente_id] || "Nombre no disponible",
      }))
    );
  }

  setLoadingPedidos(false);
}, [comprobarAdmin]);

const actualizarEstadoPedido = async (
  pedidoId: string | number,
  nuevoEstado: string
) => {
  if (!supabase) return;

  setMensaje("");
  setError("");

  const { error: updateError } = await supabase
    .from("pedidos_cafe")
    .update({ estado: nuevoEstado })
    .eq("id", pedidoId);

  if (updateError) {
    setError("No se pudo actualizar el estado: " + updateError.message);
    return;
  }

  setPedidos((actuales) =>
    actuales.map((pedido) =>
      pedido.id === pedidoId
        ? { ...pedido, estado: nuevoEstado }
        : pedido
    )
  );

  setMensaje("Estado del pedido actualizado correctamente.");
};

  useEffect(() => {
    void cargarVentas();
    void cargarPedidos();

    if (!supabase) return;

    let activo = true;

    const revisarSesion = async () => {
      const { data } = await supabase!.auth.getSession();

      if (data.session) {
        const esAdmin = await comprobarAdmin(data.session.user.id);

        if (activo) {
          setAdmin(esAdmin);

          if (!esAdmin) {
            await supabase!.auth.signOut();
          }
        }
      }
    };

    void revisarSesion();

    return () => {
      activo = false;
    };
  }, [cargarVentas, cargarPedidos, comprobarAdmin]);

  const iniciarSesion = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!supabase) return;

    setError("");
    setMensaje("");
    setGuardando(true);

    const { data, error: loginError } = await supabase.functions.invoke(
      "login-username",
      {
        body: {
          username: usuario.trim(),
          password,
        },
      }
    );

    if (loginError || !data?.session) {
      setError(data?.error || loginError?.message || "No se pudo iniciar sesión.");
      setGuardando(false);
      return;
    }

    const { error: sessionError } = await supabase.auth.setSession(data.session);

    if (sessionError) {
      setError(sessionError.message);
      setGuardando(false);
      return;
    }

    const esAdmin = await comprobarAdmin(data.session.user.id);

    if (!esAdmin) {
      await supabase.auth.signOut();
      setError("Esta cuenta no tiene permisos de administrador.");
      setGuardando(false);
      return;
    }
   
    setAdmin(true);
    await cargarVentas();
    await cargarPedidos();
    setPassword("");
    setUsuario("");
    setMensaje("Sesión de administrador iniciada.");
    setGuardando(false);
  };


  const cerrarSesion = async () => {
    if (!supabase) return;

    await supabase.auth.signOut();
    setAdmin(false);
    setVentaEditando(null);
    setMensaje("Sesión cerrada.");
    setError("");
  };

  const guardarVenta = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!supabase || !admin) return;

    if (gramos <= 0 || cantidad <= 0) {
      setError("El gramaje y la cantidad deben ser mayores que cero.");
      return;
    }

    setGuardando(true);
    setError("");
    setMensaje("");

    const { data: sessionData } = await supabase.auth.getSession();
    const userId = sessionData.session?.user.id;

    if (!userId) {
      setError("Tu sesión terminó. Inicia sesión nuevamente.");
      setAdmin(false);
      setGuardando(false);
      return;
    }

    const total = calcularTotal(presentacion, gramos, cantidad);

    const datosVenta = {
      presentacion,
      tueste,
      gramos,
      cantidad,
      total_mxn: total,
    };

    let resultado;

    if (ventaEditando !== null) {
      resultado = await supabase
        .from("ventas_cafe")
        .update(datosVenta)
        .eq("id", ventaEditando);
    } else {
      resultado = await supabase
        .from("ventas_cafe")
        .insert({
          ...datosVenta,
          user_id: userId,
        });
    }

    if (resultado.error) {
      setError(resultado.error.message);
      setGuardando(false);
      return;
    }

    setMensaje(
      ventaEditando !== null
        ? "Venta actualizada correctamente."
        : "Venta registrada correctamente."
    );

    setVentaEditando(null);
    setPresentacion("molido");
    setTueste("medio");
    setGramos(500);
    setCantidad(1);

    await cargarVentas();
    setGuardando(false);
  };

  const editarVenta = (venta: Venta) => {
    setVentaEditando(venta.id);
    setPresentacion(venta.presentacion);
    setTueste(venta.tueste);
    setGramos(venta.gramos);
    setCantidad(venta.cantidad);
    setError("");
    setMensaje("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const eliminarVenta = async (id: number) => {
    if (!supabase || !admin) return;

    const confirmar = window.confirm(
      "¿Seguro que deseas eliminar esta venta? Esta acción no se puede deshacer."
    );

    if (!confirmar) return;

    setError("");
    setMensaje("");

    const { error: deleteError } = await supabase
      .from("ventas_cafe")
      .delete()
      .eq("id", id);

    if (deleteError) {
      setError(deleteError.message);
      return;
    }

    setMensaje("Venta eliminada correctamente.");
    await cargarVentas();
  };

  const cancelarEdicion = () => {
    setVentaEditando(null);
    setPresentacion("molido");
    setTueste("medio");
    setGramos(500);
    setCantidad(1);
    setError("");
    setMensaje("");
  };

  const resumen = useMemo(() => {
    const total = ventas.reduce((sum, v) => sum + Number(v.total_mxn), 0);
    const bolsas = ventas.reduce((sum, v) => sum + v.cantidad, 0);
    const grano = ventas
      .filter((v) => v.presentacion === "grano")
      .reduce((sum, v) => sum + v.cantidad, 0);
    const molido = ventas
      .filter((v) => v.presentacion === "molido")
      .reduce((sum, v) => sum + v.cantidad, 0);

    return { total, bolsas, grano, molido };
  }, [ventas]);

  const chartData = useMemo(() => {
    const days = new Map<string, number>();

    [...ventas].reverse().forEach((v) => {
      const day = new Date(v.created_at).toLocaleDateString("es-MX", {
        day: "2-digit",
        month: "short",
      });

      days.set(day, (days.get(day) ?? 0) + Number(v.total_mxn));
    });

    return Array.from(days, ([fecha, ingresos]) => ({ fecha, ingresos }));
  }, [ventas]);

  if (!supabaseConfigured) {
    return (
      <main className="auth-shell">
        <section className="auth-card">
          <div className="brand-icon"><svg
  viewBox="0 0 64 64"
  width="42"
  height="42"
  fill="none"
  stroke="currentColor"
  strokeWidth="3"
  strokeLinecap="round"
  strokeLinejoin="round"
>
  <path d="M19 20 C14 14 23 12 19 5" />
  <path d="M29 19 C24 13 33 10 29 3" />
  <path d="M39 20 C34 14 43 12 39 5" />
  <path d="M10 27 H40 L37 43 Q25 52 13 43 Z" fill="currentColor" stroke="none" />
  <path d="M40 30 H47 Q57 30 53 39 Q51 44 39 42" />
  <path d="M17 52 H37" />
  <path d="M39 34 H60" />
  <path d="M55 30 L60 34 L55 38" />
</svg></div>
          <h1>Granos Nobles</h1>
          <p>Falta conectar Supabase. Revisa las variables de entorno de Vercel.</p>
        </section>
      </main>
    );
  }

  return (
    <main className="shell">
      <header className="topbar">
        <div className="brand">
          <div className="brand-icon">
  <svg
    viewBox="0 0 64 64"
    width="42"
    height="42"
    fill="none"
    stroke="currentColor"
    strokeWidth="3"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M19 20 C14 14 23 12 19 5" />
    <path d="M29 19 C24 13 33 10 29 3" />
    <path d="M39 20 C34 14 43 12 39 5" />
    <path d="M10 27 H40 L37 43 Q25 52 13 43 Z" fill="currentColor" stroke="none" />
    <path d="M40 30 H47 Q57 30 53 39 Q51 44 39 42" />
    <path d="M17 52 H37" />
    <path d="M39 34 H60" />
    <path d="M55 30 L60 34 L55 38" />
  </svg>
</div>
          <div>
            <strong>Granos Nobles</strong>
            <span>Panel de ventas</span>
          </div>
        </div>

        <div className="user-actions">
          <span className="role-pill">
            {admin ? "Administrador" : "Consulta pública"}
          </span>

          {admin && (
            <button className="refresh" onClick={cerrarSesion}>
              <LogOut size={15} /> Cerrar sesión
            </button>
          )}
        </div>
      </header>
{admin && (
<section className="report-grid">
  <article className="report-card">
    <div className="metric-head">
      <span>Reporte semanal</span>
      <ShoppingBag size={20} />
    </div>

    <label>
      Seleccionar semana (elige un lunes):
      <input
        type="date"
        value={semanaSeleccionada}
        onChange={(e) => setSemanaSeleccionada(e.target.value)}
      />
    </label>

    <h2>{money(resumenSemana.ingresos)}</h2>
    <p>{resumenSemana.bolsas} bolsas vendidas</p>
    <p>Molido: {resumenSemana.molido} bolsas</p>
    <p>En grano: {resumenSemana.grano} bolsas</p>
    
<button
  className="primary"
  type="button"
  onClick={() => exportarExcel("semanal", ventasSemana)}
  disabled={ventasSemana.length === 0}
>
  <Package size={18} />
  Descargar Excel semanal
</button>

  </article>

  <article className="report-card">
    <div className="metric-head">
      <span>Reporte mensual</span>
      <DollarSign size={20} />
    </div>

    <label>
      Seleccionar mes:
      <input
        type="month"
        value={mesSeleccionado}
        onChange={(e) => setMesSeleccionado(e.target.value)}
      />
    </label>

    <h2>{money(resumenMes.ingresos)}</h2>
    <p>{resumenMes.bolsas} bolsas vendidas</p>
    <p>Molido: {resumenMes.molido} bolsas</p>
    <p>En grano: {resumenMes.grano} bolsas</p>
    
<button
  className="primary"
  type="button"
  onClick={() => exportarExcel("mensual", ventasMes)}
  disabled={ventasMes.length === 0}
>
  <Package size={18} />
  Descargar Excel mensual
</button>

  </article>
</section>
)}

      <section className="welcome">
        <div>
          <p className="eyebrow">VISTA GENERAL DEL NEGOCIO</p>
          <h1>Tu café, tus números.</h1>
          <p className="sub">Consulta las ventas registradas del negocio.</p>
        </div>

        <div className="date-pill">
          {new Date().toLocaleDateString("es-MX", {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric",
          })}
        </div>
      </section>

      {error && (
        <div className="alert error">
          <AlertCircle size={18} />
          <div>
            <b>No se pudo completar la operación.</b>
            <br />
            {error}
          </div>
        </div>
      )}

      {mensaje && (
        <div className="alert">
          {mensaje}
        </div>
      )}

      {!admin && (
        <section className="panel" style={{ marginBottom: 24 }}>
  <div
    style={{
      display: "flex",
      justifyContent: "center",
      marginBottom: "20px",
    }}
  >
    <img
      src="/logo-principal.png"
      alt="Granos Nobles - Café con carácter"
      style={{
        width: "220px",
        maxWidth: "100%",
        height: "auto",
        objectFit: "contain",
      }}
    />
  </div>

  <div className="panel-title">
            <div>
              <h2><LockKeyhole size={19} /> Acceso de administrador</h2>
              <p>Inicia sesión para registrar y administrar ventas.</p>
            </div>
          </div>

          <form onSubmit={iniciarSesion} className="login-form">
            <label>
              Nombre de usuario
              <input
                type="text"
                required
                value={usuario}
                onChange={(e) => setUsuario(e.target.value)}
                placeholder="Tu nombre de usuario"
                autoComplete="username"
              />
            </label>

            <label>
              Contraseña
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Tu contraseña"
                autoComplete="current-password"
              />
            </label>

            <button className="primary" type="submit" disabled={guardando}>
              <LockKeyhole size={16} />
              {guardando ? "Verificando..." : "Iniciar sesión"}
            </button>
          </form>
        </section>
      )}

      {admin && (
        <section className="panel" style={{ marginBottom: 24 }}>
          <div className="panel-title">
            <div>
              <h2>
                <Plus size={19} />
                {ventaEditando !== null ? "Editar venta" : "Registrar nueva venta"}
              </h2>
              <p>El importe se calcula automáticamente según el producto y el gramaje.</p>
            </div>
          </div>

          <form onSubmit={guardarVenta} className="login-form">
            <label>
              Presentación
              <select
                value={presentacion}
                onChange={(e) =>
                  setPresentacion(e.target.value as "grano" | "molido")
                }
              >
                <option value="molido">Café molido</option>
                <option value="grano">Café en grano</option>
              </select>
            </label>

            <label>
              Tipo de tueste
              <select
                value={tueste}
                onChange={(e) =>
                  setTueste(e.target.value as "claro" | "medio" | "oscuro")
                }
              >
                <option value="claro">Claro</option>
                <option value="medio">Medio</option>
                <option value="oscuro">Oscuro</option>
              </select>
            </label>

            <label>
              Gramaje
              <select
                value={gramos}
                onChange={(e) => setGramos(Number(e.target.value))}
              >
                <option value={250}>250 gramos</option>
                <option value={500}>500 gramos</option>
                <option value={1000}>1 kilogramo</option>
                <option value={2000}>2 kilogramos</option>
              </select>
            </label>

            <label>
              Cantidad de bolsas
              <input
                type="number"
                min="1"
                step="1"
                required
                value={cantidad}
                onChange={(e) => setCantidad(Number(e.target.value))}
              />
            </label>

            <div className="metric" style={{ margin: "8px 0" }}>
              <span>Importe calculado</span>
              <strong>{money(totalCalculado)}</strong>
              <small>
                {presentacion === "molido" ? "$125" : "$55"} por cada 500 g
              </small>
            </div>

            <div className="history-actions">
              <button className="primary" type="submit" disabled={guardando}>
                <Plus size={16} />
                {guardando
                  ? "Guardando..."
                  : ventaEditando !== null
                    ? "Guardar cambios"
                    : "Registrar venta"}
              </button>

              {ventaEditando !== null && (
                <button
                  className="refresh"
                  type="button"
                  onClick={cancelarEdicion}
                >
                  Cancelar edición
                </button>
              )}
            </div>
          </form>
        </section>
      )}
{admin && (
      <section className="metrics">
        <article className="metric">
          <div className="metric-head">
            <span>Ingresos registrados</span>
            <div className="metric-icon green"><DollarSign size={19} /></div>
          </div>
          <strong>{money(resumen.total)}</strong>
          <small>Ventas de todo el negocio</small>
        </article>

        <article className="metric">
          <div className="metric-head">
            <span>Bolsas vendidas</span>
            <div className="metric-icon beige"><ShoppingBag size={19} /></div>
          </div>
          <strong>{resumen.bolsas}</strong>
          <small>Unidades registradas</small>
        </article>

        <article className="metric">
          <div className="metric-head">
            <span>Café en grano</span>
            <div className="metric-icon green"><Coffee size={19} /></div>
          </div>
          <strong>{resumen.grano}</strong>
          <small>Bolsas vendidas</small>
        </article>

        <article className="metric">
          <div className="metric-head">
            <span>Café molido</span>
            <div className="metric-icon beige"><Package size={19} /></div>
          </div>
          <strong>{resumen.molido}</strong>
          <small>Bolsas vendidas</small>
        </article>
      </section>
)}
{admin && (      
      <section className="content-grid">
        <article className="panel chart-panel">
          <div className="panel-title">
            <div>
              <h2>Ventas registradas</h2>
              <p>Ingresos por fecha · últimos 100 registros visibles</p>
            </div>
          </div>

          {chartData.length > 0 ? (
            <div className="chart">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="fillSales" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#71866a" stopOpacity={0.28} />
                      <stop offset="95%" stopColor="#71866a" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke="#ecebe5"
                  />
                  <XAxis dataKey="fecha" tickLine={false} axisLine={false} />
                  <YAxis
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(v) => `$${v}`}
                  />
                  <Tooltip formatter={(v) => money(Number(v))} />
                  <Area
                    type="monotone"
                    dataKey="ingresos"
                    stroke="#647b5d"
                    strokeWidth={2.5}
                    fill="url(#fillSales)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="empty-chart">
              {loading
                ? "Cargando ventas…"
                : "Cuando registres ventas, aquí aparecerá tu gráfica."}
            </div>
          )}
               </article>
      </section>
      )}

      {admin && (
        <section className="panel history">
        <div className="panel-title">
          <div>
            <h2>Últimas ventas</h2>
            <p>Movimientos de todo el negocio</p>
          </div>

          <div className="history-actions">
            <span className="count">{ventas.length} registros</span>
            <button className="refresh" onClick={() => void cargarVentas()}>
              <RefreshCw size={15} /> Actualizar
            </button>
          </div>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Fecha</th>
                <th>Presentación</th>
                <th>Tueste</th>
                <th>Gramaje</th>
                <th>Cantidad</th>
                <th className="right">Total</th>
                {admin && <th>Acciones</th>}
              </tr>
            </thead>

            <tbody>
              {ventas.map((v) => (
                <tr key={v.id}>
                  <td>
                    {new Date(v.created_at).toLocaleString("es-MX", {
                      dateStyle: "medium",
                      timeStyle: "short",
                    })}
                  </td>
                  <td>
                    <span className="tag">
                      {v.presentacion === "grano" ? "En grano" : "Molido"}
                    </span>
                  </td>
                  <td className="capitalize">{v.tueste}</td>
                  <td>{v.gramos >= 1000 ? `${v.gramos / 1000} kg` : `${v.gramos} g`}</td>
                  <td>{v.cantidad}</td>
                  <td className="right amount">{money(Number(v.total_mxn))}</td>

                  {admin && (
                    <td>
                      <div className="history-actions">
                        <button
                          className="refresh"
                          onClick={() => editarVenta(v)}
                          title="Editar venta"
                        >
                          <Pencil size={15} />
                        </button>
                        <button
                          className="refresh"
                          onClick={() => void eliminarVenta(v.id)}
                          title="Eliminar venta"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  )}
                </tr>
              ))}

              {!loading && ventas.length === 0 && (
                <tr>
                  <td colSpan={admin ? 7 : 6} className="no-data">
                    Todavía no hay ventas visibles.
                  </td>
                </tr>
              )}

              {loading && (
                <tr>
                  <td colSpan={admin ? 7 : 6} className="no-data">
                    Cargando historial…
                  </td>
                </tr>
              )}
            </tbody>
          </table>
       
                </div>
      </section>
      )}

      {admin && (
        <section className="panel history" style={{ marginTop: 24 }}>
          <div className="panel-title">
            <div>
              <h2>Pedidos de clientes</h2>
              <p>Pedidos realizados desde la tienda</p>
            </div>

            <div className="history-actions">
              <span className="count">{pedidos.length} pedidos</span>
              <button
                className="refresh"
                type="button"
                onClick={() => void cargarPedidos()}
              >
                <RefreshCw size={15} /> Actualizar
              </button>
            </div>
          </div>

          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Fecha</th>
                  <th>Cliente</th>
                  <th>Producto</th>
                  <th>Tueste</th>
                  <th>Gramaje</th>
                  <th>Cantidad</th>
                  <th>Entrega</th>
                  <th>Forma de pago</th>
                  <th>Estado</th>
                  <th className="right">Total</th>
                </tr>
              </thead>

              <tbody>
                {pedidos.map((p) => (
                  <tr key={p.id}>
                    <td>
                      {new Date(p.created_at).toLocaleString("es-MX", {
                        dateStyle: "medium",
                        timeStyle: "short",
                      })}
                    </td>
                    <td>{p.cliente_nombre || "Nombre no disponible"}</td>
                    <td>
                      {p.presentacion === "grano" ? "En grano" : "Molido"}
                    </td>
                    <td className="capitalize">{p.tueste}</td>
                    <td>
                      {p.gramos >= 1000
                        ? `${p.gramos / 1000} kg`
                        : `${p.gramos} g`}
                    </td>
                    <td>{p.cantidad}</td>
                    <td>
                      {p.entrega}
                      {p.direccion_entrega
                        ? ` · ${p.direccion_entrega}`
                        : ""}
                    </td>
                    <td>{p.forma_pago}</td>
                    
<td>
  <select
    value={p.estado || "pendiente"}
    onChange={(e) =>
      actualizarEstadoPedido(p.id, e.target.value)
    }
    style={{
      padding: "8px",
      borderRadius: "8px",
      border: "1px solid #d5d9ce",
      background: "#f7f7f2",
      color: "#3f563b",
      fontWeight: 600,
      cursor: "pointer",
    }}
  >
    <option value="pendiente">Pendiente</option>
    <option value="confirmado">Confirmado</option>
    <option value="preparando">Preparando</option>
    <option value="listo">Listo para entregar</option>
  </select>
</td>

                    <td className="right amount">
                      {money(Number(p.total_mxn))}
                    </td>
                  </tr>
                ))}

                {loadingPedidos && (
                  <tr>
                    <td colSpan={10} className="no-data">
                      Cargando pedidos…
                    </td>
                  </tr>
                )}

                {!loadingPedidos && pedidos.length === 0 && (
                  <tr>
                    <td colSpan={10} className="no-data">
                      Todavía no hay pedidos de clientes.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}

      <footer>

        Dashboard Café · Hecho para ayudarte a entender y hacer crecer tu negocio.
      </footer>
    </main>
  );
}
