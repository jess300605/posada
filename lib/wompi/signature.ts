const encoder = new TextEncoder();

function toHex(bytes: Uint8Array): string {
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

/** Compara dos cadenas recorriendo siempre el largo mayor. */
export function constantTimeEqual(a: string, b: string): boolean {
  const left = encoder.encode(a);
  const right = encoder.encode(b);
  const length = Math.max(left.length, right.length);
  let mismatch = left.length === right.length ? 0 : 1;
  for (let index = 0; index < length; index += 1) {
    mismatch |= (left[index] ?? 0) ^ (right[index] ?? 0);
  }
  return mismatch === 0;
}

/**
 * HMAC-SHA256 del cuerpo crudo, en hex minúsculas.
 * Documentado en https://docs.wompi.sv/webhook/validar-webhook
 * El API Secret del panel es la llave.
 */
export async function wompiHash(rawBody: string, secret: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const signature = await crypto.subtle.sign("HMAC", key, encoder.encode(rawBody));
  return toHex(new Uint8Array(signature));
}

export async function verifyWompiHash(rawBody: string, header: string | null, secret: string): Promise<boolean> {
  if (!header || !secret) return false;
  const expected = await wompiHash(rawBody, secret);
  return constantTimeEqual(expected, header.trim().toLowerCase());
}
