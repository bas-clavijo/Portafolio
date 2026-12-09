export interface Experience {
  readonly date: string;
  readonly title: string;
  readonly company: string;
  readonly description: string;
  /** Herramientas y tecnologías usadas en el registro. */
  readonly stack: readonly string[];
  readonly link?: string;
}
