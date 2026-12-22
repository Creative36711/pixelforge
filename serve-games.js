// pixelforge/serve-games.js
const http = require('http');
const fs   = require('fs');
const path = require('path');

const PORT      = 3001;
const GAMES_DIR = path.join(__dirname, 'games');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js':   'application/javascript',
  '.mjs':  'application/javascript',
  '.css':  'text/css',
  '.png':  'image/png',
  '.jpg':  'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif':  'image/gif',
  '.svg':  'image/svg+xml',
  '.woff': 'font/woff',
  '.woff2':'font/woff2',
  '.ttf':  'font/ttf',
  '.json': 'application/json',
  '.wav':  'audio/wav',
  '.mp3':  'audio/mpeg',
  '.ogg':  'audio/ogg',
  '.webp': 'image/webp',
};

/**
 * Возвращает список версий для игры.
 * Версия — подпапка с index.html внутри.
 * Если подпапок нет, но index.html лежит прямо в папке игры — версия одна ("root").
 */
function getVersions(slug) {
  const gameDir = path.join(GAMES_DIR, slug);
  if (!fs.existsSync(gameDir)) return [];

  const entries = fs.readdirSync(gameDir, { withFileTypes: true });
  const versions = [];

  for (const entry of entries) {
    if (entry.isDirectory()) {
      const indexPath = path.join(gameDir, entry.name, 'index.html');
      if (fs.existsSync(indexPath)) {
        versions.push(entry.name);
      }
    }
  }

  // Сортируем версии (натуральная сортировка: 1.1, 1.2, 1.10…)
  versions.sort((a, b) => a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' }));

  return versions;
}

/**
 * Отдаёт JSON со списком версий игры:
 * GET /api/versions/<slug>
 */
function handleVersionsApi(res, slug) {
  const versions = getVersions(slug);
  const body = JSON.stringify({ slug, versions });
  res.writeHead(200, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
  });
  res.end(body);
}

/**
 * Отдаёт файл игры.
 * Маршруты:
 *   /<slug>/index.html           — если нет версий (index.html прямо в папке)
 *   /<slug>/<version>/...        — файл конкретной версии
 */
function handleGameFile(res, slug, versionOrFile, rest) {
  const versions = getVersions(slug);

  let filePath;

  if (versions.length === 0) {
    // Нет подпапок-версий — отдаём из корня игры
    const relative = [versionOrFile, ...rest].filter(Boolean).join('/') || 'index.html';
    filePath = path.join(GAMES_DIR, slug, relative);
  } else if (versions.includes(versionOrFile)) {
    // Первый сегмент — это версия
    const relative = rest.join('/') || 'index.html';
    filePath = path.join(GAMES_DIR, slug, versionOrFile, relative);
  } else {
    // Первый сегмент не версия — пробуем как файл в последней версии (fallback)
    const latestVersion = versions[versions.length - 1];
    const relative = [versionOrFile, ...rest].filter(Boolean).join('/') || 'index.html';
    filePath = path.join(GAMES_DIR, slug, latestVersion, relative);
  }

  serveFile(res, filePath, slug, versionOrFile, versions);
}

function serveFile(res, filePath, slug, version, versions) {
  fs.readFile(filePath, (err, data) => {
    if (err) {
      // SPA-fallback: если файл не найден — пробуем index.html в той же папке
      const dir = path.dirname(filePath);
      const indexPath = path.join(dir, 'index.html');
      if (indexPath !== filePath) {
        fs.readFile(indexPath, (err2, data2) => {
          if (err2) { res.writeHead(404); res.end('Not found'); return; }
          res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
          res.end(data2);
        });
      } else {
        res.writeHead(404); res.end('Not found');
      }
      return;
    }
    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, {
      'Content-Type': MIME[ext] || 'application/octet-stream',
      'Access-Control-Allow-Origin': '*',
    });
    res.end(data);
  });
}

http.createServer((req, res) => {
  if (req.method === 'OPTIONS') {
    res.writeHead(204, { 'Access-Control-Allow-Origin': '*' });
    res.end();
    return;
  }

  const urlPath = req.url.split('?')[0];
  const parts   = urlPath.split('/').filter(Boolean);

  if (parts.length === 0) {
    res.writeHead(404); res.end('Not found'); return;
  }

  // API: GET /api/versions/<slug>
  if (parts[0] === 'api' && parts[1] === 'versions' && parts[2]) {
    handleVersionsApi(res, parts[2]);
    return;
  }

  const slug          = parts[0];
  const versionOrFile = parts[1] || 'index.html';
  const rest          = parts.slice(2);

  handleGameFile(res, slug, versionOrFile, rest);

}).listen(PORT, () => {
  console.log(`🎮 Games server running on http://localhost:${PORT}`);
  console.log(`   Versions API: http://localhost:${PORT}/api/versions/<slug>`);
});