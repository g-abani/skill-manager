import { Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "./context/AuthContext";
import Layout from "./components/Layout";
import LoginPage from "./pages/LoginPage";
import DashboardPage from "./pages/DashboardPage";
import SkillEditorPage from "./pages/SkillEditorPage";
import SkillDetailPage from "./pages/SkillDetailPage";
import ReviewPage from "./pages/ReviewPage";
import ReviewListPage from "./pages/ReviewListPage";

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="flex h-screen items-center justify-center"><LoadingSpinner /></div>;
  if (!user) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

function LoadingSpinner() {
  return (
    <div className="h-8 w-8 animate-spin rounded-full border-4 border-brand-200 border-t-brand-600" />
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route
        path="/*"
        element={
          <ProtectedRoute>
            <Layout>
              <Routes>
                <Route path="/" element={<DashboardPage />} />
                <Route path="/skills/new" element={<SkillEditorPage />} />
                <Route path="/skills/:id" element={<SkillDetailPage />} />
                <Route path="/skills/:id/edit" element={<SkillEditorPage />} />
                <Route path="/reviews" element={<ReviewListPage />} />
                <Route path="/reviews/:id" element={<ReviewPage />} />
              </Routes>
            </Layout>
          </ProtectedRoute>
        }
      />
    </Routes>
  );
}
