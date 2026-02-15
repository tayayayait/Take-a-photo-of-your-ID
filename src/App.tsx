import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import PermissionScreen from "./pages/PermissionScreen";
import CaptureScreen from "./pages/CaptureScreen";
import ReviewScreen from "./pages/ReviewScreen";
import UploadScreen from "./pages/UploadScreen";
import ResultScreen from "./pages/ResultScreen";
import SettingsScreen from "./pages/SettingsScreen";
import NotFound from "./pages/NotFound";
import AdminLoginPage from "./pages/admin/AdminLoginPage";
import AdminUploadsPage from "./pages/admin/AdminUploadsPage";
import AdminUploadDetailPage from "./pages/admin/AdminUploadDetailPage";
import AdminNoticesPage from "./pages/admin/AdminNoticesPage";
import AdminVersionPage from "./pages/admin/AdminVersionPage";
import AdminRoute from "./components/admin/AdminRoute";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<PermissionScreen />} />
          <Route path="/capture" element={<CaptureScreen />} />
          <Route path="/review" element={<ReviewScreen />} />
          <Route path="/upload" element={<UploadScreen />} />
          <Route path="/result" element={<ResultScreen />} />
          <Route path="/settings" element={<SettingsScreen />} />
          <Route path="/admin/login" element={<AdminLoginPage />} />
          <Route element={<AdminRoute />}>
            <Route path="/admin" element={<Navigate to="/admin/uploads" replace />} />
            <Route path="/admin/uploads" element={<AdminUploadsPage />} />
            <Route path="/admin/uploads/:id" element={<AdminUploadDetailPage />} />
            <Route path="/admin/notices" element={<AdminNoticesPage />} />
            <Route path="/admin/version" element={<AdminVersionPage />} />
          </Route>
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
