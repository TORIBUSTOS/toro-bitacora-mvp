# Bitácora TORO MVP

Micro-app web de notas compartidas, persistida localmente en `data/entries.json`.

## Requisitos

- Node.js 20 o superior. No tiene dependencias externas.

## Ejecutar

```bash
npm start
```

La app escucha por defecto en el puerto `3147` y expone la interfaz en `http://localhost:3147`.

Variables opcionales:

- `PORT`: puerto de escucha.
- `HOST`: interfaz de escucha (por defecto `0.0.0.0`).
- `BITACORA_DATA`: ruta absoluta/relativa al archivo JSON de persistencia.

## Pruebas

```bash
npm test
```

No realizar deploy público sin aprobación explícita de Tori/Rosario.
