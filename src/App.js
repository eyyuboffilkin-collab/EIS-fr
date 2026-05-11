import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import Users from './pages/admin/Users';
import Classes from './pages/admin/Classes';
import Questions from './pages/teacher/Questions';
import Exams from './pages/teacher/Exams';
import StudentExams from './pages/student/StudentExams';
import StudentResults from './pages/student/StudentResults';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/admin/users" element={<ProtectedRoute role="ADMIN"><Users /></ProtectedRoute>} />
          <Route path="/admin/classes" element={<ProtectedRoute role="ADMIN"><Classes /></ProtectedRoute>} />
          <Route path="/teacher/questions" element={<ProtectedRoute role="TEACHER"><Questions /></ProtectedRoute>} />
          <Route path="/teacher/exams" element={<ProtectedRoute role="TEACHER"><Exams /></ProtectedRoute>} />
          <Route path="/teacher/results" element={<ProtectedRoute role="TEACHER"><Exams /></ProtectedRoute>} />
          <Route path="/student/exams" element={<ProtectedRoute role="STUDENT"><StudentExams /></ProtectedRoute>} />
          <Route path="/student/results" element={<ProtectedRoute role="STUDENT"><StudentResults /></ProtectedRoute>} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}