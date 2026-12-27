'use client';

import React, { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  HelpCircle,
  MessageCircle,
  Palette,
  Phone,
  Plus,
  Share2,
  Trash2,
} from 'lucide-react';
import {
  isSafeHttpUrl,
  sanitizeWhatsAppPhone,
  type FaqItem,
  type StoreSettings,
} from '../../../settings/domain/store-settings.entity';
import { CURRENCY_PRESETS, reorderList } from '../../domain/admin-catalog.helpers';
import {
  AdminBadge,
  AdminButton,
  AdminCard,
  AdminCardHeader,
  AdminField,
  AdminInput,
  AdminTextarea,
  AdminUnsavedBar,
} from '../ui/AdminPrimitives';

type StoreSubTab = 'identity' | 'whatsapp' | 'social' | 'faq';

export interface StoreBrandSectionProps {
  draft: StoreSettings;
  isDirty: boolean;
  saving: boolean;
  hasBottomPlayer: boolean;
  onChangeDraft: (next: StoreSettings) => void;
  onDiscard: () => void;
  onRequestSave: () => void;
}

const SUB_TABS: Array<{ id: StoreSubTab; label: string; icon: React.ReactNode }> = [
  { id: 'identity', label: 'Identidad y Portada', icon: <Palette className="h-3.5 w-3.5" /> },
  { id: 'whatsapp', label: 'WhatsApp y Moneda', icon: <Phone className="h-3.5 w-3.5" /> },
  { id: 'social', label: 'Redes Sociales', icon: <Share2 className="h-3.5 w-3.5" /> },
  { id: 'faq', label: 'Preguntas Frecuentes', icon: <HelpCircle className="h-3.5 w-3.5" /> },
];

export function StoreBrandSection({
  draft,
  isDirty,
  saving,
  hasBottomPlayer,
  onChangeDraft,
  onDiscard,
  onRequestSave,
}: StoreBrandSectionProps) {
  const [subTab, setSubTab] = useState<StoreSubTab>('identity');

  const cleanPhone = sanitizeWhatsAppPhone(draft.whatsAppPhone);
  const faqItems = draft.faqItems ?? [];
  const samplePrice = draft.licenseTiers[1]?.defaultPrice ?? draft.licenseTiers[0]?.defaultPrice ?? 49.99;
  const sampleTierName = draft.licenseTiers[1]?.name ?? draft.licenseTiers[0]?.name ?? 'Licencia Studio';

  const handleSocialChange = (
    key: 'instagram' | 'youtube' | 'spotify' | 'tiktok',
    value: string
  ) => {
    onChangeDraft({
      ...draft,
      socialLinks: {
        ...(draft.socialLinks ?? {}),
        [key]: value,
      },
    });
  };

  const handleAddFaq = () => {
    const next: FaqItem[] = [...faqItems, { question: '', answer: '' }];
    onChangeDraft({ ...draft, faqItems: next });
  };

  const handleUpdateFaq = (index: number, patch: Partial<FaqItem>) => {
    const next = faqItems.map((item, idx) =>
      idx === index ? { ...item, ...patch } : item
    );
    onChangeDraft({ ...draft, faqItems: next });
  };

  const handleMoveFaq = (fromIndex: number, toIndex: number) => {
    onChangeDraft({ ...draft, faqItems: reorderList(faqItems, fromIndex, toIndex) });
  };

  const handleRemoveFaq = (index: number) => {
    onChangeDraft({
      ...draft,
      faqItems: faqItems.filter((_, idx) => idx !== index),
    });
  };

  return (
    <div className="space-y-6 pb-20">
      {/* Sub-navigation Tabs */}
      <div
        role="tablist"
        aria-label="Secciones de marca y contacto"
        className="flex flex-wrap gap-1.5 rounded-2xl border border-[rgba(148,184,224,0.14)] bg-[#0c111a] p-1.5"
      >
        {SUB_TABS.map((tab) => {
          const active = subTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setSubTab(tab.id)}
              className={`inline-flex cursor-pointer items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-medium transition-colors ${
                active
                  ? 'bg-[#1a2436] text-[#eef4ff] shadow-xs'
                  : 'text-[#8ea1bd] hover:bg-[#131b29]/60 hover:text-[#eef4ff]'
              }`}
            >
              <span className={active ? 'text-[#22d3ee]' : 'text-[#64748b]'}>
                {tab.icon}
              </span>
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Sub-tab 1: Identity & Hero */}
      {subTab === 'identity' ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <AdminCard className="space-y-5 lg:col-span-7">
            <AdminCardHeader
              title="Identidad y portada"
              description="Define el nombre de tu estudio y los textos principales de tu tienda."
            />

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <AdminField label="Nombre de la marca / tienda" htmlFor="store-brand" required>
                <AdminInput
                  id="store-brand"
                  type="text"
                  maxLength={100}
                  value={draft.brandName}
                  onChange={(e) =>
                    onChangeDraft({ ...draft, brandName: e.target.value })
                  }
                  placeholder="Ej: Krono Studio Beats"
                />
              </AdminField>

              <AdminField label="Nombre artístico del productor" htmlFor="store-producer" required>
                <AdminInput
                  id="store-producer"
                  type="text"
                  value={draft.producerName}
                  onChange={(e) =>
                    onChangeDraft({ ...draft, producerName: e.target.value })
                  }
                  placeholder="Ej: KronoBeats"
                />
              </AdminField>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <AdminField label="Lema corto (Tagline)" htmlFor="store-tagline">
                <AdminInput
                  id="store-tagline"
                  type="text"
                  value={draft.tagline || ''}
                  onChange={(e) =>
                    onChangeDraft({ ...draft, tagline: e.target.value })
                  }
                  placeholder="Estudio Oficial de Instrumentales"
                />
              </AdminField>

              <AdminField label="Etiqueta superior de portada" htmlFor="store-hero-badge">
                <AdminInput
                  id="store-hero-badge"
                  type="text"
                  value={draft.heroBadgeText || ''}
                  onChange={(e) =>
                    onChangeDraft({ ...draft, heroBadgeText: e.target.value })
                  }
                  placeholder="Catálogo oficial · Licencias directas"
                />
              </AdminField>
            </div>

            <AdminField label="Título principal de portada" htmlFor="store-hero-title" required>
              <AdminInput
                id="store-hero-title"
                type="text"
                value={draft.heroTitle}
                onChange={(e) =>
                  onChangeDraft({ ...draft, heroTitle: e.target.value })
                }
                placeholder="Encuentra el sonido definitivo para tu próximo lanzamiento"
              />
            </AdminField>

            <AdminField label="Descripción de portada" htmlFor="store-hero-subtitle" required>
              <AdminTextarea
                id="store-hero-subtitle"
                rows={3}
                value={draft.heroSubtitle}
                onChange={(e) =>
                  onChangeDraft({ ...draft, heroSubtitle: e.target.value })
                }
              />
            </AdminField>
          </AdminCard>

          <AdminCard className="h-fit space-y-4 lg:col-span-5">
            <div className="flex items-center justify-between border-b border-[rgba(148,184,224,0.1)] pb-3">
              <span className="text-xs font-medium text-[#8ea1bd]">
                Vista previa de portada
              </span>
              <AdminBadge tone="cyan">Tienda</AdminBadge>
            </div>

            <div className="space-y-3 rounded-2xl border border-[rgba(148,184,224,0.12)] bg-[#090d14] p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#eef4ff]">
                  {draft.brandName || 'Tu Marca'}
                </span>
                <span className="text-[10px] text-[#7c90ad]">
                  {draft.tagline || 'Estudio Oficial'}
                </span>
              </div>

              {draft.heroBadgeText ? (
                <div className="pt-2">
                  <AdminBadge tone="cyan" className="text-[10px]">
                    {draft.heroBadgeText}
                  </AdminBadge>
                </div>
              ) : null}

              <h3 className="text-lg leading-snug font-bold tracking-tight text-[#eef4ff]">
                {draft.heroTitle || 'Título principal de tu tienda'}
              </h3>

              <p className="text-xs leading-relaxed text-[#8ea1bd]">
                {draft.heroSubtitle || 'Aquí aparecerá la descripción principal de tu catálogo.'}
              </p>

              <p className="pt-1 text-[11px] text-[#64748b]">
                Prod. {draft.producerName || 'Tu Nombre'}
              </p>
            </div>
          </AdminCard>
        </div>
      ) : null}

      {/* Sub-tab 2: WhatsApp & Currency */}
      {subTab === 'whatsapp' ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <AdminCard className="space-y-5 lg:col-span-7">
            <AdminCardHeader
              title="WhatsApp y moneda"
              description="Configura el número que recibirá las solicitudes de compra y la moneda visible en toda la tienda."
            />

            <AdminField
              label="Número de WhatsApp (con código de país, sin +)"
              htmlFor="store-whatsapp"
              required
              hint={
                cleanPhone
                  ? `Enlace activo: wa.me/${cleanPhone}`
                  : 'Ejemplo: 5491122334455 o 5215512345678'
              }
            >
              <div className="relative">
                <span className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 font-mono text-sm text-[#7c90ad]">
                  +
                </span>
                <AdminInput
                  id="store-whatsapp"
                  type="tel"
                  value={draft.whatsAppPhone}
                  onChange={(e) =>
                    onChangeDraft({ ...draft, whatsAppPhone: e.target.value })
                  }
                  placeholder="5491122334455"
                  className="pl-8 font-mono tabular-nums"
                />
              </div>
            </AdminField>

            <div className="space-y-3 border-t border-[rgba(148,184,224,0.1)] pt-4">
              <p className="text-xs font-medium text-[#cbd5e1]">
                Moneda de la tienda
              </p>
              <div className="flex flex-wrap gap-2">
                {CURRENCY_PRESETS.map((preset) => {
                  const active = (draft.currencyCode || 'USD') === preset.code;
                  return (
                    <button
                      key={preset.code}
                      type="button"
                      onClick={() =>
                        onChangeDraft({
                          ...draft,
                          currencyCode: preset.code,
                          currencySymbol: preset.symbol,
                        })
                      }
                      className={`cursor-pointer rounded-xl border px-3 py-1.5 text-xs font-medium transition-colors ${
                        active
                          ? 'border-[#22d3ee]/45 bg-[#22d3ee]/12 text-[#67e8f9]'
                          : 'border-[rgba(148,184,224,0.14)] bg-[#090d14] text-[#8ea1bd] hover:text-[#eef4ff]'
                      }`}
                    >
                      {preset.symbol} {preset.code}
                    </button>
                  );
                })}
              </div>

              <div className="grid grid-cols-2 gap-4 pt-2">
                <AdminField label="Símbolo" htmlFor="store-currency-symbol" required>
                  <AdminInput
                    id="store-currency-symbol"
                    type="text"
                    value={draft.currencySymbol}
                    onChange={(e) =>
                      onChangeDraft({
                        ...draft,
                        currencySymbol: e.target.value,
                      })
                    }
                    placeholder="$"
                    className="font-mono"
                  />
                </AdminField>
                <AdminField label="Código ISO" htmlFor="store-currency-code">
                  <AdminInput
                    id="store-currency-code"
                    type="text"
                    value={draft.currencyCode || 'USD'}
                    onChange={(e) =>
                      onChangeDraft({
                        ...draft,
                        currencyCode: e.target.value.toUpperCase(),
                      })
                    }
                    placeholder="USD"
                    className="font-mono uppercase"
                  />
                </AdminField>
              </div>
            </div>
          </AdminCard>

          <AdminCard className="h-fit space-y-4 lg:col-span-5">
            <div className="flex items-center gap-2 border-b border-[rgba(148,184,224,0.1)] pb-3">
              <MessageCircle className="h-4 w-4 text-teal-400" />
              <span className="text-xs font-semibold text-[#eef4ff]">
                Vista previa del mensaje de compra
              </span>
            </div>

            <div className="rounded-2xl border border-teal-500/25 bg-[#0b1f1c]/70 p-4 text-xs leading-relaxed text-teal-50">
              ¡Hola! Me interesa adquirir la licencia{' '}
              <span className="font-semibold">{sampleTierName}</span> (
              {draft.currencySymbol}
              {Number(samplePrice).toFixed(2)}) para el beat{' '}
              <span className="font-semibold">“Midnight Tokyo”</span> (140 BPM,
              C Minor) que escuché en{' '}
              <span className="font-semibold">
                {draft.brandName || 'tu tienda'}
              </span>
              .
            </div>

            <p className="text-[11px] leading-relaxed text-[#7c90ad]">
              {cleanPhone
                ? `Los pedidos se abrirán en WhatsApp hacia +${cleanPhone}.`
                : 'Ingresa un número válido para activar el enlace de WhatsApp.'}
            </p>
          </AdminCard>
        </div>
      ) : null}

      {/* Sub-tab 3: Social Links */}
      {subTab === 'social' ? (
        <AdminCard className="space-y-5">
          <AdminCardHeader
            title="Redes sociales"
            description="Enlaces oficiales mostrados en el pie de página y secciones de contacto de tu tienda."
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <AdminField
              label="Instagram"
              htmlFor="social-instagram"
              error={
                !isSafeHttpUrl(draft.socialLinks?.instagram)
                  ? 'Ingresa una URL válida con http:// o https://.'
                  : undefined
              }
            >
              <AdminInput
                id="social-instagram"
                type="url"
                value={draft.socialLinks?.instagram || ''}
                onChange={(e) => handleSocialChange('instagram', e.target.value)}
                placeholder="https://instagram.com/tuusuario"
              />
            </AdminField>

            <AdminField
              label="YouTube"
              htmlFor="social-youtube"
              error={
                !isSafeHttpUrl(draft.socialLinks?.youtube)
                  ? 'Ingresa una URL válida con http:// o https://.'
                  : undefined
              }
            >
              <AdminInput
                id="social-youtube"
                type="url"
                value={draft.socialLinks?.youtube || ''}
                onChange={(e) => handleSocialChange('youtube', e.target.value)}
                placeholder="https://youtube.com/@tucanal"
              />
            </AdminField>

            <AdminField
              label="Spotify"
              htmlFor="social-spotify"
              error={
                !isSafeHttpUrl(draft.socialLinks?.spotify)
                  ? 'Ingresa una URL válida con http:// o https://.'
                  : undefined
              }
            >
              <AdminInput
                id="social-spotify"
                type="url"
                value={draft.socialLinks?.spotify || ''}
                onChange={(e) => handleSocialChange('spotify', e.target.value)}
                placeholder="https://open.spotify.com/artist/..."
              />
            </AdminField>

            <AdminField
              label="TikTok"
              htmlFor="social-tiktok"
              error={
                !isSafeHttpUrl(draft.socialLinks?.tiktok)
                  ? 'Ingresa una URL válida con http:// o https://.'
                  : undefined
              }
            >
              <AdminInput
                id="social-tiktok"
                type="url"
                value={draft.socialLinks?.tiktok || ''}
                onChange={(e) => handleSocialChange('tiktok', e.target.value)}
                placeholder="https://tiktok.com/@tuusuario"
              />
            </AdminField>
          </div>
        </AdminCard>
      ) : null}

      {/* Sub-tab 4: FAQ */}
      {subTab === 'faq' ? (
        <AdminCard className="space-y-5">
          <AdminCardHeader
            title="Preguntas frecuentes"
            description="Responde de antemano las dudas más comunes sobre licencias, entregas y exclusivas."
            action={
              <AdminButton variant="secondary" size="sm" onClick={handleAddFaq}>
                <Plus className="h-4 w-4" />
                <span>Agregar pregunta</span>
              </AdminButton>
            }
          />

          {faqItems.length === 0 ? (
            <p className="rounded-xl border border-dashed border-[rgba(148,184,224,0.16)] bg-[#0b1019] px-4 py-8 text-center text-xs text-[#7c90ad]">
              Aún no agregaste preguntas frecuentes. Haz clic en “Agregar pregunta” para crear la primera.
            </p>
          ) : (
            <div className="space-y-4">
              {faqItems.map((item, idx) => (
                <div
                  key={idx}
                  className="space-y-3 rounded-2xl border border-[rgba(148,184,224,0.12)] bg-[#0b1019] p-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold text-[#7c90ad]">
                      Pregunta {idx + 1}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => handleMoveFaq(idx, idx - 1)}
                        aria-label={`Subir pregunta ${idx + 1}`}
                        className="cursor-pointer rounded p-1 text-[#7c90ad] hover:bg-[#192334] hover:text-[#eef4ff] disabled:opacity-30"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === faqItems.length - 1}
                        onClick={() => handleMoveFaq(idx, idx + 1)}
                        aria-label={`Bajar pregunta ${idx + 1}`}
                        className="cursor-pointer rounded p-1 text-[#7c90ad] hover:bg-[#192334] hover:text-[#eef4ff] disabled:opacity-30"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRemoveFaq(idx)}
                        aria-label={`Eliminar pregunta ${idx + 1}`}
                        className="cursor-pointer rounded p-1 text-[#7c90ad] hover:bg-rose-500/15 hover:text-rose-300"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  <AdminField label="Pregunta" htmlFor={`faq-q-${idx}`}>
                    <AdminInput
                      id={`faq-q-${idx}`}
                      type="text"
                      value={item.question}
                      onChange={(e) =>
                        handleUpdateFaq(idx, { question: e.target.value })
                      }
                      placeholder="Ej: ¿Cómo recibo los archivos después de elegir mi licencia?"
                    />
                  </AdminField>

                  <AdminField label="Respuesta" htmlFor={`faq-a-${idx}`}>
                    <AdminTextarea
                      id={`faq-a-${idx}`}
                      rows={3}
                      value={item.answer}
                      onChange={(e) =>
                        handleUpdateFaq(idx, { answer: e.target.value })
                      }
                      placeholder="Escribe una respuesta clara y directa para el artista..."
                    />
                  </AdminField>
                </div>
              ))}
            </div>
          )}
        </AdminCard>
      ) : null}

      <AdminUnsavedBar
        visible={isDirty}
        message="Tienes cambios sin guardar en tu tienda"
        onDiscard={onDiscard}
        onSave={onRequestSave}
        saveLabel="Guardar cambios"
        saving={saving}
        hasBottomPlayer={hasBottomPlayer}
      />
    </div>
  );
}
