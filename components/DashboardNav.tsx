'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Icon, type IconName } from './Icon';
import { LogoutButton } from './LogoutButton';

const ITEMS: { href: string; label: string; icon: IconName; match: string }[] = [
  { href: '/dashboard', label: 'Overview', icon: 'home', match: '/dashboard' },
  { href: '/discover', label: 'Discover events', icon: 'search', match: '/discover' },
  { href: '/dashboard/bookings', label: 'My bookings', icon: 'bookings', match: '/dashboard/bookings' },
  { href: '/dashboard/events/new', label: 'Create event', icon: 'create', match: '/dashboard/events/new' },
  { href: '/dashboard/events', label: 'My events', icon: 'calendar', match: '/dashboard/events' },
  { href: '/dashboard/notifications', label: 'Notifications', icon: 'notifications', match: '/dashboard/notifications' },
];

function NavList({ unread, onNavigate }: { unread: number; onNavigate?: () => void }) {
  const pathname = usePathname();
  const isActive = (item: (typeof ITEMS)[number]) =>
    item.href === '/dashboard' ? pathname === '/dashboard'
      : item.href === '/dashboard/events' ? pathname.startsWith(item.match) && !pathname.startsWith('/dashboard/events/new')
      : pathname.startsWith(item.match);
  return (
    <nav aria-label="Dashboard" className="space-y-1">
      <p className="px-3 pb-2 pt-4 text-[11px] font-bold uppercase tracking-[0.13em] text-adify-muted">Workspace</p>
      {ITEMS.map((item) => (
        <Link key={item.href} href={item.href} onClick={onNavigate} aria-current={isActive(item) ? 'page' : undefined}
          className={`relative flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm transition-colors ${isActive(item) ? 'bg-adify-mist font-semibold text-adify-action-dark' : 'text-adify-muted hover:bg-gray-50 hover:text-adify-ink'}`}>
          <Icon name={item.icon} />{item.label}
          {item.href === '/dashboard/notifications' && unread > 0 && <span className="ml-auto flex h-5 min-w-5 items-center justify-center rounded-full bg-adify-action px-1.5 text-[11px] font-bold text-white">{unread}</span>}
        </Link>
      ))}
      <p className="px-3 pb-2 pt-6 text-[11px] font-bold uppercase tracking-[0.13em] text-adify-muted">More</p>
      <Link href="/dashboard/profile" onClick={onNavigate} aria-current={pathname.startsWith('/dashboard/profile') ? 'page' : undefined}
        className={`flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm transition-colors ${pathname.startsWith('/dashboard/profile') ? 'bg-adify-mist font-semibold text-adify-action-dark' : 'text-adify-muted hover:bg-gray-50 hover:text-adify-ink'}`}><Icon name="settings" />Profile & settings</Link>
      <Link href="/dashboard/help" onClick={onNavigate} aria-current={pathname.startsWith('/dashboard/help') ? 'page' : undefined}
        className={`flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm transition-colors ${pathname.startsWith('/dashboard/help') ? 'bg-adify-mist font-semibold text-adify-action-dark' : 'text-adify-muted hover:bg-gray-50 hover:text-adify-ink'}`}><Icon name="help" />Help & support</Link>
    </nav>
  );
}

function Brand() {
  return <Link href="/" className="inline-flex items-center gap-2.5" aria-label="ADIFY home"><span aria-hidden className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-adify-action text-lg font-bold text-white">A</span><span className="text-xl font-bold tracking-tight">ADIFY</span></Link>;
}

export function DashboardNav({ userName, unread }: { userName: string; unread: number }) {
  const [open, setOpen] = useState(false);
  const initial = userName.trim().charAt(0).toUpperCase() || 'A';
  return (
    <>
      <div className="sticky top-0 z-30 flex h-16 items-center border-b border-adify-line bg-white/95 px-4 backdrop-blur-sm lg:hidden">
        <Brand />
        <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} aria-label={open ? 'Close dashboard menu' : 'Open dashboard menu'} className="ml-auto inline-flex h-10 w-10 items-center justify-center rounded-lg border border-adify-line text-adify-muted">
          <Icon name={open ? 'close' : 'menu'} label={open ? 'Close menu' : 'Open menu'} />
        </button>
      </div>
      {open && <div className="fixed inset-x-0 top-16 z-20 max-h-[calc(100dvh-4rem)] overflow-y-auto border-b border-adify-line bg-white px-4 pb-5 shadow-lg lg:hidden"><NavList unread={unread} onNavigate={() => setOpen(false)} /><div className="mt-4 border-t border-adify-line pt-3"><LogoutButton /></div></div>}
      <aside className="fixed inset-y-0 left-0 z-20 hidden w-64 border-r border-adify-line bg-white lg:block" aria-label="Dashboard sidebar">
        <div className="flex h-full flex-col px-4 py-5">
          <div className="px-2 pb-6"><Brand /><p className="mt-2 pl-11 text-xs text-adify-muted">Events across Africa</p></div>
          <NavList unread={unread} />
          <div className="mt-auto border-t border-adify-line pt-4">
            <Link href="/dashboard/profile" className="flex items-center gap-3 rounded-lg px-2 py-3 hover:bg-gray-50">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-adify-wash text-sm font-bold text-adify-action-dark">{initial}</span>
              <span className="min-w-0 flex-1"><span className="block truncate text-sm font-semibold">{userName}</span><span className="block text-xs text-adify-muted">Personal account</span></span>
              <Icon name="settings" className="text-adify-muted" />
            </Link>
            <LogoutButton />
          </div>
        </div>
      </aside>
    </>
  );
}
