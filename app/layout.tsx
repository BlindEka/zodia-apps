import { type Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  icons: {
    icon: [
      { url: "/favicon.ico" },
      { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  manifest: "/site.webmanifest",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const applications = [
    {
      name: "Translator",
      href: "/translator",
    },
  ];

  return (
    <html lang="en">
      <body>
        {children}
        <div id="sr-notification" className="sr-only" aria-live="polite" />
        <footer className="border-t mt-16">
          <div className="max-w-6xl mx-auto px-4 py-10">
            <div className="flex flex-col md:flex-row md:justify-between gap-10">
              {/* Brand */}
              <div>
                <h2 className="text-lg font-semibold">ZODIA Applications</h2>
                <p className="text-sm text-gray-500 mt-2 max-w-xs">
                  A collection of focus utility applications thoughtfully designed to be accessible
                  to everyone.
                </p>
              </div>

              {/* Applications */}
              <div>
                <h3 className="text-sm font-semibold uppercase tracking-wide">Applications</h3>
                <ul className="mt-3 space-y-2">
                  {applications.map((app) => (
                    <li key={app.name}>
                      <a
                        href={app.href}
                        className="text-sm text-gray-600 hover:text-black transition-colors"
                      >
                        {app.name}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>

              {/* External */}
              <div>
                <h3 className="text-sm font-semibold uppercase tracking-wide">Connect</h3>
                <ul className="mt-3 space-y-2">
                  <li>
                    <a
                      href="https://github.com/BlindEka"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm text-gray-600 hover:text-black transition-colors"
                    >
                      GitHub
                    </a>
                  </li>
                </ul>
              </div>
            </div>

            {/* Bottom bar */}
            <div className="mt-10 pt-6 border-t text-xs text-gray-500 text-center md:text-left">
              © 2025 ZODIA Applications. All rights reserved.
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
