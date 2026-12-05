import * as React from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  Activity,
  BarChart3,
  Bell,
  Bot,
  Building2,
  ChevronRight,
  FileText,
  FolderKanban,
  GitBranch,
  HelpCircle,
  LayoutDashboard,
  Menu,
  Network,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Settings,
  Shield,
  Sparkles,
  X,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Modal } from '@/components/ui/modal';
import { CitationDrawer } from '@/components/knowledge/CitationDrawer';
import { useEcho } from '@/context/EchoContext';
import { ROLE_MATRICES } from '@/lib/permissions';
import { echoService, type SearchResultItem } from '@/services/echoService';
import { cn, formatRelativeTime } from '@/lib/utils';
import type { RoleId } from '@/types/echo';

const ROUTE_TITLES: Record<string, string> = {
  '/employee/dashboard': 'Employee — My Workspace',
  '/manager/dashboard': 'Project Manager — Project Overview',
  '/executive/dashboard': 'Executive — Organisational Intelligence',
  '/knowledge-graph': 'Knowledge Map (3D & 2D)',
  '/assistant': 'AI Organisational Assistant',
  '/projects': 'Projects',
  '/documents': 'Documents & Knowledge Decay',
  '/decisions': 'Decision DNA',
  '/incidents': 'Incidents & Memory Replay',
  '/alerts': 'Alert Centre & Foresight',
  '/analytics': 'Analytics & Power BI',
  '/settings': 'Settings, RBAC & AI Governance',
};

export function AppShell({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  const navigate = useNavigate();
  const {
    organisations,
    activeOrgId,
    setActiveOrgId,
    activeOrg,
    activeRole,
    setActiveRole,
    currentUser,
    roleMatrix,
    documents,
    decisions,
    incidents,
    alerts,
  } = useEcho();

  const [sidebarCollapsed, setSidebarCollapsed] = React.useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);
  const [searchQuery, setSearchQuery] = React.useState('');
  const [searchResults, setSearchResults] = React.useState<SearchResultItem[]>([]);
  const [searchOpen, setSearchOpen] = React.useState(false);
  const [notificationsOpen, setNotificationsOpen] = React.useState(false);
  const [helpOpen, setHelpOpen] = React.useState(false);
  const [profileOpen, setProfileOpen] = React.useState(false);

  const searchContainerRef = React.useRef<HTMLDivElement>(null);

  const unreadAlerts = React.useMemo(
    () =>
      alerts.filter(
        (a) =>
          a.orgId === activeOrgId &&
          (a.status === 'unread' || a.status === 'read') &&
          (roleMatrix.canViewAllProjects ||
            (a.confidentiality === 'hr_confidential' && roleMatrix.canViewHrConfidential) ||
            currentUser.assignedProjectIds.includes(a.affectedProjectId)),
      ),
    [alerts, activeOrgId, roleMatrix, currentUser.assignedProjectIds],
  );

  React.useEffect(() => {
    let active = true;
    if (!searchQuery.trim()) {
      setSearchResults([]);
      return;
    }
    echoService
      .globalSearch(
        currentUser,
        activeOrgId,
        searchQuery,
        documents,
        decisions,
        incidents,
        alerts,
      )
      .then((res) => {
        if (active) setSearchResults(res);
      });
    return () => {
      active = false;
    };
  }, [searchQuery, currentUser, activeOrgId, documents, decisions, incidents, alerts]);

  React.useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(e.target as Node)
      ) {
        setSearchOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  // Keyboard shortcut Ctrl/Cmd + K to focus global search
  const searchInputRef = React.useRef<HTMLInputElement>(null);
  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
        setSearchOpen(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleRoleSwitch = (nextRole: RoleId) => {
    setActiveRole(nextRole);
    setProfileOpen(false);
    const targetRoute = ROLE_MATRICES[nextRole].dashboardRoute;
    if (
      location.pathname.endsWith('/dashboard') ||
      location.pathname === '/'
    ) {
      navigate(targetRoute);
    }
  };

  const navItems = [
    {
      label: 'Overview',
      to: roleMatrix.dashboardRoute,
      icon: LayoutDashboard,
      matchPaths: ['/employee/dashboard', '/manager/dashboard', '/executive/dashboard'],
    },
    { label: 'Knowledge', to: '/knowledge-graph', icon: Network },
    { label: 'AI Assistant', to: '/assistant', icon: Bot },
    { label: 'Projects', to: '/projects', icon: FolderKanban },
    { label: 'Documents', to: '/documents', icon: FileText },
    { label: 'Decisions', to: '/decisions', icon: GitBranch },
    { label: 'Incidents', to: '/incidents', icon: Activity },
    {
      label: 'Alerts',
      to: '/alerts',
      icon: Bell,
      badgeCount: unreadAlerts.length,
    },
    { label: 'Analytics', to: '/analytics', icon: BarChart3 },
    { label: 'Settings', to: '/settings', icon: Settings },
  ];

  const pageTitle = ROUTE_TITLES[location.pathname] ?? 'Project Echo';

  const SidebarContent = (
    <div className="flex h-full flex-col bg-[#F8FAFC]">
      <div className="flex h-14 items-center justify-between border-b border-[#E5E7EB] px-3.5">
        <Link to={roleMatrix.dashboardRoute} className="flex items-center gap-2.5 overflow-hidden">
          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-[#2563EB] text-white">
            <Sparkles className="h-4 w-4" />
          </div>
          {!sidebarCollapsed && (
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="text-sm font-semibold tracking-tight text-[#111827]">
                  Project Echo
                </span>
              </div>
              <p className="truncate text-[10px] font-medium uppercase tracking-wider text-[#64748B]">
                Foresight OS
              </p>
            </div>
          )}
        </Link>
        <button
          type="button"
          onClick={() => setSidebarCollapsed((c) => !c)}
          aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          className="hidden rounded p-1 text-[#64748B] hover:bg-[#E5E7EB]/60 hover:text-[#111827] lg:inline-flex"
        >
          {sidebarCollapsed ? (
            <PanelLeftOpen className="h-4 w-4" />
          ) : (
            <PanelLeftClose className="h-4 w-4" />
          )}
        </button>
      </div>

      {/* Role-aware dashboard quick links */}
      {!sidebarCollapsed && (
        <div className="border-b border-[#E5E7EB] px-3 py-2.5">
          <div className="mb-1.5 flex items-center justify-between">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-[#64748B]">
              Role Switcher
            </span>
            <Badge variant="warning" className="px-1.5 py-0 text-[9px]">
              DEMO ONLY
            </Badge>
          </div>
          <div className="grid grid-cols-2 gap-1">
            {(['employee', 'manager', 'hr', 'executive'] as RoleId[]).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => handleRoleSwitch(r)}
                className={cn(
                  'rounded px-2 py-1 text-left text-[11px] font-medium transition-colors',
                  activeRole === r
                    ? 'bg-[#2563EB] text-white'
                    : 'bg-white text-[#475569] border border-[#E5E7EB] hover:bg-[#F1F5F9]',
                )}
              >
                {r === 'executive'
                  ? 'Exec/Admin'
                  : r === 'manager'
                    ? 'Manager'
                    : r === 'hr'
                      ? 'HR Partner'
                      : 'Employee'}
              </button>
            ))}
          </div>
        </div>
      )}

      <nav className="flex-1 space-y-0.5 overflow-y-auto px-2.5 py-3" aria-label="Main navigation">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isMatched = item.matchPaths
            ? item.matchPaths.includes(location.pathname)
            : location.pathname === item.to;
          return (
            <NavLink
              key={item.label}
              to={item.to}
              onClick={() => setMobileMenuOpen(false)}
              title={sidebarCollapsed ? item.label : undefined}
              className={cn(
                'flex items-center gap-2.5 rounded-md px-2.5 py-2 text-sm font-medium transition-colors',
                isMatched
                  ? 'bg-white text-[#111827] shadow-xs border border-[#E5E7EB]'
                  : 'text-[#64748B] hover:bg-[#E5E7EB]/50 hover:text-[#111827]',
              )}
            >
              <Icon
                className={cn(
                  'h-4 w-4 shrink-0',
                  isMatched ? 'text-[#2563EB]' : 'text-[#64748B]',
                )}
              />
              {!sidebarCollapsed && (
                <>
                  <span className="flex-1 truncate">{item.label}</span>
                  {typeof item.badgeCount === 'number' && item.badgeCount > 0 && (
                    <span className="rounded-full bg-[#DC2626] px-1.5 py-0.5 text-[10px] font-semibold leading-none text-white">
                      {item.badgeCount}
                    </span>
                  )}
                </>
              )}
            </NavLink>
          );
        })}

        {!sidebarCollapsed && (
          <div className="mt-4 pt-4 border-t border-[#E5E7EB]">
            <p className="px-2.5 pb-1.5 text-[10px] font-semibold uppercase tracking-wider text-[#64748B]">
              Dashboard Views
            </p>
            <Link
              to="/employee/dashboard"
              className={cn(
                'block rounded px-2.5 py-1.5 text-xs',
                location.pathname === '/employee/dashboard'
                  ? 'font-semibold text-[#2563EB]'
                  : 'text-[#64748B] hover:text-[#111827]',
              )}
            >
              My Workspace
            </Link>
            <Link
              to="/manager/dashboard"
              className={cn(
                'block rounded px-2.5 py-1.5 text-xs',
                location.pathname === '/manager/dashboard'
                  ? 'font-semibold text-[#2563EB]'
                  : 'text-[#64748B] hover:text-[#111827]',
              )}
            >
              Project Overview
            </Link>
            <Link
              to="/executive/dashboard"
              className={cn(
                'block rounded px-2.5 py-1.5 text-xs',
                location.pathname === '/executive/dashboard'
                  ? 'font-semibold text-[#2563EB]'
                  : 'text-[#64748B] hover:text-[#111827]',
              )}
            >
              Organisational Intelligence
            </Link>
          </div>
        )}
      </nav>

      {!sidebarCollapsed && (
        <div className="border-t border-[#E5E7EB] p-3">
          <div className="rounded-md border border-[#E5E7EB] bg-white p-2.5 text-[11px]">
            <div className="flex items-center gap-1.5 font-medium text-[#111827]">
              <Shield className="h-3.5 w-3.5 text-[#2563EB]" />
              <span>Entra ID + RBAC</span>
            </div>
            <p className="mt-1 text-[#64748B]">
              Simulated tenant isolation ({activeOrg.slug}). Mock client service active.
            </p>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#F8FAFC] text-[#111827]">
      {/* Desktop Sidebar */}
      <aside
        className={cn(
          'hidden shrink-0 border-r border-[#E5E7EB] bg-[#F8FAFC] transition-all duration-150 lg:block',
          sidebarCollapsed ? 'w-16' : 'w-60',
        )}
      >
        <div className="sticky top-0 h-screen">{SidebarContent}</div>
      </aside>

      {/* Mobile Drawer Sidebar */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-[#111827]/35"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative z-10 w-64 border-r border-[#E5E7EB] bg-[#F8FAFC]">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              aria-label="Close navigation menu"
              className="absolute right-2.5 top-3.5 rounded p-1 text-[#64748B] hover:bg-[#E5E7EB]"
            >
              <X className="h-4 w-4" />
            </button>
            {SidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Shared Topbar */}
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-3 border-b border-[#E5E7EB] bg-white px-4 lg:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="rounded-md p-1.5 text-[#64748B] hover:bg-[#F1F5F9] lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>

            {/* Organisation selector (multi-tenant isolation) */}
            <div className="flex items-center gap-1.5 rounded-md border border-[#E5E7EB] bg-[#F8FAFC] px-2 py-1">
              <Building2 className="h-3.5 w-3.5 text-[#2563EB]" />
              <select
                aria-label="Select organisation tenant"
                value={activeOrgId}
                onChange={(e) => setActiveOrgId(e.target.value)}
                className="bg-transparent text-xs font-medium text-[#111827] focus:outline-none"
              >
                {organisations.map((org) => (
                  <option key={org.id} value={org.id}>
                    {org.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Breadcrumbs */}
            <nav aria-label="Breadcrumb" className="hidden items-center gap-1.5 text-xs text-[#64748B] md:flex">
              <ChevronRight className="h-3.5 w-3.5" />
              <span className="truncate font-medium text-[#111827]">{pageTitle}</span>
            </nav>
          </div>

          {/* Global Search */}
          <div ref={searchContainerRef} className="relative mx-2 hidden max-w-md flex-1 sm:block">
            <div className="relative flex items-center">
              <Search className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-[#94A3B8]" />
              <input
                ref={searchInputRef}
                type="search"
                value={searchQuery}
                onFocus={() => setSearchOpen(true)}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setSearchOpen(true);
                }}
                placeholder="Search projects, docs, decisions, incidents... (Ctrl+K)"
                className="h-8 w-full rounded-md border border-[#E5E7EB] bg-[#F8FAFC] pl-8 pr-3 text-xs text-[#111827] placeholder:text-[#94A3B8] focus:border-[#2563EB] focus:bg-white focus:outline-none"
              />
            </div>

            {searchOpen && searchQuery.trim().length > 0 && (
              <div className="absolute left-0 right-0 top-10 z-50 max-h-80 overflow-y-auto rounded-lg border border-[#E5E7EB] bg-white p-1.5 shadow-lg">
                <div className="flex items-center justify-between px-2 py-1 text-[10px] font-medium uppercase tracking-wider text-[#64748B]">
                  <span>RBAC-Scoped Search Results</span>
                  <span>{searchResults.length} matches</span>
                </div>
                {searchResults.length === 0 ? (
                  <p className="px-3 py-4 text-center text-xs text-[#64748B]">
                    No authorised records matched "{searchQuery}".
                  </p>
                ) : (
                  searchResults.map((item) => (
                    <button
                      key={`${item.kind}-${item.id}`}
                      type="button"
                      onClick={() => {
                        setSearchOpen(false);
                        setSearchQuery('');
                        navigate(item.route);
                      }}
                      className="flex w-full items-center justify-between gap-2 rounded-md px-2.5 py-2 text-left hover:bg-[#F8FAFC]"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-xs font-medium text-[#111827]">
                          {item.title}
                        </p>
                        <p className="truncate text-[11px] text-[#64748B]">{item.subtitle}</p>
                      </div>
                      <Badge variant="neutral" className="shrink-0 capitalize">
                        {item.kind}
                      </Badge>
                    </button>
                  ))
                )}
              </div>
            )}
          </div>

          {/* Right Topbar Actions */}
          <div className="flex items-center gap-1.5">
            {/* Notifications */}
            <div className="relative">
              <button
                type="button"
                aria-label="Notifications"
                onClick={() => {
                  setNotificationsOpen((v) => !v);
                  setProfileOpen(false);
                }}
                className="relative rounded-md p-2 text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#111827]"
              >
                <Bell className="h-4 w-4" />
                {unreadAlerts.length > 0 && (
                  <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-[#DC2626]" />
                )}
              </button>
              {notificationsOpen && (
                <div className="absolute right-0 top-10 z-50 w-80 rounded-lg border border-[#E5E7EB] bg-white shadow-lg">
                  <div className="flex items-center justify-between border-b border-[#E5E7EB] px-3.5 py-2.5">
                    <span className="text-xs font-semibold text-[#111827]">
                      Authorised Alerts ({unreadAlerts.length})
                    </span>
                    <Link
                      to="/alerts"
                      onClick={() => setNotificationsOpen(false)}
                      className="text-xs font-medium text-[#2563EB] hover:underline"
                    >
                      Open Alert Centre
                    </Link>
                  </div>
                  <div className="max-h-72 divide-y divide-[#E5E7EB] overflow-y-auto">
                    {unreadAlerts.length === 0 ? (
                      <p className="px-4 py-6 text-center text-xs text-[#64748B]">
                        All authorised alerts triaged.
                      </p>
                    ) : (
                      unreadAlerts.slice(0, 5).map((al) => (
                        <button
                          key={al.id}
                          type="button"
                          onClick={() => {
                            setNotificationsOpen(false);
                            navigate('/alerts');
                          }}
                          className="w-full px-3.5 py-2.5 text-left hover:bg-[#F8FAFC]"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <Badge
                              variant={
                                al.severity === 'critical'
                                  ? 'critical'
                                  : al.severity === 'high'
                                    ? 'warning'
                                    : 'neutral'
                              }
                            >
                              {al.severity}
                            </Badge>
                            <span className="text-[10px] text-[#64748B]">
                              {formatRelativeTime(al.createdAt)}
                            </span>
                          </div>
                          <p className="mt-1 line-clamp-2 text-xs font-medium text-[#111827]">
                            {al.title}
                          </p>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Help */}
            <button
              type="button"
              aria-label="Platform Architecture & Help"
              onClick={() => setHelpOpen(true)}
              className="rounded-md p-2 text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#111827]"
            >
              <HelpCircle className="h-4 w-4" />
            </button>

            {/* Profile & Role Switcher */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setProfileOpen((v) => !v);
                  setNotificationsOpen(false);
                }}
                className="flex items-center gap-2 rounded-md border border-[#E5E7EB] bg-white px-2 py-1 text-left hover:bg-[#F8FAFC]"
              >
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#EFF6FF] text-[11px] font-semibold text-[#2563EB]">
                  {currentUser.avatarInitials}
                </span>
                <div className="hidden text-left sm:block">
                  <p className="text-xs font-medium leading-tight text-[#111827]">
                    {currentUser.name}
                  </p>
                  <p className="text-[10px] leading-tight text-[#64748B]">
                    {roleMatrix.label} · DEMO
                  </p>
                </div>
              </button>

              {profileOpen && (
                <div className="absolute right-0 top-10 z-50 w-72 rounded-lg border border-[#E5E7EB] bg-white p-3 shadow-lg">
                  <div className="border-b border-[#E5E7EB] pb-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-[#111827]">
                        {currentUser.name}
                      </span>
                      <Badge variant="warning">DEMO ONLY</Badge>
                    </div>
                    <p className="mt-0.5 text-[11px] text-[#64748B]">{currentUser.email}</p>
                    <p className="mt-0.5 font-mono text-[10px] text-[#64748B]">
                      Entra OID: {currentUser.entraObjectId}
                    </p>
                  </div>
                  <div className="py-2">
                    <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-[#64748B]">
                      Switch Demo Role Persona
                    </p>
                    <div className="space-y-1">
                      {(['employee', 'manager', 'hr', 'executive'] as RoleId[]).map((r) => (
                        <button
                          key={r}
                          type="button"
                          onClick={() => handleRoleSwitch(r)}
                          className={cn(
                            'flex w-full items-center justify-between rounded px-2.5 py-1.5 text-xs',
                            activeRole === r
                              ? 'bg-[#EFF6FF] font-semibold text-[#2563EB]'
                              : 'text-[#475569] hover:bg-[#F8FAFC]',
                          )}
                        >
                          <span>{ROLE_MATRICES[r].label}</span>
                          {activeRole === r && <span className="text-[10px]">Active</span>}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="border-t border-[#E5E7EB] pt-2 text-[11px] text-[#64748B]">
                    Production auth enforces Microsoft Entra ID JWTs + server-side RBAC.
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Main View */}
        <main className="mx-auto w-full max-w-[1380px] flex-1 p-4 lg:p-6">
          {children}
        </main>
      </div>

      {/* Global Citation Source Drawer */}
      <CitationDrawer />

      {/* Architecture & Security Boundary Help Modal */}
      <Modal
        open={helpOpen}
        onClose={() => setHelpOpen(false)}
        title="Project Echo — Architecture & Security Model"
        subtitle="Evidence-Based Organisational Intelligence · Integration-Ready Frontend Demo"
      >
        <div className="space-y-4 text-xs text-[#475569]">
          <div className="rounded-md border border-[#FDE68A] bg-[#FFFBEB] p-3 text-[#92400E]">
            <strong>DEMO ONLY Notice:</strong> Authentication, Entra ID claims, GitHub webhooks,
            Power BI embeds, and Adaption Labs pipelines run behind typed mock services in this
            browser preview. No live external cloud services are claimed active here.
          </div>
          <div>
            <h4 className="font-semibold text-[#111827]">1. Organisational Foresight Engine</h4>
            <p className="mt-1 leading-relaxed">
              Detects live engineering activity (GitHub PRs, deployments, issues), compares context
              against historical incidents and Decision DNA, verifies supporting excerpts, and
              surfaces warnings only when confidence thresholds and deduplication rules pass.
              Similarity is treated strictly as a candidate signal, never proof of identical root
              cause.
            </p>
          </div>
          <div>
            <h4 className="font-semibold text-[#111827]">2. Zero-Trust RBAC & Multi-Tenancy</h4>
            <p className="mt-1 leading-relaxed">
              Switch between <strong>Employee</strong>, <strong>Project Manager</strong>,{' '}
              <strong>HR Partner</strong>, and <strong>Executive / Admin</strong> or toggle the{' '}
              <strong>Organisation Tenant</strong> in the topbar to observe restricted HR,
              project-confidential, and executive records being filtered prior to search, graph
              rendering, and AI retrieval.
            </p>
          </div>
        </div>
      </Modal>
    </div>
  );
}
