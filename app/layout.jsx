import "./globals.css";

export const metadata = {
  title: "CloudWise | Cloud Cost Advisor",
  description: "Cloud service model, deployment model and cost advisor for startups."
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
