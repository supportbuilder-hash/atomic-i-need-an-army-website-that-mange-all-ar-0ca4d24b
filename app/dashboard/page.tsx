"use client";

import { useState, type ComponentType } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { Layout, User, Lock, Activity, FileText, AlertTriangle, Menu, X, ArrowRight, Clock, Info } from 'lucide-react';
import { useTranslations } from "next-intl";
import { Reveal } from "@/components/Reveal";
import { staggerContainer, fadeInUp } from "@/lib/motion";

type StatItem = { icon: string; value: string; label: string };
type AlertItem = { id: string; severity: "high" | "medium" | "low"; message: string; time: string };
type QuickActionItem = { icon: string; label: string; href: string | null };
type ActivityItem = { id: string; actor: string; action: string; target: string; time: string };

type IconComponent = ComponentType<{ className?: string }>;

const STAT_ICONS: Record<string, IconComponent> = {
  users: User,
  weapons: Lock,
  vehicles: Activity,
  alerts: AlertTriangle,
};

const ACTION_ICONS: Record<string, IconComponent> = {
  users: User,
  weapons: Lock,
  vehicles: Activity,
  reports: FileText,
};

const SEVERITY_STYLES: Record<AlertItem["severity"], string> = {
  high: "bg-primary text-primary-foreground",
  medium: "bg-secondary text-foreground",
  low: "bg-muted text-muted-foreground",
};

export default function DashboardPage() {
  const t = useTranslations();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [dismissedAlerts, setDismissedAlerts] = useState<string[]>([]);

  const statItems = (Array.isArray(t.raw("dashboard.stats.items")) ? t.raw("dashboard.stats.items") : []) as StatItem[];
  const alertItems = (Array.isArray(t.raw("dashboard.alerts.items")) ? t.raw("dashboard.alerts.items") : []) as AlertItem[];
  const quickActionItems = (Array.isArray(t.raw("dashboard.quickActions.items"))
    ? t.raw("dashboard.quickActions.items")
    : []) as QuickActionItem[];
  const activityItems = (Array.isArray(t.raw("dashboard.activity.items"))
    ? t.raw("dashboard.activity.items")
    : []) as ActivityItem[];

  const visibleAlerts = alertItems.filter((a) => !dismissedAlerts.includes(a.id));

  const sidebarLabels = {
    dashboard: t("dashboard.sidebar.dashboard"),
    personnel: t("dashboard.sidebar.personnel"),
    weapons: t("dashboard.sidebar.weapons"),
    vehicles: t("dashboard.sidebar.vehicles"),
    reports: t("dashboard.sidebar.reports"),
  };

  const sidebarItems: { icon: IconComponent; label: string; href: string | null; active: boolean }[] = [
    { icon: Layout, label: sidebarLabels.dashboard, href: "/dashboard", active: true },
    { icon: User, label: sidebarLabels.personnel, href: "/personnel", active: false },
    { icon: Lock, label: sidebarLabels.weapons, href: "/weapons", active: false },
    { icon: Activity, label: sidebarLabels.vehicles, href: null, active: false },
    { icon: FileText, label: sidebarLabels.reports, href: null, active: false },
  ];

  const comingSoonLabel = t("dashboard.sidebar.comingSoon");

  const SidebarContent = () => (
    <nav className="flex flex-col gap-1 p-6">
      <div className="mb-6 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
        {t("dashboard.sidebar.title")}
      </div>
      {sidebarItems.map((item) =>
        item.href ? (
          <Link
            key={item.label}
            href={item.href}
            className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-300 ease-out ${
              item.active
                ? "bg-primary text-primary-foreground shadow-glow"
                : "text-foreground/80 hover:bg-muted hover:text-foreground"
            }`}
          >
            <item.icon className="h-4 w-4" aria-hidden="true" />
            {item.label}
          </Link>
        ) : (
          <div
            key={item.label}
            className="flex items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-muted-foreground"
          >
            <span className="flex items-center gap-3">
              <item.icon className="h-4 w-4" aria-hidden="true" />
              {item.label}
            </span>
            <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
              {comingSoonLabel}
            </span>
          </div>
        )
      )}
    </nav>
  );

  return (
    <main className="min-h-screen bg-background">
      <div className="flex">
        <aside className="sticky top-0 hidden h-screen w-64 shrink-0 border-r border-border bg-card lg:flex lg:flex-col">
          <SidebarContent />
        </aside>

        <AnimatePresence>
          {sidebarOpen && (
            <div className="fixed inset-0 z-50 lg:hidden">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 bg-foreground/40"
                onClick={() => setSidebarOpen(false)}
              />
              <motion.aside
                initial={{ x: -280 }}
                animate={{ x: 0 }}
                exit={{ x: -280 }}
                transition={{ duration: 0.3, ease: "easeOut" }}
                className="relative z-10 h-full w-72 bg-card shadow-glow"
              >
                <div className="flex items-center justify-between border-b border-border p-4">
                  <span className="text-sm font-semibold text-foreground">{t("dashboard.sidebar.title")}</span>
                  <button
                    type="button"
                    aria-label={t("dashboard.sidebar.close")}
                    onClick={() => setSidebarOpen(false)}
                    className="rounded-lg p-2 text-foreground/70 hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <X className="h-5 w-5" aria-hidden="true" />
                  </button>
                </div>
                <SidebarContent />
              </motion.aside>
            </div>
          )}
        </AnimatePresence>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-3 border-b border-border bg-card px-4 py-4 lg:hidden">
            <button
              type="button"
              aria-label={t("dashboard.sidebar.open")}
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg p-2 text-foreground/80 hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>
            <span className="text-sm font-semibold text-foreground">{t("dashboard.sidebar.title")}</span>
          </div>

          <div className="mx-auto max-w-7xl space-y-14 px-4 py-10 sm:px-6 lg:px-10 lg:py-14">
            <Reveal>
              <div className="rounded-2xl bg-mesh p-8 sm:p-10">
                <p className="text-xs font-semibold uppercase tracking-widest text-primary">
                  {t("dashboard.hero.eyebrow")}
                </p>
                <h1 className="mt-3 text-balance text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
                  {t("dashboard.hero.title")}
                </h1>
                <p className="mt-3 max-w-2xl text-pretty leading-relaxed text-muted-foreground">
                  {t("dashboard.hero.subtitle")}
                </p>
              </div>
            </Reveal>

            <Reveal>
              <section aria-labelledby="stats-heading">
                <h2 id="stats-heading" className="mb-5 text-lg font-semibold tracking-tight text-foreground">
                  {t("dashboard.stats.title")}
                </h2>
                <motion.div
                  variants={staggerContainer}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true, margin: "-60px" }}
                  className="grid grid-cols-2 gap-4 lg:grid-cols-4"
                >
                  {statItems.map((stat, i) => {
                    const Icon = STAT_ICONS[stat.icon] ?? Info;
                    return (
                      <motion.div
                        key={i}
                        variants={fadeInUp}
                        className="surface-elevated rounded-2xl border border-border bg-card p-5"
                      >
                        <div className="flex items-center justify-between">
                          <div className="rounded-lg bg-primary/10 p-2">
                            <Icon className="h-5 w-5 text-primary" aria-hidden="true" />
                          </div>
                        </div>
                        <div className="mt-4 text-3xl font-bold tracking-tight text-foreground">{stat.value}</div>
                        <div className="mt-1 text-sm text-muted-foreground">{stat.label}</div>
                      </motion.div>
                    );
                  })}
                </motion.div>
              </section>
            </Reveal>

            <Reveal>
              <section aria-labelledby="alerts-heading">
                <div className="mb-5 flex items-center justify-between">
                  <h2 id="alerts-heading" className="text-lg font-semibold tracking-tight text-foreground">
                    {t("dashboard.alerts.title")}
                  </h2>
                  <span className="rounded-full bg-muted px-3 py-1 text-xs font-medium text-muted-foreground">
                    {visibleAlerts.length}
                  </span>
                </div>
                {visibleAlerts.length === 0 ? (
                  <div className="rounded-2xl border border-border bg-card p-6 text-center text-sm text-muted-foreground">
                    {t("dashboard.alerts.empty")}
                  </div>
                ) : (
                  <div className="space-y-3">
                    {visibleAlerts.map((alert) => (
                      <div
                        key={alert.id}
                        className="flex items-start gap-4 rounded-xl border border-border bg-card p-4 transition-all duration-300 ease-out"
                      >
                        <span
                          className={`mt-0.5 rounded-full p-1.5 ${SEVERITY_STYLES[alert.severity] ?? SEVERITY_STYLES.low}`}
                        >
                          <AlertTriangle className="h-4 w-4" aria-hidden="true" />
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-medium leading-relaxed text-foreground">{alert.message}</p>
                          <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
                            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                            {alert.time}
                          </p>
                        </div>
                        <button
                          type="button"
                          aria-label={t("dashboard.alerts.dismiss")}
                          onClick={() => setDismissedAlerts((prev) => [...prev, alert.id])}
                          className="rounded-lg p-1.5 text-foreground/50 hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                          <X className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </Reveal>

            <Reveal>
              <section aria-labelledby="quick-actions-heading">
                <h2 id="quick-actions-heading" className="mb-1 text-lg font-semibold tracking-tight text-foreground">
                  {t("dashboard.quickActions.title")}
                </h2>
                <p className="mb-5 text-sm text-muted-foreground">{t("dashboard.quickActions.subtitle")}</p>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {quickActionItems.map((action, i) => {
                    const Icon = ACTION_ICONS[action.icon] ?? Info;
                    const body = (
                      <>
                        <div className="rounded-lg bg-primary/10 p-2.5">
                          <Icon className="h-5 w-5 text-primary" aria-hidden="true" />
                        </div>
                        <div className="mt-4 flex items-center justify-between">
                          <span className="text-sm font-semibold text-foreground">{action.label}</span>
                          {action.href ? (
                            <ArrowRight className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
                          ) : (
                            <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
                              {comingSoonLabel}
                            </span>
                          )}
                        </div>
                      </>
                    );
                    return action.href ? (
                      <Link
                        key={i}
                        href={action.href}
                        className="surface-elevated rounded-2xl border border-border bg-card p-5 transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-glow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        {body}
                      </Link>
                    ) : (
                      <div
                        key={i}
                        className="cursor-not-allowed rounded-2xl border border-border bg-card p-5 opacity-60"
                      >
                        {body}
                      </div>
                    );
                  })}
                </div>
              </section>
            </Reveal>

            <Reveal>
              <section aria-labelledby="activity-heading">
                <h2 id="activity-heading" className="mb-1 text-lg font-semibold tracking-tight text-foreground">
                  {t("dashboard.activity.title")}
                </h2>
                <p className="mb-5 text-sm text-muted-foreground">{t("dashboard.activity.subtitle")}</p>
                <div className="max-h-96 overflow-y-auto rounded-2xl border border-border bg-card">
                  <ul className="divide-y divide-border">
                    {activityItems.map((item) => (
                      <li key={item.id} className="flex items-start gap-4 p-4">
                        <span className="mt-1 h-2 w-2 flex-shrink-0 rounded-full bg-primary" aria-hidden="true" />
                        <div className="min-w-0 flex-1">
                          <p className="text-sm leading-relaxed text-foreground">
                            <span className="font-semibold">{item.actor}</span> {item.action}{" "}
                            <span className="font-semibold">{item.target}</span>
                          </p>
                          <p className="mt-1 text-xs text-muted-foreground">{item.time}</p>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              </section>
            </Reveal>
          </div>
        </div>
      </div>
    </main>
  );
}