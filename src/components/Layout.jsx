import { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Bug, LayoutDashboard, FileText, Settings, LogIn, LogOut, User, FolderOpen } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/useToast";
import { useAuth } from "@/hooks/useAuth";

const Layout = ({ children }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { user, isLoading, logout: authLogout } = useAuth();

  const handleLogout = () => {
    authLogout();
    toast({
      title: "Logged out",
      description: "You have been successfully logged out.",
    });
    navigate("/login");
  };

  const navigation = [
    { name: "Workspaces", href: "/workspaces", icon: FolderOpen },
    { name: "Issues", href: "/issues", icon: FileText },
    { name: "Settings", href: "/settings", icon: Settings },
  ];

  return (
    <div className="flex min-h-screen bg-background">
      <aside className="w-64 border-r border-border bg-sidebar flex flex-col">
        <div className="flex h-16 items-center gap-2 border-b border-sidebar-border px-6">
          <Bug className="h-6 w-6 text-primary" />
          <span className="text-lg font-semibold text-sidebar-foreground">QA-AI</span>
        </div>
        <nav className="space-y-1 p-4 flex-1">
          {navigation.map((item) => {
            const isActive = location.pathname === item.href;
            const Icon = item.icon;
            return (
              <Link
                key={item.name}
                to={item.href}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                  isActive
                    ? "bg-sidebar-accent text-sidebar-accent-foreground"
                    : "text-sidebar-foreground hover:bg-sidebar-accent/50 hover:text-sidebar-accent-foreground"
                )}
              >
                <Icon className="h-5 w-5" />
                {item.name}
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-sidebar-border flex flex-col gap-2">
          {!isLoading && user ? (
            <div className="space-y-2">
              <div className="text-sm text-sidebar-foreground font-medium break-words text-center">{user.email}</div>
              <Button variant="ghost" className="w-full" onClick={handleLogout}>
                <LogOut className="mr-2 h-4 w-4" />
                Logout
              </Button>
            </div>
          ) : (
            <Link to="/login">
              <Button variant="outline" className="w-full justify-start gap-2">
                <LogIn className="h-4 w-4" />
                Sign In
              </Button>
            </Link>
          )}
        </div>
      </aside>

      <main className="flex-1">
        <div className="h-full">{children}</div>
      </main>
    </div>
  );
};

export default Layout;
