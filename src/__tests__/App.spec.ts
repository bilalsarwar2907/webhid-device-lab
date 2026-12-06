import { describe, it, expect, vi } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import App from '../App.vue'

type Listener = (e: { reportId: number; data: DataView }) => void

// A pretend receiver: can be opened, and can "send" a message.
function makeFakeDevice() {
  const device = {
    productName: 'USB Receiver',
    vendorId: 1133,
    productId: 50504,
    opened: false,
    listener: undefined as Listener | undefined,
    open: vi.fn(async () => { device.opened = true }),
    sendReport: vi.fn(async () => {}),
    addEventListener: (_type: string, fn: Listener) => { device.listener = fn },
  }
  return device
}

function fakeChrome(devices: unknown[]) {
  const requestDevice = vi.fn().mockResolvedValue(devices)
  Object.defineProperty(navigator, 'hid', { value: { requestDevice }, configurable: true })
  return requestDevice
}

describe('App', () => {
  it('shows the title', () => {
    const wrapper = mount(App)
    expect(wrapper.text()).toContain('WebHID Device Lab')
  })

  it('has a Connect device button', () => {
    const wrapper = mount(App)
    expect(wrapper.find('button').text()).toBe('Connect device')
  })

  it('asks Chrome for a device when clicked', async () => {
    const requestDevice = fakeChrome([])
    const wrapper = mount(App)
    await wrapper.find('button').trigger('click')
    expect(requestDevice).toHaveBeenCalled()
  })

  it('shows the device name and IDs after connecting', async () => {
    fakeChrome([makeFakeDevice()])
    const wrapper = mount(App)
    await wrapper.find('button').trigger('click')
    await flushPromises()
    expect(wrapper.text()).toContain('USB Receiver')
    expect(wrapper.text()).toContain('0x046D')
    expect(wrapper.text()).toContain('0xC548')
  })

  it('opens the device and shows incoming messages', async () => {
    const device = makeFakeDevice()
    fakeChrome([device])
    const wrapper = mount(App)
    await wrapper.find('button').trigger('click')
    await flushPromises()

    device.listener!({ reportId: 17, data: new DataView(new Uint8Array([1, 2, 255]).buffer) })
    await flushPromises()

    expect(device.open).toHaveBeenCalled()
    expect(wrapper.text()).toContain('01 02 FF')
  })
    it('sends a question to the receiver when Ask is clicked', async () => {
    const device = makeFakeDevice()
    fakeChrome([device])
    const wrapper = mount(App)
    await wrapper.find('button').trigger('click')
    await flushPromises()

    const askButton = wrapper.findAll('button').find((b) => b.text() === 'Ask receiver')!
    await askButton.trigger('click')

    expect(device.sendReport).toHaveBeenCalledWith(0x10, new Uint8Array([0xff, 0x81, 0x02, 0, 0, 0]))
  })
    it('picks the receiver that can receive messages', async () => {
    const mouseDoor = { ...makeFakeDevice(), collections: [{ usagePage: 0x01, outputReports: [] }] }
    const settingsDoor = { ...makeFakeDevice(), collections: [{ usagePage: 0xff00, outputReports: [{ reportId: 0x10 }] }] }
    fakeChrome([mouseDoor, settingsDoor])
    const wrapper = mount(App)
    await wrapper.find('button').trigger('click')
    await flushPromises()

    expect(settingsDoor.open).toHaveBeenCalled()
    expect(mouseDoor.open).not.toHaveBeenCalled()
  })
    it('shows the answer in the log', async () => {
    const device = makeFakeDevice()
    fakeChrome([device])
    const wrapper = mount(App)
    await wrapper.find('button').trigger('click')
    await flushPromises()

    device.listener!({ reportId: 0x10, data: new DataView(new Uint8Array([0xff, 0x81, 0x02, 0, 2, 0]).buffer) })
    await flushPromises()

    expect(wrapper.text()).toContain('Answer: 2 devices connected')
  })
    it('shows an error in the log if sending fails', async () => {
    const device = makeFakeDevice()
    device.sendReport.mockRejectedValueOnce(new Error('NotAllowedError'))
    fakeChrome([device])
    const wrapper = mount(App)
    await wrapper.find('button').trigger('click')
    await flushPromises()

    const askButton = wrapper.findAll('button').find((b) => b.text() === 'Ask receiver')!
    await askButton.trigger('click')
    await flushPromises()

    expect(wrapper.text()).toContain('Error: NotAllowedError')
  })
    it('hides Ask receiver for a non-Logitech device', async () => {
    fakeChrome([{ ...makeFakeDevice(), vendorId: 0x06cb, productName: 'HIDI2C Device' }])
    const wrapper = mount(App)
    await wrapper.find('button').trigger('click')
    await flushPromises()

    const hasAsk = wrapper.findAll('button').some((b) => b.text() === 'Ask receiver')
    expect(hasAsk).toBe(false)
  })
})