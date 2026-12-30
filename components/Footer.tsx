import { site, call } from "@/lib/site";
import { Icon } from "./Icons";

export function Footer() {
  return (
    <footer>
      <div className="wrap">
        <p>© 2027. All rights reserved.</p>
        <div className="contact-links">
          <a href={call}><Icon name="phone" />{site.phone}</a>
          <a href={"mailto:" + site.email}><Icon name="email" />{site.email}</a>
        </div>
      </div>
    </footer>
  );
}
