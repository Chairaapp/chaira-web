# chaira.app

Página pública de Chaira para que los comercios de barrio se apunten al piloto (Chamberí, Madrid).

- `index.html`: portada y formulario. El formulario llama a la función `solicitar_alta_comercio` de Supabase
  (definida en el repositorio de la app, `supabase/migrations/20261214050000_solicitudes_comercio.sql`).
- `config.js`: URL y clave **publicable** de Supabase. No son secretas (la app las lleva dentro); la seguridad está en RLS.
  Nunca pongas aquí la clave `secret` ni `service_role`.
- `privacidad.html`: política de privacidad del formulario. Si cambia, sube `VERSION_PRIVACIDAD` en `formulario.js`.
- Se publica sola en GitHub Pages con cada cambio en `main` (workflow «Publicar la página»).

Sin cookies ni analítica. Tipografía Chulapa (Ayuntamiento de Madrid, CC BY 4.0) y Lato (SIL OFL). Fotos: Pexels.
