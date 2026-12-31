import { existsSync } from "node:fs";
import { join } from "node:path";
import Image from "next/image";
import { site } from "@/lib/site";
import { Icon } from "./Icons";

// Checked when the site builds: the photo shows once its file is uploaded.
const hasPhoto = existsSync(join(process.cwd(), "public", site.faq.image.src));

export function Faq() {
  const { heading, image, items } = site.faq;
  return (
    <section id="faq" aria-labelledby="faq-heading">
      <h2 id="faq-heading">{heading}</h2>
      <div className="faq-grid">
        <div className="faq-media">
          {hasPhoto
            ? <Image src={image.src} alt={image.alt} fill sizes="(max-width: 767px) 100vw, 440px" />
            : <p>Studio photo coming soon</p>}
        </div>
        <div className="faq-list">
          {items.map((item, index) => (
            <details key={item.question} open={index === 0}>
              <summary><h3>{item.question}</h3><Icon name="plus" /></summary>
              <p>{item.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
