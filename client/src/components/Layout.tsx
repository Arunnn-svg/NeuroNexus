import { ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { useProfile } from "@/hooks/use-profile";
import { LayoutDashboard, CheckSquare, Calendar, User, LogOut, BrainCircuit } from "lucide-react";
import { Button } from "@/components/ui/button";

export function Layout({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  const { user, logout } = useAuth();
  const { profile } = useProfile();

  // Apply visual preferences
  const fontClass = profile?.fontPreference === "dyslexia-friendly" ? "font-dyslexia" : "";
  const contrastClass = profile?.contrastLevel === "high" ? "contrast-high" : "";

  return (
    <div className={`min-h-screen bg-background text-foreground flex ${fontClass} ${contrastClass}`}>
      {/* Sidebar Navigation */}
      <aside className="w-64 border-r border-border bg-card hidden md:flex flex-col fixed h-full z-10">
        <div className="p-6">
          <Link href="/" className="flex items-center gap-2 mb-8">
            <div className="bg-primary/10 p-2 rounded-xl text-primary">
              <BrainCircuit size={32} strokeWidth={2.5} />
            </div>
            <span className="text-2xl font-display font-bold text-foreground tracking-tight">FocusFlow</span>
          </Link>

          <nav className="space-y-2">
            <NavLink href="/" icon={<LayoutDashboard size={20} />} label="Focus Mode" active={location === "/"} />
            <NavLink href="/tasks" icon={<CheckSquare size={20} />} label="Task Board" active={location === "/tasks"} />
            <NavLink href="/schedule" icon={<Calendar size={20} />} label="Schedule" active={location === "/schedule"} />
            <NavLink href="/profile" icon={<User size={20} />} label="My Profile" active={location === "/profile"} />
          </nav>
        </div>

        <div className="mt-auto p-6 border-t border-border">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold">
               {profile?.displayName?.[0] || user?.email?.[0] || "U"}
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-medium truncate">{profile?.displayName || "User"}</p>
              <p className="text-xs text-muted-foreground truncate">{user?.email}</p>
            </div>
          </div>
          <Button variant="outline" className="w-full justify-start gap-2" onClick={() => logout()}>
            <LogOut size={16} />
            Sign Out
          </Button>
        </div>
      </aside>

      {/* Mobile Header */}
      <div className="md:hidden fixed top-0 left-0 right-0 h-16 bg-background border-b border-border z-20 flex items-center justify-between px-4">
         <Link href="/" className="flex items-center gap-2">
            <BrainCircuit size={24} className="text-primary" />
            <span className="font-display font-bold text-lg">FocusFlow</span>
         </Link>
         <Button variant="ghost" size="icon">
           {/* Add mobile menu trigger here if needed */}
         </Button>
      </div>

      {/* Main Content */}
      <main className="flex-1 md:ml-64 pt-16 md:pt-0 min-h-screen overflow-x-hidden">
        <div className="max-w-6xl mx-auto p-4 md:p-8 lg:p-12 animate-in fade-in duration-500">
          {children}
        </div>
      </main>

      {/* Mobile Bottom Nav */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-card border-t border-border h-16 flex items-center justify-around z-20 px-2 pb-safe">
        <MobileNavLink href="/" icon={<LayoutDashboard size={24} />} active={location === "/"} />
        <MobileNavLink href="/tasks" icon={<CheckSquare size={24} />} active={location === "/tasks"} />
        <MobileNavLink href="/schedule" icon={<Calendar size={24} />} active={location === "/schedule"} />
        <MobileNavLink href="/profile" icon={<User size={24} />} active={location === "/profile"} />
      </nav>
    </div>
  );
}

function NavLink({ href, icon, label, active }: { href: string; icon: ReactNode; label: string; active: boolean }) {
  return (
    <Link href={href} className={`
      flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200
      ${active 
        ? "bg-primary text-primary-foreground shadow-md shadow-primary/25 font-semibold" 
        : "text-muted-foreground hover:bg-muted hover:text-foreground"
      }
    `}>
      {icon}
      <span>{label}</span>
    </Link>
  );
}

function MobileNavLink({ href, icon, active }: { href: string; icon: ReactNode; active: boolean }) {
  return (
    <Link href={href} className={`
      p-3 rounded-xl transition-colors
      ${active ? "text-primary bg-primary/10" : "text-muted-foreground"}
    `}>
      {icon}
    </Link>
  );
}
