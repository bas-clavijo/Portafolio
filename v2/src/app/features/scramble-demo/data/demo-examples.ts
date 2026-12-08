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
    color: 'text-[#34ffbe]',
    border: 'border-[#34ffbe]/25',
    glow: 'shadow-[0_0_35px_-12px_rgba(52,255,190,0.45)]',
  },
  {
    label: 'Velocidad media · 1.1s',
    text: 'SISTEMA COMPROMETIDO',
    speed: 1.1,
    color: 'text-[#9affa8]',
    border: 'border-[#9affa8]/25',
    glow: 'shadow-[0_0_35px_-12px_rgba(154,255,168,0.45)]',
  },
  {
    label: 'Velocidad lenta · 2s',
    text: 'RASTRO ELIMINADO',
    speed: 2,
    characters: 'ΑΒΓΔΕΖΗΘΙΚΛΜΝΞΟΠΡΣΤΥΦΧΨΩ',
    color: 'text-[#66ff99]',
    border: 'border-[#66ff99]/25',
    glow: 'shadow-[0_0_35px_-12px_rgba(102,255,153,0.45)]',
  },
];
