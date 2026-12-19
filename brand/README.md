# The Meowpany kit · Kit de marca

The one look every Meowpany app shares: the same colours, type, motion, header, footer and logos
as meowpany-web, which uses this folder itself. / La misma estética para todas las apps de
Meowpany: colores, tipografía, animaciones, encabezado, pie de página y logos de meowpany-web, que
usa esta misma carpeta.

| File · Archivo | What it is · Qué es |
| --- | --- |
| `meowpany.css` | The whole kit in one stylesheet · Todo el kit en una hoja de estilos |
| `tokens.css` | Palette, fonts, radii, shadows, light and dark · Paleta, fuentes, radios, sombras, claro y oscuro |
| `base.css` | Reset, type scale, layout, page head, buttons, cards · Base, títulos, maquetación, botones, tarjetas |
| `motion.css` | Easing, page transitions, openings, reduced motion · Animaciones y "reducir movimiento" |
| `header.css` | The sticky header for apps · El encabezado para apps |
| `footer.css` · `footer.html` · `footer.js` | The footer model and the studio signature · El pie de página y la firma del estudio |
| `theme.js` | Light/dark switch, same rule as the website · Tema claro/oscuro igual que la web |
| `fonts/` · `logo/` | Inter, Fira Sans (OFL) and the official logos · Fuentes y logos oficiales |
| `index.html` | A page built only from the kit · Una página hecha solo con el kit |

## Use it in an app · Usarlo en una app

```sh
node brand/sync.mjs ../SITEDOCK/packages/brand/kit   # copy · copiar
node brand/sync.mjs ../SITEDOCK/packages/brand/kit --check   # CI: fails if it drifted · falla si quedó desactualizado
```

Each app keeps its own copy, so nothing depends on this repository or the network at run time.
Change the kit here, then sync every app. / Cada app guarda su copia: nada depende de este repo ni
de internet. Los cambios se hacen acá y después se sincronizan.

Apps · Apps: meowpany-web (source · origen), SITEDOCK (portal, dashboard, admin), CAUCE (central
dashboard · panel central; the ESP32 node page uses `tokens.css` only, without web fonts · el panel
del nodo usa solo los tokens, sin fuentes web).
