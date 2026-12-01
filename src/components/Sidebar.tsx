import React, { useLayoutEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';
import {
  LayoutDashboard,
  Timer,
  BookOpen,
  Calendar,
  FolderKanban,
  BarChart3,
  Target,
  Settings,
  ChevronLeft,
  ChevronRight,
  X,
} from 'lucide-react';

interface SidebarProps {
  isCollapsed: boolean;
  setIsCollapsed: (val: boolean) => void;
  isMobileOpen: boolean;
  setIsMobileOpen: (val: boolean) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  isCollapsed,
  setIsCollapsed,
  isMobileOpen,
  setIsMobileOpen,
}) => {
  const {
    activeTab,
    setActiveTab,
    isTimerRunning,
  } = useApp();

  const closeButtonRef = useRef<HTMLButtonElement>(null);
  useLayoutEffect(() => {
    const closeButton = closeButtonRef.current;
    if (!isMobileOpen || !closeButton) return;
    const opener = document.activeElement;
    const focusFrame = requestAnimationFrame(() => closeButton.focus({ preventScroll: true }));
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || !closeButton.getClientRects().length) return;
      if (event.key === 'Escape') {
        event.preventDefault();
        setIsMobileOpen(false);
      }
      if (event.key === 'Tab') {
        const lastItem = closeButton.closest('aside')?.querySelector<HTMLButtonElement>('nav button:last-child');
        const boundary = event.shiftKey ? closeButton : lastItem;
        if (document.activeElement !== boundary) return;
        event.preventDefault();
        (event.shiftKey ? lastItem : closeButton)?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      cancelAnimationFrame(focusFrame);
      window.removeEventListener('keydown', handleKeyDown);
      if (opener instanceof HTMLElement) opener.focus();
    };
  }, [isMobileOpen, setIsMobileOpen]);

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'timer', label: 'Cronômetro', icon: Timer, hasLiveBadge: isTimerRunning },
    { id: 'studies', label: 'Meus Estudos', icon: BookOpen },
    { id: 'calendar', label: 'Calendário', icon: Calendar },
    { id: 'subjects', label: 'Matérias', icon: FolderKanban },
    { id: 'stats', label: 'Estatísticas', icon: BarChart3 },
    { id: 'goals', label: 'Metas', icon: Target },
    { id: 'settings', label: 'Configurações', icon: Settings },
  ];

  const handleSelect = (id: string) => {
    setActiveTab(id);
    setIsMobileOpen(false);
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {isMobileOpen && (
        <div
          className="fixed inset-0 bg-black/75 backdrop-blur-sm z-40 md:hidden transition-opacity"
          onClick={() => setIsMobileOpen(false)}
        />
      )}

      {/* Main Sidebar Container */}
      <aside
        id="app-sidebar"
        className={`fixed md:sticky top-0 left-0 z-40 h-dvh overflow-y-auto border-r border-[#383838] bg-[#1b1b1b] flex-col justify-between ${
          isMobileOpen ? 'flex w-64' : 'hidden md:flex'
        } ${isCollapsed ? 'md:w-20' : 'md:w-64'}`}
      >
        {/* Header / Logo APREVO */}
        <div>
          <div className="h-16 flex items-center justify-between px-4 border-b border-[#383838]">
            <div
              onClick={() => handleSelect('dashboard')}
              className="flex items-center gap-3 cursor-pointer select-none group"
            >
              {/* APREVO Stylized Logo Mark */}
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-brand-700 via-brand-600 to-violet-400 flex items-center justify-center text-white shadow-glow-sm group-hover:shadow-glow transition-all">
                <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none">
                  <path d="M4 20L12 4L15 4L20 20H16.5L14.8 15H9.2L7.5 20H4Z" fill="white" />
                  <path d="M10.2 12H13.8L12 6.8L10.2 12Z" fill="#242424" />
                </svg>
              </div>

              {(!isCollapsed || isMobileOpen) && (
                <div>
                  <h1 className="font-extrabold text-base tracking-tight text-white flex items-center gap-1.5">
                    APREVO
                    <span className="text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.2 rounded-full bg-brand-500/15 text-brand-300 border border-brand-500/25">
                      v2.0
                    </span>
                  </h1>
                  <p className="text-[10px] text-slate-400 tracking-tight">Evolução & Foco</p>
                </div>
              )}
            </div>

            {/* Mobile close button */}
            <button
              ref={closeButtonRef}
              onClick={() => setIsMobileOpen(false)}
              aria-label="Fechar menu"
              className="grid h-11 w-11 shrink-0 place-items-center rounded-lg text-slate-400 hover:text-white md:hidden"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Navigation Links */}
          <nav className="p-3 space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;

              return (
                <button
                  key={item.id}
                  onClick={() => handleSelect(item.id)}
                  title={isCollapsed ? item.label : undefined}
                  aria-label={item.label}
                  aria-current={isActive ? 'page' : undefined}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl font-medium text-xs sm:text-sm transition-all duration-150 relative ${
                    isActive
                      ? 'bg-brand-600/15 text-brand-300 border border-brand-500/30 shadow-sm'
                      : 'text-slate-400 hover:text-slate-100 hover:bg-[#2c2c2c] border border-transparent'
                  } ${isCollapsed && !isMobileOpen ? 'justify-center px-0' : ''}`}
                >
                  <div className="relative">
                    <Icon className={`w-4 h-4 sm:w-5 sm:h-5 ${isActive ? 'text-brand-400' : 'text-slate-400'}`} />
                    {item.hasLiveBadge && (
                      <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-brand-500 rounded-full motion-safe:animate-ping" />
                    )}
                    {item.hasLiveBadge && (
                      <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-brand-500 rounded-full" />
                    )}
                  </div>

                  {(!isCollapsed || isMobileOpen) && (
                    <span className="flex-1 text-left tracking-tight truncate">{item.label}</span>
                  )}

                  {(!isCollapsed || isMobileOpen) && item.hasLiveBadge && (
                    <span className="text-[9px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded-full bg-brand-500/20 text-brand-300 border border-brand-500/30 flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 motion-safe:animate-pulse" />
                      Ativo
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Footer Area: Desktop collapse toggle */}
        <div className="p-3 border-t border-[#383838] space-y-2">
          {/* Desktop collapse toggle */}
          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            aria-label={isCollapsed ? 'Expandir menu lateral' : 'Recolher menu lateral'}
            className="hidden md:flex w-full items-center justify-center gap-2 p-2 rounded-xl text-slate-400 hover:text-white hover:bg-[#2c2c2c] transition-colors text-xs font-medium"
          >
            {isCollapsed ? (
              <ChevronRight className="w-4 h-4" />
            ) : (
              <>
                <ChevronLeft className="w-4 h-4" />
                <span>Recolher menu</span>
              </>
            )}
          </button>
        </div>
      </aside>
    </>
  );
};
