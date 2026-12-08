export const TEAM_PAYLOAD_BYTES = 70;

export function readBits(payload: Uint8Array, offset: number, width: number): number {
  let value = 0;
  for (let bit = offset; bit < offset + width; bit++) {
    const shift = 7 - bit % 8;
    value = (value << 1) | ((payload[Math.floor(bit / 8)] >> shift) & 1);
  }
  return value;
}

export function writeBits(payload: Uint8Array, offset: number, width: number, value: number) {
  if (!Number.isInteger(value) || value < 0 || value >= 2 ** width) {
    throw new Error(`Value ${value} does not fit in ${width} bits`);
  }
  for (let bit = offset; bit < offset + width; bit++) {
    const shift = 7 - bit % 8;
    const valueBit = (value >> (offset + width - bit - 1)) & 1;
    payload[Math.floor(bit / 8)] |= valueBit << shift;
  }
}
