import type { Metadata } from "next";
import Script from "next/script";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { generateSEO } from "@/components/SEO";
import { Providers } from "@/components/Providers";
import WhatsAppButton from "@/components/WhatsAppButton";
import SocialSidebar from "@/components/SocialSidebar";
import BackToTop from "@/components/BackToTop";

// Removed Geist since we are using Google Fonts from CDN

import { get } from "@/utils/fetcher";

export async function generateMetadata(): Promise<Metadata> {
  let favicon = "";
  try {
    const data = await get<any>("/site-settings/public", {
      next: { revalidate: 3600 },
    });
    if (data?.favicon_path) {
      favicon = `${process.env.NEXT_PUBLIC_UPLOAD_API_BASE_URL || ""}${data.favicon_path}`;
    }
  } catch (error) {
    console.error("Failed to fetch site settings for metadata", error);
  }

  return generateSEO({
    title: "Study in India Fair",
    description: "Study in India Fair - Upcoming Fair in Bahrain",
    icons: favicon ? { icon: favicon } : undefined,
  });
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Barlow+Semi+Condensed:ital,wght@0,100;0,200;0,300;0,400;0,500;0,600;0,700;0,800;0,900;1,100;1,200;1,300;1,400;1,500;1,600;1,700;1,800;1,900&family=Montserrat:ital,wght@0,100..900;1,100..900&family=Mulish:ital,wght@0,200..1000;1,200..1000&display=swap"
          rel="stylesheet"
        />
        {/* Google tag (gtag.js) */}
        <Script
          src="https://www.googletagmanager.com/gtag/js?id=AW-676260334"
          strategy="afterInteractive"
        />
        <Script id="google-gtag" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', 'AW-676260334');
          `}
        </Script>
        {/* Meta Pixel Code */}
        <Script id="facebook-pixel" strategy="afterInteractive">
          {`
            !function(f,b,e,v,n,t,s)
            {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
            n.callMethod.apply(n,arguments):n.queue.push(arguments)};
            if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
            n.queue=[];t=b.createElement(e);t.async=!0;
            t.src=v;s=b.getElementsByTagName(e)[0];
            s.parentNode.insertBefore(t,s)}(window, document,'script',
            'https://connect.facebook.net/en_US/fbevents.js');
            fbq('init', '1295985293609232');
            fbq('track', 'PageView');
          `}
        </Script>
        <noscript>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            height="1"
            width="1"
            style={{ display: "none" }}
            src="https://www.facebook.com/tr?id=1295985293609232&ev=PageView&noscript=1"
            alt=""
          />
        </noscript>
      </head>
      <body className="min-h-full flex flex-col font-sans">
        <Providers>
          <Header />
          <main className="flex-1 w-full">{children}</main>
          <Footer />
          <WhatsAppButton />
          <SocialSidebar />
          <BackToTop />
        </Providers>
      </body>
    </html>
  );
}
