const API_BASE = 'http://localhost:3001';

export class NetworkError extends Error {
  name = 'NetworkError' as const;
  constructor(message = 'Sem ligação à internet. Verifique a sua conexão.') {
    super(message);
  }
}

export class ApiError extends Error {
  name = 'ApiError' as const;
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

export async function apiRequest<T>(
  path: string,
  options?: RequestInit
): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE}${path}`, options);
  } catch {
    throw new NetworkError();
  }

  if (!response.ok) {
    let message = 'Ocorreu um erro no servidor.';
    try {
      const body = await response.json();
      if (body?.error) message = body.error;
    } catch {
      // body is not JSON, keep default message
    }
    throw new ApiError(message, response.status);
  }

  return response.json() as Promise<T>;
}

export async function apiRequestBlob(
  path: string,
  options?: RequestInit
): Promise<Blob> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE}${path}`, options);
  } catch {
    throw new NetworkError();
  }

  if (!response.ok) {
    let message = 'Ocorreu um erro no servidor.';
    try {
      const body = await response.text();
      if (body) message = body;
    } catch {
      // ignore
    }
    throw new ApiError(message, response.status);
  }

  return response.blob();
}
