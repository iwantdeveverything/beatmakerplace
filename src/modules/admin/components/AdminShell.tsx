'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  BarChart3,
  CheckCircle2,
  Cloud,
  ExternalLink,
  HardDrive,
  LayoutDashboard,
  LayoutTemplate,
  LogOut,
  Menu,
  Music2,
  ShieldCheck,
  Store,
  X,
  AlertCircle,
} from 'lucide-react';
import type { AdminSectionId } from '../domain/admin-catalog.helpers';
import type { StoreSettings } from '../../settings/domain/store-settings.entity';
import type { AuthUser } from '../../auth/domain/auth.types';
import { AdminBadge } from './ui/AdminPrimitives';

export interface AdminToast {
  type: 'success' | 'error';
  message: string;
}

export interface AdminShellProps {
  activeSection: AdminSectionId;
  onSelectSection: (section: AdminSectionId) => void;
  beatsCount: number;
  licensesCount: number;
  settings: StoreSettings;
  user: AuthUser | null;
  onLogout: () => void;
  isCloudConnected: boolean;
  hasUnsavedChanges: boolean;
  hasBottomPlayer: boolean;
  headerAction?: React.ReactNode;
  toast: AdminToast | null;
  onDismissToast: () => void;
  children: React.ReactNode;
}

const SECTION_META: Record<
  AdminSectionId,
  { title: string; description: string }
> = {
  overview: {
    title: 'Resumen',
    description: 'Estado general de tu catálogo, precios y preparación de tienda.',
  },
  catalog: {
    title: 'Catálogo',
    description: 'Publica, edita, previsualiza y organiza todos tus instrumentales.',
  },
  licenses: {
    title: 'Licencias',
    description: 'Configura planes, precios base, entregables y beneficios incluidos.',
  },
  store: {
    title: 'Marca y Contacto',
    description: 'Personaliza tu identidad, portada, WhatsApp de ventas y preguntas frecuentes.',
  },
  analytics: {
    title: 'Analítica y Privacidad',
    description: 'Conecta medición de conversiones y el aviso de consentimiento de cookies.',
  },
};

export function AdminShell({
  activeSection,
  onSelectSection,
  beatsCount,
  licensesCount,
  settings,
  user,
  onLogout,
  isCloudConnected,
  hasUnsavedChanges,
  hasBottomPlayer,
  headerAction,
  toast,
  onDismissToast,
  children,
}: AdminShellProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const brandInitial = (settings.brandName.trim()[0] || 'B').toUpperCase();
  const userLabel = user?.displayName || user?.email || 'Productor';
  const userInitial = (userLabel.trim()[0] || 'A').toUpperCase();
  const meta = SECTION_META[activeSection];

  const handleNavClick = (section: AdminSectionId) => {
    onSelectSection(section);
    setMobileMenuOpen(false);
  };

  const renderSidebarContent = () => (
    <div className="flex h-full flex-col">
      {/* Studio Brand Header */}
      <div className="flex h-16 items-center justify-between border-b border-[rgba(148,184,224,0.12)] px-4">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#22d3ee]/35 bg-[#22d3ee]/12 text-sm font-black text-[#67e8f9]">
            {brandInitial}
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-[#eef4ff]">
              {settings.brandName}
            </p>
            <p className="text-[11px] text-[#7c90ad]">Panel de Estudio</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setMobileMenuOpen(false)}
          aria-label="Cerrar menú lateral"
          className="rounded-lg p-1.5 text-[#8ea1bd] hover:bg-[#131b29] hover:text-[#eef4ff] lg:hidden"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Connection Status Pill */}
      <div className="px-4 pt-4 pb-2">
        <div className="flex items-center justify-between rounded-xl border border-[rgba(148,184,224,0.12)] bg-[#0b1019] px-3 py-2 text-[11px]">
          <span className="inline-flex items-center gap-2 text-[#cbd5e1]">
            <span
              className={`h-2 w-2 rounded-full ${
                isCloudConnected ? 'bg-teal-400' : 'bg-amber-400'
              }`}
            />
            {isCloudConnected ? 'Sincronizado en la nube' : 'Modo local'}
          </span>
          {isCloudConnected ? (
            <Cloud className="h-3.5 w-3.5 text-teal-400" />
          ) : (
            <HardDrive className="h-3.5 w-3.5 text-amber-400" />
          )}
        </div>
      </div>

      {/* Navigation Groups */}
      <nav
        aria-label="Navegación del panel de administración"
        className="flex-1 space-y-6 overflow-y-auto px-3 py-4"
      >
        {/* Group 1: Gestión */}
        <div className="space-y-1">
          <p className="px-3 pb-1 text-[10px] font-semibold tracking-wider text-[#64748b] uppercase">
            Gestión
          </p>
          <NavButton
            active={activeSection === 'overview'}
            onClick={() => handleNavClick('overview')}
            icon={<LayoutDashboard className="h-4 w-4" />}
            label="Resumen"
          />
          <NavButton
            active={activeSection === 'catalog'}
            onClick={() => handleNavClick('catalog')}
            icon={<Music2 className="h-4 w-4" />}
            label="Catálogo"
            count={beatsCount}
          />
          <NavButton
            active={activeSection === 'licenses'}
            onClick={() => handleNavClick('licenses')}
            icon={<ShieldCheck className="h-4 w-4" />}
            label="Licencias"
            count={licensesCount}
          />
        </div>

        {/* Group 2: Tienda */}
        <div className="space-y-1">
          <p className="px-3 pb-1 text-[10px] font-semibold tracking-wider text-[#64748b] uppercase">
            Tienda
          </p>
          <NavButton
            active={activeSection === 'store'}
            onClick={() => handleNavClick('store')}
            icon={<Store className="h-4 w-4" />}
            label="Marca y Contacto"
          />
          <NavButton
            active={activeSection === 'analytics'}
            onClick={() => handleNavClick('analytics')}
            icon={<BarChart3 className="h-4 w-4" />}
            label="Analítica y Privacidad"
          />
        </div>

        {/* Group 3: Accesos */}
        <div className="space-y-1">
          <p className="px-3 pb-1 text-[10px] font-semibold tracking-wider text-[#64748b] uppercase">
            Accesos
          </p>
          <Link
            href="/admin/builder"
            className="flex items-center justify-between rounded-xl px-3 py-2 text-sm font-medium text-[#94a3b8] transition-colors hover:bg-[#131b29] hover:text-[#eef4ff]"
          >
            <span className="flex items-center gap-2.5">
              <LayoutTemplate className="h-4 w-4" />
              <span>Editor Visual</span>
            </span>
            <ExternalLink className="h-3.5 w-3.5 opacity-60" />
          </Link>
          <Link
            href="/"
            className="flex items-center justify-between rounded-xl px-3 py-2 text-sm font-medium text-[#94a3b8] transition-colors hover:bg-[#131b29] hover:text-[#eef4ff]"
          >
            <span className="flex items-center gap-2.5">
              <Store className="h-4 w-4" />
              <span>Ver Tienda</span>
            </span>
            <ExternalLink className="h-3.5 w-3.5 opacity-60" />
          </Link>
        </div>
      </nav>

      {/* Bottom User Footer */}
      <div className="border-t border-[rgba(148,184,224,0.12)] p-3">
        <div className="flex items-center gap-2.5 rounded-xl bg-[#0b1019] p-2.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[rgba(148,184,224,0.18)] bg-[#131b29] text-xs font-bold text-[#eef4ff]">
            {userInitial}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-medium text-[#eef4ff]">
              {user?.email || user?.displayName || 'Productor'}
            </p>
            <p className="text-[10px] text-[#7c90ad]">Administrador</p>
          </div>
          <button
            type="button"
            onClick={onLogout}
            title="Cerrar sesión"
            aria-label="Cerrar sesión"
            className="rounded-lg p-1.5 text-[#8ea1bd] transition-colors hover:bg-rose-500/15 hover:text-rose-300"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#090d14] text-[#eef4ff]">
      {/* Desktop Fixed Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 border-r border-[rgba(148,184,224,0.12)] bg-[#0c111a] lg:block">
        {renderSidebarContent()}
      </aside>

      {/* Mobile Slide-over Sidebar */}
      {mobileMenuOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="fixed inset-0 bg-[#04070d]/80 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="fixed inset-y-0 left-0 w-72 max-w-[85vw] border-r border-[rgba(148,184,224,0.16)] bg-[#0c111a] shadow-2xl">
            {renderSidebarContent()}
          </aside>
        </div>
      ) : null}

      {/* Main Workspace Column */}
      <div className="flex min-h-screen flex-col lg:pl-64">
        {/* Sticky Top Header */}
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-[rgba(148,184,224,0.12)] bg-[#090d14]/88 px-4 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Abrir menú lateral"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[rgba(148,184,224,0.16)] bg-[#0e141f] text-[#cbd5e1] lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-2.5">
                <h1 className="truncate text-base font-semibold tracking-tight text-[#eef4ff] sm:text-lg">
                  {meta.title}
                </h1>
                {hasUnsavedChanges ? (
                  <AdminBadge tone="amber" className="hidden sm:inline-flex">
                    Cambios sin guardar
                  </AdminBadge>
                ) : null}
              </div>
              <p className="hidden truncate text-xs text-[#7c90ad] sm:block">
                {meta.description}
              </p>
            </div>
          </div>

          {headerAction ? (
            <div className="flex shrink-0 items-center gap-2">{headerAction}</div>
          ) : null}
        </header>

        {/* Main Content */}
        <main
          className={`mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8 ${
            hasBottomPlayer ? 'pb-40 sm:pb-36' : 'pb-20'
          }`}
        >
          {children}
        </main>
      </div>

      {/* Toast Feedback */}
      {toast ? (
        <div
          role={toast.type === 'error' ? 'alert' : 'status'}
          className={`fixed right-4 z-[60] flex max-w-sm items-center gap-2.5 rounded-xl border px-4 py-3 text-xs font-medium shadow-[0_14px_32px_rgba(0,0,0,0.65)] backdrop-blur-md transition-all sm:right-6 ${
            hasBottomPlayer ? 'bottom-32 sm:bottom-28' : 'bottom-5'
          } ${
            toast.type === 'success'
              ? 'border-teal-500/35 bg-[#0b1f20]/95 text-teal-100'
              : 'border-rose-500/40 bg-[#251018]/95 text-rose-100'
          }`}
        >
          {toast.type === 'success' ? (
            <CheckCircle2 className="h-4 w-4 shrink-0 text-teal-400" />
          ) : (
            <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
          )}
          <span className="flex-1">{toast.message}</span>
          <button
            type="button"
            onClick={onDismissToast}
            aria-label="Cerrar notificación"
            className="rounded p-0.5 opacity-70 transition-opacity hover:opacity-100"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      ) : null}
    </div>
  );
}

interface NavButtonProps {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
  count?: number;
}

function NavButton({ active, onClick, icon, label, count }: NavButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-current={active ? 'page' : undefined}
      className={`flex w-full cursor-pointer items-center justify-between rounded-xl px-3 py-2 text-sm font-medium transition-colors ${
        active
          ? 'border border-[#22d3ee]/28 bg-[#22d3ee]/10 text-[#eef4ff]'
          : 'border border-transparent text-[#94a3b8] hover:bg-[#131b29] hover:text-[#eef4ff]'
      }`}
    >
      <span className="flex items-center gap-2.5">
        <span className={active ? 'text-[#22d3ee]' : 'text-[#7c90ad]'}>
          {icon}
        </span>
        <span>{label}</span>
      </span>
      {count !== undefined ? (
        <span
          className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-semibold tabular-nums ${
            active
              ? 'bg-[#22d3ee]/20 text-[#67e8f9]'
              : 'bg-[#131b29] text-[#7c90ad]'
          }`}
        >
          {count}
        </span>
      ) : null}
    </button>
  );
}
