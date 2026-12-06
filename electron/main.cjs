const { app, BrowserWindow, dialog } = require('electron')
const path = require('node:path')

function createWindow() {
  const win = new BrowserWindow({ width: 1000, height: 750 })
  const ses = win.webContents.session

  // 1. Allow HID in our app
  ses.setPermissionCheckHandler((_wc, permission) => permission === 'hid')
  ses.setDevicePermissionHandler((details) => details.deviceType === 'hid')

  // 2. Our own device list box
  ses.on('select-hid-device', async (event, details, callback) => {
    event.preventDefault()
    const devices = details.deviceList
    const hex = (n) => '0x' + n.toString(16).toUpperCase().padStart(4, '0')
    const names = devices.map((d) => `${d.name || 'Unnamed device'}  (${hex(d.vendorId)} / ${hex(d.productId)})`)
    const { response } = await dialog.showMessageBox(win, {
      message: 'Choose a HID device',
      buttons: [...names, 'Cancel'],
      cancelId: names.length,
    })
    callback(devices[response]?.deviceId)
  })

  win.loadFile(path.join(__dirname, '..', 'dist', 'index.html'))
}

app.whenReady().then(createWindow)
app.on('window-all-closed', () => app.quit())