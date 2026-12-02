import Link from "next/link";
import { Coffee, ShoppingBag, ShieldCheck } from "lucide-react";

export default function Home() {
  return (
    <main
      style={{
        minHeight: "100vh",
        background:
          "linear-gradient(rgba(245, 239, 228, 0.58), rgba(245, 239, 228, 0.58)), url('/cafe-fondo.jpg') center / cover no-repeat",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "24px 18px",
        fontFamily: 'Georgia, "Times New Roman", serif',
        color: "#26352a",
      }}
    >
      <section
        style={{
          maxWidth: "1040px",
          width: "100%",
          textAlign: "center",
        }}
      >
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "8px",
            padding: "7px 14px",
            border: "1px solid #9aa68e",
            borderRadius: "999px",
            color: "#354b35",
            fontSize: "12px",
            fontWeight: "bold",
            letterSpacing: "1.5px",
            textTransform: "uppercase",
            marginBottom: "18px",
            background: "rgba(255, 250, 242, 0.8)",
          }}
        >
          Café con carácter
        </div>

        <div
          style={{
            background: "#263d2d",
            color: "#fffaf2",
            width: "72px",
            height: "72px",
            borderRadius: "20px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            margin: "0 auto 14px",
            boxShadow: "0 8px 22px rgba(38, 61, 45, 0.25)",
          }}
        >
          <Coffee size={38} strokeWidth={2.2} />
        </div>

        <h1
          style={{
            color: "#203b29",
            fontSize: "clamp(38px, 7vw, 64px)",
            fontWeight: "bold",
            letterSpacing: "-1.5px",
            margin: "0 0 10px",
            lineHeight: 1.1,
          }}
        >
          Granos Nobles
        </h1>

        <p
          style={{
            color: "#4d5949",
            fontSize: "clamp(16px, 2.5vw, 20px)",
            fontWeight: "bold",
            lineHeight: 1.5,
            maxWidth: "600px",
            margin: "0 auto 28px",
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
            gap: "18px",
            textAlign: "left",
          }}
        >
          <Link
            href="/tienda"
            className="welcome-card"
            style={{
              background: "rgba(255, 250, 242, 0.97)",
              padding: "24px",
              borderRadius: "20px",
              textDecoration: "none",
              color: "#26352a",
              border: "1px solid #d4c8b5",
              boxShadow: "0 12px 30px rgba(20, 30, 20, 0.18)",
              display: "flex",
              flexDirection: "column",
              minHeight: "230px",
            }}
          >
            <div
              style={{
                width: "54px",
                height: "54px",
                borderRadius: "15px",
                background: "#e5ecdf",
                color: "#304b32",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                marginBottom: "14px",
              }}
            >
              <ShoppingBag size={29} strokeWidth={2.2} />
            </div>

            <h2
              style={{
                color: "#203b29",
                fontSize: "25px",
                fontWeight: "bold",
                lineHeight: 1.2,
                margin: "0 0 10px",
              }}
            >
              Para los amantes del café
            </h2>

            <p
              style={{
                color: "#4d5949",
                fontSize: "15px",
                fontWeight: "600",
                lineHeight: 1.55,
                margin: "0 0 20px",
              }}
            >
              Explora nuestros cafés, realiza tus pedidos y consulta tus compras.
            </p>

            <strong
              style={{
                color: "#263d2d",
                fontSize: "15px",
                fontWeight: "bold",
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
              background: "rgba(38, 61, 45, 0.98)",
              padding: "24px",
              borderRadius: "20px",
              textDecoration: "none",
              color: "#fffaf2",
              border: "1px solid #1d3023",
              boxShadow: "0 12px 30px rgba(38, 61, 45, 0.2)",
              display: "flex",
              flexDirection: "column",
              minHeight: "230px",
            }}
          >
            <div
              style={{
                width: "54px",
                height: "54px",
                borderRadius: "15px",
                background: "#405b43",
                color: "#fffaf2",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                marginBottom: "14px",
              }}
            >
              <ShieldCheck size={29} strokeWidth={2.2} />
            </div>

            <h2
              style={{
                color: "#fffaf2",
                fontSize: "25px",
                fontWeight: "bold",
                lineHeight: 1.2,
                margin: "0 0 10px",
              }}
            >
              Administración
            </h2>

            <p
              style={{
                color: "#f0eee5",
                fontSize: "15px",
                fontWeight: "600",
                lineHeight: 1.55,
                margin: "0 0 20px",
              }}
            >
              Accede al panel de ventas y administra los pedidos de tus clientes.
            </p>

            <strong
              style={{
                color: "#f1dfc3",
                fontSize: "15px",
                fontWeight: "bold",
                marginTop: "auto",
              }}
            >
              Entrar al panel →
            </strong>
          </Link>
        </div>

        <p
          style={{
            color: "#4d5949",
            fontSize: "12px",
            fontWeight: "bold",
            letterSpacing: "1px",
            marginTop: "22px",
          }}
        >
          GRANOS NOBLES · DEL GRANO A TU TAZA
        </p>
      </section>
    </main>
  );
}
