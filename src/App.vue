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

<style scoped></style>