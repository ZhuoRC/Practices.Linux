# 第14小时：网络服务配置

## 学习目标
- 掌握常见网络服务配置
- 能够部署Web服务器
- 理解负载均衡原理
- 学会配置数据库服务

## 核心概念
1. **Web服务器架构**
   - 静态内容服务
   - 动态内容处理
   - 反向代理

2. **数据库服务**
   - 关系型数据库（MySQL/PostgreSQL）
   - NoSQL数据库（MongoDB/Redis）
   - 连接池管理

## 详细学习内容

### 1. Web服务器配置
- **Nginx基础配置**：
  ```nginx
  server {
    listen 80;
    server_name example.com;
    root /var/www/html;
    index index.html;
    
    location / {
      try_files $uri $uri/ =404;
    }
  }
  ```

- **Apache虚拟主机**：
  ```apache
  <VirtualHost *:80>
    ServerName example.com
    DocumentRoot /var/www/example
    <Directory /var/www/example>
      AllowOverride All
      Require all granted
    </Directory>
  </VirtualHost>
  ```

### 2. 负载均衡配置
- **Nginx负载均衡**：
  ```nginx
  upstream backend {
    server backend1.example.com;
    server backend2.example.com;
    server backend3.example.com;
  }
  
  server {
    location / {
      proxy_pass http://backend;
    }
  }
  ```

- **HAProxy配置**：
  ```haproxy
  frontend http_front
    bind *:80
    default_backend http_back
  
  backend http_back
    balance roundrobin
    server server1 192.168.1.101:80 check
    server server2 192.168.1.102:80 check
  ```

### 3. 数据库服务配置
- **MySQL基础配置**：
  ```ini
  [mysqld]
  bind-address = 0.0.0.0
  max_connections = 200
  innodb_buffer_pool_size = 1G
  ```

- **PostgreSQL访问控制**：
  ```sql
  CREATE USER webuser WITH PASSWORD 'securepassword';
  GRANT CONNECT ON DATABASE webdb TO webuser;
  GRANT USAGE ON SCHEMA public TO webuser;
  GRANT SELECT, INSERT, UPDATE ON ALL TABLES IN SCHEMA public TO webuser;
  ```

### 4. 服务安全加固
1. HTTPS配置：
   ```nginx
   server {
     listen 443 ssl;
     ssl_certificate /etc/ssl/certs/nginx.crt;
     ssl_certificate_key /etc/ssl/private/nginx.key;
     # HSTS设置
     add_header Strict-Transport-Security "max-age=31536000" always;
   }
   ```

2. 数据库访问控制：
   ```sql
   REVOKE ALL PRIVILEGES ON DATABASE sensitive_db FROM public;
   ```

## 安全实践
1. 定期更新服务软件
2. 配置防火墙规则限制访问
3. 使用专用用户运行服务：
   ```bash
   sudo adduser --system --no-create-home --group nginx-user
   ```

## 练习建议
1. 部署LNMP/LAMP环境
2. 配置HTTPS网站
3. 实现MySQL主从复制
