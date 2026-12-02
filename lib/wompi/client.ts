/**
 * Cliente de Wompi El Salvador (api.wompi.sv), no de Wompi Colombia.
 *
 * Token:  POST https://id.wompi.sv/connect/token
 *         https://docs.wompi.sv/autenticacion/autenticacion
 * Enlace: POST https://api.wompi.sv/EnlacePago
 *         https://docs.wompi.sv/metodos-api/enlace-de-pago
 * Compra: GET  https://api.wompi.sv/TransaccionCompra/{id}
 *         https://docs.wompi.sv/metodos-api/obtener-transaccion-compra-por-id
 */

export const WOMPI_TOKEN_URL = "https://id.wompi.sv/connect/token";
export const WOMPI_API_URL = "https://api.wompi.sv";

export type WompiCredentials = {
  clientId: string;
  clientSecret: string;
};

export type PaymentLinkRequest = {
  identificadorEnlaceComercio: string;
  monto: number;
  nombreProducto: string;
  configuracion: {
    urlRedirect: string;
    urlWebhook: string;
    esMontoEditable: false;
    esCantidadEditable: false;
    cantidadPorDefecto: 1;
    notificarTransaccionCliente: boolean;
  };
  vigencia?: {
    fechaFin: string;
  };
  limitesDeUso: {
    cantidadMaximaPagosExitosos: 1;
  };
};

export type PaymentLinkResponse = {
  idEnlace: number;
  urlEnlace: string;
  urlQrCodeEnlace: string;
  estaProductivo: boolean;
};

export type PurchaseTransaction = {
  idTransaccion: string;
  esAprobada: boolean;
  esReal: boolean;
  monto: number;
  codigoAutorizacion: string | null;
  /** Reserva a la que pertenece el pago: el identificador que se envió al crear el enlace. */
  identificadorEnlaceComercio?: string | null;
};

type TokenCache = { accessToken: string; expiresAt: number };
let tokenCache: TokenCache | null = null;

export function resetWompiTokenCache() {
  tokenCache = null;
}

export async function getWompiAccessToken(credentials: WompiCredentials, fetchImpl: typeof fetch = fetch): Promise<string> {
  const now = Date.now();
  if (tokenCache && tokenCache.expiresAt > now + 30_000) return tokenCache.accessToken;

  const response = await fetchImpl(WOMPI_TOKEN_URL, {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "client_credentials",
      audience: "wompi_api",
      client_id: credentials.clientId,
      client_secret: credentials.clientSecret,
    }),
  });

  if (!response.ok) throw new Error(`wompi_token_${response.status}`);
  const payload = (await response.json()) as { access_token?: string; expires_in?: number };
  if (!payload.access_token) throw new Error("wompi_token_missing");

  tokenCache = {
    accessToken: payload.access_token,
    expiresAt: now + (payload.expires_in ?? 3600) * 1000,
  };
  return payload.access_token;
}

export async function createPaymentLink(
  token: string,
  body: PaymentLinkRequest,
  fetchImpl: typeof fetch = fetch,
): Promise<PaymentLinkResponse> {
  const response = await fetchImpl(`${WOMPI_API_URL}/EnlacePago`, {
    method: "POST",
    headers: {
      authorization: `Bearer ${token}`,
      "content-type": "application/json",
    },
    body: JSON.stringify(body),
  });
  if (!response.ok) throw new Error(`wompi_link_${response.status}`);
  const payload = (await response.json()) as Partial<PaymentLinkResponse>;
  if (typeof payload.idEnlace !== "number" || typeof payload.urlEnlace !== "string") {
    throw new Error("wompi_link_invalid");
  }
  return payload as PaymentLinkResponse;
}

export async function getPurchaseTransaction(
  token: string,
  transactionId: string,
  fetchImpl: typeof fetch = fetch,
): Promise<PurchaseTransaction> {
  const response = await fetchImpl(`${WOMPI_API_URL}/TransaccionCompra/${encodeURIComponent(transactionId)}`, {
    method: "GET",
    headers: {
      authorization: `Bearer ${token}`,
      "content-type": "application/json",
    },
  });
  if (!response.ok) throw new Error(`wompi_transaction_${response.status}`);
  const payload = (await response.json()) as Partial<PurchaseTransaction> & {
    enlacePago?: { identificadorEnlaceComercio?: string | null } | null;
  };
  if (typeof payload.esAprobada !== "boolean" || typeof payload.monto !== "number") {
    throw new Error("wompi_transaction_invalid");
  }

  const linkId = payload.enlacePago?.identificadorEnlaceComercio ?? payload.identificadorEnlaceComercio ?? null;
  // Solo nombres de campos, nunca valores: sirve para ajustar el código si Wompi lo envía con otro nombre.
  if (!linkId) console.error("wompi_transaction_without_link", Object.keys(payload).join(","));

  return {
    idTransaccion: payload.idTransaccion ?? transactionId,
    esAprobada: payload.esAprobada,
    esReal: payload.esReal === true,
    monto: payload.monto,
    codigoAutorizacion: payload.codigoAutorizacion ?? null,
    identificadorEnlaceComercio: linkId,
  };
}