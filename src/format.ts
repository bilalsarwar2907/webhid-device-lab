export function toHex16(n: number): string {
  return '0x' + n.toString(16).toUpperCase().padStart(4, '0')
}
export function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes, (b) => b.toString(16).toUpperCase().padStart(2, '0')).join(' ')
}