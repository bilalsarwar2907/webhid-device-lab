


import { describe, it, expect } from 'vitest'
import { toHex16, bytesToHex, describeReply } from '../format'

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

describe('describeReply', () => {
  it('reads the device count from the answer', () => {
    expect(describeReply(0x10, new Uint8Array([0xff, 0x81, 0x02, 0, 2, 0]))).toBe('Answer: 2 devices connected')
  })
  it('ignores other messages', () => {
    expect(describeReply(17, new Uint8Array([2, 9, 32, 0, 80]))).toBeNull()
  })
})