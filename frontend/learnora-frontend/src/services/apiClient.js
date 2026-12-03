import axios from 'axios';

export const TOKEN_STORAGE_KEY = 'learnora.authToken';

let unauthorizedHandler = null;

export function setUnauthorizedHandler(handler) {
  unauthorizedHandler = handler;
}

export function getStoredToken() {
  try {
    return sessionStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function setStoredToken(token) {
  try {
    if (token) {
      sessionStorage.setItem(TOKEN_STORAGE_KEY, token);
    } else {
      sessionStorage.removeItem(TOKEN_STORAGE_KEY);
    }
  } catch {
    // Ignore storage errors in restricted environments
  }
}

export function clearStoredToken() {
  setStoredToken(null);
}

export function createServiceClient(baseURL, serviceName) {
  const client = axios.create({
    baseURL,
    timeout: 75000,
    headers: {
      Accept: 'application/json',
    },
  });

  client.interceptors.request.use((config) => {
    if (serviceName && !config.serviceName) {
      config.serviceName = serviceName;
    }
    const token = getStoredToken();
    if (token && !config.skipAuthHeader) {
      config.headers = config.headers || {};
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  });

  client.interceptors.response.use(
    (response) => response,
    (error) => {
      const status = error?.response?.status;
      const skipRedirect = Boolean(error?.config?.skipAuthRedirect);
      if (status === 401 && !skipRedirect && typeof unauthorizedHandler === 'function') {
        unauthorizedHandler();
      }
      return Promise.reject(error);
    }
  );

  return client;
}

export function normalizeServiceError(error, serviceName, baseURL) {
  if (axios.isCancel(error)) {
    return {
      isCanceled: true,
      isNetworkError: false,
      status: null,
      message: 'Request canceled.',
      fieldErrors: [],
    };
  }

  if (!error.response) {
    return {
      isCanceled: false,
      isNetworkError: true,
      status: null,
      message: `${serviceName} at ${baseURL} is unreachable. Start the service and retry.`,
      fieldErrors: [],
    };
  }

  const { status, data } = error.response;
  const backendMessage =
    data && typeof data.message === 'string' && data.message.trim()
      ? data.message.trim()
      : null;

  const fallbackByStatus = {
    400: 'Please check the highlighted input fields and try again.',
    401: 'Your session is invalid or has expired. Please sign in again.',
    403: 'You do not have permission to perform this action.',
    404: 'The requested resource could not be found.',
    409: 'This action conflicts with an existing record.',
    503: `${serviceName} or a required downstream service is temporarily unavailable.`,
  };

  return {
    isCanceled: false,
    isNetworkError: false,
    status,
    message:
      backendMessage ||
      fallbackByStatus[status] ||
      `${serviceName} returned an unexpected error.`,
    fieldErrors: Array.isArray(data?.fieldErrors) ? data.fieldErrors : [],
  };
}
