import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import AdminLayout from './components/AdminLayout.jsx'
import { ToastProvider } from './components/ToastContext.jsx'
import DashboardPage from './pages/DashboardPage.jsx'
import StudentDetailsPage from './pages/StudentDetailsPage.jsx'
import StudentFormPage from './pages/StudentFormPage.jsx'
import StudentsPage from './pages/StudentsPage.jsx'

export default function App() {
  return (
    <ToastProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<AdminLayout />}>
            <Route index element={<DashboardPage />} />
            <Route path="students" element={<StudentsPage />} />
            <Route path="students/new" element={<StudentFormPage mode="create" />} />
            <Route path="students/:id" element={<StudentDetailsPage />} />
            <Route path="students/:id/edit" element={<StudentFormPage mode="edit" />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </ToastProvider>
  )
}
