# Portafolio v2

Portafolio personal en Angular 22 con NgModules, TypeScript, SCSS, Tailwind CSS y GSAP.

## Comandos

```powershell
npm install
npm run dev       # ng serve → http://localhost:4200
npm run build     # build de producción
npm run preview   # ng serve con configuración de producción
npm test          # Vitest en modo watch
npm run test:ci   # Vitest una sola vez
```

## Rutas

| Ruta | Descripción |
| --- | --- |
| `/` | Hero, experiencia laboral, acerca de y contacto |
| `/scramble-demo` | Demo del componente `ScrambleText` |

La navegación interna usa `routerLink` con fragmentos (`/#experiencia`) y
`anchorScrolling`, por lo que no recarga la aplicación al moverse entre secciones.

## Arquitectura

El código se organiza por capas para separar el shell, los servicios
singleton, la interfaz reutilizable y las funcionalidades de cada ruta.

```
src/app/
├── app.module.ts
├── app-routing.module.ts
├── app.component.*
├── core/
│   └── services/
│       └── fragment-scroll.service.*
├── layout/
│   ├── layout.module.ts
│   ├── header/
│   └── footer/
├── shared/
│   ├── shared.module.ts
│   ├── icon/
│   ├── section-heading/
│   ├── section-container/
│   ├── badge/
│   ├── social-pill/
│   ├── link-inline/
│   └── scramble-text/
└── features/
    ├── home/
    │   ├── home.module.ts
    │   ├── home-routing.module.ts
    │   ├── home.component.*
    │   ├── data/
    │   ├── models/
    │   └── components/
    │       ├── hero/
    │       ├── experience/
    │       ├── experience-item/
    │       ├── about/
    │       └── contact/
    └── scramble-demo/
        ├── scramble-demo.module.ts
        ├── scramble-demo-routing.module.ts
        ├── scramble-demo.component.*
        └── data/
```

### Responsabilidades

- `AppModule` arranca la aplicación e importa el shell.
- `LayoutModule` agrupa header y footer; se importa una sola vez.
- `SharedModule` declara y exporta los componentes reutilizables, además de `CommonModule`.
- `HomeModule` y `ScrambleDemoModule` son módulos lazy: cada ruta carga solo su código.
- `core/services` contiene servicios singleton con `providedIn: 'root'` (`FragmentScrollService`); no necesita un `CoreModule`.
- Cada sección del home es dueña de su `SectionContainer` y su `SectionHeading`, por lo que `HomeComponent` solo compone.

### Alias de importación

| Alias | Ruta |
| --- | --- |
| `@core/*` | `src/app/core/*` |
| `@layout/*` | `src/app/layout/*` |
| `@shared/*` | `src/app/shared/*` |
| `@features/*` | `src/app/features/*` |

### Convenciones

- Cada componente se divide en `.component.ts`, `.component.html`, `.component.scss` y, cuando aporta cobertura, `.component.spec.ts`.
- Todos los componentes usan `ChangeDetectionStrategy.OnPush`.
- TypeScript y las plantillas se compilan en modo estricto (`strict` y `strictTemplates`).
- Los iconos se centralizan en `IconComponent`; los encabezados de sección en `SectionHeadingComponent`.
- Evita `text-base`: como la paleta define `base` como color, esa utilidad se resuelve como color de texto y no como tamaño. Usa `text-[1rem]` o un breakpoint explícito.

## ScrambleText

Componente con selector de atributo para conservar etiquetas semánticas:

```html
<h1
  appScrambleText
  text="MORLOC IS BACK"
  [speed]="1.8"
  [delay]="0"
  characters="01<>[]{}#$%&*+-=/"
  class="text-5xl font-mono"
></h1>
```

### Inputs

| Input | Tipo | Default |
| --- | --- | --- |
| `text` | `string` | — (requerido) |
| `speed` | `number` | `1.2` |
| `delay` | `number` | `0` |
| `characters` | `string` | Alfabeto Matrix |
| `playOnView` | `boolean` | `false` |
| `respectReducedMotion` | `boolean` | `true` |

### Repetir la animación

```ts
@ViewChildren(ScrambleTextComponent)
private readonly scrambleTexts!: QueryList<ScrambleTextComponent>;

replayAll(): void {
  this.scrambleTexts.forEach((item) => item.play());
}
```

O mediante el evento declarativo:

```ts
element.dispatchEvent(new CustomEvent('scramble:play'));
```

El componente emite `scramble:start` y `scramble:end`, y desactiva la animación cuando el sistema tiene activado `prefers-reduced-motion`.

Para titulares que deben permanecer en una sola línea, agrega `class="scramble-nowrap"`: evita que los glifos aleatorios partan el texto y oculten parte del contenido durante la animación.

## Tema

La interfaz usa únicamente el tema oscuro. El `index.html` declara `class="dark"`
en el elemento raíz, por lo que la paleta se aplica desde el primer render sin
selector de tema, preferencias persistidas ni destellos de carga.

## Sistema visual

La interfaz sigue una dirección retro-futurista tipo terminal Matrix: negro
verdoso, verde neón, menta y teal. El loader de arranque mantiene la misma
estética de terminal oscura e incluye una secuencia de arranque escalonada, un
barrido CRT y una barra de progreso con brillo.

### Secciones del home

- **Experiencia** se presenta como un registro de operaciones: barra tipo `grep`,
  entradas `REG-01` y viñetas estilo diff con el stack de cada cargo.
- **Acerca de** combina una ficha de identificación, el panel de stack y un editor
  de código `perfil.ts` con la bio del autor.
- **Contacto** es una ventana de terminal con el correo copiable, enlaces a
  LinkedIn y GitHub, un reloj local de Santiago y un panel de estado `200 OK`.

El header incluye una barra de progreso de lectura y el loader puede omitirse
con el botón visible o con `Escape`.

### Tipografías

| Uso | Fuente |
| --- | --- |
| Títulos y cifras de gran escala | `Russo One` (`font-display`) |
| Metadatos, etiquetas y código | `Share Tech Mono` (`font-mono`) |
| Texto corrido | `Onest Variable` (`font-sans`) |

Las fuentes se cargan desde `@fontsource` y se declaran en `angular.json`.

### Paleta y variables

Los colores viven como canales RGB en `src/styles.scss` y cambian con la clase
`dark`. Tailwind los expone como utilidades con soporte de opacidad.

| Token | Uso |
| --- | --- |
| `base` | Fondo general |
| `panel` / `raised` | Superficies y paneles |
| `ink` / `muted` | Texto principal y secundario |
| `polymer` | Acento verde neón, estados activos y señalización |
| `gold` | Acento menta para datos técnicos |
| `plasma` | Detalles teal y estado del sistema |

### Clases compartidas

- `tech-panel`: panel translúcido con escuadras de verde neón.
- `tech-label`: etiqueta monoespaciada en mayúsculas.
- `hazard-bar`: franja diagonal de señalización.
- `scanlines`, `scan-beam` y `tech-grid`: texturas CRT y blueprint.
- `cut-corner` / `cut-corner-sm`: esquinas recortadas para piezas sólidas.

### Lluvia Matrix

`app-matrix-rain` dibuja una lluvia de glifos katakana en un `<canvas>` fijo.
La capa es decorativa (`aria-hidden`, `pointer-events: none`) y se coloca entre
el contenido y el header. Durante el loader sube por encima de la pantalla de
bienvenida y, al terminar la carga, vuelve a su capa normal. La lluvia de fondo
es sutil; al mover el puntero los glifos cercanos se iluminan y el cursor deja
una estela de caracteres que se desvanece. En pantallas táctiles solo se muestra
la lluvia ambiental y con `prefers-reduced-motion` el canvas no se anima.

### Accesibilidad

La página incluye un enlace para saltar al contenido, foco visible, navegación
con `aria-current` y nombres accesibles alineados con el texto visible. El
reloj y el progreso no se anuncian de forma invasiva. La auditoría local de
Lighthouse no reporta hallazgos en accesibilidad, buenas prácticas ni SEO.

### Motion

GSAP se usa para el loader y `ScrambleText`. Las animaciones decorativas CSS
respetan `prefers-reduced-motion`; en ese caso el loader termina de inmediato y
se desactivan las transiciones. El loader también se puede omitir manualmente
con `Escape` o con el botón «Omitir carga».
