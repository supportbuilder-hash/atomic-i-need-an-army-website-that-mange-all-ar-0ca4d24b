"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { motion, AnimatePresence } from "framer-motion";
import { Search, Eye, Edit, Trash2, X, Check, User } from 'lucide-react';
import { Reveal } from "@/components/Reveal";
import { cn } from "@/lib/utils";

type Status = "Active" | "On Leave" | "Deployed" | "Training";

interface PersonnelMember {
  id: string;
  name: string;
  rank: string;
  role: string;
  unit: string;
  status: Status;
}

const INITIAL_PERSONNEL: PersonnelMember[] = [
  { id: "P-1042", name: "Daniel Reyes", rank: "Captain", role: "Company Commander", unit: "2nd Infantry Bn", status: "Active" },
  { id: "P-1108", name: "Maria Castillo", rank: "Sergeant", role: "Logistics NCO", unit: "Supply Corps", status: "Deployed" },
  { id: "P-0975", name: "Thomas Okafor", rank: "Lieutenant", role: "Platoon Leader", unit: "2nd Infantry Bn", status: "Active" },
  { id: "P-1203", name: "Elena Novak", rank: "Major", role: "Operations Officer", unit: "Brigade HQ", status: "On Leave" },
  { id: "P-0888", name: "Samuel Whitfield", rank: "Corporal", role: "Armorer", unit: "Weapons Depot", status: "Training" },
  { id: "P-1311", name: "Grace Mbeki", rank: "Sergeant Major", role: "Senior NCO Advisor", unit: "Brigade HQ", status: "Active" },
];

const STATUS_STYLES: Record<Status, string> = {
  Active: "bg-primary/10 text-primary border-primary/20",
  "On Leave": "bg-muted text-muted-foreground border-border",
  Deployed: "bg-accent text-foreground border-border",
  Training: "bg-secondary text-foreground border-border",
};

export default function PersonnelPage() {
  const t = useTranslations();

  const [members, setMembers] = useState<PersonnelMember[]>(INITIAL_PERSONNEL);
  const [query, setQuery] = useState("");
  const [rankFilter, setRankFilter] = useState<string>("All");
  const [statusFilter, setStatusFilter] = useState<string>("All");

  const [activeMember, setActiveMember] = useState<PersonnelMember | null>(null);
  const [mode, setMode] = useState<"view" | "edit">("view");
  const [draft, setDraft] = useState<PersonnelMember | null>(null);

  const ranks = useMemo(() => ["All", ...Array.from(new Set(members.map((m) => m.rank)))], [members]);
  const statuses = useMemo(() => ["All", ...Array.from(new Set(members.map((m) => m.status)))], [members]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return members.filter((m) => {
      const matchesQuery =
        q.length === 0 || m.name.toLowerCase().includes(q) || m.id.toLowerCase().includes(q);
      const matchesRank = rankFilter === "All" || m.rank === rankFilter;
      const matchesStatus = statusFilter === "All" || m.status === statusFilter;
      return matchesQuery && matchesRank && matchesStatus;
    });
  }, [members, query, rankFilter, statusFilter]);

  const statLabels = Array.isArray(t.raw("personnel.stats.labels"))
    ? (t.raw("personnel.stats.labels") as string[])
    : [];
  const statValues = [
    members.length,
    members.filter((m) => m.status === "Active").length,
    members.filter((m) => m.status === "Deployed").length,
    members.filter((m) => m.status === "On Leave").length,
  ];
  const stats = statValues.map((value, i) => ({ value, label: statLabels[i] ?? "" }));

  function openView(member: PersonnelMember) {
    setActiveMember(member);
    setDraft(member);
    setMode("view");
  }

  function openEdit(member: PersonnelMember) {
    setActiveMember(member);
    setDraft(member);
    setMode("edit");
  }

  function closeModal() {
    setActiveMember(null);
    setDraft(null);
  }

  function saveDraft() {
    if (!draft) return;
    setMembers((prev) => prev.map((m) => (m.id === draft.id ? draft : m)));
    closeModal();
  }

  function removeMember(id: string) {
    setMembers((prev) => prev.filter((m) => m.id !== id));
  }

  return (
    <main className="bg-background text-foreground">
      <Reveal>
        <section className="bg-mesh border-b border-border px-6 py-16 md:py-20">
          <div className="mx-auto max-w-6xl">
            <p className="text-sm font-medium uppercase tracking-wide text-primary">
              {t("personnel.hero.eyebrow")}
            </p>
            <h1 className="mt-3 text-4xl font-bold tracking-tight text-foreground md:text-5xl text-balance">
              {t("personnel.hero.title")}
            </h1>
            <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted-foreground text-pretty">
              {t("personnel.hero.subtitle")}
            </p>
          </div>
        </section>
      </Reveal>

      <Reveal delay={0.05}>
        <section className="px-6 py-12 md:py-16">
          <div className="mx-auto grid max-w-6xl grid-cols-2 gap-4 sm:grid-cols-4">
            {stats.map((s, i) => (
              <div
                key={s.label || i}
                className="surface-elevated rounded-xl border border-border bg-card p-5 text-center shadow-[0_1px_2px_rgba(0,0,0,0.04),0_8px_24px_-8px_rgba(0,0,0,0.12)]"
              >
                <div className="text-3xl font-bold text-primary">{s.value}</div>
                <div className="mt-1 text-sm text-muted-foreground">{s.label}</div>
              </div>
            ))}
          </div>
        </section>
      </Reveal>

      <Reveal delay={0.1}>
        <section className="px-6 pb-24">
          <div className="mx-auto max-w-6xl">
            <div className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04),0_8px_24px_-8px_rgba(0,0,0,0.12)] md:flex-row md:items-center md:justify-between">
              <div className="relative flex-1 md:max-w-xs">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={t("personnel.filters.searchPlaceholder")}
                  aria-label={t("personnel.filters.searchPlaceholder")}
                  className="w-full rounded-lg border border-border bg-background py-2 pl-9 pr-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
              </div>

              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <label className="flex items-center gap-2 text-sm text-muted-foreground">
                  <span className="shrink-0">{t("personnel.filters.rankLabel")}</span>
                  <select
                    value={rankFilter}
                    onChange={(e) => setRankFilter(e.target.value)}
                    className="rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {ranks.map((r) => (
                      <option key={r} value={r}>
                        {r === "All" ? t("personnel.filters.allRanks") : r}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="flex items-center gap-2 text-sm text-muted-foreground">
                  <span className="shrink-0">{t("personnel.filters.statusLabel")}</span>
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {statuses.map((s) => (
                      <option key={s} value={s}>
                        {s === "All" ? t("personnel.filters.allStatuses") : s}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            </div>

            <div className="mt-6 overflow-hidden rounded-2xl border border-border bg-card shadow-[0_1px_2px_rgba(0,0,0,0.04),0_8px_24px_-8px_rgba(0,0,0,0.12)]">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[720px] border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-border text-muted-foreground">
                      <th className="px-5 py-3 font-medium">{t("personnel.table.id")}</th>
                      <th className="px-5 py-3 font-medium">{t("personnel.table.name")}</th>
                      <th className="px-5 py-3 font-medium">{t("personnel.table.rank")}</th>
                      <th className="px-5 py-3 font-medium">{t("personnel.table.role")}</th>
                      <th className="px-5 py-3 font-medium">{t("personnel.table.unit")}</th>
                      <th className="px-5 py-3 font-medium">{t("personnel.table.status")}</th>
                      <th className="px-5 py-3 text-right font-medium">{t("personnel.table.actions")}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((m) => (
                      <tr key={m.id} className="border-b border-border last:border-0 hover:bg-muted/60">
                        <td className="px-5 py-3 font-mono text-xs text-muted-foreground">{m.id}</td>
                        <td className="px-5 py-3 font-medium text-foreground">{m.name}</td>
                        <td className="px-5 py-3 text-foreground">{m.rank}</td>
                        <td className="px-5 py-3 text-muted-foreground">{m.role}</td>
                        <td className="px-5 py-3 text-muted-foreground">{m.unit}</td>
                        <td className="px-5 py-3">
                          <span
                            className={cn(
                              "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium",
                              STATUS_STYLES[m.status],
                            )}
                          >
                            {m.status}
                          </span>
                        </td>
                        <td className="px-5 py-3">
                          <div className="flex items-center justify-end gap-1">
                            <button
                              type="button"
                              onClick={() => openView(m)}
                              aria-label={t("personnel.table.actionsAria.view", { name: m.name })}
                              className="rounded-lg p-2 text-muted-foreground transition-colors duration-300 hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            >
                              <Eye className="h-4 w-4" aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              onClick={() => openEdit(m)}
                              aria-label={t("personnel.table.actionsAria.edit", { name: m.name })}
                              className="rounded-lg p-2 text-muted-foreground transition-colors duration-300 hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            >
                              <Edit className="h-4 w-4" aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              onClick={() => removeMember(m.id)}
                              aria-label={t("personnel.table.actionsAria.delete", { name: m.name })}
                              className="rounded-lg p-2 text-muted-foreground transition-colors duration-300 hover:bg-muted hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            >
                              <Trash2 className="h-4 w-4" aria-hidden="true" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {filtered.length === 0 && (
                <div className="flex flex-col items-center gap-2 px-5 py-16 text-center">
                  <User className="h-8 w-8 text-muted-foreground" aria-hidden="true" />
                  <p className="font-medium text-foreground">{t("personnel.empty.title")}</p>
                  <p className="text-sm text-muted-foreground">{t("personnel.empty.subtitle")}</p>
                </div>
              )}
            </div>
          </div>
        </section>
      </Reveal>

      <AnimatePresence>
        {activeMember && draft && (
          <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-foreground/40"
              onClick={closeModal}
            />
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label={mode === "edit" ? t("personnel.modal.editTitle") : t("personnel.modal.title")}
              initial={{ opacity: 0, scale: 0.95, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 16 }}
              transition={{ duration: 0.25, ease: "easeOut" }}
              className="relative z-10 w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-[0_1px_2px_rgba(0,0,0,0.04),0_8px_24px_-8px_rgba(0,0,0,0.25)]"
            >
              <div className="flex items-start justify-between">
                <h2 className="text-lg font-semibold tracking-tight text-foreground">
                  {mode === "edit" ? t("personnel.modal.editTitle") : t("personnel.modal.title")}
                </h2>
                <button
                  type="button"
                  onClick={closeModal}
                  aria-label={t("personnel.modal.close")}
                  className="rounded-lg p-1.5 text-muted-foreground transition-colors duration-300 hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <div className="mt-5 space-y-4">
                <div>
                  <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    {t("personnel.modal.fields.name")}
                  </label>
                  {mode === "edit" ? (
                    <input
                      type="text"
                      value={draft.name}
                      onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                      className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    />
                  ) : (
                    <p className="text-sm font-medium text-foreground">{draft.name}</p>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-muted-foreground">
                      {t("personnel.modal.fields.rank")}
                    </label>
                    {mode === "edit" ? (
                      <input
                        type="text"
                        value={draft.rank}
                        onChange={(e) => setDraft({ ...draft, rank: e.target.value })}
                        className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      />
                    ) : (
                      <p className="text-sm text-foreground">{draft.rank}</p>
                    )}
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-muted-foreground">
                      {t("personnel.modal.fields.status")}
                    </label>
                    {mode === "edit" ? (
                      <select
                        value={draft.status}
                        onChange={(e) => setDraft({ ...draft, status: e.target.value as Status })}
                        className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        {(["Active", "On Leave", "Deployed", "Training"] as Status[]).map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <span
                        className={cn(
                          "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium",
                          STATUS_STYLES[draft.status],
                        )}
                      >
                        {draft.status}
                      </span>
                    )}
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    {t("personnel.modal.fields.role")}
                  </label>
                  {mode === "edit" ? (
                    <input
                      type="text"
                      value={draft.role}
                      onChange={(e) => setDraft({ ...draft, role: e.target.value })}
                      className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    />
                  ) : (
                    <p className="text-sm text-foreground">{draft.role}</p>
                  )}
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    {t("personnel.modal.fields.unit")}
                  </label>
                  {mode === "edit" ? (
                    <input
                      type="text"
                      value={draft.unit}
                      onChange={(e) => setDraft({ ...draft, unit: e.target.value })}
                      className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    />
                  ) : (
                    <p className="text-sm text-foreground">{draft.unit}</p>
                  )}
                </div>
              </div>

              <div className="mt-6 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={closeModal}
                  className="rounded-lg border border-border px-4 py-2 text-sm font-medium text-foreground transition-colors duration-300 hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {t("personnel.modal.cancel")}
                </button>
                {mode === "edit" ? (
                  <button
                    type="button"
                    onClick={saveDraft}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors duration-300 hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <Check className="h-4 w-4" aria-hidden="true" />
                    {t("personnel.modal.save")}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setMode("edit")}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors duration-300 hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <Edit className="h-4 w-4" aria-hidden="true" />
                    {t("personnel.table.actions")}
                  </button>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </main>
  );
}