import type { Metadata } from "next";
import "./globals.css";

const SITE_URL = "https://www.studygrupmahasiswa.my.id";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "INFO UPDATE LINK TERBARU WEBSITE STUDYGRUPMAHASISWA",
  description:
    "Halaman Ini Hanya Digunakan Sebagai Info Live Update Alamat Website Apps STUDYGRUPMAHASISWA",
  applicationName: "STUDYGRUPMAHASISWA",
  alternates: {
    canonical: "/",
  },
  manifest: "/site.webmanifest",
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/favicon-48x48.png", sizes: "48x48", type: "image/png" },
      { url: "/favicon-96x96.png", sizes: "96x96", type: "image/png" },
      { url: "/favicon-144x144.png", sizes: "144x144", type: "image/png" },
      { url: "/favicon-192x192.png", sizes: "192x192", type: "image/png" },
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
    ],
    shortcut: [{ url: "/favicon.ico", sizes: "any" }],
    apple: [
      { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
  openGraph: {
    title: "INFO UPDATE LINK TERBARU WEBSITE STUDYGRUPMAHASISWA",
    description:
      "Halaman Ini Hanya Digunakan Sebagai Info Live Update Alamat Website Apps STUDYGRUPMAHASISWA",
    url: SITE_URL,
    siteName: "STUDYGRUPMAHASISWA",
    type: "website",
    locale: "id_ID",
    images: [
      {
        url: "/icon-512x512.png",
        width: 512,
        height: 512,
        alt: "Logo STUDYGRUPMAHASISWA",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "INFO UPDATE LINK TERBARU WEBSITE STUDYGRUPMAHASISWA",
    description:
      "Halaman Ini Hanya Digunakan Sebagai Info Live Update Alamat Website Apps STUDYGRUPMAHASISWA",
    images: ["/icon-512x512.png"],
  },
};

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: "STUDYGRUPMAHASISWA",
      url: SITE_URL,
      logo: {
        "@type": "ImageObject",
        url: `${SITE_URL}/icon-512x512.png`,
        width: 512,
        height: 512,
      },
      image: `${SITE_URL}/icon-512x512.png`,
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      name: "STUDYGRUPMAHASISWA",
      alternateName: "studygrupmahasiswa.my.id",
      url: SITE_URL,
      publisher: {
        "@id": `${SITE_URL}/#organization`,
      },
    },
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id" suppressHydrationWarning>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(structuredData),
          }}
        />
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  var currentFetch = window.fetch;
                  Object.defineProperty(window, 'fetch', {
                    get: function() {
                      return currentFetch;
                    },
                    set: function(newFetch) {
                      currentFetch = newFetch;
                    },
                    configurable: true,
                    enumerable: true
                  });
                } catch (e) {}
              })();
            `,
          }}
        />
      </head>
      <body
        suppressHydrationWarning
        className="bg-slate-50 text-[#333333] min-h-screen antialiased selection:bg-red-500/20 selection:text-red-700"
      >
        {children}
      </body>
    </html>
  );
}
