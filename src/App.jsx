import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppLayout } from './components/AppLayout';
import { ProtectedRoute } from './components/ProtectedRoute';
import { AuthProvider } from './hooks/useAuth';
import { ToastProvider } from './hooks/useToast';
import { AuthPage } from './pages/AuthPage';
import { BrowsePage } from './pages/BrowsePage';
import { ChatPage } from './pages/ChatPage';
import { EditItemPage } from './pages/EditItemPage';
import { HomePage } from './pages/HomePage';
import { ItemDetailPage } from './pages/ItemDetailPage';
import { MessagesPage } from './pages/MessagesPage';
import { MyPostsPage } from './pages/MyPostsPage';
import { ReportPage } from './pages/ReportPage';

export default function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/auth" element={<AuthPage />} />

            <Route
              element={
                <ProtectedRoute>
                  <AppLayout />
                </ProtectedRoute>
              }
            >
              <Route path="/" element={<HomePage />} />
              <Route path="/browse" element={<BrowsePage />} />
              <Route path="/report/lost" element={<ReportPage type="lost" />} />
              <Route path="/report/found" element={<ReportPage type="found" />} />
              <Route path="/items/:itemId" element={<ItemDetailPage />} />
              <Route path="/items/:itemId/edit" element={<EditItemPage />} />
              <Route path="/my-posts" element={<MyPostsPage />} />
              <Route path="/messages" element={<MessagesPage />} />
              <Route path="/messages/:convId" element={<ChatPage />} />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ToastProvider>
  );
}
