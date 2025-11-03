//SS FUNCIONES
import { sendRequest } from './functionCalling/sendRequest.mjs'

//SS NOMBRES
import { functionName as sendRequestName } from './tools/jsonSendRequest.mjs'

// TT COMPROBAR LLAMADA A FUNCION
export async function functionCalling(aiFunction, user, userIdKey) {
  //Cargar argumentos
  const functionName = aiFunction.function.name
  const functionArgs = JSON.parse(aiFunction.function.arguments)
  console.log(`🔹 se llamo a una función para ${user.name} desde IA: ${functionName}`, functionArgs)

  const handlers = {
    //enviar solicitud
    [sendRequestName]: sendRequest
  }

  let result
  if (handlers[functionName]) {
    try {
      const res = await handlers[functionName](functionArgs, user, userIdKey)
      result = JSON.stringify(res, null, 2)
    } catch (error) {
      console.error('Error al llamar a la función', functionName, error)
      result = JSON.stringify({ response: 'error: function failed' })
    }
  } else {
    result = JSON.stringify({ response: 'error: function not found' })
  }

  //SS REGRESAR LLAMADA
  const response = { role: 'tool', tool_call_id: aiFunction.id, content: result }
  console.info('Respuesta de la función:\n', result)
  return response
}
