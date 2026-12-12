import Link from 'next/link';
import { Icon } from '@/components/Icon';
import { DashboardHero } from '@/components/DashboardHero';
import { getCurrentUser } from '@/lib/auth';
import { formatEventDateTime, formatRelative } from '@/lib/dates';
import { lifecycleOf } from '@/lib/events';
import { listUserBookings, listEvents, listUserNotifications } from '@/lib/repo';

export const metadata = { title: 'Overview' };

function Section({ title, description, href, action, children }: {
  title: string;
  description?: string;
  href: string;
  action: string;
  children: React.ReactNode;
}) {
  return (
    <section className="overflow-hidden rounded-xl border border-adify-line bg-white" aria-label={title}>
      <div className="flex items-start justify-between gap-4 border-b border-adify-line px-5 py-4">
        <div>
          <h2 className="text-base font-bold tracking-tight">{title}</h2>
          {description && <p className="mt-1 text-sm text-adify-muted">{description}</p>}
        </div>
        <Link href={href} className="shrink-0 text-sm font-semibold text-adify-action hover:underline">{action}</Link>
      </div>
      <div className="px-5">{children}</div>
    </section>
  );
}

export default async function DashboardHome() {
  const user = (await getCurrentUser())!;
  const [bookingsResult, mineResult, publishedResult, notesResult] = await Promise.all([
    listUserBookings(user.id, { status: 'active' }).catch(() => null),
    listEvents({ ownerId: user.id, sort: 'created_desc', limit: 5 }).catch(() => null),
    listEvents({ ownerId: user.id, status: 'published', sort: 'created_desc', limit: 1 }).catch(() => null),
    listUserNotifications(user.id, 5).catch(() => null),
  ]);
  const bookings = bookingsResult ?? [];
  const mine = mineResult ?? { items: [], total: 0 };
  const notes = notesResult ?? [];
  const firstName = user.fullName.split(' ')[0] || user.fullName;

  return (
    <div className="space-y-7">
      <DashboardHero firstName={firstName} />

      <div className="grid gap-4 sm:grid-cols-3">
        <Link href="/dashboard/events" className="group rounded-xl border border-adify-line bg-white p-5 transition-colors hover:border-adify-action/40">
          <div className="flex items-center justify-between"><span className="text-sm font-medium text-adify-muted">Published events</span><span className="flex h-9 w-9 items-center justify-center rounded-lg bg-adify-mist text-adify-action"><Icon name="calendar" /></span></div>
          <p className="mt-4 text-3xl font-bold tracking-tight">{publishedResult ? publishedResult.total : '—'}</p><p className="mt-1 text-xs text-adify-muted">Manage your event listings</p>
        </Link>
        <Link href="/dashboard/bookings" className="group rounded-xl border border-adify-line bg-white p-5 transition-colors hover:border-adify-action/40">
          <div className="flex items-center justify-between"><span className="text-sm font-medium text-adify-muted">Active bookings</span><span className="flex h-9 w-9 items-center justify-center rounded-lg bg-adify-mist text-adify-action"><Icon name="bookings" /></span></div>
          <p className="mt-4 text-3xl font-bold tracking-tight">{bookingsResult ? bookings.length : '—'}</p><p className="mt-1 text-xs text-adify-muted">Upcoming bookings and requests</p>
        </Link>
        <Link href="/dashboard/notifications" className="group rounded-xl border border-adify-line bg-white p-5 transition-colors hover:border-adify-action/40">
          <div className="flex items-center justify-between"><span className="text-sm font-medium text-adify-muted">Recent updates</span><span className="flex h-9 w-9 items-center justify-center rounded-lg bg-adify-mist text-adify-action"><Icon name="notifications" /></span></div>
          <p className="mt-4 text-3xl font-bold tracking-tight">{notesResult ? notes.length : '—'}</p><p className="mt-1 text-xs text-adify-muted">Notifications in your inbox</p>
        </Link>
      </div>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.45fr)_minmax(300px,0.85fr)]">
        <Section title="Your events" description="Recently updated event listings" href="/dashboard/events" action="View all">
          {mineResult === null ? <p role="alert" className="py-7 text-sm text-adify-error">Your event listings could not be loaded. Refresh to try again.</p> : mine.items.length === 0 ? (
            <div className="py-9 text-center"><p className="text-sm font-semibold">Your next event starts here</p><p className="mt-1 text-sm text-adify-muted">Create a listing to share it with your community.</p><Link href="/dashboard/events/new" className="mt-4 inline-flex min-h-10 items-center rounded-lg border border-adify-line px-4 text-sm font-semibold hover:border-adify-action">Create your first event</Link></div>
          ) : <ul className="divide-y divide-adify-line">{mine.items.map((event) => (
            <li key={event.id} className="flex flex-wrap items-center gap-x-3 gap-y-2 py-4">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-adify-mist text-adify-action"><Icon name="calendar" /></span>
              <div className="min-w-0 flex-1"><Link href={`/dashboard/events/${event.id}`} className="block truncate text-sm font-semibold hover:text-adify-action">{event.title}</Link><p className="mt-1 text-xs text-adify-muted">{lifecycleOf(event)}</p></div>
              <span className="rounded-full bg-adify-mist px-2.5 py-1 text-xs font-medium capitalize text-adify-action-dark">{event.status}</span>
              <Link href={`/dashboard/events/${event.id}`} className="text-sm font-semibold text-adify-action hover:underline">Manage</Link>
            </li>
          ))}</ul>}
        </Section>

        <div className="space-y-5">
          <Section title="Upcoming bookings" description="Your reservations and open requests" href="/dashboard/bookings" action="View all">
            {bookingsResult === null ? <p role="alert" className="py-7 text-sm text-adify-error">Your bookings could not be loaded. Refresh to try again.</p> : bookings.length === 0 ? <div className="py-8"><p className="text-sm font-medium">No upcoming bookings</p><p className="mt-1 text-sm text-adify-muted">Explore events and reserve a place.</p><Link href="/discover" className="mt-3 inline-flex text-sm font-semibold text-adify-action hover:underline">Discover events <span aria-hidden>→</span></Link></div> : <ul className="divide-y divide-adify-line">{bookings.slice(0, 4).map(({ booking, event }) => (
              <li key={booking.id} className="py-4"><div className="flex items-start justify-between gap-3"><Link href={`/events/${event.id}`} className="min-w-0 truncate text-sm font-semibold hover:text-adify-action">{event.title}</Link><span className="shrink-0 rounded-full bg-adify-mist px-2 py-0.5 text-xs font-medium capitalize text-adify-action-dark">{booking.status}</span></div><p className="mt-1 text-xs text-adify-muted">{formatEventDateTime(event.startAt, event.timezone)}</p><p className="mt-1 text-xs text-adify-muted">Reference {booking.reference}</p></li>
            ))}</ul>}
          </Section>
          <Section title="Recent activity" description="Latest notifications" href="/dashboard/notifications" action="View all">
            {notesResult === null ? <p role="alert" className="py-7 text-sm text-adify-error">Recent activity could not be loaded. Refresh to try again.</p> : notes.length === 0 ? <p className="py-7 text-sm text-adify-muted">You’re all caught up. New updates will appear here.</p> : <ul className="divide-y divide-adify-line">{notes.slice(0, 4).map((note) => (
              <li key={note.id} className="py-3"><div className="flex gap-3"><span className={`mt-1 h-2 w-2 shrink-0 rounded-full ${note.readAt ? 'bg-adify-line' : 'bg-adify-action'}`} /><div className="min-w-0"><p className={`text-sm ${note.readAt ? 'font-medium' : 'font-semibold'}`}>{note.title}</p>{note.body && <p className="mt-1 line-clamp-2 text-xs text-adify-muted">{note.body}</p>}<p className="mt-1 text-xs text-adify-muted">{formatRelative(note.createdAt)}</p></div></div></li>
            ))}</ul>}
          </Section>
        </div>
      </div>
    </div>
  );
}
