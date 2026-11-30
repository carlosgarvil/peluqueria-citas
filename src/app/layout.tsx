import type { Metadata, Viewport } from "next";
import Script from "next/script";
import "./globals.css";

export const metadata: Metadata = {
  title: "Reserva tu cita",
  description: "Gestión de citas de peluquería",
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#a83159" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body>
        {children}
        {/* Modo prueba de usuario: solo se activa con ?grabar=1 (ver public/prueba-usuario/README.md) */}
        <Script src="/prueba-usuario/grabador.js" strategy="afterInteractive" />
      </body>
    </html>
  );
}
