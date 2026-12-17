import { emptyInvoice, decodeInvoiceDescription, encodeInvoiceDescription, type InvoiceDetails } from "@/lib/inbox/invoice";
import { createAdminClient } from "@/lib/supabase/admin";

export const ticketStatuses = ["new", "in_progress", "resolved"] as const;
export const contactStatuses = [
  "new",
  "contacted",
  "closed",
  "deposit_paid",
  "paid_in_full",
] as const;

export type TicketStatus = (typeof ticketStatuses)[number];
export type ContactStatus = (typeof contactStatuses)[number];

export function isOpenContactStatus(status: string) {
  return status === "new" || status === "contacted";
}

export function isPaidContactStatus(status: string) {
  return status === "deposit_paid" || status === "paid_in_full";
}

export function isFollowUpContactStatus(status: string) {
  return status === "closed";
}
export type { InvoiceDetails };

export type TicketRecord = {
  id: string;
  createdAt: string;
  status: TicketStatus;
  adminNote: string;
  invoice: InvoiceDetails;
  clientType: string;
  name: string;
  company: string;
  email: string;
  phone: string;
  problems: string[];
  urgency: string;
  contactMethod: string;
  description: string;
  userId: string | null;
  clientFollowUp: string;
  clientFollowUpAt: string | null;
};

export type InvoiceFileRecord = {
  invoice: InvoiceDetails;
  source: "ticket" | "contact";
  recordId: string;
  clientName: string;
  clientCompany: string;
  clientEmail: string;
  recordHref: string;
};

export type ContactRecord = {
  id: string;
  createdAt: string;
  status: ContactStatus;
  adminNote: string;
  invoice: InvoiceDetails;
  name: string;
  company: string;
  email: string;
  phone: string;
  service: string;
  description: string;
  budget: string;
  contactMethod: string;
};

type TicketRow = {
  id: string;
  created_at: string;
  status: TicketStatus;
  admin_note: string;
  client_type: string;
  name: string;
  company: string;
  email: string;
  phone: string;
  problems: string[] | null;
  urgency: string;
  contact_method: string;
  description: string;
  user_id: string | null;
  client_follow_up: string | null;
  client_follow_up_at: string | null;
  invoice_number: string | null;
  invoice_description: string | null;
  invoice_amount: number | string | null;
  invoice_payment_details: string | null;
  invoice_sent_at: string | null;
};

type ContactRow = {
  id: string;
  created_at: string;
  status: ContactStatus;
  admin_note: string;
  name: string;
  company: string;
  email: string;
  phone: string;
  service: string;
  description: string;
  budget: string;
  contact_method: string;
  invoice_number: string | null;
  invoice_description: string | null;
  invoice_amount: number | string | null;
  invoice_payment_details: string | null;
  invoice_sent_at: string | null;
};

function toAmount(value: number | string | null | undefined) {
  if (value === null || value === undefined || value === "") return null;
  const amount = Number(value);
  return Number.isFinite(amount) ? amount : null;
}

function invoiceFromRow(row: {
  invoice_number: string | null;
  invoice_description: string | null;
  invoice_amount: number | string | null;
  invoice_payment_details: string | null;
  invoice_sent_at: string | null;
}): InvoiceDetails {
  const amount = toAmount(row.invoice_amount);
  const decoded = decodeInvoiceDescription(row.invoice_description ?? "", amount);
  return {
    number: row.invoice_number ?? "",
    description: decoded.description,
    amount,
    paymentDetails: row.invoice_payment_details ?? "",
    sentAt: row.invoice_sent_at,
    items: decoded.items,
    calloutFee: decoded.calloutFee,
    depositPercent: decoded.depositPercent,
    depositPaidAt: decoded.depositPaidAt,
    paidAt: decoded.paidAt,
  };
}

function invoiceColumns(invoice?: InvoiceDetails) {
  const value = invoice ?? emptyInvoice();
  return {
    invoice_number: value.number,
    invoice_description: encodeInvoiceDescription(value),
    invoice_amount: value.amount,
    invoice_payment_details: value.paymentDetails,
    invoice_sent_at: value.sentAt,
  };
}

function mapTicket(row: TicketRow): TicketRecord {
  return {
    id: row.id,
    createdAt: row.created_at,
    status: row.status,
    adminNote: row.admin_note,
    invoice: invoiceFromRow(row),
    clientType: row.client_type,
    name: row.name,
    company: row.company,
    email: row.email,
    phone: row.phone,
    problems: Array.isArray(row.problems) ? row.problems : [],
    urgency: row.urgency,
    contactMethod: row.contact_method,
    description: row.description,
    userId: row.user_id,
    clientFollowUp: row.client_follow_up ?? "",
    clientFollowUpAt: row.client_follow_up_at,
  };
}

function mapContact(row: ContactRow): ContactRecord {
  return {
    id: row.id,
    createdAt: row.created_at,
    status: row.status,
    adminNote: row.admin_note,
    invoice: invoiceFromRow(row),
    name: row.name,
    company: row.company,
    email: row.email,
    phone: row.phone,
    service: row.service,
    description: row.description,
    budget: row.budget,
    contactMethod: row.contact_method,
  };
}

function throwIfError(error: { message: string; details?: string } | null) {
  if (!error) return;
  const causedBy = error.details
    ?.split("\n")
    .map((line) => line.trim())
    .find((line) => line.startsWith("Caused by:"));
  if (causedBy?.includes("ENOTFOUND")) {
    throw new Error(
      "The Supabase project in .env.local could not be found. Update NEXT_PUBLIC_SUPABASE_URL to a live project.",
    );
  }
  throw new Error(causedBy?.replace(/^Caused by:\s*/, "") || error.message);
}

export async function saveTicket(
  input: Omit<
    TicketRecord,
    | "id"
    | "createdAt"
    | "status"
    | "adminNote"
    | "invoice"
    | "clientFollowUp"
    | "clientFollowUpAt"
    | "userId"
  > & { userId?: string | null },
) {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("tickets")
    .insert({
      status: "new",
      admin_note: "",
      client_type: input.clientType,
      name: input.name,
      company: input.company,
      email: input.email,
      phone: input.phone,
      problems: input.problems,
      urgency: input.urgency,
      contact_method: input.contactMethod,
      description: input.description,
      user_id: input.userId ?? null,
      ...invoiceColumns(),
    })
    .select()
    .single();

  throwIfError(error);
  return mapTicket(data as TicketRow);
}

export async function saveContact(
  input: Omit<
    ContactRecord,
    "id" | "createdAt" | "status" | "adminNote" | "invoice"
  >,
) {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("contacts")
    .insert({
      status: "new",
      admin_note: "",
      name: input.name,
      company: input.company,
      email: input.email,
      phone: input.phone,
      service: input.service,
      description: input.description,
      budget: input.budget,
      contact_method: input.contactMethod,
      ...invoiceColumns(),
    })
    .select()
    .single();

  throwIfError(error);
  return mapContact(data as ContactRow);
}

export async function listInbox() {
  const supabase = createAdminClient();
  const [tickets, contacts] = await Promise.all([
    supabase.from("tickets").select("*").order("created_at", { ascending: false }),
    supabase.from("contacts").select("*").order("created_at", { ascending: false }),
  ]);

  throwIfError(tickets.error);
  throwIfError(contacts.error);

  return {
    tickets: (tickets.data as TicketRow[]).map(mapTicket),
    contacts: (contacts.data as ContactRow[]).map(mapContact),
  };
}

export async function countNewInbox() {
  const supabase = createAdminClient();
  const [tickets, contacts] = await Promise.all([
    supabase
      .from("tickets")
      .select("id", { count: "exact", head: true })
      .eq("status", "new"),
    supabase
      .from("contacts")
      .select("id", { count: "exact", head: true })
      .eq("status", "new"),
  ]);

  throwIfError(tickets.error);
  throwIfError(contacts.error);

  return {
    tickets: tickets.count ?? 0,
    contacts: contacts.count ?? 0,
  };
}

export type InboxAlertPulse = {
  signature: string;
  tickets: number;
  contacts: number;
  alert: {
    kind: "ticket" | "contact" | "follow_up";
    title: string;
    body: string;
    href: string;
  } | null;
};

function pulseFromRow(
  kind: "ticket" | "contact" | "follow_up",
  id: string,
  at: string,
  name: string,
  company: string,
  summary: string,
) {
  const titles = {
    ticket: "New support ticket",
    contact: "New Contact us request",
    follow_up: "New client follow-up",
  } as const;
  const href =
    kind === "contact"
      ? `/admin/contacts/${encodeURIComponent(id)}`
      : `/admin/tickets/${encodeURIComponent(id)}`;
  const who = [name, company].filter(Boolean).join(" · ");
  return {
    at,
    signature: `${kind}:${id}:${at}`,
    alert: {
      kind,
      title: titles[kind],
      body: summary ? `${who} — ${summary}` : who,
      href,
    },
  };
}

export async function getInboxAlertPulse(): Promise<InboxAlertPulse> {
  const supabase = createAdminClient();
  const [counts, latestTicket, latestContact, latestFollowUp] = await Promise.all([
    countNewInbox(),
    supabase
      .from("tickets")
      .select("id, created_at, name, company, problems")
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
    supabase
      .from("contacts")
      .select("id, created_at, name, company, service")
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
    supabase
      .from("tickets")
      .select("id, name, company, client_follow_up, client_follow_up_at")
      .not("client_follow_up_at", "is", null)
      .order("client_follow_up_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
  ]);

  throwIfError(latestTicket.error);
  throwIfError(latestContact.error);
  throwIfError(latestFollowUp.error);

  const events = [
    latestTicket.data
      ? pulseFromRow(
          "ticket",
          String(latestTicket.data.id),
          String(latestTicket.data.created_at),
          String(latestTicket.data.name ?? ""),
          String(latestTicket.data.company ?? ""),
          Array.isArray(latestTicket.data.problems)
            ? String(latestTicket.data.problems[0] ?? "")
            : "",
        )
      : null,
    latestContact.data
      ? pulseFromRow(
          "contact",
          String(latestContact.data.id),
          String(latestContact.data.created_at),
          String(latestContact.data.name ?? ""),
          String(latestContact.data.company ?? ""),
          String(latestContact.data.service ?? ""),
        )
      : null,
    latestFollowUp.data?.client_follow_up_at
      ? pulseFromRow(
          "follow_up",
          String(latestFollowUp.data.id),
          String(latestFollowUp.data.client_follow_up_at),
          String(latestFollowUp.data.name ?? ""),
          String(latestFollowUp.data.company ?? ""),
          String(latestFollowUp.data.client_follow_up ?? "Follow-up"),
        )
      : null,
  ]
    .filter((event) => event !== null)
    .sort((a, b) => b.at.localeCompare(a.at));

  const newest = events[0] ?? null;

  return {
    signature: newest?.signature ?? "empty",
    tickets: counts.tickets,
    contacts: counts.contacts,
    alert: newest?.alert ?? null,
  };
}

function recordId(id: string) {
  try {
    return decodeURIComponent(id);
  } catch {
    return id;
  }
}

export async function getTicket(id: string) {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("tickets")
    .select("*")
    .eq("id", recordId(id))
    .maybeSingle();

  throwIfError(error);
  return data ? mapTicket(data as TicketRow) : null;
}

export async function getContact(id: string) {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("contacts")
    .select("*")
    .eq("id", recordId(id))
    .maybeSingle();

  throwIfError(error);
  return data ? mapContact(data as ContactRow) : null;
}

export async function updateTicket(
  id: string,
  patch: Partial<Pick<TicketRecord, "status" | "adminNote" | "invoice">>,
) {
  const supabase = createAdminClient();
  const next: Record<string, unknown> = {};
  if (patch.status) next.status = patch.status;
  if (typeof patch.adminNote === "string") next.admin_note = patch.adminNote;
  if (patch.invoice) Object.assign(next, invoiceColumns(patch.invoice));

  const { data, error } = await supabase
    .from("tickets")
    .update(next)
    .eq("id", id)
    .select()
    .maybeSingle();

  throwIfError(error);
  return data ? mapTicket(data as TicketRow) : null;
}

export async function updateContact(
  id: string,
  patch: Partial<Pick<ContactRecord, "status" | "adminNote" | "invoice">>,
) {
  const supabase = createAdminClient();
  const next: Record<string, unknown> = {};
  if (patch.status) next.status = patch.status;
  if (typeof patch.adminNote === "string") next.admin_note = patch.adminNote;
  if (patch.invoice) Object.assign(next, invoiceColumns(patch.invoice));

  const { data, error } = await supabase
    .from("contacts")
    .update(next)
    .eq("id", id)
    .select()
    .maybeSingle();

  throwIfError(error);
  return data ? mapContact(data as ContactRow) : null;
}

export async function deleteContact(id: string) {
  const supabase = createAdminClient();
  const { error } = await supabase
    .from("contacts")
    .delete()
    .eq("id", recordId(id));
  throwIfError(error);
}

export async function listTicketsForClient(userId: string, email: string) {
  const supabase = createAdminClient();
  const [byUser, byEmail] = await Promise.all([
    supabase
      .from("tickets")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false }),
    supabase
      .from("tickets")
      .select("*")
      .ilike("email", email)
      .order("created_at", { ascending: false }),
  ]);

  throwIfError(byUser.error);
  throwIfError(byEmail.error);

  const rows = new Map<string, TicketRow>();
  for (const row of [...(byUser.data as TicketRow[]), ...(byEmail.data as TicketRow[])]) {
    rows.set(row.id, row);
  }

  return [...rows.values()]
    .sort(
      (left, right) =>
        new Date(right.created_at).getTime() - new Date(left.created_at).getTime(),
    )
    .map(mapTicket);
}

export async function getClientTicket(
  id: string,
  userId: string,
  email: string,
) {
  const ticket = await getTicket(id);
  if (!ticket) return null;
  const owns =
    ticket.userId === userId ||
    ticket.email.trim().toLowerCase() === email.trim().toLowerCase();
  return owns ? ticket : null;
}

function hasFiledInvoice(invoice: InvoiceDetails) {
  return Boolean(invoice.number.trim() && (invoice.items.length > 0 || invoice.amount !== null));
}

function normalizeInvoiceQuery(value: string) {
  return value.trim().replace(/\s+/g, "").toLowerCase();
}

export function invoiceMatchesQuery(invoiceNumber: string, query: string) {
  const needle = normalizeInvoiceQuery(query);
  if (!needle) return true;
  const haystack = normalizeInvoiceQuery(invoiceNumber);
  return haystack.includes(needle);
}

export async function listInvoiceFile(query = "") {
  const { tickets, contacts } = await listInbox();
  const rows: InvoiceFileRecord[] = [
    ...tickets.filter((ticket) => hasFiledInvoice(ticket.invoice)).map((ticket) => ({
      invoice: ticket.invoice,
      source: "ticket" as const,
      recordId: ticket.id,
      clientName: ticket.name,
      clientCompany: ticket.company,
      clientEmail: ticket.email,
      recordHref: `/admin/tickets/${ticket.id}`,
    })),
    ...contacts.filter((contact) => hasFiledInvoice(contact.invoice)).map((contact) => ({
      invoice: contact.invoice,
      source: "contact" as const,
      recordId: contact.id,
      clientName: contact.name,
      clientCompany: contact.company,
      clientEmail: contact.email,
      recordHref: `/admin/contacts/${contact.id}`,
    })),
  ]
    .filter((row) => invoiceMatchesQuery(row.invoice.number, query))
    .sort((left, right) => {
      const leftDate = left.invoice.sentAt || "";
      const rightDate = right.invoice.sentAt || "";
      return rightDate.localeCompare(leftDate);
    });

  return rows;
}

export async function getInvoiceFileRecord(number: string) {
  const rows = await listInvoiceFile(number);
  const exact = normalizeInvoiceQuery(number);
  return (
    rows.find((row) => normalizeInvoiceQuery(row.invoice.number) === exact) ??
    rows[0] ??
    null
  );
}

export async function addClientFollowUp(
  id: string,
  userId: string,
  email: string,
  message: string,
) {
  const ticket = await getClientTicket(id, userId, email);
  if (!ticket) return null;

  const admin = createAdminClient();
  const { data, error } = await admin
    .from("tickets")
    .update({
      client_follow_up: message,
      client_follow_up_at: new Date().toISOString(),
    })
    .eq("id", id)
    .select()
    .maybeSingle();

  throwIfError(error);
  return data ? mapTicket(data as TicketRow) : null;
}
