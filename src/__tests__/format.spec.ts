import { describe, it, expect } from 'vitest'
import { toHex16, bytesToHex } from '../format'

describe('toHex16', () => {
  it('turns 50504 into 0xC548', () => {
    expect(toHex16(50504)).toBe('0xC548')
  })
    it('pads 1133 to 0x046D', () => {
    expect(toHex16(1133)).toBe('0x046D')
  })
})
describe('bytesToHex', () => {
  it('turns bytes into hex pairs', () => {
    expect(bytesToHex(new Uint8Array([16, 1, 255]))).toBe('10 01 FF')
  })
})

