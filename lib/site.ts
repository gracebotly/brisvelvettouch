export type Hero =
  | { kind: "monogram" }
  | { kind: "image"; src: string; alt: string }
  | { kind: "video"; src: string; poster: string; label: string };

export const site = {
  url: "https://brisvelvettouch.com/",
  name: "Bri’s Velvet Touch",
  title: "Body-to-Body Sensual Massage | Bowie, MD & Washington, DC",
  description: "Enjoy a body-to-body sensual massage at Bri’s private studio in Bowie, MD, or request a visit to your own space in Bowie or Washington, DC.",
  cities: ["Bowie, MD", "Washington, DC"],
  services: [
    {
      value: "sensual", label: "Sensual Massage", price: "$100", length: "1 hour",
      description: "A slow, full-body massage with warm oil, soft lighting, and unhurried touch. Every session is private and paced around your comfort.",
    },
    {
      value: "nuru", label: "Nuru Massage", price: "$100", length: "1 hour",
      description: "A Japanese-inspired body-to-body massage using a smooth, warm gel for a gliding feel. Every session is private, relaxed, and never rushed.",
    },
  ],
  times: [
    { value: "morning", label: "Morning" },
    { value: "afternoon", label: "Afternoon" },
    { value: "evening", label: "Evening" },
  ],
  phone: "240-204-4820",
  logo: "/brand/monogram.svg",
  hero: {
    kind: "image",
    src: "/images/bri-hero.webp",
    alt: "Bri seated on a wooden swing in soft purple lighting",
  } as Hero,
  // Public, approved business details only.
  practitioner: "",
  status: "",
  businessAddress: "",
} as const;

const number = "+1" + site.phone.replace(/\D/g, "");
export const call = "tel:" + number;
export const text = "sms:" + number;
