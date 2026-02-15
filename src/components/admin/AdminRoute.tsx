import { useEffect, useState } from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { Loader2 } from "lucide-react";

import { getCurrentAdminProfile, getCurrentSession } from "@/features/admin/adminService";

type GuardState = "checking" | "allowed" | "denied";

const AdminRoute = () => {
  const location = useLocation();
  const [guardState, setGuardState] = useState<GuardState>("checking");

  useEffect(() => {
    let mounted = true;

    const check = async () => {
      try {
        const session = await getCurrentSession();
        if (!session) {
          if (mounted) setGuardState("denied");
          return;
        }

        const profile = await getCurrentAdminProfile();
        if (mounted) {
          setGuardState(profile?.role === "admin" ? "allowed" : "denied");
        }
      } catch {
        if (mounted) setGuardState("denied");
      }
    };

    void check();
    return () => {
      mounted = false;
    };
  }, []);

  if (guardState === "checking") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-surface-alt">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
      </div>
    );
  }

  if (guardState === "denied") {
    return <Navigate to="/admin/login" replace state={{ from: location.pathname }} />;
  }

  return <Outlet />;
};

export default AdminRoute;
