# The Tractor Store — Arquitectura Full Stack Moderna

Este repositorio contiene la implementación del e-commerce **The Tractor Store**, construido para dominar el ecosistema web moderno. El objetivo es orquestar la convergencia de múltiples dominios técnicos, repositorios y bases de datos sin generar fricción en la experiencia del usuario.

---

## Los Tres Equipos Autónomos

La arquitectura divide el negocio verticalmente en tres equipos de ingeniería independientes. La división no es Front vs. Back: es una **segmentación por dominio de negocio**, donde cada equipo es dueño de su frontend (MFE), su backend y su base de datos.

### Equipo Explore — Captación y Descubrimiento

Responsable de que el usuario encuentre lo que busca con la menor fricción posible.

| Elemento | Detalle |
|----------|---------|
| **MFE** | `mfe-explore` |
| **Páginas** | Home, Category (listado filtrado), Stores (mapa omnicanal) |
| **Componentes clave** | Header global, Footer, barra de búsqueda, tarjetas de producto, filtros visuales |
| **Objetivo UX** | Navegación sin fricción, filtrado rápido y recomendaciones |
| **Backend** | Módulo `catalog_` — APIs de productos, categorías y sucursales |

### Equipo Decide — Evaluación y Selección

Responsable de que el usuario pueda evaluar un producto en profundidad y tomar una decisión de compra.

| Elemento | Detalle |
|----------|---------|
| **MFE** | `mfe-decide` |
| **Páginas** | Product Detail (el clímax del viaje de compra) |
| **Componentes clave** | Selector de variantes (color, motor), galería de imágenes, confirmación de disponibilidad por SKU |
| **Objetivo UX** | Evaluación técnica clara, selección de opciones y certeza de stock |
| **Backend** | Módulo `inventory_` — gestión estricta de disponibilidad por SKU |

### Equipo Checkout — Conversión y Cierre

Responsable de convertir la intención de compra en una transacción confirmada.

| Elemento | Detalle |
|----------|---------|
| **MFE** | `mfe-checkout` |
| **Páginas** | Cart (revisión), Payment Form (captura de datos), Order Confirmation |
| **Componentes clave** | Minicart, resumen de pedido, formulario de pago, página de éxito/error |
| **Objetivo UX** | Captura de identidad, validación financiera y cierre omnicanal sin fricción |
| **Backend** | Módulos `cart_` & `order_` — sesiones activas y transacciones comprometidas |

---

## El Flujo de Usuario (UX Journey)

Para el usuario, la experiencia es un flujo continuo. Para ingeniería, es una coreografía de micro-aplicaciones.

```
Home          →    Stores         →    Category       →    Product        →    Cart           →    Checkout
(Captación)        (Omnicanal)         (Filtrado)          (El Clímax)         (Revisión)          (Conversión)
[explore]          [explore]           [explore]           [explore]           [checkout]          [checkout]
                                                           [decide]
                                                           [checkout]
                                                           ↑ Los tres MFEs coexisten en una sola vista
```

La página de detalle de producto es el punto más complejo: los tres MFEs conviven en pantalla simultáneamente para mostrar información del catálogo, gestionar la selección de variantes y permitir añadir al carrito.

---

## Plan de Implementación — 12 Fases

### Fase 1 — Fundación del Monorepo
Configuración del monorepo profesional con **Nx** y espacios de trabajo de **pnpm**. Definición de la estructura de carpetas (`apps/`, `libs/`), configuración de paths de TypeScript y políticas de lint compartidas.

### Fase 2 — Sistema de Diseño: Tokens y Estilos Base
Creación de la librería `libs/shared/tokens` con los **Design Tokens** como CSS Custom Properties (`--color-primary`, `--spacing-md`, etc.) e integración con **TailwindCSS**. Estos tokens son el único mecanismo de theming que atraviesa los límites del Shadow DOM.

### Fase 3 — Angular Elements y Shadow DOM
Construcción de la librería `libs/shared/ui` (`ts-design-system`): componentes base de Angular compilados y exportados como **Custom Elements** mediante **Angular Elements**. El Shadow DOM garantiza aislamiento visual total; los tokens del Fase 2 son la única forma de estilizar desde fuera.

### Fase 4 — App Shell (Host de Module Federation)
Scaffolding de `apps/app-shell`: la aplicación anfitriona que define el layout global (header, router outlet para MFEs, footer) y configura **Module Federation** en modo host. El Shell **no conoce los remotos en build-time**; los carga en runtime.

### Fase 5 — MFE Explore: Páginas de Captación
Desarrollo de `apps/mfe-explore` como remote de Module Federation. Implementación de las páginas Home, Category y Stores con sus rutas independientes. Consumo de la API del módulo `catalog_` del backend.

### Fase 6 — MFE Decide: Página de Producto
Desarrollo de `apps/mfe-decide`. Implementación del selector de variantes (color, motor), galería de imágenes y widget de disponibilidad de stock. Consumo de la API del módulo `inventory_`.

### Fase 7 — MFE Checkout: Carrito y Pago
Desarrollo de `apps/mfe-checkout`. Implementación del minicart, formulario de checkout y página de confirmación de pedido. Consumo de las APIs de los módulos `cart_` y `order_`.

### Fase 8 — Integración y Module Federation Runtime
Configuración final de cada MFE como remote (`remoteEntry.js`) y del App Shell para cargarlos dinámicamente. Declaración de **dependencias singleton** (Angular, RxJS, librerías compartidas) para evitar cargar el framework múltiples veces.

### Fase 9 — Estado Reactivo con Signals
Implementación del patrón **Store / Actions / Selectors** usando Angular 19 Signals en cada MFE de forma aislada. Cada aplicación gestiona su propio estado local; no existe estado global compartido entre MFEs.

### Fase 10 — Comunicación entre MFEs via Custom Events
Implementación del bus de eventos mediante **Custom Events tipados** del DOM (ej. `checkout:cart-updated`, `decide:variant-selected`). Los tipos de los eventos se definen en `libs/shared/types` como contrato compartido entre equipos.

### Fase 11 — Calidad y Testing
- **Storybook + Chromatic**: documentación interactiva y pruebas de regresión visual del design system.
- **Jest**: pruebas unitarias de lógica pura (stores, selectors, servicios).
- **Playwright + MSW**: pruebas E2E sobre el flujo completo, con las APIs del backend simuladas mediante Mock Service Worker.
- Configuración de los quality gates: ≥ 80% de cobertura global, ≥ 85% en código nuevo, 0 bugs y 0 vulnerabilidades.

### Fase 12 — CI/CD y Despliegue
Pipeline de **GitHub Actions** con dos etapas:
- **CI (en Pull Request):** `nx affected` para compilar y testear solo los proyectos modificados → análisis de **SonarCloud** que bloquea automáticamente cualquier PR que no supere los quality gates.
- **CD (en merge a main):** Docker build y despliegue automático en **Vercel** (frontend). Cero despliegues manuales.

---

## Stack Tecnológico

| Capa | Tecnología |
|------|-----------|
| Lenguaje | TypeScript |
| Framework UI | Angular 19 (standalone, sin NgModules) |
| Micro-Frontends | Module Federation |
| Estado | Angular Signals (signal, computed, effect) |
| Monorepo | Nx + pnpm workspaces |
| Estilos | TailwindCSS + CSS Custom Properties |
| Web Components | Angular Elements + Shadow DOM |
| Testing unitario | Jest |
| Testing E2E | Playwright + MSW |
| Visual testing | Storybook + Chromatic |
| Calidad | SonarCloud |
| Deploy | Vercel / Cloudflare Pages |
