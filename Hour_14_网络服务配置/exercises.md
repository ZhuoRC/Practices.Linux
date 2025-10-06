# 第14小时：网络服务配置 - 练习

## 基础练习
1. Nginx网站部署：
   ```bash
   sudo nano /etc/nginx/sites-available/example.com
   ```
   添加配置：
   ```nginx
   server {
     listen 80;
     server_name example.com;
     root /var/www/example;
     index index.html;
   }
   ```
   启用配置：
   ```bash
   sudo ln -s /etc/nginx/sites-available/example.com /etc/nginx/sites-enabled/
   sudo systemctl reload nginx
   ```

2. MySQL用户创建：
   ```sql
   CREATE USER 'webuser'@'localhost' IDENTIFIED BY 'password';
   GRANT ALL PRIVILEGES ON webdb.* TO 'webuser'@'localhost';
   FLUSH PRIVILEGES;
   ```

## 进阶练习
1. HTTPS配置：
   ```bash
   sudo openssl req -x509 -nodes -days 365 -newkey rsa:2048 \
     -keyout /etc/ssl/private/nginx.key \
     -out /etc/ssl/certs/nginx.crt
   ```
   更新Nginx配置：
   ```nginx
   server {
     listen 443 ssl;
     ssl_certificate /etc/ssl/certs/nginx.crt;
     ssl_certificate_key /etc/ssl/private/nginx.key;
     # ...其他配置
   }
   ```

2. 负载均衡配置：
   ```nginx
   upstream backend {
     server 192.168.1.101:80;
     server 192.168.1.102:80;
   }
   
   server {
     location / {
       proxy_pass http://backend;
     }
   }
   ```

## 安全挑战
1. 防火墙规则配置：
   ```bash
   sudo ufw allow 80/tcp
   sudo ufw allow 443/tcp
   sudo ufw deny 3306/tcp  # 阻止外部访问MySQL
   ```

2. 数据库权限审计：
   ```sql
   SELECT user, host FROM mysql.user;
   SHOW GRANTS FOR 'webuser'@'localhost';
   ```

## 问题思考
1. 反向代理和负载均衡有何区别？
2. 为什么生产环境需要HTTPS？
3. 如何优化数据库连接性能？
