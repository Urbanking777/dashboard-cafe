import Link from "next/link";

export default function Home() {
  return (
    <main
      style={{
        minHeight: "100vh",
        background:
  "linear-gradient(rgba(245, 239, 228, 0.45), rgba(245, 239, 228, 0.45)), url('/cafe-fondo.jpg') center / cover no-repeat",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "32px 20px",
        fontFamily: 'Georgia, "Times New Roman", serif',
        color: "#3b3028",
      }}
    >
      <section
        style={{
          maxWidth: "980px",
          width: "100%",
          textAlign: "center",
        }}
      >
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "8px",
            padding: "8px 16px",
            border: "1px solid #c9b99f",
            borderRadius: "999px",
            color: "#526044",
            fontSize: "13px",
            letterSpacing: "2px",
            textTransform: "uppercase",
            marginBottom: "28px",
          }}
        >
          Café con carácter
        </div>

        <div
          style={{
            background: "#263d2d",
            color: "#fffaf2",
            width: "82px",
            height: "82px",
            borderRadius: "50%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: "40px",
            margin: "0 auto 24px",
            boxShadow: "0 12px 30px rgba(38, 61, 45, 0.2)",
          }}
        >
          ☕
        </div>

        <h1
          style={{
            color: "#263d2d",
            fontSize: "clamp(38px, 7vw, 64px)",
            fontWeight: "normal",
            letterSpacing: "-1.5px",
            margin: "0 0 16px",
          }}
        >
          Granos Nobles
        </h1>

        <p
          style={{
            color: "#756657",
            fontSize: "clamp(16px, 2.5vw, 20px)",
            lineHeight: 1.7,
            maxWidth: "600px",
            margin: "0 auto 44px",
          }}
        >
          El aroma de un buen café comienza aquí.
          <br />
          Descubre, disfruta y comparte cada taza.
        </p>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
            gap: "24px",
            textAlign: "left",
          }}
        >
          <Link
            href="/tienda"
            className="welcome-card"
            style={{
              background: "rgba(255, 250, 242, 0.96)",
              padding: "32px",
              borderRadius: "24px",
              textDecoration: "none",
              color: "#3b3028",
              border: "1px solid #e3d6c4",
              boxShadow: "0 18px 45px rgba(20, 30, 20, 0.22)",
              display: "flex",
              flexDirection: "column",
              minHeight: "270px",
            }}
          >
            <div style={{ fontSize: "34px", marginBottom: "18px" }}>🛍️</div>
            <h2
              style={{
                color: "#263d2d",
                fontSize: "27px",
                fontWeight: "normal",
                margin: "0 0 12px",
              }}
            >
              Para los amantes del café
            </h2>
            <p
              style={{
                color: "#756657",
                fontSize: "16px",
                lineHeight: 1.7,
                margin: "0 0 28px",
              }}
            >
              Explora nuestros cafés, realiza tus pedidos y consulta tus compras.
            </p>
            <strong
              style={{
                color: "#263d2d",
                fontSize: "15px",
                marginTop: "auto",
              }}
            >
              Descubrir la tienda →
            </strong>
          </Link>

          <Link
            href="/admin"
            className="welcome-card"
            style={{
              background: "rgba(38, 61, 45, 0.97)",
              padding: "32px",
              borderRadius: "24px",
              textDecoration: "none",
              color: "#fffaf2",
              border: "1px solid #1d3023",
              boxShadow: "0 14px 35px rgba(38, 61, 45, 0.18)",
              display: "flex",
              flexDirection: "column",
              minHeight: "270px",
            }}
          >
            <div style={{ fontSize: "34px", marginBottom: "18px" }}>🔐</div>
            <h2
              style={{
                color: "#fffaf2",
                fontSize: "27px",
                fontWeight: "normal",
                margin: "0 0 12px",
              }}
            >
              Administración
            </h2>
            <p
              style={{
                color: "#d9dfd2",
                fontSize: "16px",
                lineHeight: 1.7,
                margin: "0 0 28px",
              }}
            >
              Accede al panel de ventas y administra los pedidos de tus clientes.
            </p>
            <strong
              style={{
                color: "#e8d9c2",
                fontSize: "15px",
                marginTop: "auto",
              }}
            >
              Entrar al panel →
            </strong>
          </Link>
        </div>

        <p
          style={{
            color: "#827568",
            fontSize: "13px",
            letterSpacing: "1px",
            marginTop: "38px",
          }}
        >
          GRANOS NOBLES · DEL GRANO A TU TAZA
        </p>
      </section>
    </main>
  );
}
.welcome-card {
  transition: transform 220ms ease, box-shadow 220ms ease;
}

.welcome-card:hover,
.welcome-card:focus-visible {
  transform: translateY(-7px);
  box-shadow: 0 24px 48px rgba(20, 30, 20, 0.28);
}

.welcome-card:focus-visible {
  outline: 3px solid #c9a66b;
  outline-offset: 4px;
}
