const http = require('http');
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const PORT = 8000;

// Root directory is parent of learning_status
const rootDir = path.join(__dirname, '..');

// MIME types
const mimeTypes = {
    '.html': 'text/html',
    '.js': 'text/javascript',
    '.css': 'text/css',
    '.json': 'application/json',
    '.png': 'image/png',
    '.jpg': 'image/jpg',
    '.gif': 'image/gif',
    '.svg': 'image/svg+xml',
    '.ico': 'image/x-icon',
    '.md': 'text/markdown'
};

// Update courses on startup
function updateCourses() {
    console.log('🔄 正在更新课程列表...');
    try {
        const scriptPath = path.join(__dirname, 'generate_courses.js');
        execSync(`node "${scriptPath}"`, { stdio: 'inherit' });
        console.log('✅ 课程列表更新成功\n');
    } catch (error) {
        console.error('❌ 更新课程列表失败:', error.message);
        process.exit(1);
    }
}

// Create server
const server = http.createServer((req, res) => {
    // Decode URL to handle Chinese characters
    const decodedUrl = decodeURIComponent(req.url);
    let filePath = path.join(rootDir, decodedUrl === '/' ? 'learning_progress.html' : decodedUrl);

    // Security check: prevent directory traversal
    if (!filePath.startsWith(rootDir)) {
        res.writeHead(403);
        res.end('Forbidden');
        return;
    }

    // Get file extension
    const extname = String(path.extname(filePath)).toLowerCase();
    const contentType = mimeTypes[extname] || 'application/octet-stream';

    // Read and serve file
    fs.readFile(filePath, (error, content) => {
        if (error) {
            if (error.code === 'ENOENT') {
                res.writeHead(404);
                res.end(`File not found: ${decodedUrl}`);
            } else {
                res.writeHead(500);
                res.end(`Server error: ${error.code}`);
            }
        } else {
            res.writeHead(200, {
                'Content-Type': contentType,
                'Access-Control-Allow-Origin': '*'
            });
            res.end(content, 'utf-8');
        }
    });
});

// Start server
console.log('================================');
console.log('🐧 Linux 学习进度系统');
console.log('================================\n');

// Update courses first
updateCourses();

// Start HTTP server
server.listen(PORT, () => {
    console.log('================================');
    console.log(`🚀 服务器已启动！`);
    console.log(`📖 访问: http://localhost:${PORT}/learning_progress.html`);
    console.log(`📁 根目录: ${rootDir}`);
    console.log(`📝 配置目录: ${__dirname}`);
    console.log('\n按 Ctrl+C 停止服务器');
    console.log('================================\n');
});

// Graceful shutdown
process.on('SIGINT', () => {
    console.log('\n\n👋 正在关闭服务器...');
    server.close(() => {
        console.log('✅ 服务器已关闭');
        process.exit(0);
    });
});
