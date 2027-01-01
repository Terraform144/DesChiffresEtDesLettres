// Petit serveur statique pour le testing local
const http = require('http');
const fs = require('fs');
const path = require('path');

const root = __dirname;
const mime = {
    '.html': 'text/html; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.js': 'text/javascript; charset=utf-8',
    '.json': 'application/json',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.svg': 'image/svg+xml',
    '.ico': 'image/x-icon'
};

const server = http.createServer((req, res) => {
    let p = decodeURIComponent(req.url.split('?')[0]);
    if (p === '/') p = '/index.html';
    const file = path.join(root, p);
    
    // Sécurité : empêcher la sortie du dossier
    if (!file.startsWith(root)) {
        res.writeHead(403);
        res.end('Forbidden');
        return;
    }
    
    fs.readFile(file, (err, data) => {
        if (err) {
            res.writeHead(404);
            res.end('404 Not Found');
            return;
        }
        res.writeHead(200, { 'Content-Type': mime[path.extname(file).toLowerCase()] || 'application/octet-stream' });
        res.end(data);
    });
});

const PORT = process.env.PORT || 8080;
server.listen(PORT, '0.0.0.0', () => {
    console.log(`🎮 Des Chiffres et des Lettres — serveur sur http://0.0.0.0:${PORT}`);
});
