// The canonical domain is the only Vercel deployment intended for search.
export const indexable = process.env.VERCEL_ENV
  ? process.env.VERCEL_ENV === "production"
  : process.env.NODE_ENV === "production";
