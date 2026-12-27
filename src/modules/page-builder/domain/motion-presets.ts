import type {
  EntrancePreset,
  ExitPreset,
  HoverPreset,
  LoopPreset,
  MotionEasing,
} from './builder-node.entity';

export interface PresetOption<T extends string> {
  id: T;
  label: string;
  description: string;
}

export const ENTRANCE_PRESETS: PresetOption<EntrancePreset>[] = [
  { id: 'none', label: 'Ninguna', description: 'Sin animación de entrada' },
  { id: 'fadeIn', label: 'Fade In', description: 'Aparición suave de opacidad' },
  { id: 'slideUp', label: 'Slide Up', description: 'Sube desde abajo con fade' },
  { id: 'slideDown', label: 'Slide Down', description: 'Baja desde arriba con fade' },
  { id: 'slideLeft', label: 'Slide Left', description: 'Entra desde la derecha' },
  { id: 'slideRight', label: 'Slide Right', description: 'Entra desde la izquierda' },
  { id: 'zoomIn', label: 'Zoom In', description: 'Escala desde pequeño' },
  { id: 'zoomOut', label: 'Zoom Out', description: 'Escala desde grande' },
  { id: 'flipX', label: 'Flip X', description: 'Giro 3D horizontal' },
  { id: 'flipY', label: 'Flip Y', description: 'Giro 3D vertical' },
  { id: 'blurIn', label: 'Blur In', description: 'Desenfoque progresivo a nítido' },
  { id: 'bounceIn', label: 'Bounce In', description: 'Entrada con rebote enérgico' },
  { id: 'elasticPop', label: 'Elastic Pop', description: 'Salto elástico estilo synth' },
];

export const EXIT_PRESETS: PresetOption<ExitPreset>[] = [
  { id: 'none', label: 'Ninguna', description: 'Sin animación de salida' },
  { id: 'fadeOut', label: 'Fade Out', description: 'Desvanecimiento suave' },
  { id: 'slideOutUp', label: 'Slide Out Up', description: 'Sale hacia arriba' },
  { id: 'slideOutDown', label: 'Slide Out Down', description: 'Sale hacia abajo' },
  { id: 'zoomOut', label: 'Zoom Out', description: 'Se encoge al salir' },
  { id: 'blurOut', label: 'Blur Out', description: 'Se desenfoca y desvanece' },
];

export const HOVER_PRESETS: PresetOption<HoverPreset>[] = [
  { id: 'none', label: 'Ninguna', description: 'Sin efecto al pasar el cursor' },
  { id: 'lift', label: 'Lift (Elevar)', description: 'Sube ligeramente con sombra' },
  { id: 'glowCyan', label: 'Glow Cian', description: 'Halo OLED cian Analog Synth' },
  { id: 'glowCoral', label: 'Glow Coral', description: 'Halo coral neón' },
  { id: 'scale', label: 'Scale Up', description: 'Ampliación táctil sutil' },
  { id: 'tilt', label: 'Tilt 3D', description: 'Inclinación sutil en perspectiva' },
  { id: 'pulse', label: 'Pulse', description: 'Pulso de brillo al hacer hover' },
];

export const LOOP_PRESETS: PresetOption<LoopPreset>[] = [
  { id: 'none', label: 'Ninguna', description: 'Estático' },
  { id: 'float', label: 'Float (Flotar)', description: 'Levitación suave continua' },
  { id: 'breathe', label: 'Breathe (Respirar)', description: 'Escala sutil continua' },
  { id: 'shimmer', label: 'Shimmer (Destello)', description: 'Pulso luminoso continuo' },
];

export const MOTION_EASINGS: Array<{ id: MotionEasing; label: string; css: string }> = [
  { id: 'ease', label: 'Ease', css: 'ease' },
  { id: 'easeOut', label: 'Ease Out', css: 'cubic-bezier(0.16, 1, 0.3, 1)' },
  { id: 'spring', label: 'Spring', css: 'cubic-bezier(0.34, 1.56, 0.64, 1)' },
  { id: 'snappy', label: 'Snappy', css: 'cubic-bezier(0.2, 0.9, 0.3, 1.1)' },
  { id: 'linear', label: 'Linear', css: 'linear' },
];

export function resolveEasingCss(easing: MotionEasing | undefined): string {
  const match = MOTION_EASINGS.find((e) => e.id === easing);
  return match ? match.css : 'cubic-bezier(0.16, 1, 0.3, 1)';
}
