import { useState, useRef, useEffect } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { useAuth } from '@/lib/supabase/hooks/useAuth';
import { useTheme } from '@/context/ThemeContext';
import { NAV_ITEMS, ROLE_LABELS, getHomePath } from '@/utils/constants';
import { getInitials } from '@/utils/formatters';
import {
  LayoutDashboard,
  Users,
  Pill,
  MessageCircle,
  ClipboardCheck,
  Settings,
  LogOut,
  HeartPulse,
  Sun,
  Moon,
} from 'lucide-react';

const ICON_MAP = {
  LayoutDashboard,
  Users,
  Pill,
  MessageCircle,
  ClipboardCheck,
  Settings,
};

export default function CapsuleNav() {
  const { profile, signOut } = useAuth();
  const { resolvedTheme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    function handleClick(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const handleSignOut = async () => {
    setDropdownOpen(false);
    await signOut();
    navigate('/login');
  };

  return (
    <nav className="fixed top-4 left-1/2 z-50 flex w-max max-w-[calc(100vw-2rem)] -translate-x-1/2 items-center gap-1 rounded-full border border-border bg-surface/80 px-1.5 py-1 shadow-lg shadow-black/5 backdrop-blur-md print:hidden">
      {/* Compact Brand */}
      <NavLink
        to={getHomePath(profile?.role)}
        className="flex shrink-0 items-center gap-1.5 rounded-full py-1 pl-1.5 pr-2"
      >
        <div className="flex h-7 w-7 items-center justify-center rounded-full bg-sage-500">
          <HeartPulse className="h-4 w-4 text-white" />
        </div>
        <span className="hidden font-serif text-sm font-semibold text-sage-800 md:inline">
          SehatIn
        </span>
      </NavLink>

      {/* Menu Items with Magic Motion Pill */}
      <div className="flex items-center gap-0.5 overflow-x-auto">
        {NAV_ITEMS.filter(
          (item) => !profile?.role || item.roles.includes(profile.role)
        ).map((item) => {
          const Icon = ICON_MAP[item.icon];
          return (
            <NavLink
              key={item.path}
              to={item.path}
              title={item.label}
              className={({ isActive }) =>
                `relative flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1.5 text-xs font-medium transition-colors duration-150 ${
                  isActive
                    ? 'text-white'
                    : 'text-neutral-600 hover:bg-sage-50 hover:text-sage-700'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <motion.span
                      layoutId="nav-active-pill"
                      transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                      className="absolute inset-0 rounded-full bg-sage-500 shadow-sm"
                    />
                  )}
                  <span className="relative z-10 flex items-center gap-1.5">
                    {Icon && <Icon className="h-4 w-4 shrink-0" />}
                    <span className={isActive ? 'inline whitespace-nowrap' : 'hidden whitespace-nowrap xl:inline'}>
                      {item.label}
                    </span>
                  </span>
                </>
              )}
            </NavLink>
          );
        })}
      </div>

      {/* Theme Toggle */}
      <button
        type="button"
        onClick={toggleTheme}
        aria-label={resolvedTheme === 'dark' ? 'Aktifkan mode terang' : 'Aktifkan mode gelap'}
        title={resolvedTheme === 'dark' ? 'Mode Terang' : 'Mode Gelap'}
        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-neutral-600 transition-colors hover:bg-sage-50 hover:text-sage-700"
      >
        {resolvedTheme === 'dark' ? (
          <Sun className="h-4 w-4" />
        ) : (
          <Moon className="h-4 w-4" />
        )}
      </button>

      {/* Compact Profile Avatar + Dropdown */}
      <div className="relative shrink-0 pr-0.5" ref={dropdownRef}>
        <button
          type="button"
          onClick={() => setDropdownOpen((prev) => !prev)}
          aria-label="Menu profil"
          title={profile?.full_name ?? 'Profil Pengguna'}
          className="flex items-center justify-center rounded-full p-0.5 transition-transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-sage-500/40"
        >
          {profile?.avatar_url ? (
            <img
              src={profile.avatar_url}
              alt={profile.full_name}
              className="h-7 w-7 rounded-full object-cover"
            />
          ) : (
            <div className="flex h-7 w-7 items-center justify-center rounded-full bg-sage-100 text-xs font-semibold text-sage-700">
              {getInitials(profile?.full_name)}
            </div>
          )}
        </button>

        <AnimatePresence>
          {dropdownOpen && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: -4 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: -4 }}
              transition={{ duration: 0.16 }}
              style={{ transformOrigin: 'top right' }}
              className="absolute right-0 top-full mt-2 w-52 rounded-xl border border-border bg-surface py-1.5 shadow-lg"
            >
              <div className="border-b border-border px-3.5 py-2">
                <p className="truncate text-xs font-semibold text-neutral-900">
                  {profile?.full_name ?? 'Pengguna'}
                </p>
                <p className="text-[11px] text-neutral-500">
                  {ROLE_LABELS[profile?.role] ?? 'Memuat...'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setDropdownOpen(false);
                  navigate('/settings');
                }}
                className="flex w-full items-center gap-2 px-3.5 py-2 text-left text-xs font-medium text-neutral-700 hover:bg-sage-50"
              >
                <Settings className="h-4 w-4" />
                Settings
              </button>
              <div className="mx-2 my-1 border-t border-border" />
              <button
                type="button"
                onClick={handleSignOut}
                className="flex w-full items-center gap-2 px-3.5 py-2 text-left text-xs font-medium text-red-600 hover:bg-red-50"
              >
                <LogOut className="h-4 w-4" />
                Keluar
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </nav>
  );
}
