import React from 'react';
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { useAtom } from 'jotai';
import { currentUserAtom } from '@/store/authStore';
import { 
  Building2, Calendar, LayoutDashboard, LogOut, FileText, 
  Users, Stethoscope, Pill, CreditCard, Settings, Menu, Bell
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { cn } from '@/lib/utils';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger, DropdownMenuGroup } from '@/components/ui/dropdown-menu';

export function DashboardLayout() {
  const [user, setUser] = useAtom(currentUserAtom);
  const navigate = useNavigate();
  const location = useLocation();

  if (!user) {
    navigate('/login');
    return null;
  }

  const handleLogout = () => {
    setUser(null);
    navigate('/');
  };

  const getLinks = () => {
    switch (user.role) {
      case 'patient':
        return [
          { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
          { name: 'Appointments', path: '/dashboard/appointments', icon: Calendar },
          { name: 'Medical Records', path: '/dashboard/records', icon: FileText },
          { name: 'Prescriptions', path: '/dashboard/prescriptions', icon: Pill },
          { name: 'Billing', path: '/dashboard/billing', icon: CreditCard },
        ];
      case 'doctor':
        return [
          { name: 'Overview', path: '/doctor', icon: LayoutDashboard },
          { name: 'Schedule', path: '/doctor/schedule', icon: Calendar },
          { name: 'Patients', path: '/doctor/patients', icon: Users },
        ];
      case 'receptionist':
        return [
          { name: 'Front Desk', path: '/reception', icon: LayoutDashboard },
          { name: 'Queue', path: '/reception/queue', icon: Users },
          { name: 'Appointments', path: '/reception/appointments', icon: Calendar },
        ];
      case 'admin':
        return [
          { name: 'Analytics', path: '/admin', icon: LayoutDashboard },
          { name: 'Doctors', path: '/admin/doctors', icon: Stethoscope },
          { name: 'Departments', path: '/admin/departments', icon: Building2 },
          { name: 'Users', path: '/admin/users', icon: Users },
          { name: 'Settings', path: '/admin/settings', icon: Settings },
        ];
      default:
        return [];
    }
  };

  const links = getLinks();

  const SidebarContent = () => (
    <div className="flex flex-col h-full sidebar-glass">
      <div className="h-20 flex items-center px-8 border-b border-border/40">
        <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center shadow-lg shadow-primary/20 mr-3">
          <div className="w-5 h-5 border-2 border-primary-foreground rounded-sm rotate-45 flex items-center justify-center">
            <div className="w-1 h-3 bg-primary-foreground"></div>
          </div>
        </div>
        <Link to="/" className="flex items-center gap-2 font-bold text-foreground text-xl tracking-tight">
          <span>MediSite</span>
        </Link>
      </div>
      <nav className="flex-1 py-6 px-4 space-y-2 overflow-y-auto">
        {links.map((link) => {
          const Icon = link.icon;
          const isActive = location.pathname === link.path;
          return (
            <Link
              key={link.path}
              to={link.path}
              className={cn(
                "flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 border",
                isActive 
                  ? "bg-primary/10 text-primary border-primary/20 shadow-sm backdrop-blur-md" 
                  : "text-muted-foreground hover:bg-muted/50 hover:text-foreground border-transparent"
              )}
            >
              <Icon className="h-5 w-5" />
              {link.name}
            </Link>
          );
        })}
      </nav>
      <div className="p-6 mt-auto">
        <div className="bg-foreground rounded-2xl p-4 shadow-xl">
          <p className="text-muted-foreground text-xs uppercase tracking-widest font-bold mb-2">Role Status</p>
          <p className="text-background font-medium mb-3 capitalize">{user.role}</p>
          <div className="w-full bg-slate-700 h-1 rounded-full overflow-hidden">
            <div className="bg-primary w-3/4 h-full"></div>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen w-full bg-background overflow-hidden relative font-sans text-slate-800">
      {/* Background Mesh Gradient Layers */}
      <div className="absolute inset-0 pointer-events-none z-0">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-teal-100/40 blur-[100px]"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-blue-100/40 blur-[100px]"></div>
      </div>

      {/* Desktop Sidebar */}
      <aside className="hidden md:flex w-64 flex-col fixed inset-y-0 z-50 bg-white/60 backdrop-blur-xl border-r border-white/40">
        <SidebarContent />
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col md:pl-64 h-full relative z-10">
        {/* Header */}
        <header className="h-20 flex items-center justify-between px-8 bg-transparent">
          <div className="flex items-center md:hidden bg-white/60 backdrop-blur-md rounded-xl p-1 border border-white/40 mr-4">
            <Sheet>
              <SheetTrigger render={<Button variant="ghost" size="icon" className="h-8 w-8" />}>
                <Menu className="h-4 w-4" />
                <span className="sr-only">Toggle menu</span>
              </SheetTrigger>
              <SheetContent side="left" className="p-0 w-64 bg-white/90 backdrop-blur-xl">
                <SidebarContent />
              </SheetContent>
            </Sheet>
          </div>

          <div className="hidden md:block">
            {/* Using a subtle greeting/title if needed */}
          </div>

          <div className="flex items-center gap-4 ml-auto">
            <Button variant="ghost" size="icon" className="text-muted-foreground bg-white/80 backdrop-blur-md border border-white rounded-full shadow-sm relative h-10 w-10 hover:bg-white transition-all">
              <Bell className="h-5 w-5" />
              <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
            </Button>
            
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <div className="h-10 w-10 bg-primary rounded-full border-2 border-white shadow-sm overflow-hidden cursor-pointer hover:opacity-90 transition-opacity flex items-center justify-center shrink-0 text-primary-foreground font-bold" />
                }
              >
                {user.name.split(' ').map(n => n[0]).join('')}
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-56 bg-white/90 backdrop-blur-xl border-white/40" align="end" forceMount>
                <DropdownMenuGroup>
                  <DropdownMenuLabel className="font-normal">
                    <div className="flex flex-col space-y-1">
                      <p className="text-sm font-medium leading-none">{user.name}</p>
                      <p className="text-xs leading-none text-muted-foreground">
                        {user.email}
                      </p>
                    </div>
                  </DropdownMenuLabel>
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleLogout} className="text-destructive font-medium cursor-pointer">
                  <LogOut className="mr-2 h-4 w-4" /> Log out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        {/* Page Content */}
        <div className="flex-1 overflow-y-auto p-8">
          <div className="mx-auto max-w-6xl h-full">
            <Outlet />
          </div>
        </div>
      </main>
    </div>
  );
}
