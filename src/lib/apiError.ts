type ApiErrorResponse = {
  data?: { message?: unknown; code?: unknown }
}

function getResponse(error: unknown): ApiErrorResponse | undefined {
  return (error as { response?: ApiErrorResponse } | null)?.response
}

export function getApiErrorMessage(error: unknown, fallback: string): string {
  const response = getResponse(error)
  if (!response) return 'No pudimos conectar con el servidor. Intenta de nuevo.'

  const message = response.data?.message
  return typeof message === 'string' && message.trim() ? message : fallback
}

export function getApiErrorCode(error: unknown): string | undefined {
  const code = getResponse(error)?.data?.code
  return typeof code === 'string' ? code : undefined
}
