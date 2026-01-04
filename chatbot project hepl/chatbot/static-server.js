const http = require('http');
const fs = require('fs');
const path = require('path');
const mime = {
  '.html':'text/html',
  '.js':'application/javascript',
  '.css':'text/css',
  '.json':'application/json',
  '.png':'image/png',
  '.jpg':'image/jpeg',
  '.svg':'image/svg+xml',
  '.ico':'image/x-icon'
};
const root = process.cwd();
const server = http.createServer((req,res)=>{
  let reqPath = req.url.split('?')[0];
  if(reqPath === '/') reqPath = '/index.html';
  const filePath = path.join(root, reqPath);
  fs.readFile(filePath, (err, data) => {
    if(err){ res.statusCode = 404; res.end('Not found'); return; }
    const ext = path.extname(filePath);
    res.setHeader('Content-Type', mime[ext] || 'text/plain');
    res.end(data);
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, '127.0.0.1', () => console.log(`Static server running at http://127.0.0.1:${PORT}/`));
