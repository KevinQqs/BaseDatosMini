# Base de Datos — Personas

App web para gestionar registros de personas usando [Supabase](https://supabase.com) como backend.

## Tecnologías

- HTML / CSS / JavaScript (vanilla)
- Supabase REST API

## Configuración

1. Clona el repositorio:
   ```bash
   git clone https://github.com/TU_USUARIO/TU_REPO.git
   cd TU_REPO
   ```

2. Copia la plantilla de configuración:
   ```bash
   cp config.example.js config.js
   ```

3. Abre `config.js` y reemplaza con tus credenciales de Supabase:
   - Ve a tu proyecto en [supabase.com](https://supabase.com)
   - **Settings → API Keys**
   - Copia la URL del proyecto y la *Publishable key*

4. Abre `index.html` en tu navegador.

## Estructura

```
├── index.html          # Interfaz principal
├── app.js              # Lógica y llamadas a Supabase
├── style.css           # Estilos
├── config.js           # ← Tus credenciales (NO está en Git)
├── config.example.js   # Plantilla de config (sí está en Git)
└── .gitignore
```

## ⚠️ Seguridad

`config.js` está en `.gitignore` y nunca se sube al repositorio.
Si alguien clona el proyecto, solo verá `config.example.js` como guía.
