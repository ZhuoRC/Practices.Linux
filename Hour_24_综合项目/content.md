# 第24小时：综合项目

## 学习目标
- 综合运用前23小时所学知识
- 完成一个实际的Linux系统项目
- 掌握项目部署和运维流程

## 项目概述

本项目将综合运用Linux基础知识，部署一个完整的Web应用系统。

### 项目组成
1. **Web服务器**（Nginx）
2. **应用服务**（Python/Node.js）
3. **数据库**（MySQL/PostgreSQL）
4. **反向代理**
5. **SSL证书配置**
6. **监控和日志**

## 项目实施步骤

### 1. 系统准备
```bash
# 更新系统
sudo apt update && sudo apt upgrade -y

# 安装必要软件
sudo apt install -y nginx mysql-server python3 python3-pip git
```

### 2. 配置Web服务器
```bash
# 配置Nginx
sudo vim /etc/nginx/sites-available/myapp

# 测试配置
sudo nginx -t

# 重启服务
sudo systemctl restart nginx
```

### 3. 部署应用
```bash
# 克隆代码
cd /var/www
sudo git clone https://github.com/your-repo/app.git

# 安装依赖
cd app
pip3 install -r requirements.txt

# 配置环境变量
sudo vim /etc/environment
```

### 4. 数据库配置
```bash
# 创建数据库
sudo mysql -u root -p
CREATE DATABASE myapp;
CREATE USER 'appuser'@'localhost' IDENTIFIED BY 'password';
GRANT ALL PRIVILEGES ON myapp.* TO 'appuser'@'localhost';
FLUSH PRIVILEGES;
```

### 5. 进程管理
```bash
# 创建systemd服务
sudo vim /etc/systemd/system/myapp.service

# 启动服务
sudo systemctl daemon-reload
sudo systemctl start myapp
sudo systemctl enable myapp
```

### 6. 安全加固
```bash
# 配置防火墙
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw allow 22/tcp
sudo ufw enable

# 配置SSL
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d yourdomain.com
```

### 7. 监控设置
```bash
# 安装监控工具
sudo apt install htop iotop nethogs

# 设置日志轮转
sudo vim /etc/logrotate.d/myapp
```

## 技能检查清单

- [ ] 能够配置和优化Nginx
- [ ] 掌握数据库管理
- [ ] 理解进程和服务管理
- [ ] 会使用Git进行版本控制
- [ ] 能够配置防火墙和SSL
- [ ] 掌握系统监控和日志分析
- [ ] 会编写Shell脚本自动化任务
- [ ] 理解网络配置和故障排查

## 扩展项目

1. **容器化部署**
   - 使用Docker容器化应用
   - 配置Docker Compose
   - 实现自动化部署

2. **负载均衡**
   - 配置Nginx负载均衡
   - 实现多服务器部署

3. **自动化运维**
   - 编写部署脚本
   - 实现自动备份
   - 配置监控告警

## 参考资源
- [Nginx官方文档](https://nginx.org/en/docs/)
- [MySQL文档](https://dev.mysql.com/doc/)
- [Docker文档](https://docs.docker.com/)
