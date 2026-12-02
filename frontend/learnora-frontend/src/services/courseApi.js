import axios from 'axios';

export const COURSE_API_BASE_URL =
  import.meta.env.VITE_COURSE_API_BASE_URL || 'http://localhost:8081';

const courseClient = axios.create({
  baseURL: COURSE_API_BASE_URL,
  timeout: 8000,
  headers: {
    Accept: 'application/json',
  },
});

export function normalizeApiError(error) {
  if (axios.isCancel(error)) {
    return {
      isCanceled: true,
      isNetworkError: false,
      status: null,
      message: 'Request canceled.',
    };
  }

  if (!error.response) {
    return {
      isCanceled: false,
      isNetworkError: true,
      status: null,
      message: `Course Service at ${COURSE_API_BASE_URL} is unreachable. Start the backend service on port 8081 and retry.`,
    };
  }

  const { status, data } = error.response;
  const backendMessage =
    (data && typeof data.message === 'string' && data.message) ||
    (status === 404
      ? 'The requested course could not be found.'
      : status === 400
        ? 'The request contained invalid course parameters.'
        : 'Course Service returned an unexpected response.');

  return {
    isCanceled: false,
    isNetworkError: false,
    status,
    message: backendMessage,
    fieldErrors: Array.isArray(data?.fieldErrors) ? data.fieldErrors : [],
  };
}

export async function getAllCourses(signal) {
  const response = await courseClient.get('/api/courses', { signal });
  return Array.isArray(response.data) ? response.data : [];
}

export async function getCourseById(id, signal) {
  const response = await courseClient.get(`/api/courses/${encodeURIComponent(id)}`, {
    signal,
  });
  return response.data;
}

export async function searchCourses({ title, category } = {}, signal) {
  const params = {};
  if (title && title.trim()) {
    params.title = title.trim();
  }
  if (category && category.trim() && category !== 'All') {
    params.category = category.trim();
  }
  const response = await courseClient.get('/api/courses/search', {
    params,
    signal,
  });
  return Array.isArray(response.data) ? response.data : [];
}

export async function getCourseServiceHealth(signal) {
  const response = await courseClient.get('/api/courses/health', { signal });
  return response.data;
}
