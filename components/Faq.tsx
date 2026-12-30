import Image from "next/image";
import { site } from "@/lib/site";
import { Icon } from "./Icons";

export function Faq() {
  const { heading, image, items } = site.faq;
  return (
    <section id="faq" aria-labelledby="faq-heading">
      <div className="ornament" aria-hidden="true"><Icon name="sensual" /></div>
      <h2 id="faq-heading">{heading}</h2>
      <div className="faq-grid">
        <div className="faq-media">
          {image.src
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
