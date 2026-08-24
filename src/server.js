const path = require('node:path');
const { createApp } = require('./app');

const port = Number(process.env.PORT || 3147);
const host = process.env.HOST || '0.0.0.0';
const storePath = process.env.BITACORA_DATA || path.join(__dirname, '..', 'data', 'entries.json');

createApp({ storePath }).listen(port, host, () => {
  console.log(`Bitácora TORO disponible en http://${host}:${port}`);
});
