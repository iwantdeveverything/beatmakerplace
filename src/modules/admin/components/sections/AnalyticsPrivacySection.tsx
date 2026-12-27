'use client';

import React from 'react';
import { BarChart3, ShieldCheck } from 'lucide-react';
import type { StoreSettings } from '../../../settings/domain/store-settings.entity';
import { validateGtmContainerId } from '../../../compliance/domain/cookie-consent.entity';
import {
  AdminBadge,
  AdminCard,
  AdminCardHeader,
  AdminField,
  AdminInput,
  AdminSwitch,
  AdminUnsavedBar,
} from '../ui/AdminPrimitives';

export interface AnalyticsPrivacySectionProps {
  draft: StoreSettings;
  isDirty: boolean;
  saving: boolean;
  hasBottomPlayer: boolean;
  onChangeDraft: (next: StoreSettings) => void;
  onDiscard: () => void;
  onRequestSave: () => void;
}

export function AnalyticsPrivacySection({
  draft,
  isDirty,
  saving,
  hasBottomPlayer,
  onChangeDraft,
  onDiscard,
  onRequestSave,
}: AnalyticsPrivacySectionProps) {
  const gtmValue = (draft.gtmContainerId || '').trim().toUpperCase();
  const hasGtmValue = gtmValue.length > 0;
  const isGtmValid = validateGtmContainerId(gtmValue);

  return (
    <div className="space-y-6 pb-20">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Card 1: Google Tag Manager */}
        <AdminCard className="space-y-5">
          <AdminCardHeader
            title="Medición con Google Tag Manager"
            description="Conecta tu contenedor para medir escuchas, clics en licencias y aperturas de WhatsApp."
            icon={<BarChart3 className="h-4 w-4" />}
            action={
              hasGtmValue && isGtmValid ? (
                <AdminBadge tone="teal">Conectado</AdminBadge>
              ) : (
                <AdminBadge tone="neutral">Opcional</AdminBadge>
              )
            }
          />

          <AdminField
            label="ID de contenedor GTM"
            htmlFor="analytics-gtm-id"
            error={
              !isGtmValid
                ? 'Formato esperado: GTM-XXXXXXX (letras y números en mayúscula).'
                : undefined
            }
            hint="Déjalo vacío si no deseas cargar etiquetas externas de analítica."
          >
            <AdminInput
              id="analytics-gtm-id"
              type="text"
              value={draft.gtmContainerId || ''}
              onChange={(e) =>
                onChangeDraft({
                  ...draft,
                  gtmContainerId: e.target.value.toUpperCase(),
                })
              }
              placeholder="GTM-XXXXXXX"
              className="font-mono uppercase"
            />
          </AdminField>

          <div className="rounded-xl border border-[rgba(148,184,224,0.12)] bg-[#0b1019] p-4 text-xs leading-relaxed text-[#8ea1bd]">
            Los eventos de interacción de compra se envían respetando la elección de privacidad de cada visitante.
          </div>
        </AdminCard>

        {/* Card 2: Privacy & Consent Banner */}
        <AdminCard className="space-y-5">
          <AdminCardHeader
            title="Privacidad y cookies"
            description="Administra el aviso de consentimiento visible para los visitantes de tu tienda."
            icon={<ShieldCheck className="h-4 w-4" />}
            action={
              draft.cookieBannerEnabled !== false ? (
                <AdminBadge tone="teal">Activo</AdminBadge>
              ) : (
                <AdminBadge tone="amber">Desactivado</AdminBadge>
              )
            }
          />

          <div className="rounded-xl border border-[rgba(148,184,224,0.12)] bg-[#0b1019] p-4">
            <AdminSwitch
              id="privacy-cookie-banner-switch"
              checked={draft.cookieBannerEnabled !== false}
              onChange={(checked) =>
                onChangeDraft({ ...draft, cookieBannerEnabled: checked })
              }
              label="Mostrar aviso de consentimiento de cookies"
              description="Permite a los artistas aceptar o rechazar cookies de analítica y marketing antes de activar el seguimiento."
            />
          </div>

          <div className="rounded-xl border border-[rgba(148,184,224,0.12)] bg-[#0b1019] p-4 text-xs leading-relaxed text-[#8ea1bd]">
            Compatible con Google Consent Mode v2. Mantenerlo activo es recomendable si recibes visitas de Europa o usas campañas publicitarias.
          </div>
        </AdminCard>
      </div>

      <AdminUnsavedBar
        visible={isDirty}
        message="Tienes cambios sin guardar en analítica y privacidad"
        onDiscard={onDiscard}
        onSave={onRequestSave}
        saveLabel="Guardar cambios"
        saving={saving}
        hasBottomPlayer={hasBottomPlayer}
      />
    </div>
  );
}
