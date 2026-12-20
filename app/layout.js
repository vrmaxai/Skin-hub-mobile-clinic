/* =====================================================================
   ROOT LAYOUT — Skin Hub Mobile Clinic (Dampier Nagar, Mathura, UP)
   Custom Mobile Skins · Lamination · Laptop 3D Wraps · HD Membranes
   ===================================================================== */

export const metadata = {
  title: "Skin Hub Mobile Clinic | AI Review Generator",
  description:
    "Share your experience with Skin Hub Mobile Clinic at Shop Number 104, Aparna Tower, Vikas Market, Vikash Bazar, Dampier Nagar, Mathura, Uttar Pradesh — custom mobile skins, lamination, laptop 3D vinyl wraps, smartwatch wraps, HD clear membranes, iPhone covers and conversion kits.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          padding: 0,
          backgroundColor: "#f8f1ea",
        }}
      >
        {children}
      </body>
    </html>
  );
}
