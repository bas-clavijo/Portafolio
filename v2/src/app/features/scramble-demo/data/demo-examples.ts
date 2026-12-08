export interface ScrambleExample {
  readonly label: string;
  readonly text: string;
  readonly speed: number;
  readonly characters?: string;
  readonly color: string;
  readonly border: string;
  readonly glow: string;
}

export const SCRAMBLE_EXAMPLES: readonly ScrambleExample[] = [
  {
    label: 'Velocidad rápida · 0.5s',
    text: 'ACCESO CONCEDIDO',
    speed: 0.5,
    characters: '01',
    color: 'text-[#6fe3d6]',
    border: 'border-[#6fe3d6]/25',
    glow: 'shadow-[0_0_35px_-12px_rgba(111,227,214,0.45)]',
  },
  {
    label: 'Velocidad media · 1.1s',
    text: 'SISTEMA COMPROMETIDO',
    speed: 1.1,
    color: 'text-[#e0a83a]',
    border: 'border-[#e0a83a]/25',
    glow: 'shadow-[0_0_35px_-12px_rgba(224,168,58,0.45)]',
  },
  {
    label: 'Velocidad lenta · 2s',
    text: 'RASTRO ELIMINADO',
    speed: 2,
    characters: 'ΑΒΓΔΕΖΗΘΙΚΛΜΝΞΟΠΡΣΤΥΦΧΨΩ',
    color: 'text-[#ff6a4a]',
    border: 'border-[#ff6a4a]/25',
    glow: 'shadow-[0_0_35px_-12px_rgba(255,106,74,0.45)]',
  },
];
