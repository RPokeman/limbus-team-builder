import pako from "pako";
import { TEAM_PAYLOAD_BYTES } from "./payload.ts";

function b64ToBytes(b64: string): Uint8Array {
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

function bytesToB64(bytes: Uint8Array): string {
  let bin = "";
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin);
}

/**
 * outer = Base64( gzip( inner_b64_bytes ) )
 * inner_b64_bytes = Base64(payload_bytes) (ASCII)
 * payload_bytes length is 70 bytes
 */
export function decodeOuterTeamCode(code: string): Uint8Array {
  const gzBytes = b64ToBytes(code);
  const innerB64Bytes = pako.ungzip(gzBytes);
  const innerB64 = new TextDecoder().decode(innerB64Bytes);
  const payload = b64ToBytes(innerB64);
  if (payload.length !== TEAM_PAYLOAD_BYTES) throw new Error(`Expected ${TEAM_PAYLOAD_BYTES} bytes`);
  return payload;
}

export function encodeOuterTeamCode(payload70: Uint8Array): string {
  if (payload70.length !== TEAM_PAYLOAD_BYTES) throw new Error(`Expected ${TEAM_PAYLOAD_BYTES} bytes`);
  const innerB64 = bytesToB64(payload70);
  const innerB64Bytes = new TextEncoder().encode(innerB64);
  const gzBytes = pako.gzip(innerB64Bytes, { level: 9 });
  // Match the game's gzip extra-flags and OS bytes.
  gzBytes[8] = 0;
  gzBytes[9] = 10;
  return bytesToB64(gzBytes);
}
