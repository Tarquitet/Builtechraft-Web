# Builtechraft SMP

[![Sitio web: BTC.TARQUIET.COM](https://img.shields.io/badge/WEB-BTC.TARQUIET.COM-orange?style=for-the-badge)](https://btc.tarquiet.com)

Sitio del servidor privado de Minecraft Builtechraft. Aquí se presenta el proyecto y se reúne la información necesaria para conocer el servidor y unirse a la comunidad.

<p align="center">
  <img src="images/README/current-site.png" alt="Página actual de Builtechraft SMP" width="900">
</p>

## Qué incluye

- Inicio con información del servidor y sus mundos.
- Guía para entrar, elegir plataforma y seguir los pasos de acceso.
- Normas, información del equipo, modpack y proyectos.
- Wiki con artículos en español e inglés.
- Navegación adaptable y selector de idioma.

## Estructura del código

La aplicación está dentro de `astro-btc/`. Sus carpetas principales están organizadas por responsabilidad:

| Ruta | Contenido |
| --- | --- |
| `src/pages/` | Páginas del sitio: inicio, normas y secciones de la wiki. |
| `src/components/` | Partes reutilizables de la interfaz, agrupadas por sección (`home`, `about`, `access`, `rules`, `wiki`, `navbar`, entre otras). |
| `src/layouts/` | Estructura compartida entre páginas. |
| `src/data/i18n/` | Textos traducidos para español e inglés. |
| `src/data/wiki/` | Artículos y categorías de la wiki en formato MDX. |
| `src/data/access/` | Datos JSON para los pasos y opciones de la guía de acceso. |
| `src/data/links.json` | Enlaces, rutas y recursos compartidos por distintas secciones. |
| `src/styles/` | Estilos globales. |
| `public/images/` | Imágenes y recursos usados en el sitio. |

Las páginas ensamblan componentes; los textos, enlaces y pasos se mantienen en archivos de datos para poder actualizarlos sin mezclar todo en la interfaz.

## Desarrollo

Se usa Bun para instalar dependencias y ejecutar el proyecto. Desde la raíz del repositorio:

```bash
cd astro-btc
bun install
bun run dev
```

Para generar la versión de producción:

```bash
bun run build
```

---

Desarrollado por [Tarquitet](https://web.tarquitet.com).
