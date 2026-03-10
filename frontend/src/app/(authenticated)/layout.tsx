'use client';

import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import {
  LayoutDashboard,
  ListTodo,
  Plus,
  LogOut,
  Menu,
  X,
  Bell,
  Search,
  Settings,
  BarChart3,
  CalendarCheck,
  BookOpen,
  UserCheck,
  Users,
  MessageCircleQuestion,
  ChevronRight
} from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';

const MAIN_MENU = [
  { href: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { href: '/tasks', icon: ListTodo, label: 'All Tasks' },
  { href: '/tasks/create', icon: Plus, label: 'Create Task' },
];

// We will construct the MANAGEMENT_MENU dynamically below based on role.

function AppShell({ children }: { children: React.ReactNode }) {
  const { user, isLoading, isAuthenticated, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false);

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.replace('/login');
    }
  }, [isLoading, isAuthenticated, router]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="flex flex-col items-center gap-4">
          <div className="animate-spin rounded-full h-10 w-10 border-4 border-primary border-t-transparent" />
          <span className="text-sm font-medium text-secondary">Preparing Dashboard...</span>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) return null;

  const handleLogout = async () => {
    await logout();
    router.push('/login');
  };

  const navItemClass = (isActive: boolean) => cn(
    "group flex items-center rounded-2xl p-4 gap-3 transition-all duration-300",
    isActive ? "bg-muted shadow-sm" : "bg-white hover:bg-muted/50"
  );

  const iconClass = (isActive: boolean) => cn(
    "size-6 transition-all duration-300",
    isActive ? "text-foreground" : "text-secondary group-hover:text-foreground"
  );

  const labelClass = (isActive: boolean) => cn(
    "font-medium text-[15px] transition-all duration-300",
    isActive ? "font-bold text-foreground" : "text-secondary group-hover:text-foreground"
  );

  return (
    <div className="flex h-screen max-h-screen bg-muted overflow-hidden">
      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside 
        className={cn(
          "flex flex-col w-[280px] shrink-0 h-screen fixed inset-y-0 left-0 z-50 bg-white border-r border-border transition-transform duration-300 lg:translate-x-0 lg:static overflow-hidden",
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        {/* Sidebar Header */}
        <div className="flex items-center justify-between border-b border-border h-[90px] px-6 gap-3 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-11 h-9 bg-primary rounded-xl flex items-center justify-center shadow-lg shadow-primary/20">
              <ListTodo className="w-5 h-5 text-white" />
            </div>
            <h1 className="font-bold text-xl tracking-tight text-foreground">TaskManager</h1>
          </div>
          <button 
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden size-11 flex shrink-0 bg-white rounded-xl items-center justify-center border border-border hover:border-primary transition-all duration-300"
          >
            <X className="size-5 text-secondary" />
          </button>
        </div>

        {/* Navigation */}
        <div className="flex flex-col p-6 gap-8 overflow-y-auto flex-1 scrollbar-hide pb-32">
          {/* Main Menu */}
          <div className="flex flex-col gap-4">
            <h3 className="font-bold text-xs text-secondary uppercase tracking-widest px-4">Main Menu</h3>
            <div className="flex flex-col gap-1.5">
              {MAIN_MENU.map((item) => {
                const isActive = pathname === item.href;
                return (
                  <Link 
                    key={item.label}
                    href={item.href} 
                    onClick={() => setSidebarOpen(false)}
                    className={navItemClass(isActive)}
                  >
                    <item.icon className={iconClass(isActive)} />
                    <span className={labelClass(isActive)}>{item.label}</span>
                    {isActive && <ChevronRight className="ml-auto size-4 text-foreground/40" />}
                  </Link>
                );
              })}
            </div>
          </div>

          {/* Management */}
          <div className="flex flex-col gap-4">
            <h3 className="font-bold text-xs text-secondary uppercase tracking-widest px-4">Management</h3>
            <div className="flex flex-col gap-1.5">
              
              {/* Profile Link (All Roles) */}
              <Link 
                href="/profile"
                className={navItemClass(pathname === '/profile')}
                onClick={() => setSidebarOpen(false)}
              >
                <Settings className={iconClass(pathname === '/profile')} />
                <span className={labelClass(pathname === '/profile')}>My Profile</span>
              </Link>
              
              {/* People Link (Admin & Manager Only) */}
              {(user?.role === 'admin' || user?.role === 'manager') && (
                <Link 
                  href="/people"
                  className={navItemClass(pathname === '/people')}
                  onClick={() => setSidebarOpen(false)}
                >
                  <Users className={iconClass(pathname === '/people')} />
                  <span className={labelClass(pathname === '/people')}>People & Roles</span>
                </Link>
              )}
            </div>
          </div>
        </div>

        {/* Bottom Help Card */}
        <div className="absolute bottom-0 left-0 w-full bg-white border-t border-border p-6 mt-auto">
          <div className="flex items-center justify-between gap-3 bg-muted/40 p-4 rounded-2xl border border-border/50">
            <div className="min-w-0">
              <p className="font-bold text-foreground text-sm">Need help?</p>
              <button className="text-xs text-secondary hover:text-primary transition-all text-left">Contact support</button>
            </div>
            <div className="size-10 bg-primary/10 rounded-xl flex items-center justify-center flex-shrink-0">
              <MessageCircleQuestion className="size-5 text-primary" />
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col bg-white min-h-screen overflow-hidden overflow-x-hidden min-w-0">
        {/* Top Header Bar */}
        <header className="flex items-center justify-between w-full h-[90px] shrink-0 border-b border-border bg-white px-6 lg:px-10">
          <div className="flex items-center gap-6">
            <button 
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden size-11 flex items-center justify-center rounded-xl border border-border hover:border-primary transition-all"
            >
              <Menu className="size-6 text-foreground" />
            </button>
            
            {/* Search Bar - Desktop */}
            <div className="hidden lg:flex items-center gap-3 px-5 h-12 bg-muted rounded-full w-[320px] border border-transparent focus-within:border-primary/20 focus-within:bg-white transition-all">
              <Search className="size-5 text-secondary" />
              <input 
                type="text" 
                placeholder="Find anything..." 
                className="bg-transparent border-none outline-none text-sm font-medium w-full text-foreground placeholder:text-secondary/60"
              />
            </div>
          </div>

          {/* Right Actions */}
          <div className="flex items-center gap-4">
            <button className="size-11 flex items-center justify-center rounded-full border border-border hover:border-primary hover:bg-muted/50 transition-all relative">
              <Bell className="size-5 text-secondary" />
              <span className="absolute top-0 right-0 h-4 w-4 rounded-full bg-error text-white text-[10px] font-bold flex items-center justify-center border-2 border-white">3</span>
            </button>

            <div className="h-8 w-px bg-border mx-2" />

            {/* Profile Dropdown */}
            <div className="relative">
              <div 
                className="flex items-center gap-4 pl-2 group cursor-pointer"
                onClick={() => setIsProfileDropdownOpen(!isProfileDropdownOpen)}
              >
                <div className="text-right hidden sm:block">
                  <p className="font-bold text-foreground text-sm leading-none mb-1">{user?.name}</p>
                  <p className="text-secondary text-xs uppercase tracking-wider font-bold opacity-60">{user?.role}</p>
                </div>
                <div className="size-11 rounded-full bg-primary/10 border-2 border-white shadow-sm flex items-center justify-center overflow-hidden">
                   <span className="text-sm font-black text-primary">{user?.name?.charAt(0).toUpperCase()}</span>
                </div>
              </div>

              {/* Dropdown Menu */}
              {isProfileDropdownOpen && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setIsProfileDropdownOpen(false)} />
                  <div className="absolute right-0 top-[120%] w-48 bg-white border border-border rounded-2xl shadow-xl z-50 overflow-hidden py-2 animate-in fade-in slide-in-from-top-2">
                    <div className="px-4 py-3 border-b border-border mb-2 sm:hidden">
                      <p className="font-bold text-foreground text-sm truncate">{user?.name}</p>
                      <p className="text-secondary text-xs capitalize truncate">{user?.role}</p>
                    </div>
                    <button
                      onClick={() => {
                        setIsProfileDropdownOpen(false);
                        router.push('/profile');
                      }}
                      className="w-full text-left px-4 py-2.5 text-sm font-semibold text-foreground hover:bg-muted/50 transition-colors flex items-center gap-2"
                    >
                      <Settings className="w-4 h-4 text-secondary" />
                      Settings
                    </button>
                    <button
                      onClick={handleLogout}
                      className="w-full text-left px-4 py-2.5 text-sm font-semibold text-error hover:bg-error/5 transition-colors flex items-center gap-2 border-t border-border/50 mt-1"
                    >
                      <LogOut className="w-4 h-4" />
                      Log out
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </header>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto w-full">
          {children}
        </div>
      </main>
    </div>
  );
}

export default function AuthenticatedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <AppShell>{children}</AppShell>;
}
