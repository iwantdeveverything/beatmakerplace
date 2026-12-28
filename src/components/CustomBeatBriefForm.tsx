'use client';

import React, { useState } from 'react';
import { AlertCircle, CheckCircle2, MessageCircle, Send } from 'lucide-react';
import { useStoreSettings } from '../modules/settings/context/StoreSettingsContext';
import { sanitizeWhatsAppPhone } from '../modules/settings/domain/store-settings.entity';
import {
  TurnstileField,
  verifyTurnstileOrThrow,
} from '../modules/security/components/TurnstileField';
import { HwButton, HwLed, HwRack, HwScreen } from './hardware';

const BUDGET_OPTIONS = [
  'Por definir',
  '$80 – $150 USD',
  '$150 – $300 USD',
  '$300+ USD (Exclusivo)',
];

export function CustomBeatBriefForm() {
  const { settings } = useStoreSettings();
  const [artistName, setArtistName] = useState('');
  const [styleRef, setStyleRef] = useState('');
  const [ideaDetails, setIdeaDetails] = useState('');
  const [budget, setBudget] = useState(BUDGET_OPTIONS[1]);
  const [turnstileToken, setTurnstileToken] = useState('');
  const [turnstileResetKey, setTurnstileResetKey] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sentUrl, setSentUrl] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setError(null);
    setSentUrl(null);

    if (!artistName.trim() || !styleRef.trim()) {
      setError('Completa tu nombre artístico y el género o referencia deseada.');
      return;
    }

    setSubmitting(true);
    try {
      await verifyTurnstileOrThrow(turnstileToken, 'custom_beat_brief');

      const cleanPhone = sanitizeWhatsAppPhone(settings.whatsAppPhone);
      const message = [
        `Hola ${settings.producerName}, quiero encargar un instrumental personalizado en ${settings.brandName}.`,
        `Artista: ${artistName.trim()}`,
        `Estilo o referencias: ${styleRef.trim()}`,
        ideaDetails.trim() ? `Idea o tempo: ${ideaDetails.trim()}` : '',
        `Presupuesto estimado: ${budget}`,
      ]
        .filter(Boolean)
        .join('\n');

      const url = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
      setSentUrl(url);
      window.open(url, '_blank', 'noopener,noreferrer');
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'No pudimos enviar tu solicitud. Inténtalo de nuevo.'
      );
    } finally {
      setSubmitting(false);
      setTurnstileResetKey((prev) => prev + 1);
    }
  };

  return (
    <div className="@container/brief w-full">
    <HwRack trim screws className="overflow-hidden p-6 @[580px]/brief:p-8">
      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="space-y-2">
          <HwScreen className="inline-flex items-center gap-2 rounded-lg px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-widest">
            <HwLed state="on" size="sm" pulse />
            <span>Custom Order · Patch Bay</span>
          </HwScreen>
          <h3 className="text-xl font-black tracking-tight text-[var(--hw-ink)] @[580px]/brief:text-2xl">
            ¿Buscas un instrumental hecho desde cero?
          </h3>
          <p className="text-sm text-[var(--hw-ink-muted)]">
            Cuéntanos la vibra de tu próximo sencillo y abrimos tu conversación directa con {settings.producerName} por WhatsApp.
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-xl border border-rose-500/45 bg-rose-950/60 px-3.5 py-2.5 text-xs text-rose-200"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--hw-rec)]" />
            <span>{error}</span>
          </div>
        )}

        {sentUrl && (
          <HwScreen className="flex flex-wrap items-center justify-between gap-3 rounded-xl px-4 py-3 text-xs">
            <span className="inline-flex items-center gap-2 font-bold text-[var(--hw-ok)]">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>Brief verificado. Si WhatsApp no se abrió, pulsa el enlace.</span>
            </span>
            <a
              href={sentUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hw-key-accent inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-extrabold"
            >
              <MessageCircle className="h-3.5 w-3.5" />
              <span>Abrir chat</span>
            </a>
          </HwScreen>
        )}

        <div className="grid grid-cols-1 gap-4 @[580px]/brief:grid-cols-2">
          <div>
            <label
              htmlFor="brief-artist-name"
              className="hw-label-silk mb-1.5 block text-[11px] font-bold text-[var(--hw-ink-muted)]"
            >
              Tu nombre artístico *
            </label>
            <input
              id="brief-artist-name"
              type="text"
              required
              maxLength={80}
              value={artistName}
              onChange={(e) => setArtistName(e.target.value)}
              placeholder="Ej: Nova Killa"
              className="hw-well w-full rounded-xl border border-[var(--hw-bezel)] px-3.5 py-2.5 text-sm text-[var(--hw-ink)] placeholder-[var(--hw-ink-muted)]/60 outline-none transition focus:border-[var(--hw-accent)]"
            />
          </div>

          <div>
            <label
              htmlFor="brief-style-ref"
              className="hw-label-silk mb-1.5 block text-[11px] font-bold text-[var(--hw-ink-muted)]"
            >
              Género o referencia *
            </label>
            <input
              id="brief-style-ref"
              type="text"
              required
              maxLength={140}
              value={styleRef}
              onChange={(e) => setStyleRef(e.target.value)}
              placeholder="Ej: Trap melódico tipo Travis Scott"
              className="hw-well w-full rounded-xl border border-[var(--hw-bezel)] px-3.5 py-2.5 text-sm text-[var(--hw-ink)] placeholder-[var(--hw-ink-muted)]/60 outline-none transition focus:border-[var(--hw-accent)]"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 @[580px]/brief:grid-cols-3">
          <div className="@[580px]/brief:col-span-2">
            <label
              htmlFor="brief-idea"
              className="hw-label-silk mb-1.5 block text-[11px] font-bold text-[var(--hw-ink-muted)]"
            >
              Detalles, tempo o tonalidad (opcional)
            </label>
            <input
              id="brief-idea"
              type="text"
              maxLength={240}
              value={ideaDetails}
              onChange={(e) => setIdeaDetails(e.target.value)}
              placeholder="Ej: 138 BPM, atmósfera nocturna, intro larga para verso"
              className="hw-well w-full rounded-xl border border-[var(--hw-bezel)] px-3.5 py-2.5 text-sm text-[var(--hw-ink)] placeholder-[var(--hw-ink-muted)]/60 outline-none transition focus:border-[var(--hw-accent)]"
            />
          </div>

          <div>
            <label
              htmlFor="brief-budget"
              className="hw-label-silk mb-1.5 block text-[11px] font-bold text-[var(--hw-ink-muted)]"
            >
              Presupuesto estimado
            </label>
            <select
              id="brief-budget"
              value={budget}
              onChange={(e) => setBudget(e.target.value)}
              className="hw-well w-full rounded-xl border border-[var(--hw-bezel)] px-3.5 py-2.5 text-sm text-[var(--hw-ink)] outline-none transition focus:border-[var(--hw-accent)]"
            >
              {BUDGET_OPTIONS.map((opt) => (
                <option
                  key={opt}
                  value={opt}
                  className="bg-[var(--hw-chassis-deep)] text-[var(--hw-ink)]"
                >
                  {opt}
                </option>
              ))}
            </select>
          </div>
        </div>

        <TurnstileField
          action="custom_beat_brief"
          onTokenChange={setTurnstileToken}
          resetKey={turnstileResetKey}
        />

        <HwButton
          type="submit"
          variant="accent"
          disabled={submitting || !turnstileToken}
          className="w-full justify-center px-5 py-3 text-xs font-extrabold uppercase tracking-wider disabled:opacity-45 @[580px]/brief:w-auto @[580px]/brief:px-7"
        >
          <Send className="h-4 w-4" />
          <span>
            {submitting ? 'Verificando...' : 'Enviar solicitud por WhatsApp'}
          </span>
        </HwButton>
      </form>
    </HwRack>
    </div>
  );
}
