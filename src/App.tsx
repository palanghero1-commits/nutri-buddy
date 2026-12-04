import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/hooks/useAuth";
import { NutriDataProvider } from "@/hooks/useNutriData";
import AdminRoute from "@/components/AdminRoute";
import UserRoute from "@/components/UserRoute";
import UserLayout from "@/components/UserLayout";
import HomePage from "@/pages/HomePage";
import AdminLogin from "@/pages/AdminLogin";
import UserLogin from "@/pages/UserLogin";
import UserRegister from "@/pages/UserRegister";
import UserPortal from "@/pages/UserPortal";
import UserProfile from "@/pages/UserProfile";
import UserChildProfile from "@/pages/UserChildProfile";
import UserMealsPage from "@/pages/UserMealsPage";
import UserGrowthPage from "@/pages/UserGrowthPage";
import Dashboard from "@/pages/Dashboard";
import ChildrenList from "@/pages/ChildrenList";
import MealTracker from "@/pages/MealTracker";
import GrowthMonitor from "@/pages/GrowthMonitor";
import AlertsPage from "@/pages/AlertsPage";
import ReportsPage from "@/pages/ReportsPage";
import VitaminsPage from "@/pages/VitaminsPage";
import BhwManagement from "@/pages/BhwManagement";
import GuardiansPage from "@/pages/GuardiansPage";
import BhwProfile from "@/pages/BhwProfile";
import StaffChildProfile from "@/pages/StaffChildProfile";
import NotFound from "@/pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <AuthProvider>
        <NutriDataProvider>
          <BrowserRouter>
            <Routes>
              {/* Public routes */}
              <Route path="/" element={<HomePage />} />
              <Route path="/admin/login" element={<AdminLogin />} />
              <Route path="/user/login" element={<UserLogin />} />
              <Route path="/user/register" element={<UserRegister />} />

              {/* Admin routes */}
              <Route path="/admin" element={<AdminRoute><Dashboard /></AdminRoute>} />
              <Route path="/admin/children" element={<AdminRoute><ChildrenList /></AdminRoute>} />
              <Route path="/admin/children/:childId" element={<AdminRoute><StaffChildProfile /></AdminRoute>} />
              <Route path="/admin/vitamins" element={<AdminRoute><VitaminsPage /></AdminRoute>} />
              <Route path="/admin/meals" element={<AdminRoute><Navigate to="/admin" replace /></AdminRoute>} />
              <Route path="/admin/growth" element={<AdminRoute><Navigate to="/admin" replace /></AdminRoute>} />
              <Route path="/admin/alerts" element={<AdminRoute><AlertsPage /></AdminRoute>} />
              <Route path="/admin/reports" element={<AdminRoute><ReportsPage /></AdminRoute>} />
              <Route path="/admin/bhws" element={<AdminRoute><BhwManagement /></AdminRoute>} />
              <Route path="/admin/guardians" element={<AdminRoute allowedRoles={["admin"]}><GuardiansPage /></AdminRoute>} />

              {/* BHW routes */}
              <Route path="/bhw" element={<AdminRoute allowedRoles={["bhw"]}><Dashboard /></AdminRoute>} />
              <Route path="/bhw/profile" element={<AdminRoute allowedRoles={["bhw"]}><BhwProfile /></AdminRoute>} />
              <Route path="/bhw/children" element={<AdminRoute allowedRoles={["bhw"]}><ChildrenList /></AdminRoute>} />
              <Route path="/bhw/children/:childId" element={<AdminRoute allowedRoles={["bhw"]}><StaffChildProfile /></AdminRoute>} />
              <Route path="/bhw/vitamins" element={<AdminRoute allowedRoles={["bhw"]}><VitaminsPage /></AdminRoute>} />
              <Route path="/bhw/meals" element={<AdminRoute allowedRoles={["bhw"]}><MealTracker /></AdminRoute>} />
              <Route path="/bhw/growth" element={<AdminRoute allowedRoles={["bhw"]}><GrowthMonitor /></AdminRoute>} />
              <Route path="/bhw/alerts" element={<AdminRoute allowedRoles={["bhw"]}><AlertsPage /></AdminRoute>} />
              <Route path="/bhw/reports" element={<AdminRoute allowedRoles={["bhw"]}><ReportsPage /></AdminRoute>} />
              <Route path="/bhw/guardians" element={<AdminRoute allowedRoles={["bhw"]}><GuardiansPage /></AdminRoute>} />

              <Route path="/user" element={<UserRoute><UserLayout><UserPortal /></UserLayout></UserRoute>} />
              <Route path="/user/profile" element={<UserRoute><UserLayout><UserProfile /></UserLayout></UserRoute>} />
              <Route path="/user/meals" element={<UserRoute><UserLayout><UserMealsPage /></UserLayout></UserRoute>} />
              <Route path="/user/growth" element={<UserRoute><UserLayout><UserGrowthPage /></UserLayout></UserRoute>} />
              <Route path="/user/children/:childId" element={<UserRoute><UserLayout><UserChildProfile /></UserLayout></UserRoute>} />

              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
        </NutriDataProvider>
      </AuthProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
