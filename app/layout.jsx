import "./globals.css";

export const metadata = {
  title: "Salary Tax Calculator Pakistan FY 2026-27 | FBR Slabs",
  description:
    "Free FBR salary tax calculator for FY 2026-27. Enter your salary, see monthly tax, take-home pay, and savings under Budget 2026-27.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
