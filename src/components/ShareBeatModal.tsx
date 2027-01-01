'use client';

import React, { useEffect, useState, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import {
  Check,
  Copy,
  ExternalLink,
  MessageCircle,
  Music,
  Send,
  Share2,
  X,
} from 'lucide-react';
import { Beat } from '../modules/beats/domain/beat.entity';
import {
  buildBeatShareMetadata,
  buildBeatSocialShareLinks,
  getBeatPath,
  getBeatShareUrl,
} from '../modules/beats/domain/beat-detail.domain';
import { pushGtmEvent } from './GoogleTagManager';
import { HwLed, HwRack, HwScrew } from './hardware';

interface ShareBeatModalProps {
  beat: Beat | null;
  brandName?: string;
  currencySymbol?: string;
  hideOpenPageLink?: boolean;
  onClose: () => void;
}

const emptySubscribe = () => () => {};

function useIsClient(): boolean {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
}

export function ShareBeatModal({
  beat,
  brandName = 'BeatMakerPlace',
  currencySymbol = '$',
  hideOpenPageLink = false,
  onClose,
}: ShareBeatModalProps) {
  const isClient = useIsClient();
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!beat) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [beat, onClose]);

  if (!beat || !isClient) {
    return null;
  }

  const origin = window.location.origin;
  const shareUrl = getBeatShareUrl(beat.id, origin);
  const beatPath = getBeatPath(beat.id);
  const metadata = buildBeatShareMetadata(beat, brandName);
  const socialLinks = buildBeatSocialShareLinks(beat, shareUrl, brandName);
  const canNativeShare = typeof navigator.share === 'function';

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      pushGtmEvent('beat_share', {
        beat_id: beat.id,
        beat_title: beat.title,
        method: 'copy_link',
      });
      setTimeout(() => setCopied(false), 2500);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = shareUrl;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand('copy');
        setCopied(true);
        pushGtmEvent('beat_share', {
          beat_id: beat.id,
          beat_title: beat.title,
          method: 'copy_link',
        });
        setTimeout(() => setCopied(false), 2500);
      } finally {
        document.body.removeChild(textarea);
      }
    }
  };

  const handleNativeShare = async () => {
    if (!canNativeShare) return;
    try {
      await navigator.share({
        title: metadata.ogTitle,
        text: socialLinks.shareText,
        url: shareUrl,
      });
      pushGtmEvent('beat_share', {
        beat_id: beat.id,
        beat_title: beat.title,
        method: 'native',
      });
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') {
        return;
      }
      await handleCopy();
    }
  };

  const handleSocialClick = (method: 'whatsapp' | 'telegram' | 'twitter') => {
    pushGtmEvent('beat_share', {
      beat_id: beat.id,
      beat_title: beat.title,
      method,
    });
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[70] flex items-end justify-center bg-[#04070d]/85 backdrop-blur-md sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="share-beat-modal-title"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <HwRack
        trim
        className="relative flex w-full max-w-lg flex-col rounded-t-3xl rounded-b-none sm:rounded-2xl max-h-[92vh] overflow-hidden"
      >
        <HwScrew
          angle={28}
          className="absolute left-3.5 top-3.5 hidden sm:inline-block"
        />

        {/* Drag indicator on mobile */}
        <div className="flex justify-center pt-2.5 sm:hidden" aria-hidden="true">
          <span className="h-1 w-10 rounded-full bg-[var(--hw-bezel-strong)]" />
        </div>

        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-[var(--hw-bezel)] px-5 py-3.5 sm:px-6 sm:pl-9">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-[10px] font-mono font-bold uppercase tracking-widest text-[var(--hw-accent)]">
              <HwLed state="on" size="sm" pulse />
              <span>Compartir Instrumental</span>
            </div>
            <h2
              id="share-beat-modal-title"
              className="truncate text-base font-black tracking-tight text-[var(--hw-ink)] sm:text-lg"
            >
              {beat.title}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar ventana para compartir"
            className="hw-key flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-[var(--hw-ink-muted)] hover:text-[var(--hw-ink)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="space-y-4 overflow-y-auto p-5 sm:p-6">
          {/* Open Graph Preview Card */}
          <div>
            <p className="hw-label-silk mb-2">Vista previa del enlace</p>
            <div className="hw-well overflow-hidden rounded-2xl border border-[var(--hw-bezel)]">
              <div className="relative aspect-[1200/630] w-full overflow-hidden bg-[#070d16]">
                {metadata.coverImageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={metadata.coverImageUrl}
                    alt={metadata.imageAlt}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-[linear-gradient(135deg,#0d2236_0%,#1b2c48_55%,#3b1c36_100%)] text-cyan-300/70">
                    <Music className="h-12 w-12" />
                  </div>
                )}
                <div
                  className="absolute inset-0 bg-gradient-to-t from-[#05080f]/95 via-[#05080f]/35 to-transparent"
                  aria-hidden="true"
                />
                <div className="absolute bottom-2.5 left-3 right-3 flex items-end justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate font-mono text-[10px] font-bold uppercase tracking-wider text-cyan-300">
                      {brandName} · Prod. {beat.producer}
                    </p>
                    <p className="truncate text-sm font-black text-white">
                      {beat.title}
                    </p>
                  </div>
                  <span className="shrink-0 rounded-md border border-cyan-300/45 bg-[#041820]/90 px-2 py-0.5 font-mono text-[11px] font-extrabold text-cyan-300">
                    {currencySymbol}
                    {beat.priceStandard}
                  </span>
                </div>
              </div>

              <div className="space-y-2 p-3">
                <div className="flex flex-wrap items-center gap-1.5 font-mono text-[11px] font-bold">
                  <span className="rounded-md border border-cyan-400/35 bg-cyan-500/10 px-2 py-0.5 text-[var(--hw-accent)]">
                    {beat.bpm} BPM
                  </span>
                  <span className="rounded-md border border-rose-400/35 bg-rose-500/10 px-2 py-0.5 text-rose-300">
                    {beat.musicalKey}
                  </span>
                  <span className="rounded-md border border-white/15 bg-white/5 px-2 py-0.5 text-[var(--hw-ink)]">
                    {beat.genre}
                  </span>
                </div>

                {beat.tags && beat.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {beat.tags.slice(0, 6).map((tag) => (
                      <span
                        key={tag}
                        className="font-mono text-[11px] text-[var(--hw-ink-muted)]"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Native Share CTA on Supported Mobile/Desktop Devices */}
          {canNativeShare && (
            <button
              type="button"
              onClick={handleNativeShare}
              className="hw-key-accent flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-xs font-extrabold uppercase tracking-wider"
            >
              <Share2 className="h-4 w-4" />
              <span>Compartir desde tu dispositivo</span>
            </button>
          )}

          {/* Copy Link Field */}
          <div className="space-y-2">
            <label
              htmlFor="share-beat-url-input"
              className="hw-label-silk block"
            >
              Enlace directo del beat
            </label>
            <div className="flex flex-col gap-2 sm:flex-row">
              <input
                id="share-beat-url-input"
                type="text"
                readOnly
                value={shareUrl}
                onFocus={(event) => event.currentTarget.select()}
                className="hw-well min-h-[44px] flex-1 rounded-xl px-3.5 py-2 font-mono text-xs text-[var(--hw-ink)] outline-none"
              />
              <button
                type="button"
                onClick={handleCopy}
                className={`hw-key flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-xl px-4 py-2 text-xs font-extrabold ${
                  copied
                    ? 'is-down border-teal-400/70 text-teal-300'
                    : 'text-[var(--hw-ink)]'
                }`}
              >
                <HwLed state={copied ? 'ok' : 'off'} size="sm" />
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5" />
                    <span>Enlace copiado</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>Copiar enlace</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Direct Social Channels */}
          <div className="grid grid-cols-3 gap-2">
            <a
              href={socialLinks.whatsAppUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => handleSocialClick('whatsapp')}
              className="hw-key flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border-teal-500/40 px-2.5 py-2 text-xs font-bold text-teal-300 hover:text-teal-200"
            >
              <MessageCircle className="h-3.5 w-3.5 shrink-0" />
              <span>WhatsApp</span>
            </a>

            <a
              href={socialLinks.telegramUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => handleSocialClick('telegram')}
              className="hw-key flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border-cyan-500/40 px-2.5 py-2 text-xs font-bold text-cyan-300 hover:text-cyan-200"
            >
              <Send className="h-3.5 w-3.5 shrink-0" />
              <span>Telegram</span>
            </a>

            <a
              href={socialLinks.twitterUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => handleSocialClick('twitter')}
              className="hw-key flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl px-2.5 py-2 text-xs font-bold text-[var(--hw-ink)]"
            >
              <Share2 className="h-3.5 w-3.5 shrink-0" />
              <span>X / Twitter</span>
            </a>
          </div>

          {/* Open Full Page Link */}
          {!hideOpenPageLink && (
            <Link
              href={beatPath}
              onClick={onClose}
              className="hw-key flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border-cyan-400/35 px-4 py-2.5 text-xs font-bold text-[var(--hw-accent)]"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span>Abrir página del beat</span>
            </Link>
          )}
        </div>
      </HwRack>
    </div>,
    document.body
  );
}
