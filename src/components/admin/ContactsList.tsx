import { useEffect, useMemo, useState } from "react";
import { Copy, Download } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type Row = { source: string; name: string | null; whatsapp: string | null; username: string | null; tg_id: string | null; email: string | null };
type Contact = { name: string; whatsapp: string; username: string; tgId: string; email: string; sources: string[] };

// one person can appear in several places: merge by Telegram ID, username or number
function merge(rows: Row[]): Contact[] {
  const byKey = new Map<string, Contact>();
  const list: Contact[] = [];
  for (const r of rows) {
    const whatsapp = (r.whatsapp ?? "").replace(/\D/g, "");
    const username = (r.username ?? "").replace(/^@/, "").trim();
    const tgId = (r.tg_id ?? "").trim();
    const keys = [tgId && `i:${tgId}`, username && `u:${username.toLowerCase()}`, whatsapp && `w:${whatsapp}`].filter(Boolean) as string[];
    if (!keys.length) continue;
    let c = keys.map((k) => byKey.get(k)).find(Boolean);
    if (!c) {
      c = { name: "", whatsapp: "", username: "", tgId: "", email: "", sources: [] };
      list.push(c);
    }
    c.name ||= r.name ?? "";
    c.whatsapp ||= whatsapp;
    c.username ||= username;
    c.tgId ||= tgId;
    c.email ||= r.email ?? "";
    if (!c.sources.includes(r.source)) c.sources.push(r.source);
    keys.forEach((k) => byKey.set(k, c!));
  }
  return list;
}

// quoted, and never read as a formula by Excel
const cell = (v: string) => `"${(/^[=+\-@\t\r]/.test(v) ? "'" + v : v).replace(/"/g, '""')}"`;

export default function ContactsList() {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"all" | "whatsapp" | "telegram">("all");
  const [search, setSearch] = useState("");

  useEffect(() => {
    (supabase as any).rpc("admin_contact_list").then(({ data, error }: any) => {
      if (error) toast.error("Could not load contacts");
      setContacts(merge(data ?? []));
      setLoading(false);
    });
  }, []);

  const shown = useMemo(() => {
    const q = search.trim().toLowerCase();
    return contacts.filter(
      (c) =>
        (filter === "all" || (filter === "whatsapp" ? c.whatsapp : c.username || c.tgId)) &&
        (!q || [c.name, c.whatsapp, c.username, c.email].some((v) => v.toLowerCase().includes(q)))
    );
  }, [contacts, filter, search]);

  const download = () => {
    const rows = [
      ["Name", "WhatsApp", "Telegram username", "Telegram ID", "Email", "Source"],
      ...shown.map((c) => [c.name, c.whatsapp, c.username, c.tgId, c.email, c.sources.join(" / ")]),
    ];
    const blob = new Blob(["\uFEFF" + rows.map((r) => r.map(cell).join(",")).join("\r\n")], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `contacts-${filter}-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  };

  const copy = () => {
    const values = shown
      .map((c) => (filter === "telegram" ? c.username && "@" + c.username : c.whatsapp || (c.username && "@" + c.username)))
      .filter(Boolean);
    navigator.clipboard.writeText(values.join("\n")).then(
      () => toast.success(`${values.length} copied`),
      () => toast.error("Could not copy")
    );
  };

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-3 gap-1 rounded-xl border bg-card p-1">
        {(["all", "whatsapp", "telegram"] as const).map((f) => (
          <Button key={f} size="sm" variant={filter === f ? "default" : "ghost"} className="capitalize" onClick={() => setFilter(f)}>
            {f === "whatsapp" ? "WhatsApp" : f}
          </Button>
        ))}
      </div>
      <Input placeholder="Search name, number or username" value={search} onChange={(e) => setSearch(e.target.value)} />
      <div className="flex gap-2">
        <Button className="flex-1" onClick={download} disabled={!shown.length}>
          <Download className="mr-2 h-4 w-4" /> Download CSV
        </Button>
        <Button className="flex-1" variant="outline" onClick={copy} disabled={!shown.length}>
          <Copy className="mr-2 h-4 w-4" /> Copy list
        </Button>
      </div>
      <p className="text-sm text-muted-foreground">
        {loading ? "Loading…" : `${shown.length} contact(s)`}. If download does not start in the app, open the admin panel in Chrome.
      </p>
      {shown.slice(0, 300).map((c, i) => (
        <div key={i} className="rounded-xl border bg-card p-3 text-sm">
          <p className="font-semibold">{c.name || c.username || c.whatsapp || c.tgId}</p>
          {c.whatsapp && <a className="block py-1 text-emerald-700 underline" href={`https://wa.me/${c.whatsapp}`} target="_blank" rel="noopener noreferrer">WhatsApp: {c.whatsapp}</a>}
          {c.username && <a className="block py-1 text-sky-700 underline" href={`https://t.me/${c.username}`} target="_blank" rel="noopener noreferrer">Telegram: @{c.username}</a>}
          {!c.username && c.tgId && <p className="text-xs text-muted-foreground">Telegram ID: {c.tgId}</p>}
          <p className="text-xs text-muted-foreground">{c.sources.join(" · ")}</p>
        </div>
      ))}
      {shown.length > 300 && <p className="text-sm text-muted-foreground">Showing 300. The download has all of them.</p>}
    </div>
  );
}
