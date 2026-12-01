
import Link from "next/link";

export default function Home() {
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
      <section style={{ maxWidth: "850px", width: "100%", textAlign: "center" }}>
        <div
          style={{
            background: "#526b4d",
            color: "white",
            width: "76px",
            height: "76px",
            borderRadius: "22px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: "38px",
            margin: "0 auto 22px",
          }}
        >
          ☕
        </div>

        <h1 style={{ color: "#3f563b", fontSize: "38px", marginBottom: "12px" }}>
          Dashboard Café
        </h1>

        <p style={{ color: "#666", fontSize: "18px", marginBottom: "38px" }}>
          Bienvenido. ¿Cómo deseas ingresar?
        </p>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
            gap: "22px",
            textAlign: "left",
          }}
        >
          <Link
            href="/tienda"
            style={{
              background: "white",
              padding: "30px",
              borderRadius: "18px",
              textDecoration: "none",
              color: "#333",
              border: "1px solid #e5e5dc",
              boxShadow: "0 5px 20px rgba(0,0,0,0.05)",
            }}
          >
            <div style={{ fontSize: "36px" }}>🛍️</div>
            <h2 style={{ color: "#3f563b" }}>Soy cliente</h2>
            <p>Explora nuestros cafés, realiza pedidos y consulta tus compras.</p>
            <strong style={{ color: "#526b4d" }}>Entrar a la tienda →</strong>
          </Link>

          <Link
            href="/admin"
            style={{
              background: "white",
              padding: "30px",
              borderRadius: "18px",
              textDecoration: "none",
              color: "#333",
              border: "1px solid #e5e5dc",
              boxShadow: "0 5px 20px rgba(0,0,0,0.05)",
            }}
          >
            <div style={{ fontSize: "36px" }}>🔐</div>
            <h2 style={{ color: "#3f563b" }}>Soy administrador</h2>
            <p>Accede al panel de ventas y administra los pedidos de tus clientes.</p>
            <strong style={{ color: "#526b4d" }}>Entrar al panel →</strong>
          </Link>
        </div>

        <p style={{ color: "#888", fontSize: "13px", marginTop: "35px" }}>
          Dashboard Café · Panel de control y tienda
        </p>
      </section>
    </main>
  );
}
