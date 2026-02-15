import { ReactNode } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { Bell, FileText, LogOut, UploadCloud } from "lucide-react";

import { Button } from "@/components/ui/button";
import { signOutAdmin } from "@/features/admin/adminService";
import { cn } from "@/lib/utils";

const navItems = [
  { to: "/admin/uploads", label: "업로드", icon: UploadCloud },
  { to: "/admin/notices", label: "공지", icon: Bell },
  { to: "/admin/version", label: "버전정책", icon: FileText },
];

interface AdminLayoutProps {
  title: string;
  children: ReactNode;
}

const AdminLayout = ({ title, children }: AdminLayoutProps) => {
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await signOutAdmin();
    } finally {
      navigate("/admin/login", { replace: true });
    }
  };

  return (
    <div className="min-h-screen bg-surface-alt">
      <header className="border-b bg-background">
        <div className="mx-auto flex max-w-[1280px] items-center justify-between px-6 py-4">
          <Link to="/admin/uploads" className="text-h2 text-foreground">
            ID Admin
          </Link>
          <Button variant="outline" size="sm" onClick={handleLogout}>
            <LogOut className="mr-2 h-4 w-4" />
            로그아웃
          </Button>
        </div>
      </header>

      <div className="mx-auto grid max-w-[1280px] gap-6 px-6 py-6 md:grid-cols-[220px_1fr]">
        <aside className="rounded-md border bg-background p-3">
          <nav className="flex flex-col gap-1">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  cn(
                    "flex items-center gap-2 rounded-sm px-3 py-2 text-label text-muted-foreground hover:bg-surface-alt hover:text-foreground",
                    isActive && "bg-primary/10 text-primary",
                  )
                }
              >
                <item.icon className="h-4 w-4" />
                {item.label}
              </NavLink>
            ))}
          </nav>
        </aside>

        <main className="min-w-0">
          <div className="mb-4">
            <h1 className="text-h1 text-foreground">{title}</h1>
          </div>
          {children}
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
