import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { UserProfile } from '../api/client';
import { ThemeToggle } from './ThemeToggle';
import { UserAvatar } from './UserAvatar';
import { CuraLinkLogo } from './CuraLinkLogo';
import {
  Button,
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  Sheet,
  SheetContent,
} from './ui';
import {
  Search,
  Home,
  ShieldCheck,
  User,
  LogOut,
  Calendar,
  Layers,
  ChevronDown,
  HelpCircle,
  Info,
  Menu,
  Mail,
  HeartPulse,
  ArrowRight,
} from 'lucide-react';

interface NavbarProps {
  currentUser: UserProfile | null;
  onLogout?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ currentUser, onLogout }) => {
  const location = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const isActive = (path: string) => location.pathname === path;

  // Determine role-based workspace fast-travel target
  const getWorkspaceLink = () => {
    if (!currentUser) return null;
    if (currentUser.role === 'SUPER_ADMIN') {
      return { to: '/admin/dashboard', label: 'Super Admin Console' };
    }
    if (currentUser.role === 'ADMIN') {
      return { to: '/admin/dashboard', label: 'Admin Console' };
    }
    if (currentUser.role === 'DOCTOR') {
      return { to: '/doctor/dashboard', label: 'Doctor Workspace' };
    }
    return { to: '/portal/dashboard', label: 'My Care Portal' };
  };

  const getHomeTarget = () => {
    if (!currentUser) return '/';
    if (currentUser.role === 'DOCTOR') return '/doctor/dashboard';
    if (currentUser.role === 'ADMIN' || currentUser.role === 'SUPER_ADMIN') return '/admin/dashboard';
    return '/';
  };

  const homeTarget = getHomeTarget();
  const workspace = getWorkspaceLink();

  const handleMobileNavClick = () => {
    setIsMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-50 w-full bg-surface/90 backdrop-blur-md border-b border-surface-container-highest transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-2 sm:gap-4">
        {/* Left: Mobile Hamburger Button + Brand / Logo */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Mobile Drawer Trigger (md:hidden) */}
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setIsMobileMenuOpen(true)}
            className="md:hidden h-9 w-9 text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high rounded-xl p-0 shrink-0"
            aria-label="Open mobile navigation menu"
          >
            <Menu className="w-5 h-5" />
          </Button>

          {/* Brand Logo */}
          <Link to={homeTarget} className="flex items-center gap-2.5 group shrink-0" aria-label="CuraLink Home">
            <CuraLinkLogo size={32} />
          </Link>
        </div>

        {/* Center: Public Consumer Navigation Links (Desktop) */}
        <nav className="hidden md:flex items-center gap-1 bg-surface-container-high/60 dark:bg-surface-container/60 p-1 rounded-xl border border-surface-container-highest text-xs font-medium">
          <Link
            to={homeTarget}
            className={`px-3.5 py-1.5 rounded-lg transition-all flex items-center gap-1.5 ${
              isActive(homeTarget)
                ? 'bg-surface-container-high text-primary font-bold shadow-sm'
                : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high/60'
            }`}
          >
            <Home className="w-3.5 h-3.5" />
            {currentUser?.role === 'DOCTOR'
              ? 'My Workspace'
              : currentUser?.role === 'SUPER_ADMIN'
              ? 'Super Admin Console'
              : currentUser?.role === 'ADMIN'
              ? 'Admin Console'
              : 'Home'}
          </Link>

          <Link
            to="/doctors"
            className={`px-3.5 py-1.5 rounded-lg transition-all flex items-center gap-1.5 ${
              isActive('/doctors')
                ? 'bg-surface-container-high text-primary font-bold shadow-sm'
                : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high/60'
            }`}
          >
            <Search className="w-3.5 h-3.5" />
            Find Doctors
          </Link>

          <Link
            to="/specialties"
            className={`px-3.5 py-1.5 rounded-lg transition-all flex items-center gap-1.5 ${
              isActive('/specialties')
                ? 'bg-surface-container-high text-primary font-bold shadow-sm'
                : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high/60'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            Specialties
          </Link>

          <Link
            to="/how-it-works"
            className={`px-3.5 py-1.5 rounded-lg transition-all flex items-center gap-1.5 ${
              isActive('/how-it-works')
                ? 'bg-surface-container-high text-primary font-bold shadow-sm'
                : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high/60'
            }`}
          >
            <HelpCircle className="w-3.5 h-3.5" />
            How It Works
          </Link>

          <Link
            to="/about"
            className={`px-3.5 py-1.5 rounded-lg transition-all flex items-center gap-1.5 ${
              isActive('/about')
                ? 'bg-surface-container-high text-primary font-bold shadow-sm'
                : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high/60'
            }`}
          >
            <Info className="w-3.5 h-3.5" />
            About
          </Link>
        </nav>

        {/* Right Action Cluster */}
        <div className="flex items-center gap-1.5 sm:gap-2.5">
          <ThemeToggle />

          {currentUser ? (
            <div className="flex items-center gap-1.5 sm:gap-3">
              {/* Authenticated Workspace Launcher */}
              {workspace && (
                <Link
                  to={workspace.to}
                  className="hidden md:inline-flex px-3 py-1.5 rounded-xl bg-primary/15 hover:bg-primary/25 border border-primary/30 text-primary text-xs font-semibold items-center gap-1.5 transition-all shadow-sm"
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>{workspace.label}</span>
                </Link>
              )}

              {/* Radix Profile & Account Dropdown */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button
                    type="button"
                    className="flex items-center gap-1.5 sm:gap-2 p-1 pl-1.5 pr-2 rounded-xl border border-surface-container-highest hover:bg-surface-container-high transition-colors cursor-pointer outline-none focus:ring-2 focus:ring-primary/20"
                    aria-label="User account menu"
                  >
                    <UserAvatar
                      userId={currentUser.id}
                      avatarKey={currentUser.avatarUrl}
                      name={currentUser.patient?.name || currentUser.professional?.name || currentUser.email}
                      className="w-7 h-7 rounded-lg border border-primary/30 bg-primary/10 text-primary font-bold text-xs"
                    />
                    <span className="hidden sm:inline text-xs font-semibold text-on-surface truncate max-w-[100px]">
                      {currentUser.patient?.name || currentUser.professional?.name || currentUser.email.split('@')[0]}
                    </span>
                    <ChevronDown className="w-3 h-3 text-on-surface-variant" />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56 p-2 space-y-1">
                  <div className="px-2 py-1.5">
                    <p className="text-xs font-bold text-on-surface truncate">
                      {currentUser.patient?.name || currentUser.professional?.name || currentUser.email.split('@')[0]}
                    </p>
                    <p className="text-[10px] text-on-surface-variant truncate font-mono mt-0.5">
                      {currentUser.email}
                    </p>
                    <div className="mt-1.5">
                      <span className="text-[9px] font-mono uppercase tracking-wider px-1.5 py-0.5 rounded bg-primary/10 text-primary border border-primary/20">
                        {currentUser.role}
                      </span>
                    </div>
                  </div>
                  <DropdownMenuSeparator />
                  {workspace && (
                    <DropdownMenuItem asChild>
                      <Link to={workspace.to} className="flex items-center gap-2 text-xs">
                        <ShieldCheck className="w-3.5 h-3.5 text-primary" />
                        <span>{workspace.label}</span>
                      </Link>
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuItem asChild>
                    <Link
                      to={
                        currentUser.role === 'DOCTOR'
                          ? '/doctor/appointments'
                          : currentUser.role === 'ADMIN' || currentUser.role === 'SUPER_ADMIN'
                          ? '/admin/dashboard'
                          : '/portal/appointments'
                      }
                      className="flex items-center gap-2 text-xs"
                    >
                      <Calendar className="w-3.5 h-3.5 text-on-surface-variant" />
                      <span>My Consultations</span>
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link
                      to={
                        currentUser.role === 'DOCTOR'
                          ? '/doctor/profile'
                          : currentUser.role === 'ADMIN' || currentUser.role === 'SUPER_ADMIN'
                          ? '/admin/dashboard'
                          : '/portal/profile'
                      }
                      className="flex items-center gap-2 text-xs"
                    >
                      <User className="w-3.5 h-3.5 text-on-surface-variant" />
                      <span>Account Settings</span>
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={onLogout}
                    className="text-error hover:bg-error/10 focus:bg-error/10 focus:text-error cursor-pointer flex items-center gap-2 text-xs"
                  >
                    <LogOut className="w-3.5 h-3.5 text-error" />
                    <span>Sign Out</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          ) : (
            <div className="flex items-center gap-1.5 sm:gap-2">
              <Link
                to="/login"
                className="px-2.5 sm:px-3.5 py-1.5 rounded-xl text-xs font-semibold text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high/60 transition-all flex items-center gap-1"
              >
                <User className="w-3.5 h-3.5" />
                <span>Sign In</span>
              </Link>

              <Link
                to="/register"
                className="hidden sm:inline-flex px-3 py-1.5 rounded-xl text-xs font-semibold text-primary hover:bg-primary/10 border border-primary/20 transition-all"
              >
                Register
              </Link>

              <Link
                to="/doctors"
                className="px-3 sm:px-4 py-1.5 rounded-xl text-xs font-semibold bg-primary hover:bg-primary-fixed text-on-primary transition-all shadow-xs flex items-center gap-1.5 cursor-pointer"
              >
                <Calendar className="w-3.5 h-3.5 shrink-0" />
                <span>Book<span className="hidden xs:inline"> Doctor</span></span>
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* Mobile Sheet Navigation Drawer */}
      <Sheet open={isMobileMenuOpen} onOpenChange={setIsMobileMenuOpen}>
        <SheetContent side="left" className="w-[85vw] max-w-sm p-0 flex flex-col justify-between bg-surface border-r border-surface-container-highest text-on-surface">
          <div className="flex flex-col h-full overflow-y-auto no-scrollbar">
            {/* Drawer Header with Brand Logo */}
            <div className="p-4 border-b border-surface-container-highest flex items-center justify-between min-h-[64px]">
              <Link to={homeTarget} onClick={handleMobileNavClick} className="flex items-center gap-2.5" aria-label="CuraLink Home">
                <CuraLinkLogo size={30} />
              </Link>
            </div>

            {/* Authenticated User Preview or Guest Gateway Banner */}
            {currentUser ? (
              <div className="p-3 mx-3 my-3 rounded-2xl bg-surface-container border border-surface-container-highest flex flex-col gap-2">
                <div className="flex items-center gap-2.5">
                  <UserAvatar
                    userId={currentUser.id}
                    avatarKey={currentUser.avatarUrl}
                    name={currentUser.patient?.name || currentUser.professional?.name || currentUser.email}
                    className="h-9 w-9 border border-primary/30 bg-primary/10 text-primary shrink-0"
                    fallbackClassName="font-headline font-bold text-xs text-primary"
                  />
                  <div className="flex flex-col min-w-0 flex-1">
                    <span className="text-xs font-bold text-on-surface truncate">
                      {currentUser.patient?.name || currentUser.professional?.name || currentUser.email.split('@')[0]}
                    </span>
                    <span className="text-[10px] font-mono text-outline truncate">
                      {currentUser.email}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-1 border-t border-surface-container-highest/60">
                  <span className="text-[9px] font-mono uppercase tracking-wider px-1.5 py-0.5 rounded bg-primary/10 text-primary border border-primary/20 font-bold">
                    {currentUser.role}
                  </span>
                  {workspace && (
                    <Link
                      to={workspace.to}
                      onClick={handleMobileNavClick}
                      className="text-[11px] font-semibold text-primary hover:underline flex items-center gap-1"
                    >
                      <ShieldCheck className="w-3.5 h-3.5" />
                      <span>{workspace.label}</span>
                    </Link>
                  )}
                </div>
              </div>
            ) : (
              <div className="p-3 mx-3 my-3 rounded-2xl bg-primary/5 border border-primary/15 flex flex-col gap-2.5">
                <div className="flex items-center gap-2 text-primary font-bold text-xs">
                  <HeartPulse className="w-4 h-4" />
                  <span>Welcome to CuraLink</span>
                </div>
                <p className="text-[11px] text-on-surface-variant leading-relaxed">
                  Sign in to access your appointments, medical records, and telemedicine consultations.
                </p>
                <div className="grid grid-cols-2 gap-2 pt-1">
                  <Link
                    to="/login"
                    onClick={handleMobileNavClick}
                    className="py-2 px-3 rounded-xl bg-surface border border-surface-container-highest text-xs font-semibold text-center text-on-surface hover:bg-surface-container transition-colors"
                  >
                    Sign In
                  </Link>
                  <Link
                    to="/register"
                    onClick={handleMobileNavClick}
                    className="py-2 px-3 rounded-xl bg-primary text-on-primary text-xs font-semibold text-center hover:bg-primary/90 transition-colors shadow-xs"
                  >
                    Register
                  </Link>
                </div>
              </div>
            )}

            {/* Mobile Navigation Links */}
            <div className="px-3 py-2 flex flex-col gap-1">
              <span className="px-3 py-1 text-[10px] font-bold text-outline uppercase tracking-wider">
                Explore Healthcare
              </span>

              <Link
                to={homeTarget}
                onClick={handleMobileNavClick}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-medium transition-all ${
                  isActive(homeTarget)
                    ? 'bg-primary/15 text-primary font-bold border border-primary/25'
                    : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
                }`}
              >
                <Home className="w-4 h-4 shrink-0" />
                <span>Home</span>
              </Link>

              <Link
                to="/doctors"
                onClick={handleMobileNavClick}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-medium transition-all ${
                  isActive('/doctors')
                    ? 'bg-primary/15 text-primary font-bold border border-primary/25'
                    : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
                }`}
              >
                <Search className="w-4 h-4 shrink-0" />
                <span>Find Board-Certified Doctors</span>
              </Link>

              <Link
                to="/specialties"
                onClick={handleMobileNavClick}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-medium transition-all ${
                  isActive('/specialties')
                    ? 'bg-primary/15 text-primary font-bold border border-primary/25'
                    : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
                }`}
              >
                <Layers className="w-4 h-4 shrink-0" />
                <span>Medical Specialties</span>
              </Link>

              <Link
                to="/how-it-works"
                onClick={handleMobileNavClick}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-medium transition-all ${
                  isActive('/how-it-works')
                    ? 'bg-primary/15 text-primary font-bold border border-primary/25'
                    : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
                }`}
              >
                <HelpCircle className="w-4 h-4 shrink-0" />
                <span>How Booking Works</span>
              </Link>

              <Link
                to="/about"
                onClick={handleMobileNavClick}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-medium transition-all ${
                  isActive('/about')
                    ? 'bg-primary/15 text-primary font-bold border border-primary/25'
                    : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
                }`}
              >
                <Info className="w-4 h-4 shrink-0" />
                <span>About CuraLink</span>
              </Link>

              <Link
                to="/contact"
                onClick={handleMobileNavClick}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-medium transition-all ${
                  isActive('/contact')
                    ? 'bg-primary/15 text-primary font-bold border border-primary/25'
                    : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
                }`}
              >
                <Mail className="w-4 h-4 shrink-0" />
                <span>Contact &amp; Support Desk</span>
              </Link>

              {/* Practitioner Link */}
              <div className="pt-2 mt-2 border-t border-surface-container-highest/60">
                <span className="px-3 py-1 text-[10px] font-bold text-outline uppercase tracking-wider block">
                  For Medical Professionals
                </span>
                <Link
                  to="/join-as-doctor"
                  onClick={handleMobileNavClick}
                  className={`flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-medium transition-all ${
                    isActive('/join-as-doctor')
                      ? 'bg-secondary/15 text-secondary font-bold border border-secondary/25'
                      : 'text-secondary hover:bg-secondary/10'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <ShieldCheck className="w-4 h-4 shrink-0 text-secondary" />
                    <span>Join as Verified Doctor</span>
                  </span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              {/* Authenticated Fast Travel Section */}
              {currentUser && (
                <div className="pt-2 mt-2 border-t border-surface-container-highest/60">
                  <span className="px-3 py-1 text-[10px] font-bold text-outline uppercase tracking-wider block">
                    My Account &amp; Consultations
                  </span>
                  <Link
                    to={
                      currentUser.role === 'DOCTOR'
                        ? '/doctor/appointments'
                        : currentUser.role === 'ADMIN' || currentUser.role === 'SUPER_ADMIN'
                        ? '/admin/dashboard'
                        : '/portal/appointments'
                    }
                    onClick={handleMobileNavClick}
                    className="flex items-center gap-3 px-3 py-2 rounded-xl text-xs text-on-surface-variant hover:text-on-surface hover:bg-surface-container"
                  >
                    <Calendar className="w-4 h-4 text-primary shrink-0" />
                    <span>My Consultations</span>
                  </Link>
                  <Link
                    to={
                      currentUser.role === 'DOCTOR'
                        ? '/doctor/profile'
                        : currentUser.role === 'ADMIN' || currentUser.role === 'SUPER_ADMIN'
                        ? '/admin/dashboard'
                        : '/portal/profile'
                    }
                    onClick={handleMobileNavClick}
                    className="flex items-center gap-3 px-3 py-2 rounded-xl text-xs text-on-surface-variant hover:text-on-surface hover:bg-surface-container"
                  >
                    <User className="w-4 h-4 text-on-surface-variant shrink-0" />
                    <span>Profile &amp; Settings</span>
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      handleMobileNavClick();
                      onLogout?.();
                    }}
                    className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs text-error hover:bg-error/10 cursor-pointer mt-1"
                  >
                    <LogOut className="w-4 h-4 text-error shrink-0" />
                    <span>Sign Out</span>
                  </button>
                </div>
              )}
            </div>

            {/* Emergency Notice & Footer */}
            <div className="p-4 mt-auto border-t border-surface-container-highest/60 bg-surface-container-lowest/60 text-[11px] text-outline flex flex-col gap-1.5">
              <span className="text-error font-semibold flex items-center gap-1.5">
                <HeartPulse className="w-3.5 h-3.5 text-error shrink-0" />
                Emergency Services: Dial 1122 / 911
              </span>
              <p className="text-[10px] text-on-surface-variant leading-relaxed">
                © 2026 CuraLink Healthcare Systems. HIPAA &amp; PMDC Compliant.
              </p>
            </div>
          </div>
        </SheetContent>
      </Sheet>
    </header>
  );
};

export default Navbar;
