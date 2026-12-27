'use client';

import React from 'react';
import { Play, RotateCcw, Sparkles } from 'lucide-react';
import {
  PLAYER_PRESETS,
  type PlayerAnimationEasing,
  type PlayerButtonStyle,
  type PlayerCoverShape,
  type PlayerDockAlignment,
  type PlayerEntranceAnimation,
  type PlayerExitAnimation,
  type PlayerLayout,
  type PlayerMaxWidth,
  type PlayerMinimizedStyle,
  type PlayerProgressStyle,
  type PlayerShape,
  type PlayerSurfaceStyle,
  type PlayerVolumeStyle,
  normalizePlayerAppearance,
} from '../../../../player/domain/player-appearance.entity';

interface PlayerInspectorControlsProps {
  props: Record<string, unknown>;
  onUpdateProps: (patch: Record<string, unknown>) => void;
  onReplayEntrance?: () => void;
  onPreviewExit?: () => void;
}

const INPUT_CLS =
  'hw-well w-full rounded-lg border border-[var(--hw-bezel)] px-2.5 py-1.5 text-xs text-[var(--hw-ink)] placeholder-[var(--hw-ink-muted)]/60 outline-none focus:border-[var(--hw-accent)]';
const LABEL_CLS =
  'hw-label-silk mb-1 block text-[10px] font-bold text-[var(--hw-ink-muted)]';
const SECTION_CLS = 'space-y-2.5 border-t border-[var(--hw-bezel)] pt-3';

export function PlayerInspectorControls({
  props,
  onUpdateProps,
  onReplayEntrance,
  onPreviewExit,
}: PlayerInspectorControlsProps) {
  const cfg = normalizePlayerAppearance(props);

  const chipClass = (active: boolean) =>
    `hw-key rounded-lg px-2 py-1.5 text-[10px] font-bold ${
      active
        ? 'is-down border-[rgba(34,211,238,0.68)] text-[var(--hw-accent)]'
        : 'text-[var(--hw-ink-muted)] hover:text-[var(--hw-ink)]'
    }`;

  return (
    <div className="space-y-4">
      {/* Presets de Estilo */}
      <div className="space-y-2">
        <div className="flex items-center gap-1.5">
          <Sparkles className="h-3.5 w-3.5 text-[var(--hw-accent)]" />
          <span className="hw-label-silk text-[10px] font-bold text-[var(--hw-accent)]">
            Presets de Estilo
          </span>
        </div>
        <div className="grid grid-cols-2 gap-1.5">
          {PLAYER_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => onUpdateProps({ ...preset.config })}
              title={preset.description}
              className="hw-key flex flex-col items-start rounded-xl px-2.5 py-2 text-left transition-colors hover:border-cyan-400/50"
            >
              <span className="text-[11px] font-extrabold text-[var(--hw-ink)]">
                {preset.label}
              </span>
              <span className="line-clamp-2 text-[9px] leading-snug text-[var(--hw-ink-muted)]">
                {preset.description}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Forma & Layout */}
      <div className={SECTION_CLS}>
        <span className={LABEL_CLS}>Forma del reproductor</span>
        <div className="grid grid-cols-2 gap-1.5">
          {(
            [
              { id: 'full-width', label: 'Full Width' },
              { id: 'capsule', label: 'Cápsula' },
              { id: 'rounded', label: 'Redondeado' },
              { id: 'square', label: 'Cuadrado' },
            ] as Array<{ id: PlayerShape; label: string }>
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={cfg.shape === item.id}
              onClick={() => onUpdateProps({ shape: item.id })}
              className={chipClass(cfg.shape === item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-2 pt-1">
          <div>
            <label className={LABEL_CLS}>Layout interno</label>
            <select
              value={cfg.layout}
              onChange={(e) =>
                onUpdateProps({ layout: e.target.value as PlayerLayout })
              }
              className={INPUT_CLS}
            >
              <option value="classic-3zone" className="bg-[var(--hw-chassis-deep)]">
                3 Zonas Clásico
              </option>
              <option value="centered-deck" className="bg-[var(--hw-chassis-deep)]">
                Deck Centrado
              </option>
              <option value="minimal-strip" className="bg-[var(--hw-chassis-deep)]">
                Franja Minimal
              </option>
              <option value="studio-rack" className="bg-[var(--hw-chassis-deep)]">
                Studio Rack
              </option>
              <option value="compact-card" className="bg-[var(--hw-chassis-deep)]">
                Tarjeta Compacta
              </option>
            </select>
          </div>
          <div>
            <label className={LABEL_CLS}>Ancho máximo</label>
            <select
              value={cfg.maxWidth}
              onChange={(e) =>
                onUpdateProps({ maxWidth: e.target.value as PlayerMaxWidth })
              }
              className={INPUT_CLS}
            >
              <option value="full" className="bg-[var(--hw-chassis-deep)]">100% Full</option>
              <option value="7xl" className="bg-[var(--hw-chassis-deep)]">1280px (7xl)</option>
              <option value="6xl" className="bg-[var(--hw-chassis-deep)]">1152px (6xl)</option>
              <option value="5xl" className="bg-[var(--hw-chassis-deep)]">1024px (5xl)</option>
              <option value="4xl" className="bg-[var(--hw-chassis-deep)]">896px (4xl)</option>
              <option value="compact" className="bg-[var(--hw-chassis-deep)]">Compacto (380px)</option>
            </select>
          </div>
        </div>

        {cfg.shape !== 'full-width' && (
          <div className="space-y-2">
            <div>
              <label className={LABEL_CLS}>Alineación</label>
              <div className="grid grid-cols-3 gap-1">
                {(
                  [
                    { id: 'left', label: 'Izq.' },
                    { id: 'center', label: 'Centro' },
                    { id: 'right', label: 'Der.' },
                  ] as Array<{ id: PlayerDockAlignment; label: string }>
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={cfg.dockAlignment === item.id}
                    onClick={() => onUpdateProps({ dockAlignment: item.id })}
                    className={chipClass(cfg.dockAlignment === item.id)}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className={LABEL_CLS}>
                Separación inferior ({cfg.bottomOffsetPx}px)
              </label>
              <input
                type="range"
                min={0}
                max={40}
                step={2}
                value={cfg.bottomOffsetPx}
                onChange={(e) =>
                  onUpdateProps({ bottomOffsetPx: Number(e.target.value) })
                }
                className="hw-slider w-full"
              />
            </div>
          </div>
        )}
      </div>

      {/* Fondo & Superficie */}
      <div className={SECTION_CLS}>
        <div>
          <label className={LABEL_CLS}>Estilo de fondo / superficie</label>
          <select
            value={cfg.surfaceStyle}
            onChange={(e) =>
              onUpdateProps({ surfaceStyle: e.target.value as PlayerSurfaceStyle })
            }
            className={INPUT_CLS}
          >
            <option value="hardware" className="bg-[var(--hw-chassis-deep)]">
              Hardware Analog Synth
            </option>
            <option value="frosted" className="bg-[var(--hw-chassis-deep)]">
              Frosted Glass (Vidrio esmerilado)
            </option>
            <option value="dynamic-cover" className="bg-[var(--hw-chassis-deep)]">
              Dinámico (Colores de la portada)
            </option>
            <option value="solid-dark" className="bg-[var(--hw-chassis-deep)]">
              Sólido Oscuro
            </option>
            <option value="cyber-neon" className="bg-[var(--hw-chassis-deep)]">
              Cyber Neón
            </option>
            <option value="minimal-transparent" className="bg-[var(--hw-chassis-deep)]">
              Minimal Transparente
            </option>
          </select>
        </div>

        <div>
          <label className={LABEL_CLS}>Blur Frosted ({cfg.blurPx}px)</label>
          <input
            type="range"
            min={0}
            max={32}
            step={1}
            value={cfg.blurPx}
            onChange={(e) => onUpdateProps({ blurPx: Number(e.target.value) })}
            className="hw-slider w-full"
          />
        </div>

        <div>
          <label className={LABEL_CLS}>Opacidad de fondo ({cfg.bgOpacity}%)</label>
          <input
            type="range"
            min={15}
            max={100}
            step={1}
            value={cfg.bgOpacity}
            onChange={(e) => onUpdateProps({ bgOpacity: Number(e.target.value) })}
            className="hw-slider w-full"
          />
        </div>

        {cfg.surfaceStyle === 'dynamic-cover' && (
          <div>
            <label className={LABEL_CLS}>
              Intensidad dinámica de portada ({cfg.dynamicIntensity}%)
            </label>
            <input
              type="range"
              min={20}
              max={100}
              step={2}
              value={cfg.dynamicIntensity}
              onChange={(e) =>
                onUpdateProps({ dynamicIntensity: Number(e.target.value) })
              }
              className="hw-slider w-full"
            />
          </div>
        )}

        {cfg.surfaceStyle === 'solid-dark' && (
          <div className="flex items-center justify-between gap-2">
            <label className={LABEL_CLS}>Color de fondo sólido</label>
            <input
              type="color"
              value={cfg.customBgColor}
              onChange={(e) => onUpdateProps({ customBgColor: e.target.value })}
              className="h-8 w-14 cursor-pointer rounded border border-[var(--hw-bezel)] bg-transparent p-0.5"
            />
          </div>
        )}
      </div>

      {/* Botones & Barra de progreso */}
      <div className={SECTION_CLS}>
        <div>
          <label className={LABEL_CLS}>Estilo de botones</label>
          <select
            value={cfg.buttonStyle}
            onChange={(e) =>
              onUpdateProps({ buttonStyle: e.target.value as PlayerButtonStyle })
            }
            className={INPUT_CLS}
          >
            <option value="keycaps" className="bg-[var(--hw-chassis-deep)]">
              Keycaps 3D Hardware
            </option>
            <option value="pills" className="bg-[var(--hw-chassis-deep)]">
              Pills (Circulares modernos)
            </option>
            <option value="square" className="bg-[var(--hw-chassis-deep)]">
              Cuadrados (Rectos)
            </option>
            <option value="minimal" className="bg-[var(--hw-chassis-deep)]">
              Minimal (Sin bordes)
            </option>
            <option value="neon-outline" className="bg-[var(--hw-chassis-deep)]">
              Neón Outline
            </option>
          </select>
        </div>

        <div>
          <label className={LABEL_CLS}>Barra de progreso</label>
          <select
            value={cfg.progressStyle}
            onChange={(e) =>
              onUpdateProps({ progressStyle: e.target.value as PlayerProgressStyle })
            }
            className={INPUT_CLS}
          >
            <option value="hw-fader" className="bg-[var(--hw-chassis-deep)]">
              Fader Metálico
            </option>
            <option value="sleek-bar" className="bg-[var(--hw-chassis-deep)]">
              Barra Moderna Fina
            </option>
            <option value="top-edge" className="bg-[var(--hw-chassis-deep)]">
              Línea en el Borde Superior
            </option>
            <option value="segmented" className="bg-[var(--hw-chassis-deep)]">
              LED Segmentado
            </option>
          </select>
        </div>
      </div>

      {/* Adornos & Detalles */}
      <div className={SECTION_CLS}>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className={LABEL_CLS}>Forma portada</label>
            <select
              value={cfg.coverShape}
              onChange={(e) =>
                onUpdateProps({ coverShape: e.target.value as PlayerCoverShape })
              }
              className={INPUT_CLS}
            >
              <option value="rounded" className="bg-[var(--hw-chassis-deep)]">
                Redondeada
              </option>
              <option value="square" className="bg-[var(--hw-chassis-deep)]">
                Cuadrada
              </option>
              <option value="circle" className="bg-[var(--hw-chassis-deep)]">
                Circular
              </option>
              <option value="vinyl" className="bg-[var(--hw-chassis-deep)]">
                Vinilo
              </option>
            </select>
          </div>
          <div>
            <label className={LABEL_CLS}>Color de acento</label>
            <div className="flex items-center gap-1.5">
              <input
                type="color"
                value={cfg.accentColor}
                disabled={cfg.useDynamicAccent}
                onChange={(e) => onUpdateProps({ accentColor: e.target.value })}
                className="h-8 w-full cursor-pointer rounded border border-[var(--hw-bezel)] bg-transparent p-0.5 disabled:opacity-40"
              />
            </div>
          </div>
        </div>

        <label className="flex cursor-pointer items-center gap-2 text-xs text-[var(--hw-ink)]">
          <input
            type="checkbox"
            checked={cfg.useDynamicAccent}
            onChange={(e) => onUpdateProps({ useDynamicAccent: e.target.checked })}
            className="accent-cyan-400"
          />
          <span>Acento automático desde portada</span>
        </label>

        <div className="grid grid-cols-2 gap-2 text-xs text-[var(--hw-ink)]">
          <label className="flex cursor-pointer items-center gap-1.5">
            <input
              type="checkbox"
              checked={cfg.coverSpinOnPlay}
              onChange={(e) => onUpdateProps({ coverSpinOnPlay: e.target.checked })}
              className="accent-cyan-400"
            />
            <span>Girar portada</span>
          </label>
          <label className="flex cursor-pointer items-center gap-1.5">
            <input
              type="checkbox"
              checked={cfg.showTopTrim}
              onChange={(e) => onUpdateProps({ showTopTrim: e.target.checked })}
              className="accent-cyan-400"
            />
            <span>Riel superior</span>
          </label>
          <label className="flex cursor-pointer items-center gap-1.5">
            <input
              type="checkbox"
              checked={cfg.showScrews}
              onChange={(e) => onUpdateProps({ showScrews: e.target.checked })}
              className="accent-cyan-400"
            />
            <span>Tornillos</span>
          </label>
          <label className="flex cursor-pointer items-center gap-1.5">
            <input
              type="checkbox"
              checked={cfg.showOledScreen}
              onChange={(e) => onUpdateProps({ showOledScreen: e.target.checked })}
              className="accent-cyan-400"
            />
            <span>Pantalla OLED</span>
          </label>
          <label className="flex cursor-pointer items-center gap-1.5">
            <input
              type="checkbox"
              checked={cfg.showStatusLed}
              onChange={(e) => onUpdateProps({ showStatusLed: e.target.checked })}
              className="accent-cyan-400"
            />
            <span>LED estado</span>
          </label>
          <label className="flex cursor-pointer items-center gap-1.5">
            <input
              type="checkbox"
              checked={cfg.showWaveformBars}
              onChange={(e) => onUpdateProps({ showWaveformBars: e.target.checked })}
              className="accent-cyan-400"
            />
            <span>Ecualizador</span>
          </label>
          <label className="col-span-2 flex cursor-pointer items-center gap-1.5">
            <input
              type="checkbox"
              checked={cfg.showGlowBorder}
              onChange={(e) => onUpdateProps({ showGlowBorder: e.target.checked })}
              className="accent-cyan-400"
            />
            <span>Borde con resplandor (Glow)</span>
          </label>
        </div>
      </div>

      {/* Controles & Ocultamiento */}
      <div className={SECTION_CLS}>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className={LABEL_CLS}>Control volumen</label>
            <select
              value={cfg.volumeStyle}
              onChange={(e) =>
                onUpdateProps({ volumeStyle: e.target.value as PlayerVolumeStyle })
              }
              className={INPUT_CLS}
            >
              <option value="knob" className="bg-[var(--hw-chassis-deep)]">
                Perilla (Knob)
              </option>
              <option value="slider" className="bg-[var(--hw-chassis-deep)]">
                Slider
              </option>
              <option value="mute-only" className="bg-[var(--hw-chassis-deep)]">
                Solo Silencio
              </option>
            </select>
          </div>
          <div>
            <label className={LABEL_CLS}>Estilo minimizado</label>
            <select
              value={cfg.minimizedStyle}
              onChange={(e) =>
                onUpdateProps({
                  minimizedStyle: e.target.value as PlayerMinimizedStyle,
                })
              }
              className={INPUT_CLS}
            >
              <option value="pill" className="bg-[var(--hw-chassis-deep)]">
                Cápsula (Pill)
              </option>
              <option value="orb" className="bg-[var(--hw-chassis-deep)]">
                Orbe Flotante
              </option>
              <option value="tab" className="bg-[var(--hw-chassis-deep)]">
                Pestaña Inferior
              </option>
            </select>
          </div>
        </div>

        <div>
          <label className={LABEL_CLS}>Etiqueta botón Licenciar</label>
          <input
            type="text"
            value={cfg.licenseCtaLabel}
            maxLength={32}
            onChange={(e) => onUpdateProps({ licenseCtaLabel: e.target.value })}
            className={INPUT_CLS}
          />
        </div>

        <div className="grid grid-cols-2 gap-2 text-xs text-[var(--hw-ink)]">
          <label className="flex cursor-pointer items-center gap-1.5">
            <input
              type="checkbox"
              checked={cfg.showBpmKey}
              onChange={(e) => onUpdateProps({ showBpmKey: e.target.checked })}
              className="accent-cyan-400"
            />
            <span>BPM / Escala</span>
          </label>
          <label className="flex cursor-pointer items-center gap-1.5">
            <input
              type="checkbox"
              checked={cfg.showVolumeControl}
              onChange={(e) => onUpdateProps({ showVolumeControl: e.target.checked })}
              className="accent-cyan-400"
            />
            <span>Volumen</span>
          </label>
          <label className="flex cursor-pointer items-center gap-1.5">
            <input
              type="checkbox"
              checked={cfg.showLoopButton}
              onChange={(e) => onUpdateProps({ showLoopButton: e.target.checked })}
              className="accent-cyan-400"
            />
            <span>Botón Loop</span>
          </label>
          <label className="flex cursor-pointer items-center gap-1.5">
            <input
              type="checkbox"
              checked={cfg.showLicenseCta}
              onChange={(e) => onUpdateProps({ showLicenseCta: e.target.checked })}
              className="accent-cyan-400"
            />
            <span>Botón Licenciar</span>
          </label>
          <label className="flex cursor-pointer items-center gap-1.5">
            <input
              type="checkbox"
              checked={cfg.showWhatsAppButton}
              onChange={(e) => onUpdateProps({ showWhatsAppButton: e.target.checked })}
              className="accent-cyan-400"
            />
            <span>WhatsApp</span>
          </label>
          <label className="flex cursor-pointer items-center gap-1.5">
            <input
              type="checkbox"
              checked={cfg.allowMinimize}
              onChange={(e) => onUpdateProps({ allowMinimize: e.target.checked })}
              className="accent-cyan-400"
            />
            <span>Ocultar (tienda)</span>
          </label>
          <label className="col-span-2 flex cursor-pointer items-center gap-1.5">
            <input
              type="checkbox"
              checked={cfg.allowClose}
              onChange={(e) => onUpdateProps({ allowClose: e.target.checked })}
              className="accent-cyan-400"
            />
            <span>Permitir cerrar (siempre activo en /admin)</span>
          </label>
        </div>
      </div>

      {/* Animaciones de Entrada y Salida */}
      <div className={SECTION_CLS}>
        <span className={LABEL_CLS}>Animaciones de Entrada y Salida</span>
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <label className="text-[11px] font-semibold text-[var(--hw-accent)]">
              Entrada
            </label>
            {onReplayEntrance && (
              <button
                type="button"
                onClick={onReplayEntrance}
                className="hw-key inline-flex items-center gap-1 rounded px-2 py-0.5 text-[10px] font-bold text-[var(--hw-accent)]"
              >
                <Play className="h-2.5 w-2.5 fill-current" /> Probar Entrada
              </button>
            )}
          </div>
          <select
            value={cfg.enterAnimation}
            onChange={(e) =>
              onUpdateProps({
                enterAnimation: e.target.value as PlayerEntranceAnimation,
              })
            }
            className={INPUT_CLS}
          >
            <option value="none" className="bg-[var(--hw-chassis-deep)]">Ninguna</option>
            <option value="fadeIn" className="bg-[var(--hw-chassis-deep)]">Fade In</option>
            <option value="slideUp" className="bg-[var(--hw-chassis-deep)]">Slide Up</option>
            <option value="zoomIn" className="bg-[var(--hw-chassis-deep)]">Zoom In</option>
            <option value="bounceIn" className="bg-[var(--hw-chassis-deep)]">Bounce In</option>
            <option value="elasticPop" className="bg-[var(--hw-chassis-deep)]">Elastic Pop</option>
            <option value="blurIn" className="bg-[var(--hw-chassis-deep)]">Blur In</option>
            <option value="flipX" className="bg-[var(--hw-chassis-deep)]">Flip X</option>
          </select>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <label className="text-[11px] font-semibold text-rose-300">
              Salida
            </label>
            {onPreviewExit && (
              <button
                type="button"
                onClick={onPreviewExit}
                className="hw-key inline-flex items-center gap-1 rounded px-2 py-0.5 text-[10px] font-bold text-rose-300"
              >
                <RotateCcw className="h-2.5 w-2.5" /> Probar Salida
              </button>
            )}
          </div>
          <select
            value={cfg.exitAnimation}
            onChange={(e) =>
              onUpdateProps({
                exitAnimation: e.target.value as PlayerExitAnimation,
              })
            }
            className={INPUT_CLS}
          >
            <option value="none" className="bg-[var(--hw-chassis-deep)]">Ninguna</option>
            <option value="fadeOut" className="bg-[var(--hw-chassis-deep)]">Fade Out</option>
            <option value="slideOutDown" className="bg-[var(--hw-chassis-deep)]">Slide Out Down</option>
            <option value="zoomOut" className="bg-[var(--hw-chassis-deep)]">Zoom Out</option>
            <option value="blurOut" className="bg-[var(--hw-chassis-deep)]">Blur Out</option>
          </select>
        </div>

        <div>
          <label className={LABEL_CLS}>
            Duración ({cfg.animationDurationMs} ms)
          </label>
          <input
            type="range"
            min={150}
            max={1000}
            step={25}
            value={cfg.animationDurationMs}
            onChange={(e) =>
              onUpdateProps({ animationDurationMs: Number(e.target.value) })
            }
            className="hw-slider w-full"
          />
        </div>

        <div>
          <label className={LABEL_CLS}>Curva Easing</label>
          <select
            value={cfg.animationEasing}
            onChange={(e) =>
              onUpdateProps({
                animationEasing: e.target.value as PlayerAnimationEasing,
              })
            }
            className={INPUT_CLS}
          >
            <option value="easeOut" className="bg-[var(--hw-chassis-deep)]">Ease Out</option>
            <option value="spring" className="bg-[var(--hw-chassis-deep)]">Spring (Rebote)</option>
            <option value="snappy" className="bg-[var(--hw-chassis-deep)]">Snappy</option>
            <option value="ease" className="bg-[var(--hw-chassis-deep)]">Ease</option>
            <option value="linear" className="bg-[var(--hw-chassis-deep)]">Linear</option>
          </select>
        </div>
      </div>
    </div>
  );
}
