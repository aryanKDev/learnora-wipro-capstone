import { useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  MotionPreferencesProvider,
  useMotionPreferences,
} from './context/MotionPreferencesContext';
import { AuthProvider } from './context/AuthContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { HomePage } from './pages/HomePage';
import { CourseDetailPage } from './pages/CourseDetailPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { StudentDashboardPage } from './pages/StudentDashboardPage';
import { MyEnrollmentsPage } from './pages/MyEnrollmentsPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { AdminCoursesPage } from './pages/AdminCoursesPage';
import { AdminCourseFormPage } from './pages/AdminCourseFormPage';
import { NotFoundPage } from './pages/NotFoundPage';

function ScrollToTopOnRoute() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    document.documentElement.scrollTop = 0;
  }, [pathname]);
  return null;
}

function AnimatedRoutes() {
  const location = useLocation();
  const { isMotionOff, isReduced } = useMotionPreferences();

  const pageTransition = isMotionOff
    ? { duration: 0 }
    : { duration: isReduced ? 0.14 : 0.22, ease: 'easeOut' };

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={location.pathname}
        initial={isMotionOff ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={isMotionOff ? { opacity: 1 } : { opacity: 0 }}
        transition={pageTransition}
      >
        <Routes location={location}>
          <Route path="/" element={<HomePage />} />
          <Route path="/courses" element={<HomePage />} />
          <Route path="/courses/:id" element={<CourseDetailPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          <Route
            path="/dashboard"
            element={
              <ProtectedRoute allowedRoles={['STUDENT']}>
                <StudentDashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/my-enrollments"
            element={
              <ProtectedRoute allowedRoles={['STUDENT']}>
                <MyEnrollmentsPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin"
            element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <AdminDashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/courses"
            element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <AdminCoursesPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/courses/new"
            element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <AdminCourseFormPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/courses/:id/edit"
            element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <AdminCourseFormPage />
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </motion.div>
    </AnimatePresence>
  );
}

export function App() {
  return (
    <MotionPreferencesProvider>
      <BrowserRouter>
        <AuthProvider>
          <ScrollToTopOnRoute />
          <div className="flex min-h-screen flex-col bg-[#F5F7FC] text-[#09152B]">
            <a
              href="#main-content"
              className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-xl focus:bg-[#4969FF] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
            >
              Skip to main content
            </a>
            <Navbar />
            <main id="main-content" className="flex-1">
              <AnimatedRoutes />
            </main>
            <Footer />
          </div>
        </AuthProvider>
      </BrowserRouter>
    </MotionPreferencesProvider>
  );
}

export default App;
