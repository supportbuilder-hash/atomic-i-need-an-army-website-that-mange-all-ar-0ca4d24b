"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { User, Lock, Activity, FileText, Settings, Eye, AlertCircle, ArrowRight } from 'lucide-react';
import { Reveal } from "@/components/Reveal";

type CapabilityItem = { title: string; description: string };
type RoleItem = { role: string; description: string; access: string };
type ModuleCopy = { title: string; description: string; cta: string };
type SecurityItem = { title: string; description: string };

const CAPABILITY_ICONS = [User, Lock, Activity, FileText];
const ROLE_ICONS = [Settings, Eye, User];
const SECURITY_ICONS = [Lock, FileText, AlertCircle];

const MODULE_LINKS: { href: string; image: string }[] = [
  { href: "/personnel", image: "https://titoaistorageaccount.blob.core.windows.net/titoai-storage/site-images/351492c680e44f95b5ca6c55a39e2f79.jpg" },
  { href: "/weapons", image: "https://titoaistorageaccount.blob.core.windows.net/titoai-storage/site-images/a925e8c466634756ba94291bb68d85ff.jpg" },
  { href: "/dashboard", image: "https://titoaistorageaccount.blob.core.windows.net/titoai-storage/site-images/9d5ad370b7aa414d87d8b98a15419448.jpg" },
];

export default function Home() {
  const t = useTranslations();

  const capabilities = (Array.isArray(t.raw("home.capabilities.items")) ? t.raw("home.capabilities.items") : []) as CapabilityItem[];
  const roles = (Array.isArray(t.raw("home.roles.items")) ? t.raw("home.roles.items") : []) as RoleItem[];
  const moduleCopy = (Array.isArray(t.raw("home.modules.items")) ? t.raw("home.modules.items") : []) as ModuleCopy[];
  const security = (Array.isArray(t.raw("home.security.items")) ? t.raw("home.security.items") : []) as SecurityItem[];

  return (
    <main className="bg-background text-foreground">
      {/* HERO */}
      <Reveal>
        <section id="home" className="relative overflow-hidden bg-mesh">
          <div className="mx-auto grid max-w-6xl gap-12 px-6 py-24 md:grid-cols-2 md:items-center md:py-32">
            <div>
              <span className="inline-flex items-center rounded-full border border-border bg-card px-3 py-1 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                {t("home.hero.eyebrow")}
              </span>
              <h1 className="mt-6 text-balance text-4xl font-bold leading-tight tracking-tight md:text-5xl lg:text-6xl">
                <span className="text-gradient">{t("home.hero.title")}</span>
              </h1>
              <p className="mt-6 max-w-xl text-pretty text-lg leading-relaxed text-muted-foreground">
                {t("home.hero.subtitle")}
              </p>
              <div className="mt-10 flex flex-wrap items-center gap-4">
                <Link
                  href="/login"
                  className="group inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground shadow-glow transition-all duration-300 ease-out hover:-translate-y-0.5 hover:shadow-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  {t("home.hero.primaryCta")}
                  <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" aria-hidden="true" />
                </Link>
                <Link
                  href="/personnel"
                  className="inline-flex items-center gap-2 rounded-lg border border-border bg-card px-6 py-3 text-sm font-semibold text-foreground transition-all duration-300 ease-out hover:-translate-y-0.5 hover:shadow-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  {t("home.hero.secondaryCta")}
                </Link>
              </div>
            </div>
            <div className="relative">
              <div className="glass-strong rounded-2xl p-6 shadow-glow">
                <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  {t("home.hero.statusEyebrow")}
                </p>
                <ul className="mt-4 space-y-3">
                  <li className="flex items-center justify-between rounded-lg bg-background/40 px-4 py-3">
                    <span className="flex items-center gap-2 text-sm font-medium">
                      <Activity className="h-4 w-4 text-primary" aria-hidden="true" />
                      {t("home.hero.statusReadinessLabel")}
                    </span>
                    <span className="text-sm text-muted-foreground">{t("home.hero.statusReadinessValue")}</span>
                  </li>
                  <li className="flex items-center justify-between rounded-lg bg-background/40 px-4 py-3">
                    <span className="flex items-center gap-2 text-sm font-medium">
                      <Lock className="h-4 w-4 text-primary" aria-hidden="true" />
                      {t("home.hero.statusAccessLabel")}
                    </span>
                    <span className="text-sm text-muted-foreground">{t("home.hero.statusAccessValue")}</span>
                  </li>
                  <li className="flex items-center justify-between rounded-lg bg-background/40 px-4 py-3">
                    <span className="flex items-center gap-2 text-sm font-medium">
                      <FileText className="h-4 w-4 text-primary" aria-hidden="true" />
                      {t("home.hero.statusAuditLabel")}
                    </span>
                    <span className="text-sm text-muted-foreground">{t("home.hero.statusAuditValue")}</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </section>
      </Reveal>

      {/* CAPABILITIES */}
      <Reveal>
        <section id="capabilities" className="mx-auto max-w-6xl px-6 py-20 md:py-28">
          <div className="max-w-2xl">
            <span className="text-xs font-semibold uppercase tracking-wide text-primary">
              {t("home.capabilities.eyebrow")}
            </span>
            <h2 className="mt-3 text-balance text-3xl font-bold tracking-tight md:text-4xl">
              {t("home.capabilities.title")}
            </h2>
            <p className="mt-4 text-pretty leading-relaxed text-muted-foreground">
              {t("home.capabilities.subtitle")}
            </p>
          </div>
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {capabilities.map((item, i) => {
              const Icon = CAPABILITY_ICONS[i % CAPABILITY_ICONS.length]!;
              return (
                <Reveal key={item.title} delay={i * 0.08}>
                  <div className="surface-elevated h-full rounded-2xl border border-border bg-card p-6 transition-all duration-300 ease-out hover:-translate-y-1 motion-reduce:transition-none">
                    <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-primary/10">
                      <Icon className="h-5 w-5 text-primary" aria-hidden="true" />
                    </div>
                    <h3 className="mt-4 text-lg font-semibold">{item.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{item.description}</p>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </section>
      </Reveal>

      {/* ROLES */}
      <Reveal>
        <section id="roles" className="bg-muted">
          <div className="mx-auto max-w-6xl px-6 py-20 md:py-28">
            <div className="grid gap-12 md:grid-cols-[0.8fr_1.2fr]">
              <div>
                <span className="text-xs font-semibold uppercase tracking-wide text-primary">
                  {t("home.roles.eyebrow")}
                </span>
                <h2 className="mt-3 text-balance text-3xl font-bold tracking-tight md:text-4xl">
                  {t("home.roles.title")}
                </h2>
                <p className="mt-4 text-pretty leading-relaxed text-muted-foreground">
                  {t("home.roles.subtitle")}
                </p>
              </div>
              <div className="space-y-4">
                {roles.map((item, i) => {
                  const Icon = ROLE_ICONS[i % ROLE_ICONS.length]!;
                  return (
                    <Reveal key={item.role} delay={i * 0.08}>
                      <div className="flex gap-4 rounded-2xl border border-border bg-card p-6">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                          <Icon className="h-5 w-5 text-primary" aria-hidden="true" />
                        </div>
                        <div>
                          <h3 className="text-lg font-semibold">{item.role}</h3>
                          <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{item.description}</p>
                          <p className="mt-2 text-xs font-medium uppercase tracking-wide text-primary">{item.access}</p>
                        </div>
                      </div>
                    </Reveal>
                  );
                })}
              </div>
            </div>
          </div>
        </section>
      </Reveal>

      {/* MODULES */}
      <Reveal>
        <section id="modules" className="mx-auto max-w-6xl px-6 py-20 md:py-28">
          <div className="max-w-2xl">
            <span className="text-xs font-semibold uppercase tracking-wide text-primary">
              {t("home.modules.eyebrow")}
            </span>
            <h2 className="mt-3 text-balance text-3xl font-bold tracking-tight md:text-4xl">
              {t("home.modules.title")}
            </h2>
            <p className="mt-4 text-pretty leading-relaxed text-muted-foreground">
              {t("home.modules.subtitle")}
            </p>
          </div>
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {moduleCopy.map((item, i) => {
              const link = MODULE_LINKS[i % MODULE_LINKS.length]!;
              return (
                <Reveal key={item.title} delay={i * 0.08}>
                  <Link
                    href={link.href}
                    className="group block overflow-hidden rounded-2xl border border-border bg-card transition-all duration-300 ease-out hover:-translate-y-1"
                  >
                    <div className="aspect-[4/3] overflow-hidden">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={link.image}
                        alt={item.title}
                        className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-105"
                      />
                    </div>
                    <div className="p-6">
                      <h3 className="text-lg font-semibold">{item.title}</h3>
                      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{item.description}</p>
                      <span className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-primary">
                        {item.cta}
                        <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" aria-hidden="true" />
                      </span>
                    </div>
                  </Link>
                </Reveal>
              );
            })}
          </div>
        </section>
      </Reveal>

      {/* SECURITY */}
      <Reveal>
        <section id="security" className="bg-muted">
          <div className="mx-auto max-w-6xl px-6 py-20 md:py-28">
            <div className="max-w-2xl">
              <span className="text-xs font-semibold uppercase tracking-wide text-primary">
                {t("home.security.eyebrow")}
              </span>
              <h2 className="mt-3 text-balance text-3xl font-bold tracking-tight md:text-4xl">
                {t("home.security.title")}
              </h2>
              <p className="mt-4 text-pretty leading-relaxed text-muted-foreground">
                {t("home.security.subtitle")}
              </p>
            </div>
            <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {security.map((item, i) => {
                const Icon = SECURITY_ICONS[i % SECURITY_ICONS.length]!;
                return (
                  <Reveal key={item.title} delay={i * 0.08}>
                    <div className="surface-elevated h-full rounded-2xl border border-border bg-card p-6 transition-all duration-300 ease-out hover:-translate-y-1 motion-reduce:transition-none">
                      <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-primary/10">
                        <Icon className="h-5 w-5 text-primary" aria-hidden="true" />
                      </div>
                      <h3 className="mt-4 text-lg font-semibold">{item.title}</h3>
                      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{item.description}</p>
                    </div>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </section>
      </Reveal>
    </main>
  );
}
