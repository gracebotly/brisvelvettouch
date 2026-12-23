export type Hero =
  | { kind: "monogram" }
  | { kind: "image"; src: string; alt: string }
  | { kind: "video"; src: string; poster: string; label: string };

export const site = {
  url: "https://brisvelvettouch.com/",
  name: "Bri’s Velvet Touch",
  title: "Sensual Massage & Nuru Massage | Bowie, MD & Washington, DC",
  description: "Visit Bri’s private studio in Bowie, MD, for sensual massage or Nuru massage. Prefer your own space? Bri travels to clients in Bowie and Washington, DC.",
  cities: ["Bowie, MD", "Washington, DC"],
  services: [
    { value: "sensual", label: "Sensual Massage" },
    { value: "nuru", label: "Nuru Massage" },
  ],
  phone: "240-204-4820",
  logo: "/brand/monogram.svg",
  hero: {
    kind: "image",
    src: "/media/velvet-candlelight.webp",
    alt: "Candlelight, pink roses and a glass bottle of massage oil on burgundy velvet",
  } as Hero,
  // Public, approved business details only.
  practitioner: "",
  status: "",
  businessAddress: "",
} as const;

const number = "+1" + site.phone.replace(/\D/g, "");
export const call = "tel:" + number;
export const text = "sms:" + number;
