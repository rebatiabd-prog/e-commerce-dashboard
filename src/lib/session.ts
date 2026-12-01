export interface SessionPayload {
  userId: string;
  role: "ADMIN" | "CUSTOMER";
  exp: number;
}

const getSecret = (): string => {
  return process.env.AUTH_SECRET || "default-dev-secret-ecommerce-senior-min-32-chars-2026";
};

async function getHmacKey(): Promise<CryptoKey> {
  const enc = new TextEncoder();
  return await crypto.subtle.importKey(
    "raw",
    enc.encode(getSecret()),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"]
  );
}

/**
 * Crée un jeton de session signé HMAC-SHA256 compatible Edge Runtime et Node.js.
 */
export async function createSessionToken(userId: string, role: "ADMIN" | "CUSTOMER"): Promise<string> {
  const payload: SessionPayload = {
    userId,
    role,
    exp: Date.now() + 7 * 24 * 60 * 60 * 1000, // 7 jours
  };

  const json = JSON.stringify(payload);
  const base64Payload = Buffer.from(json).toString("base64url");

  const key = await getHmacKey();
  const signatureBuffer = await crypto.subtle.sign(
    "HMAC",
    key,
    new TextEncoder().encode(base64Payload)
  );
  const signature = Buffer.from(signatureBuffer).toString("base64url");

  return `${base64Payload}.${signature}`;
}

/**
 * Valide et décode le jeton de session signé.
 */
export async function verifySessionToken(token: string): Promise<SessionPayload | null> {
  try {
    const [base64Payload, signature] = token.split(".");
    if (!base64Payload || !signature) return null;

    const key = await getHmacKey();
    const sigBytes = Buffer.from(signature, "base64url");

    const isValid = await crypto.subtle.verify(
      "HMAC",
      key,
      sigBytes,
      new TextEncoder().encode(base64Payload)
    );

    if (!isValid) return null;

    const json = Buffer.from(base64Payload, "base64url").toString("utf-8");
    const payload = JSON.parse(json) as SessionPayload;

    if (payload.exp && Date.now() > payload.exp) {
      return null;
    }

    return payload;
  } catch {
    return null;
  }
}
