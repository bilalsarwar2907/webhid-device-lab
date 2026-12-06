export function toHex16(n: number): string {
  return '0x' + n.toString(16).toUpperCase().padStart(4, '0')
}
export function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes, (b) => b.toString(16).toUpperCase().padStart(2, '0')).join(' ')
}

export function describeReply(reportId: number, bytes: Uint8Array): string | null {
  if (reportId === 0x10 && bytes[1] === 0x81 && bytes[2] === 0x02) {
    const count = bytes[4]
    return `Answer: ${count} devices connected`
  }
  return null
}