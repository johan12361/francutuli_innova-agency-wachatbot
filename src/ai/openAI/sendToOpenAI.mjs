import { OpenAI } from 'openai'
//TT MODULOS
import { getCredentialsOpenAI } from './credentials.mjs'
import { getMessageHistory } from './messageHistory.mjs'
import { sendLog } from '#logger/logger.mjs'
import { functionCalling } from './functionCalling.mjs'
import { addMessageToHistoryOpenAi } from './messageHistory.mjs'
import { getToolsOpenAi } from './tools.mjs'
import { addLog } from '#logger/loggerToken.mjs'

export async function sendToOpenAI(userIdKey, user, aiModel, aiMaxTokens, aiTemperature) {
  try {
    //cargar credenciales
    const agentConfig = await getCredentialsOpenAI()
    if (!agentConfig) {
      console.error('sendToOpenAI: No se han encontrado credenciales de OpenAI')
      sendLog('error', 'ai/openAI/sendToOpenAI', 'No OpenAI credentials found')
      return null
    }
    const openai = new OpenAI({
      apiKey: agentConfig.ai.token
    })

    //cargar historial
    const history = await getMessageHistory(userIdKey, user)

    //cargar tools
    const tools = await getToolsOpenAi(user.brain)
    const completion = await openai.chat.completions.create({
      model: aiModel,
      messages: history,
      max_tokens: aiMaxTokens,
      temperature: aiTemperature,
      parallel_tool_calls: false,
      tools
    })
    const message = completion.choices[0].message
    addLogOpenAi(user, aiModel, completion)
    //SS TOOLS
    if (message.tool_calls) {
      //ejecutar funcion
      const resFunction = await functionCalling(message.tool_calls[0], user, userIdKey)
      //agregar respuesta a historial
      await addMessageToHistoryOpenAi(userIdKey, [message, resFunction], user)
      //enviar respuesta
      return await sendToOpenAI(userIdKey, user, aiModel, aiMaxTokens, aiTemperature)
    }
    //SS TEXTO
    else {
      //console.log('Respuesta en texto:', message.content)
      return { type: 'text', text: message.content }
    }
  } catch (error) {
    sendLog('error', 'ai/openAI/sendToOpenAI', 'Error sending message to OpenAI:\n' + String(error))
    console.error('Error al enviar el mensaje a OpenAI:', error)
    return null
  }
}

//SS AGREGAR LOGS
function addLogOpenAi(user, model, completion) {
  try {
    const userId = user.userId
    const provider = 'openai'
    const type = 'text'
    const unit = 'tokens'
    const input = parseInt(completion.usage.prompt_tokens, 10) || 0
    const output = parseInt(completion.usage.completion_tokens, 10) || 0
    const cachedInput = parseInt(completion.usage.prompt_tokens_details.cached_tokens, 10) || 0
    addLog(userId, { provider, model, type, unit, input, output, cachedInput })
  } catch (error) {
    sendLog('error', 'ai/openAI/sendToOpenAI', 'Error adding log to OpenAI:\n' + String(error))
    console.error('Error al agregar el log a OpenAI:', error)
  }
}
