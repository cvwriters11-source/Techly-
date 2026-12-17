import { requireAdmin } from "@/lib/admin/session";
import { AdminShell } from "@/components/admin/admin-shell";
import { countNewInbox } from "@/lib/inbox/store";

export const dynamic = "force-dynamic";

export default async function AdminPanelLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireAdmin();
  let inbox = { tickets: 0, contacts: 0 };
  let databaseError: string | null = null;
  try {
    inbox = await countNewInbox();
  } catch (error) {
    databaseError =
      error instanceof Error
        ? error.message
        : "The admin database could not be reached.";
  }
  const adminEmail = process.env.ADMIN_EMAIL?.trim() || "admin@techlypc.co.za";

  return (
    <AdminShell
      newTickets={inbox.tickets}
      newContacts={inbox.contacts}
      adminEmail={adminEmail}
    >
      {databaseError ? (
        <p className="mb-6 rounded-xl border border-red-400/30 bg-red-400/10 px-4 py-3 text-sm leading-relaxed text-red-100">
          {databaseError}
        </p>
      ) : null}
      {children}
    </AdminShell>
  );
}
