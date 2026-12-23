"use server";

import { headers } from "next/headers";
import { submit } from "@/lib/mail";
import { validate } from "@/lib/inquiry-validation";

// React progressively enhances this same-page POST when JavaScript is available.
export async function inquire(_: unknown, form: FormData) {
  const result = await submit(form, await headers());
  return {
    ...result,
    values: result.status === 200 ? undefined : validate(form).data,
  };
}
