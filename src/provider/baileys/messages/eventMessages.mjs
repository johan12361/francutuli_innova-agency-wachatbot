import { getContentType } from 'baileys'

//TT MODULOS
import { sendLog } from '#logger/logger.mjs'
import { setUserName } from '../functions/userName.mjs'
import { formatIncomingMessage } from '#utilities/formatIncomingMessage.mjs'
import { sendToChannels } from '#channels/channels.mjs'
import { getProviderHost } from '#provider/provider.mjs'
import { detectMessageOrigin } from '../functions/detectMessageOrigin.mjs'
import { agentResponse } from '#ai/agent.mjs'
import { attachmentsMessage } from './attachmentsMessage.mjs'

//SS ENUMERACIONES
const ENUM_MESSAGE_ORIGIN = {
  User: 'user',
  Group: 'group',
  Hidden: 'hidden'
}

//TT MENSAJES DE EVENTOS
export async function eventMessages(data) {
  if (!Array.isArray(data)) {
    return console.error('Error: data no es un array')
  }
  const host = getProviderHost('whatsapp') ? getProviderHost('whatsapp') : 'bot'
  const list = []
  for (const message of data) {
    if (message.key.fromMe) {
      detectMessageOrigin(message)
      continue
    }

    //origen del mensaje
    const messageOriginType = messageOrigin(message)
    if (!messageOriginType) {
      continue
    }

    //tipo de mensaje
    const contentType = getContentType(message.message)
    if (!contentType) {
      console.error('Tipo de contenido desconocido:', contentType)
      continue
    }

    const userId = getUserId(message?.key?.remoteJid, messageOriginType)
    if (!userId) {
      console.error('Error al obtener el ID de usuario:', message?.key?.remoteJid)
      continue
    }
    setUserName(userId, message.pushName)

    console.log('Origen del mensaje:', messageOriginType)
    console.log('Tipo de contenido:', contentType)

    //MENSAJE DE TEXTO
    if (contentType === 'extendedTextMessage') {
      console.log('baileys - Mensaje de texto: ' + contentType)
      const text = message.message.extendedTextMessage.text
      agentResponse(userId, { type: 'text', text }, messageOriginType, 'whatsapp', message)
      const formatMessage = formatIncomingMessage('whatsapp', 'baileys', 'user', userId, host, {
        type: 'text',
        text
      })
      list.push(formatMessage)
    }
    //MENSAJE DE TEXTO - CONVERSACION
    else if (contentType === 'conversation') {
      console.log('baileys - Mensaje de texto: ' + contentType)
      const text = message.message.conversation

      agentResponse(userId, { type: 'text', text }, messageOriginType, 'whatsapp', message)
      const formatMessage = formatIncomingMessage('whatsapp', 'baileys', 'user', userId, host, {
        type: 'text',
        text
      })
      list.push(formatMessage)
    }
    //NOTA DE VOZ - AUDIO
    else if (contentType === 'audioMessage') {
      console.log('baileys - Audio recibido: ' + contentType)

      const audioMessage = message.message.audioMessage
      if (audioMessage) {
        const audioContent = [{ message, type: 'audio', extension: '.mp3', caption: audioMessage.caption }]
        const attachments = await attachmentsMessage(audioContent)
        if (attachments) {
          for (const attachment of attachments) {
            console.log(attachment)
            const formatMessage = formatIncomingMessage('whatsapp', 'baileys', 'user', userId, host, {
              type: 'media',
              media: attachment
            })
            list.push(formatMessage)
            agentResponse(
              userId,
              { type: 'media', media: attachment },
              messageOriginType,
              'whatsapp',
              message
            )
          }
        } else {
          console.error('Error al procesar el mensaje de audio')
        }
      } else {
        console.error('Error al obtener el mensaje de audio')
      }
    }
    //IMAGEN
    else if (contentType === 'imageMessage') {
      console.log('baileys - Imagen recibida: ' + contentType)
      const imageMessage = message.message.imageMessage
      if (imageMessage) {
        const extension = String(imageMessage.mimetype).split('/')[1]

        const imageContent = [
          { message, type: 'image', extension: `.${extension}`, caption: imageMessage.caption }
        ]
        const attachments = await attachmentsMessage(imageContent)
        if (attachments) {
          for (const attachment of attachments) {
            const formatMessage = formatIncomingMessage('whatsapp', 'baileys', 'user', userId, host, {
              type: 'media',
              media: attachment
            })
            list.push(formatMessage)

            //console.log(attachment)
            agentResponse(
              userId,
              { type: 'media', media: attachment },
              messageOriginType,
              'whatsapp',
              message
            )
          }
        } else {
          console.error('Error al procesar el mensaje de audio')
        }
      } else {
        console.error('Error al obtener el mensaje de audio')
      }
    }
    //VIDEO
    else if (contentType === 'videoMessage') {
      console.log('baileys - video recibido: ' + contentType)
      const videoMessage = message.message.videoMessage
      if (videoMessage) {
        const extension = String(videoMessage.mimetype).split('/')[1]
        const videoContent = [
          { message, type: 'video', extension: `.${extension}`, caption: videoMessage.caption }
        ]
        const attachments = await attachmentsMessage(videoContent)
        if (attachments) {
          for (const attachment of attachments) {
            const formatMessage = formatIncomingMessage('whatsapp', 'baileys', 'user', userId, host, {
              type: 'media',
              media: attachment
            })
            list.push(formatMessage)
            agentResponse(
              userId,
              { type: 'media', media: attachment },
              messageOriginType,
              'whatsapp',
              message
            )
          }
        } else {
          console.error('Error al procesar el mensaje de video')
        }
      } else {
        console.error('Error al obtener el mensaje de video')
      }
    }
    //DOCUMENTO
    else if (contentType === 'documentMessage') {
      console.log('baileys - Documento recibido: ' + contentType)
      const documentMessage = message.message.documentMessage
      if (documentMessage) {
        const extension = String(documentMessage.mimetype).split('/')[1]
        const documentContent = [
          { message, type: 'document', extension: `.${extension}`, caption: documentMessage.caption }
        ]
        const attachments = await attachmentsMessage(documentContent)
        if (attachments) {
          for (const attachment of attachments) {
            const formatMessage = formatIncomingMessage('whatsapp', 'baileys', 'user', userId, host, {
              type: 'media',
              media: attachment
            })
            list.push(formatMessage)
            agentResponse(
              userId,
              { type: 'media', media: attachment },
              messageOriginType,
              'whatsapp',
              message
            )
          }
        } else {
          console.error('Error al procesar el mensaje de documento')
        }
      } else {
        console.error('Error al obtener el mensaje de documento')
      }
    }
    //FILE + CAPTION
    else if (contentType === 'documentWithCaptionMessage') {
      console.log('baileys - Documento recibido: ' + contentType)
      const documentMessage = message.message.documentWithCaptionMessage
      if (documentMessage) {
        const mime = String(documentMessage.message.documentMessage.mimetype)
        const extension = mime.split('/')[1]
        const documentContent = [
          {
            message,
            type: mimeType[mime],
            extension: `.${extension}`,
            caption: documentMessage.message.documentMessage.caption
          }
        ]
        const attachments = await attachmentsMessage(documentContent)
        if (attachments) {
          for (const attachment of attachments) {
            const formatMessage = formatIncomingMessage('whatsapp', 'baileys', 'user', userId, host, {
              type: 'media',
              media: attachment
            })
            console.log(formatMessage)
            list.push(formatMessage)
            agentResponse(
              userId,
              { type: 'media', media: attachment },
              messageOriginType,
              'whatsapp',
              message
            )
          }
        } else {
          console.error('Error al procesar el mensaje de documento')
        }
      } else {
        console.error('Error al obtener el mensaje de documento')
      }
    }
    //REACCIONES
    else if (contentType === 'reactionMessage') {
      console.log('baileys - Reaccion: ' + contentType)
      const text = message.message.reactionMessage.text
      //verificar que se adicionado el mensaje
      if (!text) {
        console.log('Se elimino la reaccion a un mensaje')
        continue
      }

      agentResponse(userId, { type: 'text', text }, messageOriginType, 'whatsapp', message)
      const formatMessage = formatIncomingMessage('whatsapp', 'baileys', 'user', userId, host, {
        type: 'text',
        text
      })
      list.push(formatMessage)
    }
    //UBICACION
    else if (contentType === 'locationMessage') {
      console.log('baileys - Ubiciacion: ' + contentType)
      const degreesLatitude = message.message?.locationMessage?.degreesLatitude
      const degreesLongitude = message.message?.locationMessage?.degreesLongitude
      const text = JSON.stringify({ degreesLatitude, degreesLongitude })

      agentResponse(userId, { type: 'text', text }, messageOriginType, 'whatsapp', message)
      const formatMessage = formatIncomingMessage('whatsapp', 'baileys', 'user', userId, host, {
        type: 'text',
        text
      })
      list.push(formatMessage)
    }
    //STICKER
    else if (contentType === 'stickerMessage') {
      console.log('baileys - Sticker ' + contentType)
      const text = JSON.stringify({ stickerMessage: message.message.stickerMessage })
      agentResponse(userId, { type: 'text', text }, messageOriginType, 'whatsapp', message)
      const formatMessage = formatIncomingMessage('whatsapp', 'baileys', 'user', userId, host, {
        type: 'text',
        text
      })
      list.push(formatMessage)
    }
    //CONTACTO
    else if (contentType === 'contactMessage') {
      console.log('baileys - Contacto ' + contentType)
      const text = JSON.stringify({ contactMessage: message.message.contactMessage })
      agentResponse(userId, { type: 'text', text }, messageOriginType, 'whatsapp', message)
      const formatMessage = formatIncomingMessage('whatsapp', 'baileys', 'user', userId, host, {
        type: 'text',
        text
      })
      list.push(formatMessage)
    }
    //LISTA DE CONTACTOS
    else if (contentType === 'contactsArrayMessage') {
      console.log('baileys - Lista de contactos' + contentType)
      const text = JSON.stringify({ contactsArrayMessage: message.message.contactsArrayMessage })
      console.log(text)
      agentResponse(userId, { type: 'text', text }, messageOriginType, 'whatsapp', message)
      const formatMessage = formatIncomingMessage('whatsapp', 'baileys', 'user', userId, host, {
        type: 'text',
        text
      })
      list.push(formatMessage)
    }

    // TEMPORAL TEXTO
    else if (contentType === 'ephemeralMessage') {
      console.log('baileys - Mensaje de texto temporal:  ' + contentType)
      const text = message.message?.ephemeralMessage?.message?.extendedTextMessage?.text || ''
      agentResponse(userId, { type: 'text', text }, messageOriginType, 'whatsapp', message)
      const formatMessage = formatIncomingMessage('whatsapp', 'baileys', 'user', userId, host, {
        type: 'text',
        text
      })
      list.push(formatMessage)
    }
    // TIPO DESCONOCIDO 
    else {
      console.log('Mensaje de tipo desconocido:', contentType)
      console.log(JSON.stringify(message, null, 2))
      sendLog(
        'error',
        'provider/baileys/messages/eventMessages',
        'Unknown message type:\n' + JSON.stringify(message, null, 2)
      )
    }
  }
  if (list.length > 0) {
    sendToChannels(list)
  }
}

//SS ORIGEN DEL MENSAJE
function messageOrigin(message) {
  try {
    // usuarios
    if (String(message.key.remoteJid).includes('s.whatsapp.net')) {
      return ENUM_MESSAGE_ORIGIN.User
    }
    // grupos
    else if (String(message.key.remoteJid).includes('g.us')) {
      return ENUM_MESSAGE_ORIGIN.Group
    }
    // teléfono oculto
    else if (String(message.key.remoteJid).includes('@lid')) {
      console.log('Origen del mensaje: teléfono oculto: ' + message.key.remoteJid)
      return ENUM_MESSAGE_ORIGIN.Hidden
    }
    // desconocido
    else {
      console.warn('Origen del mensaje no soportado:', message.key.remoteJid)
      return null
    }
  } catch (error) {
    console.error('Error al determinar la fuente del mensaje:', error)
    return null
  }
}

//SS OBTENER ID DE USUARIO
function getUserId(remoteJid, type) {
  try {
    if (type === ENUM_MESSAGE_ORIGIN.User) {
      return String(remoteJid).split('@')[0]
    } else if (type === ENUM_MESSAGE_ORIGIN.Hidden) {
      return String(remoteJid)
    } else {
      console.error('Tipo de origen de mensaje no soportado:', type)
      return null
    }
  } catch (error) {
    console.error('Error al obtener el ID de usuario:', error)
    return null
  }
}

//SS TIPO DE CONTENIDO
const mimeType = {
  'application/pdf': 'document',
  'application/msword': 'file',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'document',
  'application/vnd.ms-excel': 'file',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': 'document',
  'application/zip': 'file',
  'application/json': 'file',
  'application/xml': 'file',
  'text/plain': 'file',
  'text/csv': 'file',
  'text/html': 'file',
  'audio/mpeg': 'audio',
  'audio/wav': 'audio',
  'audio/x-wav': 'audio',
  'audio/ogg': 'audio',
  'audio/flac': 'audio',
  'audio/aac': 'audio',
  'image/jpeg': 'image',
  'image/png': 'image',
  'image/gif': 'image',
  'image/svg+xml': 'image',
  'image/webp': 'image',
  'video/mp4': 'video',
  'video/mpeg': 'video',
  'video/ogg': 'video',
  'video/webm': 'video',
  'video/x-msvideo': 'video'
}
