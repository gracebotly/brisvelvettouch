import Image from "next/image";
import type { Metadata } from "next";
import { HeroMedia } from "@/components/HeroMedia";
import { Footer } from "@/components/Footer";
import { Icon } from "@/components/Icons";
import { InquiryForm } from "@/components/InquiryForm";
import { indexable } from "@/lib/indexing";
import { mailEnabled } from "@/lib/mail";
import { site, call, text } from "@/lib/site";

const image = {
  url: "/social/bris-velvet-touch.png",
  width: 1200, height: 630, alt: site.name,
};

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { absolute: site.title },
  description: site.description,
  alternates: { canonical: site.url },
  robots: indexable ? undefined : { index: false },
  openGraph: {
    type: "website", locale: "en_US", siteName: site.name,
    url: site.url, title: site.title, description: site.description,
    images: [image],
  },
  twitter: {
    card: "summary_large_image", title: site.title,
    description: site.description, images: [image],
  },
};

const business = site.url + "#business";
const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    { "@type": "WebSite", name: site.name, url: site.url, publisher: { "@id": business } },
    { "@type": "Organization", "@id": business, name: site.name, url: site.url, areaServed: site.cities },
  ],
};

export default function Home() {
  return (
    <>
      <script type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <header>
        <div className="wrap">
          <div className="brand">
            <Image src={site.logo} alt="" width={54} height={54} />
            {site.name}
          </div>
          <div className="contact-links">
            <a href={call} aria-label={"Call Bri at " + site.phone}>
              <Icon name="phone" /><span>{site.phone}</span>
            </a>
            <a href={text}><Icon name="text" />Text Bri</a>
          </div>
        </div>
      </header>
      <main>
        <section className="hero">
          <HeroMedia />
          <div className="wrap">
            <div className="copy">
              <p className="locations"><Icon name="pin" />{site.cities[0]} <span /> {site.cities[1]}</p>
              <h1>Full-Body Sensual Massage</h1>
              <p className="signature">The right kind of touch can quiet a mind that hasn’t stopped running.</p>
              <div className="intro">
                <p>I’m Bri. I welcome you to my private studio in Bowie, MD, just 20 minutes from Washington, DC.</p>
                <p>Prefer the comfort of your own space? I’m happy to travel up to an hour from Bowie for appointments throughout Washington, DC, Maryland, and Northern Virginia.</p>
              </div>
              <a className="button appointment" href="#services">Request an Appointment <Icon name="arrow" /></a>
            </div>
          </div>
        </section>
        <section id="services" aria-labelledby="choose">
          <div className="ornament" aria-hidden="true"><Icon name="sensual" /></div>
          <h2 id="choose">Choose your massage</h2>
          <InquiryForm emailEnabled={mailEnabled()} />
        </section>
      </main>
      <Footer />
    </>
  );
}
