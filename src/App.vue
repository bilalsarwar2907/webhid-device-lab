<script setup lang="ts">
import { ref, shallowRef } from 'vue'
import { toHex16, bytesToHex, describeReply } from './format'

const device = shallowRef<HIDDevice | null>(null)
const log = ref<string[]>([])

function onMessage(e: HIDInputReportEvent) {
  const bytes = new Uint8Array(e.data.buffer)
  const answer = describeReply(e.reportId, bytes)
  const text = `Report ${e.reportId}: ${bytesToHex(bytes)}`
  log.value.unshift(answer ? `${text}  →  ${answer}` : text)
}

async function connect() {
  const devices = await navigator.hid.requestDevice({ filters: [] })
   const picked = devices.find((d) => d.collections?.some((c) => c.outputReports?.length)) ?? devices[0]
  if (!picked) return
  if (!picked.opened) await picked.open()
  picked.addEventListener('inputreport', onMessage)
  device.value = picked
}
async function ask() {
  try {
    await device.value?.sendReport(0x10, new Uint8Array([0xff, 0x81, 0x02, 0, 0, 0]))
  } catch (err) {
    log.value.unshift(`Error: ${(err as Error).message}`)
  }
}
</script>

<template>
  <h1>WebHID Device Lab</h1>
  <button @click="connect">Connect device</button>

  <div v-if="device">
    <h2>{{ device.productName }}</h2>
    <p>Vendor ID: {{ toHex16(device.vendorId) }}</p>
    <p>Product ID: {{ toHex16(device.productId) }}</p>

    <h3>Live log</h3>
    <button v-if="device.vendorId === 0x046d" @click="ask">Ask receiver</button>
    <p v-if="!log.length">No messages yet.</p>
    <ul>
      <li v-for="(line, i) in log" :key="i">{{ line }}</li>
    </ul>
  </div>
</template>

<style scoped>
h1, h2, h3, p, ul { font-family: system-ui, 'Segoe UI', sans-serif; }
h1 { font-size: 1.8rem; }
button {
  font: inherit;
  padding: 0.45rem 1rem;
  border: 1px solid #0969da;
  border-radius: 6px;
  background: #0969da;
  color: white;
  cursor: pointer;
}
button:hover { background: #0860c4; }
ul {
  list-style: none;
  padding: 0.75rem;
  background: #0d1117;
  color: #c9d1d9;
  border-radius: 6px;
  font-family: ui-monospace, Consolas, monospace;
  font-size: 0.85rem;
  max-height: 320px;
  overflow-y: auto;
}
</style>