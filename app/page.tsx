import Link from "next/link";
import { Coffee, ShoppingBag, LockKeyhole, ArrowRight } from "lucide-react";

export default function Home() {
  return (
    <main
      style={{
        minHeight: "100vh",
        background:
          "linear-gradient(rgba(30, 24, 16, 0.18), rgba(30, 24, 16, 0.22)), url('/cafe-fondo.jpg') center / cover no-repeat",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "28px 20px",
        fontFamily: 'Georgia, "Times New Roman", serif',
        color: "#2b1b12",
      }}
    >
      <section
        style={{
          width: "100%",
          maxWidth: "1120px",
          textAlign: "center",
        }}
      >
        <div
          style={{
            display: "inline-block",
            padding: "7px 16px",
            border: "1px solid rgba(61, 39, 25, 0.65)",
            color: "#2b1b12",
            background: "rgba(246, 231, 204, 0.65)",
            fontSize: "13px",
            fontWeight: "bold",
            letterSpacing: "2px",
            marginBottom: "18px",
          }}
        >
          CAFÉ CON CARÁCTER
        </div>

        <div
          style={{
            width: "104px",
            height: "104px",
            borderRadius: "50%",
            background: "#a95336",
            color: "#f8e7c9",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            margin: "0 auto 8px",
            border: "3px solid rgba(248, 231, 201, 0.8)",
            boxShadow: "0 5px 18px rgba(35, 20, 10, 0.3)",
          }}
        >
          <Coffee size={58} strokeWidth={1.7} />
        </div>

        <h1
          style={{
            color: "#f7e6c7",
            fontSize: "clamp(42px, 7vw, 76px)",
            fontWeight: "bold",
            letterSpacing: "1px",
            lineHeight: 1.05,
            margin: "0 0 12px",
            textShadow: "2px 3px 4px rgba(28, 17, 10, 0.9)",
          }}
        >
          GRANOS NOBLES
        </h1>

        <p
          style={{
            color: "#2b1b12",
            fontSize: "clamp(17px, 2.5vw, 24px)",
            fontWeight: "bold",
            lineHeight: 1.35,
            textShadow: "0 1px 5px rgba(255, 239, 210, 0.8)",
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
            gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 320px), 1fr))",
            gap: "22px",
            textAlign: "left",
          }}
        >
          <Link
            href="/tienda"
            className="welcome-card"
            style={{
              background: "rgba(226, 194, 147, 0.97)",
              padding: "26px 28px",
              borderRadius: "22px",
              textDecoration: "none",
              color: "#2b1b12",
              border: "1px solid #c49a68",
              boxShadow: "0 12px 28px rgba(24, 15, 8, 0.35)",
              display: "flex",
              flexDirection: "column",
              minHeight: "280px",
            }}
          >
            <div
              style={{
                display: "flex",
                gap: "10px",
                color: "#6b351f",
                marginBottom: "12px",
              }}
            >
              <ShoppingBag size={44} strokeWidth={1.8} />
              <Coffee size={40} strokeWidth={1.8} />
            </div>

            <h2
              style={{
                color: "#3b2115",
                fontSize: "clamp(24px, 3vw, 32px)",
                fontWeight: "bold",
                lineHeight: 1.15,
                margin: "0 0 10px",
              }}
            >
              Para los amantes del café
            </h2>

            <p
              style={{
                color: "#3b291d",
                fontSize: "18px",
                fontWeight: "600",
                lineHeight: 1.4,
                margin: "0 0 22px",
              }}
            >
              Explora nuestros cafés, realiza tus pedidos y consulta tus compras.
            </p>

            <strong
              style={{
                alignSelf: "flex-start",
                display: "inline-flex",
                alignItems: "center",
                gap: "9px",
                background: "#29432d",
                color: "#f8e7c9",
                borderRadius: "999px",
                padding: "10px 18px",
                fontSize: "17px",
                marginTop: "auto",
              }}
            >
              Descubrir la tienda <ArrowRight size={19} />
            </strong>
          </Link>

          <Link
            href="/admin"
            className="welcome-card"
            style={{
              background: "rgba(53, 31, 20, 0.97)",
              padding: "26px 28px",
              borderRadius: "22px",
              textDecoration: "none",
              color: "#f8e7c9",
              border: "1px solid #6e422b",
              boxShadow: "0 12px 28px rgba(24, 15, 8, 0.4)",
              display: "flex",
              flexDirection: "column",
              minHeight: "280px",
            }}
          >
            <div
              style={{
                display: "flex",
                gap: "10px",
                color: "#d58a57",
                marginBottom: "12px",
              }}
            >
              <LockKeyhole size={44} strokeWidth={1.8} />
              <Coffee size={40} strokeWidth={1.8} />
            </div>

            <h2
              style={{
                color: "#f8e7c9",
                fontSize: "clamp(24px, 3vw, 32px)",
                fontWeight: "bold",
                lineHeight: 1.15,
                margin: "0 0 10px",
              }}
            >
              Administración
            </h2>

            <p
              style={{
                color: "#f0d9b7",
                fontSize: "18px",
                fontWeight: "600",
                lineHeight: 1.4,
                margin: "0 0 22px",
              }}
            >
              Accede al panel de ventas y administra los pedidos de tus clientes.
            </p>

            <strong
              style={{
                alignSelf: "flex-start",
                display: "inline-flex",
                alignItems: "center",
                gap: "9px",
                background: "#b85e3c",
                color: "#24160f",
                borderRadius: "999px",
                padding: "10px 18px",
                fontSize: "17px",
                marginTop: "auto",
              }}
            >
              Entrar al panel <ArrowRight size={19} />
            </strong>
          </Link>
        </div>
      </section>
    </main>
  );
}
