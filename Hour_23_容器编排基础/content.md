# 第23小时：容器编排基础 - Docker Compose

## 学习目标
- 掌握Docker Compose的安装和配置
- 理解compose.yml文件结构和语法
- 学会编排多容器应用
- 掌握网络和存储配置
- 能够部署实际应用栈

## 1. Docker Compose简介

Docker Compose是用于定义和运行多容器Docker应用的工具。通过YAML文件配置应用服务，一个命令即可创建并启动所有服务。

### 核心优势
- 声明式配置，易于版本控制
- 一键启动整个应用栈
- 环境隔离和复制
- 服务依赖管理

## 2. 安装Docker Compose

### 在Linux Mint上安装
```bash
# 方法1：使用apt安装（推荐）
sudo apt update
sudo apt install docker-compose -y

# 验证安装
docker-compose --version

# 方法2：使用Docker Compose V2（集成在Docker中）
# 如果已安装Docker，Compose V2已内置
docker compose version

# 方法3：手动下载最新版本
COMPOSE_VERSION=$(curl -s https://api.github.com/repos/docker/compose/releases/latest | grep 'tag_name' | cut -d\" -f4)
sudo curl -L "https://github.com/docker/compose/releases/download/${COMPOSE_VERSION}/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose
```

### 配置Docker权限
```bash
# 将当前用户添加到docker组（避免每次使用sudo）
sudo usermod -aG docker $USER

# 重新登录或运行
newgrp docker

# 测试
docker ps
```

## 3. Compose文件基础

### 3.1 基本结构（compose.yml）
```yaml
version: '3.8'  # Compose文件版本

services:       # 定义服务
  web:
    image: nginx:latest
    ports:
      - "80:80"

  db:
    image: postgres:15
    environment:
      POSTGRES_PASSWORD: secret
```

### 3.2 常用配置选项
```yaml
version: '3.8'

services:
  myapp:
    # 使用镜像
    image: nginx:alpine

    # 或从Dockerfile构建
    build:
      context: ./app
      dockerfile: Dockerfile

    # 容器名称
    container_name: myapp-container

    # 端口映射
    ports:
      - "8080:80"      # host:container
      - "443:443"

    # 环境变量
    environment:
      - NODE_ENV=production
      - DEBUG=false
      # 或使用映射
      APP_NAME: MyApplication
      APP_PORT: 3000

    # 环境变量文件
    env_file:
      - .env
      - .env.production

    # 卷挂载
    volumes:
      - ./data:/var/lib/data
      - ./config:/etc/config:ro  # 只读

    # 网络
    networks:
      - frontend
      - backend

    # 依赖关系
    depends_on:
      - db
      - redis

    # 重启策略
    restart: unless-stopped

    # 健康检查
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost"]
      interval: 30s
      timeout: 10s
      retries: 3
```

## 4. 多容器编排实例

### 4.1 简单Web应用栈
```yaml
# compose.yml
version: '3.8'

services:
  web:
    image: nginx:alpine
    container_name: web-server
    ports:
      - "80:80"
    volumes:
      - ./html:/usr/share/nginx/html:ro
      - ./nginx.conf:/etc/nginx/nginx.conf:ro
    depends_on:
      - app
    networks:
      - frontend
    restart: unless-stopped

  app:
    image: node:18-alpine
    container_name: app-server
    working_dir: /app
    volumes:
      - ./app:/app
    command: npm start
    environment:
      - NODE_ENV=production
    networks:
      - frontend
      - backend
    restart: unless-stopped

  db:
    image: postgres:15-alpine
    container_name: database
    environment:
      POSTGRES_DB: myapp
      POSTGRES_USER: appuser
      POSTGRES_PASSWORD: secure_password
    volumes:
      - db-data:/var/lib/postgresql/data
    networks:
      - backend
    restart: unless-stopped

networks:
  frontend:
    driver: bridge
  backend:
    driver: bridge

volumes:
  db-data:
    driver: local
```

启动和管理：
```bash
# 启动所有服务
docker-compose up -d

# 查看运行状态
docker-compose ps

# 查看日志
docker-compose logs -f

# 停止服务
docker-compose stop

# 停止并删除容器
docker-compose down

# 停止并删除容器、网络、卷
docker-compose down -v
```

### 4.2 WordPress栈示例
```yaml
# wordpress-compose.yml
version: '3.8'

services:
  wordpress:
    image: wordpress:latest
    container_name: wordpress
    ports:
      - "8080:80"
    environment:
      WORDPRESS_DB_HOST: db:3306
      WORDPRESS_DB_USER: wordpress
      WORDPRESS_DB_PASSWORD: wordpress_pass
      WORDPRESS_DB_NAME: wordpress
    volumes:
      - wordpress-data:/var/www/html
    depends_on:
      - db
    networks:
      - wp-network
    restart: unless-stopped

  db:
    image: mysql:8.0
    container_name: wordpress-db
    environment:
      MYSQL_DATABASE: wordpress
      MYSQL_USER: wordpress
      MYSQL_PASSWORD: wordpress_pass
      MYSQL_ROOT_PASSWORD: root_pass
    volumes:
      - db-data:/var/lib/mysql
    networks:
      - wp-network
    restart: unless-stopped

  phpmyadmin:
    image: phpmyadmin:latest
    container_name: phpmyadmin
    ports:
      - "8081:80"
    environment:
      PMA_HOST: db
      PMA_PORT: 3306
    depends_on:
      - db
    networks:
      - wp-network
    restart: unless-stopped

networks:
  wp-network:
    driver: bridge

volumes:
  wordpress-data:
  db-data:
```

使用：
```bash
# 启动WordPress栈
docker-compose -f wordpress-compose.yml up -d

# 访问
# WordPress: http://localhost:8080
# phpMyAdmin: http://localhost:8081
```

## 5. 网络配置

### 5.1 网络类型
```yaml
version: '3.8'

services:
  app:
    image: myapp
    networks:
      - frontend
      - backend

networks:
  # 桥接网络（默认）
  frontend:
    driver: bridge

  # 自定义网段
  backend:
    driver: bridge
    ipam:
      config:
        - subnet: 172.20.0.0/16
          gateway: 172.20.0.1

  # Host网络（使用主机网络栈）
  host-network:
    driver: host

  # 使用已存在的网络
  existing-network:
    external: true
    name: my-pre-existing-network
```

### 5.2 服务间通信
```yaml
version: '3.8'

services:
  web:
    image: nginx
    networks:
      frontend:
        aliases:
          - web-server
          - www

  api:
    image: node:18
    networks:
      - frontend
      - backend
    # 可以通过服务名访问：http://web

  db:
    image: postgres
    networks:
      backend:
        ipv4_address: 172.20.0.10

networks:
  frontend:
  backend:
    ipam:
      config:
        - subnet: 172.20.0.0/16
```

## 6. 存储配置

### 6.1 卷类型
```yaml
version: '3.8'

services:
  app:
    image: myapp
    volumes:
      # 命名卷
      - app-data:/data

      # 绑定挂载（主机路径）
      - ./config:/etc/app/config

      # 只读挂载
      - ./static:/var/www/html:ro

      # 临时文件系统
      - type: tmpfs
        target: /tmp

      # 指定卷选项
      - type: volume
        source: app-data
        target: /data
        volume:
          nocopy: true

volumes:
  # 本地卷
  app-data:
    driver: local

  # 自定义驱动选项
  special-data:
    driver: local
    driver_opts:
      type: nfs
      o: addr=10.0.0.1,rw
      device: ":/path/to/dir"

  # 使用外部卷
  external-volume:
    external: true
    name: my-existing-volume
```

### 6.2 实用卷配置
```yaml
version: '3.8'

services:
  database:
    image: postgres:15
    volumes:
      # 数据持久化
      - db-data:/var/lib/postgresql/data

      # 初始化脚本
      - ./init-scripts:/docker-entrypoint-initdb.d:ro

      # 配置文件
      - ./postgresql.conf:/etc/postgresql/postgresql.conf:ro

  backup:
    image: alpine
    volumes:
      # 共享数据卷（用于备份）
      - db-data:/data:ro
      - ./backups:/backups
    command: >
      sh -c "tar czf /backups/backup-$(date +%Y%m%d).tar.gz /data"

volumes:
  db-data:
```

## 7. 环境变量和配置

### 7.1 使用.env文件
```bash
# .env文件
MYSQL_ROOT_PASSWORD=root_secret
MYSQL_DATABASE=mydb
MYSQL_USER=myuser
MYSQL_PASSWORD=mypass
APP_PORT=3000
NODE_ENV=production
```

```yaml
# compose.yml
version: '3.8'

services:
  db:
    image: mysql:8.0
    environment:
      MYSQL_ROOT_PASSWORD: ${MYSQL_ROOT_PASSWORD}
      MYSQL_DATABASE: ${MYSQL_DATABASE}
      MYSQL_USER: ${MYSQL_USER}
      MYSQL_PASSWORD: ${MYSQL_PASSWORD}

  app:
    image: node:18
    ports:
      - "${APP_PORT}:3000"
    environment:
      NODE_ENV: ${NODE_ENV}
      DB_HOST: db
      DB_NAME: ${MYSQL_DATABASE}
      DB_USER: ${MYSQL_USER}
      DB_PASS: ${MYSQL_PASSWORD}
```

### 7.2 多环境配置
```yaml
# compose.yml（基础配置）
version: '3.8'

services:
  app:
    image: myapp:latest
    ports:
      - "3000:3000"

# compose.override.yml（开发环境，自动加载）
version: '3.8'

services:
  app:
    build: .
    volumes:
      - ./src:/app/src
    environment:
      - NODE_ENV=development
    command: npm run dev

# compose.prod.yml（生产环境）
version: '3.8'

services:
  app:
    image: myapp:v1.0.0
    environment:
      - NODE_ENV=production
    restart: always
```

使用不同环境：
```bash
# 开发环境（自动使用override）
docker-compose up

# 生产环境
docker-compose -f compose.yml -f compose.prod.yml up -d
```

## 8. 实用案例

### 案例1：LEMP栈（Linux+Nginx+MySQL+PHP）
```yaml
# lemp-compose.yml
version: '3.8'

services:
  nginx:
    image: nginx:alpine
    container_name: nginx
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./www:/var/www/html
      - ./nginx/conf.d:/etc/nginx/conf.d
      - ./nginx/ssl:/etc/nginx/ssl
    depends_on:
      - php
    networks:
      - lemp-network
    restart: unless-stopped

  php:
    image: php:8.2-fpm-alpine
    container_name: php-fpm
    volumes:
      - ./www:/var/www/html
      - ./php/php.ini:/usr/local/etc/php/php.ini
    networks:
      - lemp-network
    restart: unless-stopped

  mysql:
    image: mysql:8.0
    container_name: mysql
    environment:
      MYSQL_ROOT_PASSWORD: root_password
      MYSQL_DATABASE: app_db
      MYSQL_USER: app_user
      MYSQL_PASSWORD: app_password
    volumes:
      - mysql-data:/var/lib/mysql
    networks:
      - lemp-network
    restart: unless-stopped

  phpmyadmin:
    image: phpmyadmin:latest
    container_name: phpmyadmin
    ports:
      - "8080:80"
    environment:
      PMA_HOST: mysql
    depends_on:
      - mysql
    networks:
      - lemp-network
    restart: unless-stopped

networks:
  lemp-network:
    driver: bridge

volumes:
  mysql-data:
```

### 案例2：微服务架构
```yaml
# microservices-compose.yml
version: '3.8'

services:
  # API网关
  gateway:
    image: nginx:alpine
    ports:
      - "80:80"
    volumes:
      - ./gateway/nginx.conf:/etc/nginx/nginx.conf
    depends_on:
      - user-service
      - product-service
    networks:
      - frontend

  # 用户服务
  user-service:
    build: ./services/user
    environment:
      SERVICE_NAME: user-service
      DB_HOST: user-db
    depends_on:
      - user-db
      - redis
    networks:
      - frontend
      - backend

  # 产品服务
  product-service:
    build: ./services/product
    environment:
      SERVICE_NAME: product-service
      DB_HOST: product-db
    depends_on:
      - product-db
      - redis
    networks:
      - frontend
      - backend

  # 用户数据库
  user-db:
    image: postgres:15-alpine
    environment:
      POSTGRES_DB: users
      POSTGRES_PASSWORD: user_pass
    volumes:
      - user-db-data:/var/lib/postgresql/data
    networks:
      - backend

  # 产品数据库
  product-db:
    image: postgres:15-alpine
    environment:
      POSTGRES_DB: products
      POSTGRES_PASSWORD: product_pass
    volumes:
      - product-db-data:/var/lib/postgresql/data
    networks:
      - backend

  # Redis缓存
  redis:
    image: redis:alpine
    networks:
      - backend

networks:
  frontend:
  backend:

volumes:
  user-db-data:
  product-db-data:
```

### 案例3：开发环境（Full Stack）
```yaml
# dev-stack-compose.yml
version: '3.8'

services:
  # 前端开发服务器
  frontend:
    image: node:18-alpine
    working_dir: /app
    volumes:
      - ./frontend:/app
      - /app/node_modules
    ports:
      - "3000:3000"
    command: npm run dev
    environment:
      - VITE_API_URL=http://localhost:8000
    networks:
      - dev-network

  # 后端API
  backend:
    image: node:18-alpine
    working_dir: /app
    volumes:
      - ./backend:/app
      - /app/node_modules
    ports:
      - "8000:8000"
    command: npm run dev
    environment:
      - DB_HOST=postgres
      - REDIS_HOST=redis
    depends_on:
      - postgres
      - redis
    networks:
      - dev-network

  # PostgreSQL数据库
  postgres:
    image: postgres:15-alpine
    environment:
      POSTGRES_DB: devdb
      POSTGRES_USER: devuser
      POSTGRES_PASSWORD: devpass
    ports:
      - "5432:5432"
    volumes:
      - postgres-data:/var/lib/postgresql/data
    networks:
      - dev-network

  # Redis
  redis:
    image: redis:alpine
    ports:
      - "6379:6379"
    networks:
      - dev-network

  # 邮件测试服务器
  mailhog:
    image: mailhog/mailhog
    ports:
      - "1025:1025"  # SMTP
      - "8025:8025"  # Web UI
    networks:
      - dev-network

networks:
  dev-network:

volumes:
  postgres-data:
```

## 9. 常用命令

### 基础命令
```bash
# 启动服务
docker-compose up                    # 前台运行
docker-compose up -d                 # 后台运行
docker-compose up --build            # 重新构建并启动

# 停止服务
docker-compose stop                  # 停止服务
docker-compose down                  # 停止并删除容器
docker-compose down -v               # 删除容器和卷

# 查看状态
docker-compose ps                    # 查看服务状态
docker-compose ps -a                 # 查看所有容器
docker-compose top                   # 查看进程

# 日志
docker-compose logs                  # 查看所有日志
docker-compose logs -f               # 跟踪日志
docker-compose logs service-name     # 查看特定服务日志
docker-compose logs --tail=100 -f    # 最后100行并跟踪

# 执行命令
docker-compose exec service-name sh  # 进入容器shell
docker-compose exec db psql -U user  # 在数据库容器执行命令
docker-compose run --rm app npm install  # 运行一次性命令

# 重启服务
docker-compose restart               # 重启所有服务
docker-compose restart service-name  # 重启特定服务

# 扩展服务
docker-compose up -d --scale app=3   # 启动3个app实例

# 配置验证
docker-compose config                # 验证和查看配置
docker-compose config --services     # 列出服务

# 拉取镜像
docker-compose pull                  # 拉取所有镜像

# 构建镜像
docker-compose build                 # 构建所有服务
docker-compose build --no-cache      # 不使用缓存构建
```

## 10. 最佳实践

### 1. 使用.dockerignore
```
node_modules
npm-debug.log
.git
.env.local
.DS_Store
*.log
dist
build
```

### 2. 健康检查
```yaml
services:
  web:
    image: nginx
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost"]
      interval: 1m
      timeout: 10s
      retries: 3
      start_period: 40s
```

### 3. 资源限制
```yaml
services:
  app:
    image: myapp
    deploy:
      resources:
        limits:
          cpus: '0.50'
          memory: 512M
        reservations:
          cpus: '0.25'
          memory: 256M
```

### 4. 日志管理
```yaml
services:
  app:
    image: myapp
    logging:
      driver: "json-file"
      options:
        max-size: "10m"
        max-file: "3"
```

## 实践建议
1. 从简单的单服务开始，逐步增加复杂度
2. 使用版本控制管理Compose文件
3. 为不同环境创建不同的配置文件
4. 定期备份数据卷
5. 监控容器资源使用情况
6. 使用healthcheck确保服务健康

## 参考资源
- [Docker Compose官方文档](https://docs.docker.com/compose/)
- [Compose文件参考](https://docs.docker.com/compose/compose-file/)
- [Docker Hub](https://hub.docker.com/)
- [Awesome Compose](https://github.com/docker/awesome-compose)
