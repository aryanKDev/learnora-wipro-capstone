import { createServiceClient, normalizeServiceError } from './apiClient';

export const COURSE_API_BASE_URL =
  import.meta.env.VITE_COURSE_API_BASE_URL || 'http://localhost:8081';

const courseClient = createServiceClient(COURSE_API_BASE_URL, 'Course Service');

export function normalizeApiError(error) {
  return normalizeServiceError(error, 'Course Service', COURSE_API_BASE_URL);
}

export async function getAllCourses(signal) {
  const response = await courseClient.get('/api/courses', {
    signal,
    skipAuthHeader: true,
    skipAuthRedirect: true,
  });
  return Array.isArray(response.data) ? response.data : [];
}

export async function getCourseById(id, signal) {
  const response = await courseClient.get(
    `/api/courses/${encodeURIComponent(id)}`,
    {
      signal,
      skipAuthHeader: true,
      skipAuthRedirect: true,
    }
  );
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
    skipAuthHeader: true,
    skipAuthRedirect: true,
  });
  return Array.isArray(response.data) ? response.data : [];
}

export async function createCourse(payload) {
  const response = await courseClient.post('/api/courses', payload);
  return response.data;
}

export async function updateCourse(id, payload) {
  const response = await courseClient.put(
    `/api/courses/${encodeURIComponent(id)}`,
    payload
  );
  return response.data;
}

export async function deleteCourse(id) {
  const response = await courseClient.delete(
    `/api/courses/${encodeURIComponent(id)}`
  );
  return response.data;
}

export async function getCourseServiceHealth(signal) {
  const response = await courseClient.get('/api/courses/health', {
    signal,
    skipAuthHeader: true,
    skipAuthRedirect: true,
  });
  return response.data;
}
