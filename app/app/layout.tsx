import Link from "next/link";
import { getCurrentOrg, getCurrentUser } from "@/lib/data";
import { Avatar } from "@/components/ui/Avatar";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [org, user] = await Promise.all([getCurrentOrg(), getCurrentUser()]);

  return (
    <div className="flex h-full min-h-screen">
      {/* Sidebar */}
      <nav className="w-[220px] shrink-0 flex flex-col bg-white border-r border-border h-screen sticky top-0 overflow-y-auto">
        {/* Org header */}
        <div className="px-4 py-5 border-b border-border">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center shrink-0">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M2 13L5 5L8 10L11 7L14 13H2Z" stroke="white" strokeWidth="1.5" strokeLinejoin="round" />
              </svg>
            </div>
            <div className="min-w-0">
              <div className="text-sm font-semibold text-ink-900 truncate">{org.name}</div>
              <div className="text-xs text-ink-500">Workspace</div>
            </div>
          </div>
        </div>

        {/* Nav links */}
        <div className="flex-1 px-2 py-4 flex flex-col gap-0.5">
          <NavLink href="/app" icon={<DashboardIcon />} exact>Dashboard</NavLink>
          <NavLink href="/app/inspections" icon={<ClipboardIcon />}>Inspections</NavLink>
          <NavLink href="/app/templates" icon={<TemplateIcon />}>Templates</NavLink>
          <NavLink href="/app/properties" icon={<BuildingIcon />}>Properties</NavLink>
        </div>

        {/* Current user */}
        <div className="px-4 py-4 border-t border-border flex items-center gap-2.5">
          <Avatar
            initials={user.initials}
            color={user.avatarColor}
            size="sm"
            name={user.name}
          />
          <div className="min-w-0">
            <div className="text-sm font-medium text-ink-900 truncate">{user.name}</div>
            <div className="text-xs text-ink-500 truncate">{user.email}</div>
          </div>
        </div>
      </nav>

      {/* Main content */}
      <main className="flex-1 min-w-0 overflow-y-auto">
        {children}
      </main>
    </div>
  );
}

function NavLink({
  href,
  icon,
  children,
  exact = false,
}: {
  href: string;
  icon: React.ReactNode;
  children: React.ReactNode;
  exact?: boolean;
}) {
  // Active state is handled via CSS — Next.js Link doesn't have a built-in isActive
  // TODO(backend): replace with usePathname() in a client wrapper for proper active state
  return (
    <Link
      href={href}
      className="flex items-center gap-2.5 px-3 py-2 rounded-[10px] text-sm font-medium text-ink-700 hover:bg-surface hover:text-ink-900 transition-colors duration-150 group"
    >
      <span className="text-ink-500 group-hover:text-ink-700 transition-colors">{icon}</span>
      {children}
    </Link>
  );
}

function DashboardIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="2" width="5" height="5" rx="1" />
      <rect x="9" y="2" width="5" height="5" rx="1" />
      <rect x="2" y="9" width="5" height="5" rx="1" />
      <rect x="9" y="9" width="5" height="5" rx="1" />
    </svg>
  );
}

function ClipboardIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="10" height="12" rx="1.5" />
      <path d="M6 3V2.5a2 2 0 0 1 4 0V3" />
      <path d="M5.5 8h5M5.5 11h3" />
    </svg>
  );
}

function TemplateIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="2" width="12" height="12" rx="1.5" />
      <path d="M2 6h12M6 6v8" />
    </svg>
  );
}

function BuildingIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="4" width="12" height="10" rx="1" />
      <path d="M5 14V9h6v5M8 4V2" />
    </svg>
  );
}
