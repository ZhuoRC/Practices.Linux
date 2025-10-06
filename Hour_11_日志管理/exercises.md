# 第11小时：日志管理 - 练习

## 基础练习
1. 日志分析实践：
   ```bash
   grep "Failed password" /var/log/auth.log
   awk '/Failed password/ {print $9}' /var/log/auth.log | sort | uniq -c
   ```

2. 日志轮转配置：
   ```bash
   sudo nano /etc/logrotate.d/custom
   ```
   添加内容：
   ```
   /var/log/myapp/*.log {
     daily
     rotate 7
     compress
     missingok
     notifempty
   }
   ```

## 进阶练习
1. 远程日志传输：
   ```bash
   sudo nano /etc/rsyslog.conf
   ```
   添加：
   ```
   *.* @192.168.1.100:514
   sudo systemctl restart rsyslog
   ```

2. 日志摘要生成：
   ```bash
   sudo logwatch --detail high --output mail
   ```

## 安全挑战
1. 敏感信息过滤：
   ```bash
   sudo sed -i 's/\(password=\).*/\1[REDACTED]/g' /var/log/app.log
   ```

2. 日志文件权限加固：
   ```bash
   sudo chmod 640 /var/log/auth.log
   sudo chown root:adm /var/log/auth.log
   ```

## 问题思考
1. 为什么需要日志轮转？
2. 如何防止日志文件被篡改？
3. 集中式日志管理有什么优势？
