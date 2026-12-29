import Image from "next/image";
import { site } from "@/lib/site";

export function HeroMedia() {
  const media = site.hero;
  return (
    <div className={"media " + media.kind}>
      {media.kind === "image" && (
        <Image src={media.src} alt={media.alt} fill loading="eager" fetchPriority="high"
          sizes="(max-width: 767px) 100vw, (max-width: 1023px) 68vw, 45vw" />
      )}
      {media.kind === "monogram" && (
        <Image src={site.logo} alt="" width={300} height={300} loading="eager" />
      )}
      {media.kind === "video" && (
        <video playsInline controls preload="none" aria-label={media.label}
          poster={media.poster} src={media.src} />
      )}
    </div>
  );
}
