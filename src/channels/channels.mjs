import { isProductionEnv } from '#config/config.mjs'
import { getServices } from '../config/services/services.mjs'
import { sendToChatwoot } from './chatwoot/sendToChatwoot.mjs'
import { sendToAppsheet } from '#apps/appsheet/sendToAppsheet.mjs'

export async function sendToChannels(mesagges) {
  if (!isProductionEnv()) {
    console.log('sendToChannels: No se ejecuta en desarrollo')
    return null
  }
  if (!Array.isArray(mesagges)) {
    return console.error('sendToChannels: mesagge no es un array')
  }
  if (mesagges.length < 1) {
    return console.error('sendToChannels: mesagge está vacío')
  }

  //console.log('channels', JSON.stringify(mesagge, null, 2))
  const services = await getServices()
  if (!services) {
    console.error('sendToChannels: No se encontraron servicios')
    return null
  }

  //SS CHATWOOT
  const chatwoot = services.find((service) => service.platform === 'chatwoot')
  if (chatwoot) {
    console.log('Canal de chatwoot activo')
    const chatwootMessages = filterByChannel(mesagges, 'chatwoot')
    if (chatwootMessages.length > 0) {
      sendToChatwoot(chatwootMessages, chatwoot)
    }
  }
  //SS APPSHEET
  const appsheet = services.find((service) => service.platform === 'appsheet' && service.inbox)
  if (appsheet) {
    console.log('Canal de appsheet activo')
    const appsheetMessages = filterByChannel(mesagges, 'appsheet')
    if (appsheetMessages.length > 0) {
      sendToAppsheet(appsheetMessages)
    }
  }
}

function filterByChannel(mesagge, channel) {
  return mesagge.filter((message) => message.app !== channel)
}
