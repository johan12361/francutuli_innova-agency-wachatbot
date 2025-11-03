import { getSendRequestToolById } from '#config/tools/toolSendRequest.mjs'
import { getToolSendRequestTags } from '#config/tools/toolSendRequestTags.mjs'
export const functionName = 'sendRequest'

export async function getJson(toolId) {
  const sendRequestConfig = await getSendRequestToolById(toolId)
  if (!sendRequestConfig) {
    console.error('getJson: No se ha encontrado la configuración de sendRequest con ID: ' + toolId)
    return null
  }
  const tags = await getToolSendRequestTags()
  if (!tags) {
    console.error('getJson: No se han encontrado las etiquetas')
    return null
  }
  const tagsFuction = tags.filter((obj) => sendRequestConfig.tags.includes(obj.id))
  const tagsId = tagsFuction.map((tag) => tag.id)

  const jsonSendRequest = {
    type: 'function',
    function: {
      name: functionName,
      description: 'Envia una solicitud a un encargado de soporte',
      parameters: {
        type: 'object',
        properties: {
          request: {
            type: 'string',
            description: 'Descripcion de consulta'
          },
          tagId: {
            type: ['string'],
            enum: [...tagsId],
            description: 'Id de la etiqueta de la solicitud'
          }
        },
        required: ['request', 'tagId'],
        additionalProperties: false
      },
      strict: true
    }
  }
  return jsonSendRequest
}
