"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { motion, AnimatePresence } from "framer-motion";
import { Search, X, Edit, Save, Plus, Calendar, Check, Clock, AlertTriangle, Lock, Eye, FileText } from 'lucide-react';
import { Reveal } from "@/components/Reveal";
import { cn } from "@/lib/utils";

type Condition = "Operational" | "Needs Repair" | "In Maintenance" | "Decommissioned";

interface Weapon {
  id: string;
  type: string;
  serial: string;
  condition: Condition;
  assignedTo: string;
}

interface MaintenanceEntry {
  id: string;
  date: string;
  description: string;
  technician: string;
}

const INITIAL_WEAPONS: Weapon[] = [
  { id: "w1", type: "M4 Carbine", serial: "SN-48217", condition: "Operational", assignedTo: "Sgt. R. Dalton" },
  { id: "w2", type: "M9 Pistol", serial: "SN-11093", condition: "Needs Repair", assignedTo: "Cpl. J. Weiss" },
  { id: "w3", type: "M240 Machine Gun", serial: "SN-77451", condition: "In Maintenance", assignedTo: "Armory Bay 3" },
  { id: "w4", type: "M24 Sniper Rifle", serial: "SN-33820", condition: "Operational", assignedTo: "Spc. L. Moreno" },
  { id: "w5", type: "M870 Shotgun", serial: "SN-90214", condition: "Decommissioned", assignedTo: "Armory Bay 1" },
  { id: "w6", type: "M320 Grenade Launcher", serial: "SN-56103", condition: "Operational", assignedTo: "Sgt. T. Okafor" },
];

const INITIAL_LOGS: Record<string, MaintenanceEntry[]> = {
  w1: [
    { id: "l1", date: "2024-02-14", description: "Routine bore inspection and lubrication", technician: "Spc. Reyes" },
    { id: "l2", date: "2023-11-02", description: "Replaced firing pin spring", technician: "Sgt. Dubois" },
  ],
  w2: [
    { id: "l3", date: "2024-05-01", description: "Jammed slide reported, pending teardown", technician: "Cpl. Nolan" },
  ],
  w3: [
    { id: "l4", date: "2024-04-20", description: "Barrel replacement in progress", technician: "WO1 Harker" },
    { id: "l5", date: "2024-01-09", description: "Feed tray inspection", technician: "Spc. Reyes" },
    { id: "l6", date: "2023-09-17", description: "Full strip clean and re-zero", technician: "Sgt. Dubois" },
  ],
  w4: [
    { id: "l7", date: "2024-03-11", description: "Scope recalibration after field test", technician: "WO1 Harker" },
  ],
  w5: [
    { id: "l8", date: "2022-06-30", description: "Decommissioned after frame fatigue found", technician: "Sgt. Dubois" },
  ],
  w6: [
    { id: "l9", date: "2024-05-18", description: "Trigger assembly cleaned and tested", technician: "Cpl. Nolan" },
  ],
};

function conditionBadgeClass(condition: Condition): string {
  switch (condition) {
    case "Operational":
      return "bg-primary/10 text-primary border-primary/20";
    case "Needs Repair":
      return "bg-accent text-foreground border-border";
    case "In Maintenance":
      return "bg-secondary text-foreground border-border";
    case "Decommissioned":
      return "bg-muted text-muted-foreground border-border";
  }
}

function ConditionIcon({ condition }: { condition: Condition }) {
  const cls = "h-3.5 w-3.5";
  switch (condition) {
    case "Operational":
      return <Check className={cls} aria-hidden="true" />;
    case "Needs Repair":
      return <AlertTriangle className={cls} aria-hidden="true" />;
    case "In Maintenance":
      return <Clock className={cls} aria-hidden="true" />;
    case "Decommissioned":
      return <Lock className={cls} aria-hidden="true" />;
  }
}

export default function WeaponsPage() {
  const t = useTranslations();

  const [weapons, setWeapons] = useState<Weapon[]>(INITIAL_WEAPONS);
  const [logs, setLogs] = useState<Record<string, MaintenanceEntry[]>>(INITIAL_LOGS);

  const [search, setSearch] = useState("");
  const [conditionFilter, setConditionFilter] = useState<string>("All");
  const [selectedId, setSelectedId] = useState<string>(INITIAL_WEAPONS[0]?.id ?? "");

  const [modalOpen, setModalOpen] = useState(false);
  const [draft, setDraft] = useState<Weapon | null>(null);

  const [logForm, setLogForm] = useState({ date: "", description: "", technician: "" });
  const [showLogForm, setShowLogForm] = useState(false);

  const conditions = useMemo(
    () => ["All", ...Array.from(new Set(weapons.map((w) => w.condition)))],
    [weapons],
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return weapons.filter((w) => {
      const matchesCondition = conditionFilter === "All" || w.condition === conditionFilter;
      const matchesSearch =
        q === "" ||
        w.type.toLowerCase().includes(q) ||
        w.serial.toLowerCase().includes(q) ||
        w.assignedTo.toLowerCase().includes(q);
      return matchesCondition && matchesSearch;
    });
  }, [weapons, search, conditionFilter]);

  const totals = useMemo(() => {
    const operational = weapons.filter((w) => w.condition === "Operational").length;
    const needsRepair = weapons.filter((w) => w.condition === "Needs Repair").length;
    const assigned = weapons.filter((w) => !w.assignedTo.toLowerCase().includes("armory")).length;
    return { total: weapons.length, operational, needsRepair, assigned };
  }, [weapons]);

  const selectedWeapon = weapons.find((w) => w.id === selectedId) ?? null;
  const selectedLogs = selectedId ? logs[selectedId] ?? [] : [];

  function openEdit(weapon: Weapon) {
    setDraft({ ...weapon });
    setModalOpen(true);
  }

  function closeModal() {
    setModalOpen(false);
    setDraft(null);
  }

  function saveDraft() {
    if (!draft) return;
    setWeapons((prev) => prev.map((w) => (w.id === draft.id ? draft : w)));
    closeModal();
  }

  function submitLogEntry() {
    if (!selectedId || !logForm.description.trim() || !logForm.technician.trim() || !logForm.date) return;
    const entry: MaintenanceEntry = {
      id: `${selectedId}-${Date.now()}`,
      date: logForm.date,
      description: logForm.description.trim(),
      technician: logForm.technician.trim(),
    };
    setLogs((prev) => ({ ...prev, [selectedId]: [entry, ...(prev[selectedId] ?? [])].slice(0, 6) }));
    setLogForm({ date: "", description: "", technician: "" });
    setShowLogForm(false);
  }

  const stats: { value: string; label: string; icon: typeof Check }[] = [
    { value: String(totals.total), label: t("weapons.stats.total"), icon: FileText },
    { value: String(totals.operational), label: t("weapons.stats.operational"), icon: Check },
    { value: String(totals.needsRepair), label: t("weapons.stats.needsRepair"), icon: AlertTriangle },
    { value: String(totals.assigned), label: t("weapons.stats.assigned"), icon: Lock },
  ];

  return (
    <main className="bg-background text-foreground">
      <Reveal>
        <section className="border-b border-border bg-mesh">
          <div className="mx-auto max-w-6xl px-6 py-16 md:py-20">
            <p className="text-sm font-medium uppercase tracking-wide text-primary">
              {t("weapons.header.eyebrow")}
            </p>
            <h1 className="mt-3 text-balance font-display text-4xl font-bold tracking-tight md:text-5xl">
              {t("weapons.header.title")}
            </h1>
            <p className="mt-4 max-w-2xl text-pretty leading-relaxed text-muted-foreground">
              {t("weapons.header.subtitle")}
            </p>

            <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-4">
              {stats.map((s) => (
                <div
                  key={s.label}
                  className="glass rounded-2xl border border-border p-5 shadow-glow transition hover:-translate-y-1 motion-reduce:transition-none"
                >
                  <s.icon className="h-5 w-5 text-primary" aria-hidden="true" />
                  <div className="mt-3 text-2xl font-bold tracking-tight">{s.value}</div>
                  <div className="mt-1 text-sm text-muted-foreground">{s.label}</div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </Reveal>

      <Reveal delay={0.05}>
        <section className="mx-auto max-w-6xl px-6 py-14">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative w-full sm:max-w-xs">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <label htmlFor="weapon-search" className="sr-only">
                {t("weapons.filters.searchLabel")}
              </label>
              <input
                id="weapon-search"
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={t("weapons.filters.searchPlaceholder")}
                className="w-full rounded-lg border border-border bg-card py-2.5 pl-9 pr-3 text-sm text-card-foreground outline-none transition focus-visible:ring-2 focus-visible:ring-ring"
              />
            </div>

            <div className="flex flex-wrap gap-2">
              {conditions.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setConditionFilter(c)}
                  className={cn(
                    "rounded-full border px-4 py-1.5 text-sm font-medium transition",
                    conditionFilter === c
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-card text-muted-foreground hover:text-foreground",
                  )}
                >
                  {c === "All" ? t("weapons.filters.allConditions") : c}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-8 overflow-hidden rounded-2xl border border-border bg-card shadow-[0_1px_2px_rgba(0,0,0,0.04),0_8px_24px_-8px_rgba(0,0,0,0.12)]">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-left text-sm">
                <thead>
                  <tr className="border-b border-border bg-muted/40 text-xs uppercase tracking-wide text-muted-foreground">
                    <th className="px-5 py-3 font-semibold">{t("weapons.table.type")}</th>
                    <th className="px-5 py-3 font-semibold">{t("weapons.table.serial")}</th>
                    <th className="px-5 py-3 font-semibold">{t("weapons.table.condition")}</th>
                    <th className="px-5 py-3 font-semibold">{t("weapons.table.assignedTo")}</th>
                    <th className="px-5 py-3 font-semibold text-right">{t("weapons.table.actions")}</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((w) => (
                    <tr
                      key={w.id}
                      onClick={() => setSelectedId(w.id)}
                      className={cn(
                        "cursor-pointer border-b border-border/60 transition last:border-b-0 hover:bg-muted/30",
                        selectedId === w.id && "bg-primary/5",
                      )}
                    >
                      <td className="px-5 py-4 font-medium">{w.type}</td>
                      <td className="px-5 py-4 text-muted-foreground">{w.serial}</td>
                      <td className="px-5 py-4">
                        <span
                          className={cn(
                            "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium",
                            conditionBadgeClass(w.condition),
                          )}
                        >
                          <ConditionIcon condition={w.condition} />
                          {w.condition}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-muted-foreground">{w.assignedTo}</td>
                      <td className="px-5 py-4">
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedId(w.id);
                            }}
                            aria-label={t("weapons.table.viewAria", { type: w.type })}
                            className="inline-flex items-center gap-1 rounded-lg border border-border px-2.5 py-1.5 text-xs font-medium text-muted-foreground transition hover:text-foreground"
                          >
                            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                            {t("weapons.table.viewButton")}
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              openEdit(w);
                            }}
                            aria-label={t("weapons.table.editAria", { type: w.type })}
                            className="inline-flex items-center gap-1 rounded-lg bg-primary px-2.5 py-1.5 text-xs font-medium text-primary-foreground transition hover:opacity-90"
                          >
                            <Edit className="h-3.5 w-3.5" aria-hidden="true" />
                            {t("weapons.table.editButton")}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {filtered.length === 0 && (
                    <tr>
                      <td colSpan={5} className="px-5 py-10 text-center text-muted-foreground">
                        {t("weapons.table.empty")}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      </Reveal>

      <Reveal delay={0.1}>
        <section className="border-t border-border bg-muted/20">
          <div className="mx-auto max-w-6xl px-6 py-14">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h2 className="font-display text-2xl font-bold tracking-tight">
                  {t("weapons.maintenance.title")}
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  {selectedWeapon
                    ? t("weapons.maintenance.subtitle", { type: selectedWeapon.type, serial: selectedWeapon.serial })
                    : t("weapons.maintenance.noSelection")}
                </p>
              </div>
              {selectedWeapon && (
                <button
                  type="button"
                  onClick={() => setShowLogForm((v) => !v)}
                  className="inline-flex items-center gap-2 self-start rounded-lg border border-primary/30 bg-primary/10 px-4 py-2 text-sm font-medium text-primary transition hover:bg-primary/15"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  {t("weapons.maintenance.addButton")}
                </button>
              )}
            </div>

            <AnimatePresence>
              {showLogForm && selectedWeapon && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.3, ease: "easeOut" }}
                  className="mt-6 overflow-hidden rounded-2xl border border-border bg-card p-5"
                >
                  <h3 className="text-sm font-semibold">{t("weapons.maintenance.formTitle")}</h3>
                  <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <div>
                      <label htmlFor="log-date" className="mb-1 block text-xs font-medium text-muted-foreground">
                        {t("weapons.maintenance.dateLabel")}
                      </label>
                      <input
                        id="log-date"
                        type="date"
                        value={logForm.date}
                        onChange={(e) => setLogForm((f) => ({ ...f, date: e.target.value }))}
                        className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      />
                    </div>
                    <div>
                      <label htmlFor="log-tech" className="mb-1 block text-xs font-medium text-muted-foreground">
                        {t("weapons.maintenance.technicianLabel")}
                      </label>
                      <input
                        id="log-tech"
                        type="text"
                        value={logForm.technician}
                        onChange={(e) => setLogForm((f) => ({ ...f, technician: e.target.value }))}
                        className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      />
                    </div>
                    <div>
                      <label htmlFor="log-desc" className="mb-1 block text-xs font-medium text-muted-foreground">
                        {t("weapons.maintenance.descriptionLabel")}
                      </label>
                      <input
                        id="log-desc"
                        type="text"
                        value={logForm.description}
                        onChange={(e) => setLogForm((f) => ({ ...f, description: e.target.value }))}
                        className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      />
                    </div>
                  </div>
                  <div className="mt-4 flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setShowLogForm(false)}
                      className="rounded-lg border border-border px-4 py-2 text-sm font-medium text-muted-foreground transition hover:text-foreground"
                    >
                      {t("weapons.maintenance.cancelButton")}
                    </button>
                    <button
                      type="button"
                      onClick={submitLogEntry}
                      className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition hover:opacity-90"
                    >
                      <Save className="h-4 w-4" aria-hidden="true" />
                      {t("weapons.maintenance.submitLabel")}
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="mt-8 space-y-4">
              {selectedLogs.length === 0 && (
                <p className="rounded-2xl border border-dashed border-border bg-card px-5 py-8 text-center text-sm text-muted-foreground">
                  {t("weapons.maintenance.emptyState")}
                </p>
              )}
              {selectedLogs.map((entry) => (
                <div
                  key={entry.id}
                  className="flex flex-col gap-2 rounded-2xl border border-border bg-card p-5 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex items-start gap-3">
                    <div className="mt-0.5 rounded-full bg-primary/10 p-2 text-primary">
                      <Calendar className="h-4 w-4" aria-hidden="true" />
                    </div>
                    <div>
                      <p className="font-medium text-card-foreground">{entry.description}</p>
                      <p className="mt-1 text-sm text-muted-foreground">
                        {t("weapons.maintenance.byLine", { technician: entry.technician })}
                      </p>
                    </div>
                  </div>
                  <span className="text-sm text-muted-foreground">{entry.date}</span>
                </div>
              ))}
            </div>
          </div>
        </section>
      </Reveal>

      <AnimatePresence>
        {modalOpen && draft && (
          <>
            <motion.div
              key="overlay"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={closeModal}
              className="fixed inset-0 z-40 bg-foreground/40 backdrop-blur-sm"
            />
            <motion.div
              key="panel"
              role="dialog"
              aria-modal="true"
              aria-labelledby="weapon-modal-title"
              initial={{ opacity: 0, scale: 0.95, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 12 }}
              transition={{ duration: 0.25, ease: "easeOut" }}
              className="fixed left-1/2 top-1/2 z-50 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-border bg-card p-6 shadow-[0_1px_2px_rgba(0,0,0,0.04),0_8px_24px_-8px_rgba(0,0,0,0.3)]"
            >
              <div className="flex items-center justify-between">
                <h3 id="weapon-modal-title" className="font-display text-lg font-bold tracking-tight">
                  {t("weapons.modal.title")}
                </h3>
                <button
                  type="button"
                  onClick={closeModal}
                  aria-label={t("weapons.modal.closeLabel")}
                  className="rounded-lg p-1.5 text-muted-foreground transition hover:bg-muted hover:text-foreground"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>

              <div className="mt-5 space-y-4">
                <div>
                  <label htmlFor="edit-type" className="mb-1 block text-xs font-medium text-muted-foreground">
                    {t("weapons.modal.typeLabel")}
                  </label>
                  <input
                    id="edit-type"
                    type="text"
                    value={draft.type}
                    onChange={(e) => setDraft((d) => (d ? { ...d, type: e.target.value } : d))}
                    className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  />
                </div>
                <div>
                  <label htmlFor="edit-serial" className="mb-1 block text-xs font-medium text-muted-foreground">
                    {t("weapons.modal.serialLabel")}
                  </label>
                  <input
                    id="edit-serial"
                    type="text"
                    value={draft.serial}
                    onChange={(e) => setDraft((d) => (d ? { ...d, serial: e.target.value } : d))}
                    className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  />
                </div>
                <div>
                  <label htmlFor="edit-condition" className="mb-1 block text-xs font-medium text-muted-foreground">
                    {t("weapons.modal.conditionLabel")}
                  </label>
                  <select
                    id="edit-condition"
                    value={draft.condition}
                    onChange={(e) =>
                      setDraft((d) => (d ? { ...d, condition: e.target.value as Condition } : d))
                    }
                    className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <option value="Operational">Operational</option>
                    <option value="Needs Repair">Needs Repair</option>
                    <option value="In Maintenance">In Maintenance</option>
                    <option value="Decommissioned">Decommissioned</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="edit-assigned" className="mb-1 block text-xs font-medium text-muted-foreground">
                    {t("weapons.modal.assignedToLabel")}
                  </label>
                  <input
                    id="edit-assigned"
                    type="text"
                    value={draft.assignedTo}
                    onChange={(e) => setDraft((d) => (d ? { ...d, assignedTo: e.target.value } : d))}
                    className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  />
                </div>
              </div>

              <div className="mt-6 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={closeModal}
                  className="rounded-lg border border-border px-4 py-2 text-sm font-medium text-muted-foreground transition hover:text-foreground"
                >
                  {t("weapons.modal.cancelButton")}
                </button>
                <button
                  type="button"
                  onClick={saveDraft}
                  className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition hover:opacity-90"
                >
                  <Save className="h-4 w-4" aria-hidden="true" />
                  {t("weapons.modal.saveButton")}
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </main>
  );
}