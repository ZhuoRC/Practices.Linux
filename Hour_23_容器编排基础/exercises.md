# 第23小时：容器编排基础 - 练习题

## 基础练习

### 练习1：Docker Compose安装和验证
```bash
# 1. 安装Docker Compose
sudo apt update
sudo apt install docker-compose -y

# 2. 验证安装
docker-compose --version
docker compose version

# 3. 配置Docker权限（避免每次sudo）
sudo usermod -aG docker $USER
newgrp docker

# 4. 测试Docker
docker ps
docker images

# 5. 创建工作目录
mkdir -p ~/docker-compose-lab
cd ~/docker-compose-lab
```

### 练习2：第一个Compose文件
```bash
# 1. 创建项目目录
mkdir -p ~/docker-compose-lab/hello-compose
cd ~/docker-compose-lab/hello-compose

# 2. 创建简单的Compose文件
cat > compose.yml << 'EOF'
version: '3.8'

services:
  web:
    image: nginx:alpine
    container_name: hello-nginx
    ports:
      - "8080:80"
    volumes:
      - ./html:/usr/share/nginx/html:ro
EOF

# 3. 创建HTML内容
mkdir html
cat > html/index.html << 'EOF'
<!DOCTYPE html>
<html>
<head><title>Docker Compose Test</title></head>
<body>
    <h1>Hello from Docker Compose!</h1>
    <p>This is my first Docker Compose application.</p>
</body>
</html>
EOF

# 4. 启动服务
docker-compose up -d

# 5. 查看状态
docker-compose ps

# 6. 测试访问
curl http://localhost:8080

# 7. 查看日志
docker-compose logs

# 8. 停止服务
docker-compose down
```

### 练习3：多服务编排
```bash
# 1. 创建项目目录
mkdir -p ~/docker-compose-lab/multi-service
cd ~/docker-compose-lab/multi-service

# 2. 创建Compose文件
cat > compose.yml << 'EOF'
version: '3.8'

services:
  web:
    image: nginx:alpine
    ports:
      - "80:80"
    depends_on:
      - db
      - redis
    networks:
      - app-network

  db:
    image: postgres:15-alpine
    environment:
      POSTGRES_DB: testdb
      POSTGRES_USER: testuser
      POSTGRES_PASSWORD: testpass
    volumes:
      - db-data:/var/lib/postgresql/data
    networks:
      - app-network

  redis:
    image: redis:alpine
    networks:
      - app-network

networks:
  app-network:
    driver: bridge

volumes:
  db-data:
EOF

# 3. 启动所有服务
docker-compose up -d

# 4. 查看所有服务状态
docker-compose ps

# 5. 查看网络
docker network ls | grep multi-service

# 6. 进入web容器测试连接
docker-compose exec web sh -c "ping -c 3 db"
docker-compose exec web sh -c "ping -c 3 redis"

# 7. 进入数据库容器
docker-compose exec db psql -U testuser -d testdb -c '\l'

# 8. 查看卷
docker volume ls | grep multi-service

# 9. 清理
docker-compose down -v
```

### 练习4：使用环境变量
```bash
# 1. 创建项目
mkdir -p ~/docker-compose-lab/env-test
cd ~/docker-compose-lab/env-test

# 2. 创建.env文件
cat > .env << 'EOF'
MYSQL_ROOT_PASSWORD=root_secret
MYSQL_DATABASE=appdb
MYSQL_USER=appuser
MYSQL_PASSWORD=apppass
WEB_PORT=8080
EOF

# 3. 创建Compose文件
cat > compose.yml << 'EOF'
version: '3.8'

services:
  db:
    image: mysql:8.0
    environment:
      MYSQL_ROOT_PASSWORD: ${MYSQL_ROOT_PASSWORD}
      MYSQL_DATABASE: ${MYSQL_DATABASE}
      MYSQL_USER: ${MYSQL_USER}
      MYSQL_PASSWORD: ${MYSQL_PASSWORD}
    volumes:
      - mysql-data:/var/lib/mysql

  phpmyadmin:
    image: phpmyadmin:latest
    ports:
      - "${WEB_PORT}:80"
    environment:
      PMA_HOST: db
    depends_on:
      - db

volumes:
  mysql-data:
EOF

# 4. 验证配置
docker-compose config

# 5. 启动服务
docker-compose up -d

# 6. 访问phpMyAdmin
echo "访问 http://localhost:$WEB_PORT"

# 7. 清理
docker-compose down -v
```

### 练习5：卷挂载和数据持久化
```bash
# 1. 创建项目
mkdir -p ~/docker-compose-lab/volumes-test
cd ~/docker-compose-lab/volumes-test

# 2. 创建本地目录
mkdir -p data config backups

# 3. 创建Compose文件
cat > compose.yml << 'EOF'
version: '3.8'

services:
  postgres:
    image: postgres:15-alpine
    environment:
      POSTGRES_PASSWORD: postgres
    volumes:
      # 命名卷（持久化）
      - pg-data:/var/lib/postgresql/data
      # 绑定挂载（配置）
      - ./config:/config:ro
      # 绑定挂载（备份目录）
      - ./backups:/backups
    ports:
      - "5432:5432"

volumes:
  pg-data:
EOF

# 4. 创建配置文件
echo "# PostgreSQL Config" > config/postgresql.conf

# 5. 启动服务
docker-compose up -d

# 6. 创建测试数据
docker-compose exec postgres psql -U postgres -c "CREATE TABLE test (id INT, name VARCHAR(50));"
docker-compose exec postgres psql -U postgres -c "INSERT INTO test VALUES (1, 'Test Data');"

# 7. 验证数据
docker-compose exec postgres psql -U postgres -c "SELECT * FROM test;"

# 8. 停止服务（不删除卷）
docker-compose down

# 9. 重新启动
docker-compose up -d

# 10. 验证数据仍然存在
docker-compose exec postgres psql -U postgres -c "SELECT * FROM test;"

# 11. 备份数据
docker-compose exec postgres pg_dump -U postgres > backups/backup.sql

# 12. 清理（包含卷）
docker-compose down -v
```

## 进阶练习

### 练习6：WordPress完整部署
```bash
# 1. 创建项目
mkdir -p ~/docker-compose-lab/wordpress
cd ~/docker-compose-lab/wordpress

# 2. 创建Compose文件
cat > compose.yml << 'EOF'
version: '3.8'

services:
  wordpress:
    image: wordpress:latest
    ports:
      - "8000:80"
    environment:
      WORDPRESS_DB_HOST: db:3306
      WORDPRESS_DB_USER: wordpress
      WORDPRESS_DB_PASSWORD: wordpress_pass
      WORDPRESS_DB_NAME: wordpress
    volumes:
      - wp-content:/var/www/html/wp-content
      - wp-uploads:/var/www/html/wp-content/uploads
    depends_on:
      - db
    restart: unless-stopped

  db:
    image: mysql:8.0
    environment:
      MYSQL_DATABASE: wordpress
      MYSQL_USER: wordpress
      MYSQL_PASSWORD: wordpress_pass
      MYSQL_ROOT_PASSWORD: root_pass
    volumes:
      - db-data:/var/lib/mysql
    restart: unless-stopped

  phpmyadmin:
    image: phpmyadmin:latest
    ports:
      - "8001:80"
    environment:
      PMA_HOST: db
    depends_on:
      - db

volumes:
  wp-content:
  wp-uploads:
  db-data:
EOF

# 3. 启动服务
docker-compose up -d

# 4. 查看日志
docker-compose logs -f wordpress

# 5. 访问应用
echo "WordPress: http://localhost:8000"
echo "phpMyAdmin: http://localhost:8001"

# 6. 备份WordPress
docker-compose exec wordpress tar czf /tmp/wp-backup.tar.gz /var/www/html/wp-content
docker cp $(docker-compose ps -q wordpress):/tmp/wp-backup.tar.gz ./wp-backup.tar.gz

# 7. 查看资源使用
docker-compose ps
docker stats $(docker-compose ps -q)

# 当完成后清理
# docker-compose down -v
```

### 练习7：Node.js应用栈
```bash
# 1. 创建项目结构
mkdir -p ~/docker-compose-lab/nodejs-app/{app,mongo-init}
cd ~/docker-compose-lab/nodejs-app

# 2. 创建简单的Node.js应用
cat > app/package.json << 'EOF'
{
  "name": "nodejs-docker-app",
  "version": "1.0.0",
  "main": "server.js",
  "dependencies": {
    "express": "^4.18.0",
    "mongodb": "^5.0.0"
  }
}
EOF

cat > app/server.js << 'EOF'
const express = require('express');
const app = express();
const PORT = process.env.PORT || 3000;

app.get('/', (req, res) => {
  res.json({
    message: 'Hello from Docker Compose!',
    environment: process.env.NODE_ENV
  });
});

app.get('/health', (req, res) => {
  res.json({ status: 'healthy' });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
EOF

# 3. 创建Dockerfile
cat > app/Dockerfile << 'EOF'
FROM node:18-alpine
WORKDIR /app
COPY package.json .
RUN npm install
COPY . .
EXPOSE 3000
CMD ["node", "server.js"]
EOF

# 4. 创建Compose文件
cat > compose.yml << 'EOF'
version: '3.8'

services:
  app:
    build: ./app
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=production
      - MONGO_URL=mongodb://mongo:27017/appdb
    depends_on:
      - mongo
    restart: unless-stopped

  mongo:
    image: mongo:6
    environment:
      MONGO_INITDB_ROOT_USERNAME: admin
      MONGO_INITDB_ROOT_PASSWORD: password
    volumes:
      - mongo-data:/data/db
      - ./mongo-init:/docker-entrypoint-initdb.d
    ports:
      - "27017:27017"
    restart: unless-stopped

  mongo-express:
    image: mongo-express
    ports:
      - "8081:8081"
    environment:
      ME_CONFIG_MONGODB_ADMINUSERNAME: admin
      ME_CONFIG_MONGODB_ADMINPASSWORD: password
      ME_CONFIG_MONGODB_URL: mongodb://admin:password@mongo:27017/
    depends_on:
      - mongo

volumes:
  mongo-data:
EOF

# 5. 构建并启动
docker-compose up --build -d

# 6. 测试应用
curl http://localhost:3000
curl http://localhost:3000/health

# 7. 访问Mongo Express
echo "Mongo Express: http://localhost:8081"

# 8. 查看日志
docker-compose logs -f app

# 当完成后清理
# docker-compose down -v
```

### 练习8：多环境配置
```bash
# 1. 创建项目
mkdir -p ~/docker-compose-lab/multi-env
cd ~/docker-compose-lab/multi-env

# 2. 基础配置
cat > compose.yml << 'EOF'
version: '3.8'

services:
  app:
    image: nginx:alpine
    ports:
      - "80:80"
    volumes:
      - ./html:/usr/share/nginx/html
EOF

# 3. 开发环境配置（自动加载）
cat > compose.override.yml << 'EOF'
version: '3.8'

services:
  app:
    environment:
      - ENV=development
    volumes:
      - ./html:/usr/share/nginx/html:rw
    command: sh -c "echo 'Dev mode enabled' && nginx -g 'daemon off;'"
EOF

# 4. 生产环境配置
cat > compose.prod.yml << 'EOF'
version: '3.8'

services:
  app:
    environment:
      - ENV=production
    volumes:
      - ./html:/usr/share/nginx/html:ro
    restart: always
    logging:
      driver: "json-file"
      options:
        max-size: "10m"
        max-file: "3"
EOF

# 5. 创建HTML文件
mkdir html
echo "<h1>Multi-Environment App</h1>" > html/index.html

# 6. 开发环境运行
docker-compose up -d
docker-compose ps

# 7. 停止开发环境
docker-compose down

# 8. 生产环境运行
docker-compose -f compose.yml -f compose.prod.yml up -d
docker-compose -f compose.yml -f compose.prod.yml ps

# 9. 查看配置差异
docker-compose config
docker-compose -f compose.yml -f compose.prod.yml config

# 10. 清理
docker-compose -f compose.yml -f compose.prod.yml down
```

## 实战项目

### 项目1：完整的LEMP开发栈
```bash
# 1. 创建项目结构
mkdir -p ~/docker-compose-lab/lemp-stack/{www,nginx/conf.d,mysql/init,php}
cd ~/docker-compose-lab/lemp-stack

# 2. 创建Nginx配置
cat > nginx/conf.d/default.conf << 'EOF'
server {
    listen 80;
    server_name localhost;
    root /var/www/html;
    index index.php index.html;

    location / {
        try_files $uri $uri/ /index.php?$query_string;
    }

    location ~ \.php$ {
        fastcgi_pass php:9000;
        fastcgi_index index.php;
        fastcgi_param SCRIPT_FILENAME $document_root$fastcgi_script_name;
        include fastcgi_params;
    }
}
EOF

# 3. 创建PHP测试文件
cat > www/index.php << 'EOF'
<?php
phpinfo();
?>
EOF

cat > www/db-test.php << 'EOF'
<?php
$host = 'mysql';
$db = 'testdb';
$user = 'testuser';
$pass = 'testpass';

try {
    $pdo = new PDO("mysql:host=$host;dbname=$db", $user, $pass);
    echo "Database connection successful!<br>";
    echo "MySQL version: " . $pdo->getAttribute(PDO::ATTR_SERVER_VERSION);
} catch (PDOException $e) {
    echo "Connection failed: " . $e->getMessage();
}
?>
EOF

# 4. 创建MySQL初始化脚本
cat > mysql/init/init.sql << 'EOF'
CREATE DATABASE IF NOT EXISTS testdb;
USE testdb;

CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100),
    email VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO users (name, email) VALUES
('John Doe', 'john@example.com'),
('Jane Smith', 'jane@example.com');
EOF

# 5. 创建Compose文件
cat > compose.yml << 'EOF'
version: '3.8'

services:
  nginx:
    image: nginx:alpine
    ports:
      - "80:80"
    volumes:
      - ./www:/var/www/html
      - ./nginx/conf.d:/etc/nginx/conf.d
    depends_on:
      - php
    networks:
      - lemp-network

  php:
    image: php:8.2-fpm-alpine
    volumes:
      - ./www:/var/www/html
    command: sh -c "docker-php-ext-install pdo pdo_mysql && php-fpm"
    networks:
      - lemp-network

  mysql:
    image: mysql:8.0
    environment:
      MYSQL_ROOT_PASSWORD: rootpass
      MYSQL_DATABASE: testdb
      MYSQL_USER: testuser
      MYSQL_PASSWORD: testpass
    volumes:
      - mysql-data:/var/lib/mysql
      - ./mysql/init:/docker-entrypoint-initdb.d
    networks:
      - lemp-network

  phpmyadmin:
    image: phpmyadmin:latest
    ports:
      - "8080:80"
    environment:
      PMA_HOST: mysql
      PMA_USER: root
      PMA_PASSWORD: rootpass
    depends_on:
      - mysql
    networks:
      - lemp-network

networks:
  lemp-network:

volumes:
  mysql-data:
EOF

# 6. 启动栈
docker-compose up -d

# 7. 等待服务就绪
sleep 10

# 8. 测试服务
echo "Testing PHP info..."
curl -s http://localhost/index.php | grep -i "PHP Version"

echo "Testing database connection..."
curl http://localhost/db-test.php

echo "Access points:"
echo "PHP Info: http://localhost/index.php"
echo "DB Test: http://localhost/db-test.php"
echo "phpMyAdmin: http://localhost:8080"

# 9. 查看日志
docker-compose logs nginx php

# 当完成后清理
# docker-compose down -v
```

### 项目2：微服务监控栈
```bash
# 1. 创建项目
mkdir -p ~/docker-compose-lab/monitoring-stack
cd ~/docker-compose-lab/monitoring-stack

# 2. 创建Compose文件
cat > compose.yml << 'EOF'
version: '3.8'

services:
  # 应用示例
  web:
    image: nginx:alpine
    ports:
      - "80:80"
    networks:
      - monitoring

  # Prometheus监控
  prometheus:
    image: prom/prometheus:latest
    ports:
      - "9090:9090"
    volumes:
      - ./prometheus.yml:/etc/prometheus/prometheus.yml
      - prometheus-data:/prometheus
    command:
      - '--config.file=/etc/prometheus/prometheus.yml'
      - '--storage.tsdb.path=/prometheus'
    networks:
      - monitoring

  # Grafana可视化
  grafana:
    image: grafana/grafana:latest
    ports:
      - "3000:3000"
    environment:
      - GF_SECURITY_ADMIN_PASSWORD=admin
    volumes:
      - grafana-data:/var/lib/grafana
    depends_on:
      - prometheus
    networks:
      - monitoring

  # Node Exporter（系统指标）
  node-exporter:
    image: prom/node-exporter:latest
    ports:
      - "9100:9100"
    networks:
      - monitoring

  # cAdvisor（容器指标）
  cadvisor:
    image: gcr.io/cadvisor/cadvisor:latest
    ports:
      - "8080:8080"
    volumes:
      - /:/rootfs:ro
      - /var/run:/var/run:ro
      - /sys:/sys:ro
      - /var/lib/docker/:/var/lib/docker:ro
    networks:
      - monitoring

networks:
  monitoring:

volumes:
  prometheus-data:
  grafana-data:
EOF

# 3. 创建Prometheus配置
cat > prometheus.yml << 'EOF'
global:
  scrape_interval: 15s

scrape_configs:
  - job_name: 'prometheus'
    static_configs:
      - targets: ['localhost:9090']

  - job_name: 'node-exporter'
    static_configs:
      - targets: ['node-exporter:9100']

  - job_name: 'cadvisor'
    static_configs:
      - targets: ['cadvisor:8080']
EOF

# 4. 启动监控栈
docker-compose up -d

# 5. 等待服务启动
sleep 15

# 6. 显示访问信息
echo "======================================="
echo "Monitoring Stack Access Points:"
echo "======================================="
echo "Prometheus: http://localhost:9090"
echo "Grafana: http://localhost:3000 (admin/admin)"
echo "Node Exporter: http://localhost:9100/metrics"
echo "cAdvisor: http://localhost:8080"
echo "======================================="

# 7. 查看服务状态
docker-compose ps

# 当完成后清理
# docker-compose down -v
```

### 项目3：CI/CD本地测试环境
```bash
# 1. 创建项目
mkdir -p ~/docker-compose-lab/cicd-local/{jenkins_home,app}
cd ~/docker-compose-lab/cicd-local

# 2. 创建简单的应用
cat > app/index.html << 'EOF'
<!DOCTYPE html>
<html>
<head><title>CI/CD Test App</title></head>
<body>
    <h1>Hello from CI/CD!</h1>
    <p>Version: 1.0.0</p>
</body>
</html>
EOF

cat > app/Dockerfile << 'EOF'
FROM nginx:alpine
COPY index.html /usr/share/nginx/html/
EXPOSE 80
EOF

# 3. 创建Compose文件
cat > compose.yml << 'EOF'
version: '3.8'

services:
  jenkins:
    image: jenkins/jenkins:lts
    user: root
    ports:
      - "8080:8080"
      - "50000:50000"
    volumes:
      - jenkins-data:/var/jenkins_home
      - /var/run/docker.sock:/var/run/docker.sock
    environment:
      - JENKINS_OPTS=--prefix=/jenkins

  gitea:
    image: gitea/gitea:latest
    ports:
      - "3000:3000"
      - "222:22"
    volumes:
      - gitea-data:/data
    environment:
      - USER_UID=1000
      - USER_GID=1000

  registry:
    image: registry:2
    ports:
      - "5000:5000"
    volumes:
      - registry-data:/var/lib/registry

  app:
    build: ./app
    ports:
      - "80:80"

volumes:
  jenkins-data:
  gitea-data:
  registry-data:
EOF

# 4. 启动环境
docker-compose up -d

# 5. 获取Jenkins初始密码
sleep 20
echo "======================================="
echo "Getting Jenkins initial password..."
docker-compose exec jenkins cat /var/jenkins_home/secrets/initialAdminPassword

echo "======================================="
echo "Access Points:"
echo "======================================="
echo "Jenkins: http://localhost:8080/jenkins"
echo "Gitea: http://localhost:3000"
echo "Docker Registry: http://localhost:5000"
echo "Test App: http://localhost"
echo "======================================="

# 当完成后清理
# docker-compose down -v
```

## 高级挑战

### 自动化管理脚本
```bash
# 创建Docker Compose管理工具
cat > ~/docker-compose-manager.sh << 'EOF'
#!/bin/bash

PROJECT_DIR=${1:-.}
COMPOSE_FILE="${PROJECT_DIR}/compose.yml"

show_menu() {
    echo "======================================"
    echo "  Docker Compose Manager"
    echo "======================================"
    echo "1) Start services"
    echo "2) Stop services"
    echo "3) Restart services"
    echo "4) View logs"
    echo "5) View status"
    echo "6) Execute command in container"
    echo "7) Scale service"
    echo "8) Rebuild and restart"
    echo "9) Backup volumes"
    echo "0) Exit"
    echo "======================================"
}

while true; do
    show_menu
    read -p "Choose option: " choice

    case $choice in
        1)
            docker-compose -f "$COMPOSE_FILE" up -d
            ;;
        2)
            docker-compose -f "$COMPOSE_FILE" down
            ;;
        3)
            docker-compose -f "$COMPOSE_FILE" restart
            ;;
        4)
            docker-compose -f "$COMPOSE_FILE" logs -f
            ;;
        5)
            docker-compose -f "$COMPOSE_FILE" ps
            ;;
        6)
            read -p "Service name: " service
            read -p "Command: " cmd
            docker-compose -f "$COMPOSE_FILE" exec $service $cmd
            ;;
        7)
            read -p "Service name: " service
            read -p "Number of instances: " num
            docker-compose -f "$COMPOSE_FILE" up -d --scale $service=$num
            ;;
        8)
            docker-compose -f "$COMPOSE_FILE" up -d --build --force-recreate
            ;;
        9)
            backup_dir="./backups/$(date +%Y%m%d_%H%M%S)"
            mkdir -p "$backup_dir"
            docker-compose -f "$COMPOSE_FILE" ps -q | \
                xargs -I{} docker inspect -f '{{range .Mounts}}{{.Name}}{{"\n"}}{{end}}' {} | \
                sort -u | \
                xargs -I{} docker run --rm -v {}:/source -v "$backup_dir":/backup alpine tar czf /backup/{}.tar.gz /source
            echo "Backup created in $backup_dir"
            ;;
        0)
            exit 0
            ;;
        *)
            echo "Invalid option"
            ;;
    esac

    read -p "Press Enter to continue..."
done
EOF

chmod +x ~/docker-compose-manager.sh

echo "Docker Compose管理工具已创建: ~/docker-compose-manager.sh"
```

## 练习总结

完成以上练习后，你应该能够：
1. 安装和配置Docker Compose环境
2. 编写和管理Compose文件
3. 编排多容器应用
4. 配置网络和存储
5. 使用环境变量管理配置
6. 部署常见应用栈（LEMP, WordPress等）
7. 实现多环境配置
8. 监控和管理容器服务

## 清理命令
```bash
# 清理所有Docker Compose项目
cd ~/docker-compose-lab
for dir in */; do
    echo "Cleaning $dir..."
    cd "$dir"
    docker-compose down -v 2>/dev/null
    cd ..
done

# 清理未使用的资源
docker system prune -a --volumes -f

# 删除实验目录
rm -rf ~/docker-compose-lab
```
