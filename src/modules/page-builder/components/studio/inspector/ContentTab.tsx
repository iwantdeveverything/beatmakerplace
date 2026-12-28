'use client';

import React, { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ImagePlus,
  Plus,
  Save,
  Trash2,
} from 'lucide-react';
import {
  ALLOWED_IMAGE_MIME_TYPES,
  BuilderNode,
  MAX_IMAGE_UPLOAD_BYTES,
  ResponsiveEditScope,
  StyleProperties,
  ViewportMode,
} from '../../../domain/builder-node.entity';
import {
  getViewportLabel,
  hasViewportPropOverrides,
  resolveNodeProps,
} from '../../../domain/responsive';
import { useStoreSettings } from '../../../../settings/context/StoreSettingsContext';
import type { LicenseTierTemplate } from '../../../../settings/domain/store-settings.entity';
import {
  TurnstileField,
  verifyTurnstileOrThrow,
} from '../../../../security/components/TurnstileField';
import { PlayerInspectorControls } from './PlayerInspectorControls';

interface ContentTabProps {
  node: BuilderNode;
  viewport: ViewportMode;
  editScope: ResponsiveEditScope;
  onUpdateProps: (patch: Record<string, unknown>) => void;
  onResetViewportProps: () => void;
  onUpdateStyle: (patch: Partial<StyleProperties>) => void;
  onRename: (name: string) => void;
  onReplayEntrance?: () => void;
  onPreviewExit?: () => void;
}

const INPUT_CLS = 'w-full rounded-lg border border-[rgba(148,184,224,0.16)] bg-[#090d14] px-2.5 py-1.5 text-xs text-[#eef4ff] placeholder-[#5e7491] transition-colors outline-none hover:border-[rgba(148,184,224,0.28)] focus:border-[#22d3ee] focus:ring-2 focus:ring-[rgba(34,211,238,0.16)] disabled:cursor-not-allowed disabled:opacity-50';
const LABEL_CLS = 'mb-1 block text-[11px] font-medium text-[#94a3b8]';

function LicenseManagerControl() {
  const { settings, updateSettings } = useStoreSettings();
  const [tiersDraft, setTiersDraft] = useState<LicenseTierTemplate[]>(
    settings.licenseTiers
  );
  const [turnstileToken, setTurnstileToken] = useState('');
  const [resetKey, setResetKey] = useState(0);
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handlePatch = (index: number, patch: Partial<LicenseTierTemplate>) => {
    setTiersDraft((prev) =>
      prev.map((t, i) => (i === index ? { ...t, ...patch } : t))
    );
  };

  const handleAdd = () => {
    const id = `custom-${Date.now().toString(36)}`;
    setTiersDraft((prev) => [
      ...prev,
      {
        id,
        name: 'Nueva Licencia',
        tagline: 'Describe el alcance comercial',
        defaultPrice: 79.99,
        format: 'WAV 24-bit',
        streamLimit: 'Hasta 250,000 streams',
        features: ['Archivo WAV sin marcas', 'Distribución comercial'],
        isPopular: false,
      },
    ]);
  };

  const handleDelete = (index: number) => {
    if (tiersDraft.length <= 1) {
      setErrorMsg('Debe existir al menos una licencia.');
      return;
    }
    setTiersDraft((prev) => prev.filter((_, i) => i !== index));
  };

  const handleMove = (index: number, dir: 'up' | 'down') => {
    const target = dir === 'up' ? index - 1 : index + 1;
    if (target < 0 || target >= tiersDraft.length) return;
    setTiersDraft((prev) => {
      const next = [...prev];
      const [item] = next.splice(index, 1);
      next.splice(target, 0, item);
      return next;
    });
  };

  const handleSave = async () => {
    if (saving) return;
    setSaving(true);
    setStatusMsg(null);
    setErrorMsg(null);
    try {
      await verifyTurnstileOrThrow(turnstileToken, 'admin_licenses_save');
      const saved = await updateSettings({
        ...settings,
        licenseTiers: tiersDraft,
      });
      setTiersDraft(saved.licenseTiers);
      setStatusMsg('Licencias sincronizadas con toda la tienda.');
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'No se pudieron guardar las licencias.'
      );
    } finally {
      setSaving(false);
      setResetKey((k) => k + 1);
    }
  };

  return (
    <div className="space-y-3 border-t border-[rgba(148,184,224,0.14)] pt-4">
      <div className="flex items-center justify-between">
        <span className="text-[10px] text-[#67e8f9]">
          Gestor Vivo de Licencias ({tiersDraft.length})
        </span>
        <button
          type="button"
          onClick={handleAdd}
          className="border border-[rgba(148,184,224,0.14)] bg-[#0e141f] hover:bg-[#131b29] cursor-pointer transition-colors inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[10px] font-bold text-[#67e8f9]"
        >
          <Plus className="h-3 w-3" /> Añadir
        </button>
      </div>

      {statusMsg && (
        <div className="rounded-lg border border-teal-500/40 bg-teal-500/10 px-2.5 py-1.5 text-[11px] font-bold text-teal-300">
          {statusMsg}
        </div>
      )}
      {errorMsg && (
        <div className="rounded-lg border border-rose-500/45 bg-rose-950/60 px-2.5 py-1.5 text-[11px] font-bold text-rose-200">
          {errorMsg}
        </div>
      )}

      <div className="space-y-2.5 max-h-[360px] overflow-y-auto pr-1">
        {tiersDraft.map((tier, idx) => (
          <div
            key={tier.id}
            className="space-y-2 rounded-xl border bg-[#090d14] border-[rgba(148,184,224,0.14)] p-2.5"
          >
            <div className="flex items-center justify-between gap-1">
              <span className="truncate font-mono text-[10px] font-bold text-[#67e8f9]">
                {tier.id}
              </span>
              <div className="flex items-center gap-0.5">
                <button
                  type="button"
                  onClick={() => handleMove(idx, 'up')}
                  className="rounded p-0.5 text-[#8ea1bd] hover:bg-white/10"
                  title="Subir"
                >
                  <ArrowUp className="h-3 w-3" />
                </button>
                <button
                  type="button"
                  onClick={() => handleMove(idx, 'down')}
                  className="rounded p-0.5 text-[#8ea1bd] hover:bg-white/10"
                  title="Bajar"
                >
                  <ArrowDown className="h-3 w-3" />
                </button>
                {tiersDraft.length > 1 && (
                  <button
                    type="button"
                    onClick={() => handleDelete(idx)}
                    className="rounded p-0.5 text-rose-400 hover:bg-rose-500/20"
                    title="Eliminar licencia"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-3 gap-1.5">
              <input
                type="text"
                value={tier.name}
                onChange={(e) => handlePatch(idx, { name: e.target.value })}
                placeholder="Nombre"
                className={`${INPUT_CLS} col-span-2`}
              />
              <input
                type="number"
                step="0.01"
                value={tier.defaultPrice}
                onChange={(e) =>
                  handlePatch(idx, { defaultPrice: Number(e.target.value) || 0 })
                }
                placeholder="Precio"
                className={`${INPUT_CLS} font-mono`}
              />
            </div>
            <input
              type="text"
              value={tier.tagline}
              onChange={(e) => handlePatch(idx, { tagline: e.target.value })}
              placeholder="Descripción breve"
              className={INPUT_CLS}
            />
            <div className="grid grid-cols-2 gap-1.5">
              <input
                type="text"
                value={tier.format}
                onChange={(e) => handlePatch(idx, { format: e.target.value })}
                placeholder="Formato"
                className={INPUT_CLS}
              />
              <input
                type="text"
                value={tier.streamLimit}
                onChange={(e) =>
                  handlePatch(idx, { streamLimit: e.target.value })
                }
                placeholder="Límite streams"
                className={INPUT_CLS}
              />
            </div>
            <textarea
              rows={3}
              value={tier.features.join('\n')}
              onChange={(e) =>
                handlePatch(idx, {
                  features: e.target.value
                    .split('\n')
                    .map((s) => s.trim())
                    .filter(Boolean),
                })
              }
              placeholder="Un beneficio por línea"
              className={INPUT_CLS}
            />
            <label className="flex items-center gap-1.5 text-[11px] text-[#8ea1bd] cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(tier.isPopular)}
                onChange={(e) =>
                  handlePatch(idx, { isPopular: e.target.checked })
                }
                className="accent-cyan-400"
              />
              <span>Destacar como Recomendada</span>
            </label>
          </div>
        ))}
      </div>

      <TurnstileField
        action="admin_licenses_save"
        onTokenChange={setTurnstileToken}
        resetKey={resetKey}
      />

      <button
        type="button"
        disabled={saving}
        onClick={handleSave}
        className="border border-[#67e8f9]/40 bg-[#22d3ee] text-[#041820] hover:bg-[#38dcf4] cursor-pointer transition-colors flex w-full items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-extrabold disabled:opacity-50"
      >
        <Save className="h-3.5 w-3.5" />
        <span>{saving ? 'Guardando...' : 'Guardar Licencias en Tienda'}</span>
      </button>
    </div>
  );
}

export function ContentTab({
  node,
  viewport,
  editScope,
  onUpdateProps,
  onResetViewportProps,
  onUpdateStyle,
  onRename,
  onReplayEntrance,
  onPreviewExit,
}: ContentTabProps) {
  const [uploadError, setUploadError] = useState<string | null>(null);
  const p = resolveNodeProps(node, viewport);
  const vpLabel = getViewportLabel(viewport);
  const hasOverrides = hasViewportPropOverrides(node.responsiveProps, viewport);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    setUploadError(null);
    const file = e.target.files?.[0];
    if (!file) return;
    if (!ALLOWED_IMAGE_MIME_TYPES.has(file.type)) {
      setUploadError('Formato inválido. Usa PNG, JPG, WebP o GIF.');
      return;
    }
    if (file.size > MAX_IMAGE_UPLOAD_BYTES) {
      setUploadError('La imagen supera el máximo permitido (1.5 MB).');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onUpdateProps({ src: reader.result });
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-4">
      {(hasOverrides || editScope === 'current' || editScope === 'all') && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[rgba(148,184,224,0.14)] bg-[#090d14] px-2.5 py-1.5">
          <span className="font-mono text-[9px] font-bold text-[#67e8f9]">
            {editScope === 'current'
              ? `Editando contenido solo para ${vpLabel}`
              : editScope === 'all'
                ? 'Editando contenido para todos los dispositivos'
                : `Contenido propio en ${vpLabel}`}
          </span>
          {viewport !== 'desktop' && hasOverrides && (
            <button
              type="button"
              onClick={onResetViewportProps}
              className="rounded border border-cyan-400/40 bg-cyan-500/10 px-1.5 py-0.5 font-mono text-[9px] font-bold text-[#67e8f9] hover:bg-cyan-500/20"
            >
              Heredar de Desktop
            </button>
          )}
        </div>
      )}

      <div>
        <label className={LABEL_CLS}>Nombre de la capa</label>
        <input
          type="text"
          value={node.name}
          onChange={(e) => onRename(e.target.value)}
          className={INPUT_CLS}
        />
      </div>

      {node.type === 'heading' && (
        <>
          <div>
            <label className={LABEL_CLS}>Texto del encabezado</label>
            <textarea
              rows={2}
              value={typeof p.text === 'string' ? p.text : ''}
              onChange={(e) => onUpdateProps({ text: e.target.value })}
              className={INPUT_CLS}
            />
          </div>
          <div>
            <label className={LABEL_CLS}>Etiqueta HTML</label>
            <select
              value={typeof p.tag === 'string' ? p.tag : 'h2'}
              onChange={(e) => onUpdateProps({ tag: e.target.value })}
              className={INPUT_CLS}
            >
              {['h1', 'h2', 'h3', 'h4', 'h5', 'h6'].map((tag) => (
                <option key={tag} value={tag} className="bg-[#0e141f] text-[#eef4ff]">
                  {tag.toUpperCase()}
                </option>
              ))}
            </select>
          </div>
        </>
      )}

      {node.type === 'text' && (
        <div>
          <label className={LABEL_CLS}>Contenido del párrafo</label>
          <textarea
            rows={5}
            value={typeof p.text === 'string' ? p.text : ''}
            onChange={(e) => onUpdateProps({ text: e.target.value })}
            className={INPUT_CLS}
          />
        </div>
      )}

      {node.type === 'badge' && (
        <>
          <div>
            <label className={LABEL_CLS}>Texto OLED</label>
            <input
              type="text"
              value={typeof p.text === 'string' ? p.text : ''}
              onChange={(e) => onUpdateProps({ text: e.target.value })}
              className={INPUT_CLS}
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className={LABEL_CLS}>Color LED</label>
              <select
                value={typeof p.led === 'string' ? p.led : 'on'}
                onChange={(e) => onUpdateProps({ led: e.target.value })}
                className={INPUT_CLS}
              >
                <option value="on" className="bg-[#0e141f] text-[#eef4ff]">Cian</option>
                <option value="ok" className="bg-[#0e141f] text-[#eef4ff]">Verde OK</option>
                <option value="rec" className="bg-[#0e141f] text-[#eef4ff]">Coral REC</option>
                <option value="off" className="bg-[#0e141f] text-[#eef4ff]">Apagado</option>
              </select>
            </div>
            <label className="mt-5 flex items-center gap-1.5 text-xs text-[#eef4ff] cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(p.pulse)}
                onChange={(e) => onUpdateProps({ pulse: e.target.checked })}
                className="accent-cyan-400"
              />
              <span>Pulso</span>
            </label>
          </div>
        </>
      )}

      {node.type === 'button' && (
        <>
          <div>
            <label className={LABEL_CLS}>Etiqueta del botón</label>
            <input
              type="text"
              value={typeof p.label === 'string' ? p.label : ''}
              onChange={(e) => onUpdateProps({ label: e.target.value })}
              className={INPUT_CLS}
            />
          </div>
          <div>
            <label className={LABEL_CLS}>Enlace (ruta o URL HTTPS)</label>
            <input
              type="text"
              value={typeof p.href === 'string' ? p.href : '/'}
              onChange={(e) => onUpdateProps({ href: e.target.value })}
              placeholder="/licencias o https://..."
              className={INPUT_CLS}
            />
          </div>
          <div>
            <label className={LABEL_CLS}>Variante keycap</label>
            <select
              value={typeof p.variant === 'string' ? p.variant : 'accent'}
              onChange={(e) => onUpdateProps({ variant: e.target.value })}
              className={INPUT_CLS}
            >
              <option value="accent" className="bg-[#0e141f] text-[#eef4ff]">Cian Accent</option>
              <option value="coral" className="bg-[#0e141f] text-[#eef4ff]">Coral Synth</option>
              <option value="key" className="bg-[#0e141f] text-[#eef4ff]">Keycap Neutro</option>
            </select>
          </div>
          <label className="flex items-center gap-2 text-xs text-[#eef4ff] cursor-pointer">
            <input
              type="checkbox"
              checked={Boolean(p.openInNewTab)}
              onChange={(e) => onUpdateProps({ openInNewTab: e.target.checked })}
              className="accent-cyan-400"
            />
            <span>Abrir en nueva pestaña</span>
          </label>
        </>
      )}

      {node.type === 'image' && (
        <>
          <div>
            <label className={LABEL_CLS}>URL de la imagen (HTTPS)</label>
            <input
              type="url"
              value={typeof p.src === 'string' ? p.src : ''}
              onChange={(e) => onUpdateProps({ src: e.target.value })}
              placeholder="https://..."
              className={INPUT_CLS}
            />
          </div>
          <div>
            <label className="border border-[rgba(148,184,224,0.14)] bg-[#0e141f] hover:bg-[#131b29] cursor-pointer transition-colors flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl py-2 text-xs font-bold text-[#67e8f9]">
              <ImagePlus className="h-4 w-4" />
              <span>Subir imagen local (máx. 1.5 MB)</span>
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif"
                onChange={handleImageUpload}
                className="sr-only"
              />
            </label>
            {uploadError && (
              <p className="mt-1 text-[11px] font-bold text-rose-300">{uploadError}</p>
            )}
          </div>
          <div>
            <label className={LABEL_CLS}>Texto alternativo (ALT)</label>
            <input
              type="text"
              value={typeof p.alt === 'string' ? p.alt : ''}
              onChange={(e) => onUpdateProps({ alt: e.target.value })}
              className={INPUT_CLS}
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className={LABEL_CLS}>Ajuste</label>
              <select
                value={typeof p.objectFit === 'string' ? p.objectFit : 'cover'}
                onChange={(e) => onUpdateProps({ objectFit: e.target.value })}
                className={INPUT_CLS}
              >
                <option value="cover" className="bg-[#0e141f] text-[#eef4ff]">Cover</option>
                <option value="contain" className="bg-[#0e141f] text-[#eef4ff]">Contain</option>
                <option value="fill" className="bg-[#0e141f] text-[#eef4ff]">Fill</option>
              </select>
            </div>
            <div>
              <label className={LABEL_CLS}>Proporción</label>
              <select
                value={typeof p.aspectRatio === 'string' ? p.aspectRatio : ''}
                onChange={(e) => onUpdateProps({ aspectRatio: e.target.value })}
                className={INPUT_CLS}
              >
                <option value="" className="bg-[#0e141f] text-[#eef4ff]">Automática</option>
                <option value="16/9" className="bg-[#0e141f] text-[#eef4ff]">16:9</option>
                <option value="4/3" className="bg-[#0e141f] text-[#eef4ff]">4:3</option>
                <option value="1/1" className="bg-[#0e141f] text-[#eef4ff]">1:1</option>
                <option value="9/16" className="bg-[#0e141f] text-[#eef4ff]">9:16</option>
              </select>
            </div>
          </div>
          <div>
            <label className={LABEL_CLS}>Pie de foto (opcional)</label>
            <input
              type="text"
              value={typeof p.caption === 'string' ? p.caption : ''}
              onChange={(e) => onUpdateProps({ caption: e.target.value })}
              className={INPUT_CLS}
            />
          </div>
        </>
      )}

      {node.type === 'video' && (
        <>
          <div>
            <label className={LABEL_CLS}>URL o ID de YouTube</label>
            <input
              type="text"
              value={typeof p.youtubeUrl === 'string' ? p.youtubeUrl : ''}
              onChange={(e) => onUpdateProps({ youtubeUrl: e.target.value })}
              placeholder="https://www.youtube.com/watch?v=..."
              className={INPUT_CLS}
            />
          </div>
          <div>
            <label className={LABEL_CLS}>Título accesible</label>
            <input
              type="text"
              value={typeof p.title === 'string' ? p.title : ''}
              onChange={(e) => onUpdateProps({ title: e.target.value })}
              className={INPUT_CLS}
            />
          </div>
        </>
      )}

      {node.type === 'divider' && (
        <div>
          <label className={LABEL_CLS}>Estilo de divisor</label>
          <select
            value={typeof p.variant === 'string' ? p.variant : 'trim'}
            onChange={(e) => onUpdateProps({ variant: e.target.value })}
            className={INPUT_CLS}
          >
            <option value="trim" className="bg-[#0e141f] text-[#eef4ff]">Riel Neón Synth</option>
            <option value="subtle" className="bg-[#0e141f] text-[#eef4ff]">Línea Sutil</option>
          </select>
        </div>
      )}

      {node.type === 'spacer' && (
        <div>
          <label className={LABEL_CLS}>
            Altura ({typeof p.heightPx === 'number' ? p.heightPx : 48}px)
          </label>
          <input
            type="range"
            min={8}
            max={240}
            value={typeof p.heightPx === 'number' ? p.heightPx : 48}
            onChange={(e) => onUpdateProps({ heightPx: Number(e.target.value) })}
            className="studio-range"
          />
        </div>
      )}

      {node.type === 'hw-rack' && (
        <div className="flex items-center gap-4">
          <label className="flex items-center gap-2 text-xs text-[#eef4ff] cursor-pointer">
            <input
              type="checkbox"
              checked={Boolean(p.trim)}
              onChange={(e) => onUpdateProps({ trim: e.target.checked })}
              className="accent-cyan-400"
            />
            <span>Riel superior neón</span>
          </label>
          <label className="flex items-center gap-2 text-xs text-[#eef4ff] cursor-pointer">
            <input
              type="checkbox"
              checked={Boolean(p.screws)}
              onChange={(e) => onUpdateProps({ screws: e.target.checked })}
              className="accent-cyan-400"
            />
            <span>Tornillos</span>
          </label>
        </div>
      )}

      {(node.type === 'container' ||
        node.type === 'row' ||
        node.type === 'column' ||
        node.type === 'grid' ||
        node.type === 'section' ||
        node.type === 'hw-rack') && (
        <div className="space-y-2 border-t border-[rgba(148,184,224,0.14)] pt-3">
          <span className={LABEL_CLS}>Presets rápidos de Layout</span>
          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() =>
                onUpdateStyle({ display: 'flex', flexDirection: 'row', flexWrap: 'wrap', gap: '20px', gridCols: undefined })
              }
              className="border border-[rgba(148,184,224,0.14)] bg-[#0e141f] hover:bg-[#131b29] cursor-pointer transition-colors rounded-lg py-1.5 text-[11px] font-bold"
            >
              Flex Fila
            </button>
            <button
              type="button"
              onClick={() =>
                onUpdateStyle({ display: 'flex', flexDirection: 'column', gap: '16px', gridCols: undefined })
              }
              className="border border-[rgba(148,184,224,0.14)] bg-[#0e141f] hover:bg-[#131b29] cursor-pointer transition-colors rounded-lg py-1.5 text-[11px] font-bold"
            >
              Flex Columna
            </button>
            <button
              type="button"
              onClick={() => onUpdateStyle({ display: 'grid', gridCols: 2, gap: '20px' })}
              className="border border-[rgba(148,184,224,0.14)] bg-[#0e141f] hover:bg-[#131b29] cursor-pointer transition-colors rounded-lg py-1.5 text-[11px] font-bold"
            >
              Grid 2 cols
            </button>
            <button
              type="button"
              onClick={() => onUpdateStyle({ display: 'grid', gridCols: 3, gap: '20px' })}
              className="border border-[rgba(148,184,224,0.14)] bg-[#0e141f] hover:bg-[#131b29] cursor-pointer transition-colors rounded-lg py-1.5 text-[11px] font-bold"
            >
              Grid 3 cols
            </button>
          </div>
        </div>
      )}

      {node.type === 'bm-search-filters' && (
        <div className="space-y-3 border-t border-[rgba(148,184,224,0.14)] pt-3">
          <div>
            <label className={LABEL_CLS}>Placeholder del buscador</label>
            <input
              type="text"
              value={typeof p.placeholder === 'string' ? p.placeholder : ''}
              onChange={(e) => onUpdateProps({ placeholder: e.target.value })}
              placeholder="Buscar por título, tag, tonalidad o BPM..."
              className={INPUT_CLS}
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className={LABEL_CLS}>Etiqueta Géneros</label>
              <input
                type="text"
                value={typeof p.genresLabel === 'string' ? p.genresLabel : 'Banco de Géneros'}
                onChange={(e) => onUpdateProps({ genresLabel: e.target.value })}
                className={INPUT_CLS}
              />
            </div>
            <div>
              <label className={LABEL_CLS}>Etiqueta Tempo</label>
              <input
                type="text"
                value={typeof p.tempoLabel === 'string' ? p.tempoLabel : 'Tempo'}
                onChange={(e) => onUpdateProps({ tempoLabel: e.target.value })}
                className={INPUT_CLS}
              />
            </div>
          </div>
          <div className="flex flex-wrap gap-3 text-xs text-[#eef4ff]">
            <label className="flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={p.showSearch !== false}
                onChange={(e) => onUpdateProps({ showSearch: e.target.checked })}
                className="accent-cyan-400"
              />
              <span>Buscador</span>
            </label>
            <label className="flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={p.showGenres !== false}
                onChange={(e) => onUpdateProps({ showGenres: e.target.checked })}
                className="accent-cyan-400"
              />
              <span>Géneros</span>
            </label>
            <label className="flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={p.showTempo !== false}
                onChange={(e) => onUpdateProps({ showTempo: e.target.checked })}
                className="accent-cyan-400"
              />
              <span>Tempo BPM</span>
            </label>
          </div>
        </div>
      )}

      {node.type === 'bm-vu-monitor' && (
        <div className="space-y-3 border-t border-[rgba(148,184,224,0.14)] pt-3">
          <div>
            <label className={LABEL_CLS}>Etiqueta del bus</label>
            <input
              type="text"
              value={typeof p.busLabel === 'string' ? p.busLabel : 'Master Output Bus'}
              onChange={(e) => onUpdateProps({ busLabel: e.target.value })}
              className={INPUT_CLS}
            />
          </div>
          <div>
            <label className={LABEL_CLS}>Título en standby</label>
            <input
              type="text"
              value={typeof p.idleTitle === 'string' ? p.idleTitle : 'READY FOR AUDITION'}
              onChange={(e) => onUpdateProps({ idleTitle: e.target.value })}
              className={INPUT_CLS}
            />
          </div>
          <div>
            <label className={LABEL_CLS}>Subtítulo en standby</label>
            <input
              type="text"
              value={typeof p.idleSubtitle === 'string' ? p.idleSubtitle : ''}
              onChange={(e) => onUpdateProps({ idleSubtitle: e.target.value })}
              placeholder="Vacío = usar nombre de marca"
              className={INPUT_CLS}
            />
          </div>
          <div className="flex flex-wrap gap-3 text-xs text-[#eef4ff]">
            <label className="flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={p.showPeakBars !== false}
                onChange={(e) => onUpdateProps({ showPeakBars: e.target.checked })}
                className="accent-cyan-400"
              />
              <span>Barras Peak</span>
            </label>
            <label className="flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={p.showReadout !== false}
                onChange={(e) => onUpdateProps({ showReadout: e.target.checked })}
                className="accent-cyan-400"
              />
              <span>Readout OLED</span>
            </label>
          </div>
        </div>
      )}

      {node.type === 'bm-catalog' && (
        <>
          <div>
            <label className={LABEL_CLS}>Título del catálogo</label>
            <input
              type="text"
              value={typeof p.title === 'string' ? p.title : 'Catálogo de Beats'}
              onChange={(e) => onUpdateProps({ title: e.target.value })}
              className={INPUT_CLS}
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className={LABEL_CLS}>Vista por defecto</label>
              <select
                value={p.defaultView === 'rack' ? 'rack' : 'vinyl'}
                onChange={(e) => onUpdateProps({ defaultView: e.target.value })}
                className={INPUT_CLS}
              >
                <option value="vinyl" className="bg-[#0e141f] text-[#eef4ff]">Vinilos</option>
                <option value="rack" className="bg-[#0e141f] text-[#eef4ff]">Rack Lista</option>
              </select>
            </div>
            <div>
              <label className={LABEL_CLS}>Máx. items (0 = todos)</label>
              <input
                type="number"
                min={0}
                value={typeof p.maxItems === 'number' ? p.maxItems : 0}
                onChange={(e) => onUpdateProps({ maxItems: Number(e.target.value) || 0 })}
                className={INPUT_CLS}
              />
            </div>
          </div>
          <label className="flex items-center gap-2 text-xs text-[#eef4ff] cursor-pointer">
            <input
              type="checkbox"
              checked={p.showToolbar !== false}
              onChange={(e) => onUpdateProps({ showToolbar: e.target.checked })}
              className="accent-cyan-400"
            />
            <span>Mostrar barra de filtros</span>
          </label>
          <label className="flex items-center gap-2 text-xs text-[#eef4ff] cursor-pointer">
            <input
              type="checkbox"
              checked={Boolean(p.featuredOnly)}
              onChange={(e) => onUpdateProps({ featuredOnly: e.target.checked })}
              className="accent-cyan-400"
            />
            <span>Solo instrumentales destacados</span>
          </label>
        </>
      )}

      {node.type === 'bm-licenses' && (
        <>
          <div>
            <label className={LABEL_CLS}>Título de la sección</label>
            <input
              type="text"
              value={typeof p.title === 'string' ? p.title : ''}
              onChange={(e) => onUpdateProps({ title: e.target.value })}
              className={INPUT_CLS}
            />
          </div>
          <div>
            <label className={LABEL_CLS}>Subtítulo</label>
            <textarea
              rows={2}
              value={typeof p.subtitle === 'string' ? p.subtitle : ''}
              onChange={(e) => onUpdateProps({ subtitle: e.target.value })}
              className={INPUT_CLS}
            />
          </div>
          <label className="flex items-center gap-2 text-xs text-[#eef4ff] cursor-pointer">
            <input
              type="checkbox"
              checked={Boolean(p.showComparisonTable)}
              onChange={(e) => onUpdateProps({ showComparisonTable: e.target.checked })}
              className="accent-cyan-400"
            />
            <span>Mostrar tabla comparativa</span>
          </label>
          <LicenseManagerControl />
        </>
      )}

      {node.type === 'bm-faq' && (
        <>
          <div>
            <label className={LABEL_CLS}>Etiqueta superior</label>
            <input
              type="text"
              value={typeof p.eyebrow === 'string' ? p.eyebrow : ''}
              onChange={(e) => onUpdateProps({ eyebrow: e.target.value })}
              className={INPUT_CLS}
            />
          </div>
          <div>
            <label className={LABEL_CLS}>Título FAQ</label>
            <input
              type="text"
              value={typeof p.title === 'string' ? p.title : ''}
              onChange={(e) => onUpdateProps({ title: e.target.value })}
              className={INPUT_CLS}
            />
          </div>
          <div className="space-y-2 border-t border-[rgba(148,184,224,0.14)] pt-3">
            <div className="flex items-center justify-between">
              <span className={LABEL_CLS}>Preguntas personalizadas</span>
              <button
                type="button"
                onClick={() => {
                  const prev = Array.isArray(p.items)
                    ? (p.items as Array<{ question: string; answer: string }>)
                    : [];
                  onUpdateProps({
                    items: [
                      ...prev,
                      { question: 'Nueva pregunta', answer: 'Escribe aquí tu respuesta.' },
                    ],
                  });
                }}
                className="border border-[rgba(148,184,224,0.14)] bg-[#0e141f] hover:bg-[#131b29] cursor-pointer transition-colors inline-flex items-center gap-1 rounded px-2 py-0.5 text-[10px] font-bold text-[#67e8f9]"
              >
                <Plus className="h-3 w-3" /> Añadir
              </button>
            </div>
            {(Array.isArray(p.items)
              ? (p.items as Array<{ question: string; answer: string }>)
              : []
            ).map((item, idx, arr) => (
              <div
                key={idx}
                className="space-y-1.5 rounded-xl border bg-[#090d14] border-[rgba(148,184,224,0.14)] p-2"
              >
                <div className="flex items-center gap-1">
                  <input
                    type="text"
                    value={item.question}
                    onChange={(e) => {
                      const next = arr.map((it, i) =>
                        i === idx ? { ...it, question: e.target.value } : it
                      );
                      onUpdateProps({ items: next });
                    }}
                    className={INPUT_CLS}
                  />
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateProps({ items: arr.filter((_, i) => i !== idx) })
                    }
                    className="rounded p-1 text-rose-400 hover:bg-rose-500/20"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
                <textarea
                  rows={2}
                  value={item.answer}
                  onChange={(e) => {
                    const next = arr.map((it, i) =>
                      i === idx ? { ...it, answer: e.target.value } : it
                    );
                    onUpdateProps({ items: next });
                  }}
                  className={INPUT_CLS}
                />
              </div>
            ))}
          </div>
        </>
      )}

      {node.type === 'bm-navbar' && (
        <div className="space-y-3.5">
          {/* Style Preset Picker */}
          <div className="space-y-1.5">
            <span className={LABEL_CLS}>Estilo visual del Header</span>
            <div className="grid grid-cols-2 gap-1.5">
              {(
                [
                  {
                    id: 'classic',
                    label: 'Clásico',
                    patch: {
                      variant: 'classic',
                      bgOpacity: 94,
                      blurPx: 14,
                      showTrim: true,
                      showScrews: true,
                    },
                  },
                  {
                    id: 'floating',
                    label: 'Flotante',
                    patch: {
                      variant: 'floating',
                      radius: '2xl',
                      blurPx: 18,
                      bgOpacity: 82,
                      showTrim: true,
                      showScrews: false,
                    },
                  },
                  {
                    id: 'frosted',
                    label: 'Frosted Glass',
                    patch: {
                      variant: 'frosted',
                      blurPx: 22,
                      bgOpacity: 52,
                      showTrim: false,
                      showScrews: false,
                    },
                  },
                  {
                    id: 'minimal',
                    label: 'Minimal',
                    patch: {
                      variant: 'minimal',
                      blurPx: 10,
                      bgOpacity: 16,
                      showTrim: false,
                      showScrews: false,
                    },
                  },
                  {
                    id: 'cyber',
                    label: 'Cyber Neón',
                    patch: {
                      variant: 'cyber',
                      radius: '2xl',
                      blurPx: 18,
                      bgOpacity: 86,
                      showTrim: true,
                      showScrews: true,
                    },
                  },
                ] as const
              ).map((preset) => {
                const active = (p.variant || 'classic') === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => onUpdateProps({ ...preset.patch })}
                    aria-pressed={active}
                    className={`border border-[rgba(148,184,224,0.14)] bg-[#0e141f] hover:bg-[#131b29] cursor-pointer transition-colors rounded-lg px-2 py-1.5 text-[10px] font-bold ${
                      preset.id === 'cyber' ? 'col-span-2' : ''
                    } ${
                      active
                        ? 'border-[#22d3ee]/35 bg-[#22d3ee]/12 text-[#67e8f9]'
                        : 'text-[#8ea1bd] hover:text-[#eef4ff]'
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Position / Sticky mode */}
          <div className="space-y-2">
            <span className={LABEL_CLS}>Comportamiento al hacer scroll</span>
            <div className="grid grid-cols-3 gap-1">
              {(
                [
                  { id: 'sticky', label: 'Sticky' },
                  { id: 'static', label: 'Estático' },
                  { id: 'overlay', label: 'Overlay' },
                ] as const
              ).map((pos) => {
                const active = (p.positionMode || 'sticky') === pos.id;
                return (
                  <button
                    key={pos.id}
                    type="button"
                    onClick={() => onUpdateProps({ positionMode: pos.id })}
                    aria-pressed={active}
                    className={`border border-[rgba(148,184,224,0.14)] bg-[#0e141f] hover:bg-[#131b29] cursor-pointer transition-colors rounded-lg py-1.5 font-mono text-[9px] font-bold ${
                      active
                        ? 'border-[#22d3ee]/35 bg-[#22d3ee]/12 text-[#67e8f9]'
                        : 'text-[#8ea1bd]'
                    }`}
                  >
                    {pos.label}
                  </button>
                );
              })}
            </div>
            {(p.positionMode || 'sticky') !== 'static' && (
              <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-[rgba(148,184,224,0.14)] bg-[#090d14] px-2.5 py-2 text-[11px] font-semibold text-[#eef4ff]">
                <input
                  type="checkbox"
                  checked={Boolean(p.hideOnScroll)}
                  onChange={(e) =>
                    onUpdateProps({ hideOnScroll: e.target.checked })
                  }
                  className="accent-cyan-400"
                />
                <span>Ocultar al bajar scroll (reaparece al subir)</span>
              </label>
            )}
          </div>

          {/* Layout & Nav style */}
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className={LABEL_CLS}>Distribución</label>
              <select
                value={typeof p.layout === 'string' ? p.layout : 'spread'}
                onChange={(e) => onUpdateProps({ layout: e.target.value })}
                className={INPUT_CLS}
              >
                <option value="spread" className="bg-[#0e141f] text-[#eef4ff]">3 Zonas</option>
                <option value="left" className="bg-[#0e141f] text-[#eef4ff]">Izquierda</option>
                <option value="centered" className="bg-[#0e141f] text-[#eef4ff]">Centrado</option>
                <option value="compact" className="bg-[#0e141f] text-[#eef4ff]">Compacto</option>
              </select>
            </div>
            <div>
              <label className={LABEL_CLS}>Estilo de enlaces</label>
              <select
                value={typeof p.navStyle === 'string' ? p.navStyle : 'keycaps'}
                onChange={(e) => onUpdateProps({ navStyle: e.target.value })}
                className={INPUT_CLS}
              >
                <option value="keycaps" className="bg-[#0e141f] text-[#eef4ff]">Keycaps</option>
                <option value="pills" className="bg-[#0e141f] text-[#eef4ff]">Pills</option>
                <option value="underline" className="bg-[#0e141f] text-[#eef4ff]">Limpio</option>
              </select>
            </div>
            <div>
              <label className={LABEL_CLS}>Ancho máximo</label>
              <select
                value={typeof p.maxWidth === 'string' ? p.maxWidth : '7xl'}
                onChange={(e) => onUpdateProps({ maxWidth: e.target.value })}
                className={INPUT_CLS}
              >
                <option value="full" className="bg-[#0e141f] text-[#eef4ff]">100% (Full)</option>
                <option value="7xl" className="bg-[#0e141f] text-[#eef4ff]">1280px (7xl)</option>
                <option value="6xl" className="bg-[#0e141f] text-[#eef4ff]">1152px (6xl)</option>
                <option value="5xl" className="bg-[#0e141f] text-[#eef4ff]">1024px (5xl)</option>
              </select>
            </div>
            <div>
              <label className={LABEL_CLS}>Redondeo</label>
              <select
                value={typeof p.radius === 'string' ? p.radius : '2xl'}
                onChange={(e) => onUpdateProps({ radius: e.target.value })}
                className={INPUT_CLS}
              >
                <option value="none" className="bg-[#0e141f] text-[#eef4ff]">Recto</option>
                <option value="xl" className="bg-[#0e141f] text-[#eef4ff]">Suave (xl)</option>
                <option value="2xl" className="bg-[#0e141f] text-[#eef4ff]">Isla (2xl)</option>
                <option value="full" className="bg-[#0e141f] text-[#eef4ff]">Cápsula (full)</option>
              </select>
            </div>
          </div>

          {/* Sliders: Height, Blur, Opacity */}
          <div className="space-y-2 border-t border-[rgba(148,184,224,0.14)] pt-3">
            <div>
              <label className={LABEL_CLS}>
                Altura ({typeof p.heightPx === 'number' ? p.heightPx : 64}px)
              </label>
              <input
                type="range"
                min={48}
                max={96}
                step={2}
                value={typeof p.heightPx === 'number' ? p.heightPx : 64}
                onChange={(e) => onUpdateProps({ heightPx: Number(e.target.value) })}
                className="studio-range"
              />
            </div>
            <div>
              <label className={LABEL_CLS}>
                Blur Frosted ({typeof p.blurPx === 'number' ? p.blurPx : 16}px)
              </label>
              <input
                type="range"
                min={0}
                max={32}
                step={1}
                value={typeof p.blurPx === 'number' ? p.blurPx : 16}
                onChange={(e) => onUpdateProps({ blurPx: Number(e.target.value) })}
                className="studio-range"
              />
            </div>
            <div>
              <label className={LABEL_CLS}>
                Opacidad de fondo ({typeof p.bgOpacity === 'number' ? p.bgOpacity : 92}%)
              </label>
              <input
                type="range"
                min={0}
                max={100}
                step={2}
                value={typeof p.bgOpacity === 'number' ? p.bgOpacity : 92}
                onChange={(e) => onUpdateProps({ bgOpacity: Number(e.target.value) })}
                className="studio-range"
              />
            </div>
          </div>

          {/* Brand & Logo */}
          <div className="space-y-2 border-t border-[rgba(148,184,224,0.14)] pt-3">
            <div>
              <label className={LABEL_CLS}>Nombre de marca (override)</label>
              <input
                type="text"
                value={typeof p.brandName === 'string' ? p.brandName : ''}
                onChange={(e) => onUpdateProps({ brandName: e.target.value })}
                placeholder="Dejar vacío para usar StoreSettings"
                className={INPUT_CLS}
              />
            </div>
            <div>
              <label className={LABEL_CLS}>Tagline (override)</label>
              <input
                type="text"
                value={typeof p.tagline === 'string' ? p.tagline : ''}
                onChange={(e) => onUpdateProps({ tagline: e.target.value })}
                className={INPUT_CLS}
              />
            </div>
            <div>
              <label className={LABEL_CLS}>Logo personalizado (URL HTTPS o subir)</label>
              <div className="flex gap-1.5">
                <input
                  type="url"
                  value={typeof p.logoImageUrl === 'string' ? p.logoImageUrl : ''}
                  onChange={(e) => onUpdateProps({ logoImageUrl: e.target.value })}
                  placeholder="https://..."
                  className={INPUT_CLS}
                />
                {Boolean(p.logoImageUrl) && (
                  <button
                    type="button"
                    onClick={() => onUpdateProps({ logoImageUrl: '' })}
                    title="Quitar logo"
                    className="border border-[rgba(148,184,224,0.14)] bg-[#0e141f] hover:bg-[#131b29] cursor-pointer transition-colors rounded-lg px-2 text-rose-400"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
              <label className="border border-[rgba(148,184,224,0.14)] bg-[#0e141f] hover:bg-[#131b29] cursor-pointer transition-colors mt-1.5 flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg py-1.5 text-[10px] font-bold text-[#67e8f9]">
                <ImagePlus className="h-3.5 w-3.5" />
                <span>Subir logo (máx. 1.5 MB)</span>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/gif"
                  onChange={(e) => {
                    setUploadError(null);
                    const file = e.target.files?.[0];
                    if (!file) return;
                    if (!ALLOWED_IMAGE_MIME_TYPES.has(file.type)) {
                      setUploadError('Formato inválido. Usa PNG, JPG, WebP o GIF.');
                      return;
                    }
                    if (file.size > MAX_IMAGE_UPLOAD_BYTES) {
                      setUploadError('La imagen supera el máximo permitido (1.5 MB).');
                      return;
                    }
                    const reader = new FileReader();
                    reader.onload = () => {
                      if (typeof reader.result === 'string') {
                        onUpdateProps({ logoImageUrl: reader.result });
                      }
                    };
                    reader.readAsDataURL(file);
                  }}
                  className="sr-only"
                />
              </label>
              {uploadError && (
                <p className="mt-1 text-[10px] font-bold text-rose-300">{uploadError}</p>
              )}
            </div>
          </div>

          {/* CTA Customization */}
          <div className="space-y-2 border-t border-[rgba(148,184,224,0.14)] pt-3">
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className={LABEL_CLS}>Texto CTA</label>
                <input
                  type="text"
                  value={typeof p.ctaLabel === 'string' ? p.ctaLabel : 'WhatsApp'}
                  onChange={(e) => onUpdateProps({ ctaLabel: e.target.value })}
                  className={INPUT_CLS}
                />
              </div>
              <div>
                <label className={LABEL_CLS}>Variante CTA</label>
                <select
                  value={typeof p.ctaVariant === 'string' ? p.ctaVariant : 'accent'}
                  onChange={(e) => onUpdateProps({ ctaVariant: e.target.value })}
                  className={INPUT_CLS}
                >
                  <option value="accent" className="bg-[#0e141f] text-[#eef4ff]">Cian</option>
                  <option value="coral" className="bg-[#0e141f] text-[#eef4ff]">Coral</option>
                  <option value="key" className="bg-[#0e141f] text-[#eef4ff]">Neutro</option>
                </select>
              </div>
            </div>
            <div>
              <label className={LABEL_CLS}>Enlace CTA (vacío = WhatsApp)</label>
              <input
                type="text"
                value={typeof p.ctaHref === 'string' ? p.ctaHref : ''}
                onChange={(e) => onUpdateProps({ ctaHref: e.target.value })}
                placeholder="/licencias o https://..."
                className={INPUT_CLS}
              />
            </div>
          </div>

          {/* Visibility & Hardware Toggles */}
          <div className="grid grid-cols-2 gap-2 border-t border-[rgba(148,184,224,0.14)] pt-3 text-xs text-[#eef4ff]">
            <label className="flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={p.showTrim !== false}
                onChange={(e) => onUpdateProps({ showTrim: e.target.checked })}
                className="accent-cyan-400"
              />
              <span>Riel neón</span>
            </label>
            <label className="flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={typeof p.showScrews === 'boolean' ? p.showScrews : (p.variant || 'classic') === 'classic' || p.variant === 'cyber'}
                onChange={(e) => onUpdateProps({ showScrews: e.target.checked })}
                className="accent-cyan-400"
              />
              <span>Tornillos</span>
            </label>
            <label className="flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={p.showTagline !== false}
                onChange={(e) => onUpdateProps({ showTagline: e.target.checked })}
                className="accent-cyan-400"
              />
              <span>Tagline</span>
            </label>
            <label className="flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={p.showLinkLeds !== false}
                onChange={(e) => onUpdateProps({ showLinkLeds: e.target.checked })}
                className="accent-cyan-400"
              />
              <span>LEDs links</span>
            </label>
            <label className="flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={p.showProfile !== false}
                onChange={(e) => onUpdateProps({ showProfile: e.target.checked })}
                className="accent-cyan-400"
              />
              <span>Perfil</span>
            </label>
            <label className="flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={p.showAdmin !== false}
                onChange={(e) => onUpdateProps({ showAdmin: e.target.checked })}
                className="accent-cyan-400"
              />
              <span>Admin</span>
            </label>
            <label className="col-span-2 flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={p.showWhatsApp !== false}
                onChange={(e) => onUpdateProps({ showWhatsApp: e.target.checked })}
                className="accent-cyan-400"
              />
              <span>Mostrar botón CTA / WhatsApp</span>
            </label>
          </div>

          {/* Menu Links List with reorder */}
          <div className="space-y-2 border-t border-[rgba(148,184,224,0.14)] pt-3">
            <div className="flex items-center justify-between">
              <span className={LABEL_CLS}>Enlaces del menú</span>
              <button
                type="button"
                onClick={() => {
                  const prev = Array.isArray(p.links)
                    ? (p.links as Array<{ label: string; href: string }>)
                    : [];
                  onUpdateProps({
                    links: [...prev, { label: 'Nuevo Link', href: '/' }],
                  });
                }}
                className="border border-[rgba(148,184,224,0.14)] bg-[#0e141f] hover:bg-[#131b29] cursor-pointer transition-colors inline-flex items-center gap-1 rounded px-2 py-0.5 text-[10px] font-bold text-[#67e8f9]"
              >
                <Plus className="h-3 w-3" /> Añadir
              </button>
            </div>
            {(Array.isArray(p.links)
              ? (p.links as Array<{ label: string; href: string }>)
              : []
            ).map((link, idx, arr) => (
              <div key={idx} className="flex items-center gap-1">
                <div className="flex shrink-0 flex-col">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => {
                      const next = [...arr];
                      const [item] = next.splice(idx, 1);
                      next.splice(idx - 1, 0, item);
                      onUpdateProps({ links: next });
                    }}
                    title="Subir"
                    className="rounded p-0.5 text-[#8ea1bd] hover:bg-white/10 disabled:opacity-25"
                  >
                    <ArrowUp className="h-2.5 w-2.5" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === arr.length - 1}
                    onClick={() => {
                      const next = [...arr];
                      const [item] = next.splice(idx, 1);
                      next.splice(idx + 1, 0, item);
                      onUpdateProps({ links: next });
                    }}
                    title="Bajar"
                    className="rounded p-0.5 text-[#8ea1bd] hover:bg-white/10 disabled:opacity-25"
                  >
                    <ArrowDown className="h-2.5 w-2.5" />
                  </button>
                </div>
                <input
                  type="text"
                  value={link.label}
                  onChange={(e) =>
                    onUpdateProps({
                      links: arr.map((it, i) =>
                        i === idx ? { ...it, label: e.target.value } : it
                      ),
                    })
                  }
                  placeholder="Etiqueta"
                  className={INPUT_CLS}
                />
                <input
                  type="text"
                  value={link.href}
                  onChange={(e) =>
                    onUpdateProps({
                      links: arr.map((it, i) =>
                        i === idx ? { ...it, href: e.target.value } : it
                      ),
                    })
                  }
                  placeholder="/ruta"
                  className={INPUT_CLS}
                />
                <button
                  type="button"
                  onClick={() =>
                    onUpdateProps({ links: arr.filter((_, i) => i !== idx) })
                  }
                  className="rounded p-1 text-rose-400 hover:bg-rose-500/20"
                >
                  <Trash2 className="h-3 w-3" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {node.type === 'bm-footer' && (
        <>
          <div>
            <label className={LABEL_CLS}>Descripción de marca</label>
            <textarea
              rows={2}
              value={typeof p.bioText === 'string' ? p.bioText : ''}
              onChange={(e) => onUpdateProps({ bioText: e.target.value })}
              className={INPUT_CLS}
            />
          </div>
          <div>
            <label className={LABEL_CLS}>Texto OLED estado</label>
            <input
              type="text"
              value={typeof p.statusText === 'string' ? p.statusText : ''}
              onChange={(e) => onUpdateProps({ statusText: e.target.value })}
              className={INPUT_CLS}
            />
          </div>
          <div>
            <label className={LABEL_CLS}>Copyright</label>
            <input
              type="text"
              value={typeof p.copyrightText === 'string' ? p.copyrightText : ''}
              onChange={(e) => onUpdateProps({ copyrightText: e.target.value })}
              className={INPUT_CLS}
            />
          </div>
          <label className="flex items-center gap-2 text-xs text-[#eef4ff] cursor-pointer">
            <input
              type="checkbox"
              checked={p.showCta !== false}
              onChange={(e) => onUpdateProps({ showCta: e.target.checked })}
              className="accent-cyan-400"
            />
            <span>Mostrar bloque Contacto Directo</span>
          </label>
        </>
      )}

      {node.type === 'bm-player' && (
        <PlayerInspectorControls
          props={p}
          onUpdateProps={onUpdateProps}
          onReplayEntrance={onReplayEntrance}
          onPreviewExit={onPreviewExit}
        />
      )}
    </div>
  );
}
