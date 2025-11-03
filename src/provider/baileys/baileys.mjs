import { makeWASocket, useMultiFileAuthState } from 'baileys'
import pino from 'pino'

//TT MODULOS
import { provider } from '#provider/provider.mjs'
import { events } from './events.mjs'
const logger = pino({
  level: 'warn' // Solo mostrar logs de nivel 'warn' o superior
})

//SS RUTA DE SESION
const sessionPath = 'volume/session/baileys'

//TT INTEGRAR LA FUNCIÓN EN EL DESPLIEGUE
export async function BaileysInit() {
  const { state, saveCreds } = await useMultiFileAuthState(sessionPath)
  if (provider.whatsapp.state === 'close') {
    console.log('Proveedor ya detenido.')
    return
  }
  provider.whatsapp.sock = makeWASocket({
    logger,
    auth: state,
    printQRInTerminal: false,
    version: [2, 3000, 1025190524]
  })
  provider.whatsapp.provider = 'baileys'
  events(provider)

  provider.whatsapp.sock.ev.on('creds.update', saveCreds)
}
