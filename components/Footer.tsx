import { site, call, text } from "@/lib/site";
import { Icon } from "./Icons";

export function Footer() {
  const details = [site.practitioner, site.status, site.businessAddress].filter(Boolean);
  return (
    <footer>
      <div className="wrap">
        <div>
          <span className="brand">{site.name}</span>
          {details.length > 0 && <p>{details.join(" · ")}</p>}
        </div>
        <div className="contact-links">
          <a href={call}><Icon name="phone" />{site.phone}</a>
          <a href={text}><Icon name="text" />Text Bri</a>
        </div>
      </div>
    </footer>
  );
}
