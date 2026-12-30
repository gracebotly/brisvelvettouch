const paths = {
  phone: "M7 3H4a2 2 0 0 0-2 2c1 9 8 16 17 17a2 2 0 0 0 2-2v-3l-5-2-2 2a16 16 0 0 1-7-7l2-2Z",
  text: "M21 11.5a9 8.5 0 0 1-9 8.5 10 10 0 0 1-4.5-1L3 21l1.3-5.1A8.5 8.5 0 0 1 3 11.5a9 8.5 0 0 1 18 0ZM8 11.5h.2m3.7 0h.2m3.7 0h.2",
  email: "M4 5h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Zm-1.5 1.5L12 13l9.5-6.5",
  copy: "M10 8h9a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-9a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2ZM5 16a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2",
  close: "M5 5l14 14M19 5 5 19",
  plus: "M12 5v14M5 12h14",
  arrow: "M2 12h19m-7-7 7 7-7 7",
  pin: "M19 10c0 5-7 12-7 12S5 15 5 10a7 7 0 1 1 14 0Zm-4.5 0a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0Z",
  check: "m4 12 5 5L20 6",
  sensual: "M12 21C5 21 2 16 1 11c6 0 10 4 11 10Zm0 0c7 0 10-5 11-10-6 0-10 4-11 10ZM8 13c0-5 2-8 4-11 2 3 4 6 4 11M4 11 3 6c2 1 4 2 5 4m12 1 1-5c-2 1-4 2-5 4",
  nuru: "M12 2c-2 4-7 9-7 13a7 7 0 1 0 14 0c0-4-5-9-7-13Zm-4 13c0 2 1 3 3 4m8-15v4m-2-2h4",
};

export function Icon({ name }: { name: keyof typeof paths }) {
  return (
    <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth={name === "sensual" || name === "nuru" ? 1 : 1.55}
      strokeLinecap="round" strokeLinejoin="round">
      <path d={paths[name]} />
    </svg>
  );
}
