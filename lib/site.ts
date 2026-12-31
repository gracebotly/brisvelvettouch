export type Hero =
  | { kind: "monogram" }
  | { kind: "image"; src: string; alt: string }
  | { kind: "video"; src: string; poster: string; label: string };

export const site = {
  url: "https://brisvelvettouch.com/",
  name: "Bri’s Velvet Touch",
  title: "Body-to-Body Sensual Massage | Bowie, MD & Washington, DC",
  description: "Enjoy a sensual massage or a body-to-body Nuru massage at Bri’s private studio in Bowie, MD, or request a visit to your own space in Bowie or Washington, DC.",
  cities: ["Bowie, MD", "Washington, DC"],
  services: [
    {
      value: "sensual", short: "Sensual", label: "Sensual Massage", price: "$250", length: "1 hour",
      description: "A sensual deep-tissue massage using warm oils and focused pressure to release muscle tension and promote relaxation. Each session includes a prostate massage.",
    },
    {
      value: "nuru", short: "Nuru", label: "Nuru Massage", price: "$350", length: "1 hour",
      description: "An immersive body-to-body massage using silky Nuru gel and smooth, gliding movements. The experience combines full-body contact with intimate touch.",
    },
  ],
  times: [
    { value: "morning", label: "Morning" },
    { value: "afternoon", label: "Afternoon" },
    { value: "evening", label: "Evening" },
  ],
  phone: "240-204-4820",
  email: "justvoya@protonmail.com",
  logo: "/brand/monogram.svg",
  hero: {
    kind: "image",
    src: "/images/bri-hero.webp",
    alt: "Bri seated on a wooden swing in soft purple lighting",
  } as Hero,
  faq: {
    heading: "FAQ",
    // Upload the photo to public/images/studio.jpg. Until then, a placeholder shows.
    image: { src: "/images/studio.jpg", alt: "Bri’s private massage studio in Bowie, MD" },
    items: [
      {
        question: "Do you come to me in DC, Maryland, or Virginia?",
        answer: "Yes! I offer mobile massage within about a 40-minute drive of Bowie, MD, including Washington, DC, and parts of Maryland and Northern Virginia. The travel fee is $20.",
      },
      {
        question: "When are you available?",
        answer: "I work for myself, so my schedule is flexible. I open late and take appointments every day from 7:00 AM to 12:00 AM, based on availability. Same-day requests are always welcome when I have an opening.",
      },
      {
        question: "Where is your studio?",
        answer: "My private studio is in Bowie, MD, near Woodmore Towne Centre and about a 20-minute drive from Washington, DC. I'll send you the exact address once your appointment is confirmed.",
      },
      {
        question: "What's the difference between Nuru and Sensual?",
        answer: "Sensual comes with hj and nuru comes with full experience.",
      },
    ],
  },
  // Public, approved business details only.
  practitioner: "",
  status: "",
  businessAddress: "",
} as const;

const number = "+1" + site.phone.replace(/\D/g, "");
export const call = "tel:" + number;

// Ready-to-finish text messages. Straight apostrophes keep them as plain SMS.
const blanks = ["Name:", "Preferred date:", "Preferred time:", "Your studio or my place:"];
export const textMessage = (service?: { label: string; length: string }) =>
  (service
    ? ["Hi Bri, I'd like to request a " + service.label + " (" + service.length + ").", "", ...blanks]
    : ["Hi Bri, I'd like to request an appointment.", "", "Sensual or Nuru:", ...blanks]
  ).join("\n");
// "?&body=" opens the message correctly on both iPhone and Android.
export const textLink = (message: string) => "sms:" + number + "?&body=" + encodeURIComponent(message);
export const text = textLink(textMessage());

// Same message, plus a phone number so Bri can call or text back.
export const emailMessage = (service: { label: string; length: string }) =>
  textMessage(service).replace("Name:", "Name:\nPhone number:");
export const emailLink = (message: string) => "mailto:" + site.email
  + "?subject=" + encodeURIComponent("Appointment request")
  + "&body=" + encodeURIComponent(message.replace(/\n/g, "\r\n"));
