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
      value: "sensual", short: "Sensual", label: "Sensual Massage", price: "$100", length: "1 hour",
      description: "Warm oil, soft lighting, and slow, unhurried touch. Every session is private and paced around your comfort.",
    },
    {
      value: "nuru", short: "Nuru", label: "Nuru Massage", price: "$100", length: "1 hour",
      description: "Smooth, warm gel for a gliding, body-to-body feel. Every session is private, relaxed, and never rushed.",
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
        question: "What is a Nuru massage?",
        answer: "A body-to-body massage using smooth, warm gel for a gliding feel. Sessions are private, relaxed, and never rushed.",
      },
      {
        question: "How is Sensual different from Nuru?",
        answer: "Sensual uses warm oil and slow, unhurried touch. Nuru uses a smooth, warm gel.",
      },
      {
        question: "Where is your studio?",
        answer: "My private studio is in Bowie, MD. [WHEN THE ADDRESS IS SHARED]",
      },
      {
        question: "Do you travel to Washington, DC?",
        answer: "Yes, I travel to Bowie and Washington, DC. [TRAVEL FEE, IF ANY]",
      },
      {
        question: "How do I book?",
        answer: "Choose a massage above, then text or email your request. [PAYMENT AND CANCELLATION DETAILS]",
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
