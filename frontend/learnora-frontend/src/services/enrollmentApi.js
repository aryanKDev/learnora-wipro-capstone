import { createServiceClient, normalizeServiceError } from './apiClient';

export const ENROLLMENT_API_BASE_URL =
  import.meta.env.VITE_ENROLLMENT_API_BASE_URL || 'http://localhost:8082';

const enrollmentClient = createServiceClient(
  ENROLLMENT_API_BASE_URL,
  'Enrollment Service'
);

export function normalizeEnrollmentError(error) {
  return normalizeServiceError(
    error,
    'Enrollment Service',
    ENROLLMENT_API_BASE_URL
  );
}

export async function enrollInCourse(courseId) {
  const response = await enrollmentClient.post('/api/enrollments', {
    courseId: Number(courseId),
  });
  return response.data;
}

export async function getMyEnrollments(signal) {
  const response = await enrollmentClient.get('/api/enrollments/my', {
    signal,
  });
  return Array.isArray(response.data) ? response.data : [];
}
