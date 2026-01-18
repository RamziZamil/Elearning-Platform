import { Routes, Route, Navigate } from 'react-router-dom';
import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from './store';
import { getMe } from './store/slices/authSlice';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import AdminDashboard from './pages/admin/AdminDashboard';
import TeacherDashboard from './pages/teacher/TeacherDashboard';
import StudentDashboard from './pages/student/StudentDashboard';
import TakeQuiz from './pages/student/TakeQuiz';
import SubmitAssignment from './pages/student/SubmitAssignment';
import StudyFlashcards from './pages/student/StudyFlashcards';
import { UserRole } from './types';

function App() {
  const dispatch = useDispatch<AppDispatch>();
  const { isAuthenticated, user } = useSelector((state: RootState) => state.auth);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token && !isAuthenticated) {
      dispatch(getMe());
    }
  }, [dispatch, isAuthenticated]);

  const getDefaultRoute = () => {
    if (!isAuthenticated) return '/login';
    if (user?.role === UserRole.ADMIN) return '/admin';
    if (user?.role === UserRole.TEACHER) return '/teacher';
    if (user?.role === UserRole.STUDENT) return '/student';
    return '/login';
  };

  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route
        path="/admin/*"
        element={
          <ProtectedRoute allowedRoles={[UserRole.ADMIN]}>
            <AdminDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/teacher/*"
        element={
          <ProtectedRoute allowedRoles={[UserRole.TEACHER]}>
            <TeacherDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/student/quizzes/:id"
        element={
          <ProtectedRoute allowedRoles={[UserRole.STUDENT]}>
            <TakeQuiz />
          </ProtectedRoute>
        }
      />
      <Route
        path="/student/assignments/:id"
        element={
          <ProtectedRoute allowedRoles={[UserRole.STUDENT]}>
            <SubmitAssignment />
          </ProtectedRoute>
        }
      />
      <Route
        path="/student/flashcards/:id"
        element={
          <ProtectedRoute allowedRoles={[UserRole.STUDENT]}>
            <StudyFlashcards />
          </ProtectedRoute>
        }
      />
      <Route
        path="/student/*"
        element={
          <ProtectedRoute allowedRoles={[UserRole.STUDENT]}>
            <StudentDashboard />
          </ProtectedRoute>
        }
      />
      <Route path="/" element={<Navigate to={getDefaultRoute()} replace />} />
    </Routes>
  );
}

export default App;
