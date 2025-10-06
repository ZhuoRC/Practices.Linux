# 第12小时：服务管理 - 练习

## 基础练习
1. 服务生命周期操作：
   ```bash
   systemctl start nginx
   systemctl status nginx
   systemctl stop nginx
   systemctl enable nginx
   ```

2. 服务状态检查：
   ```bash
   systemctl is-active nginx
   systemctl is-enabled nginx
   systemctl list-dependencies nginx
   ```

## 进阶练习
1. 创建自定义服务：
   ```bash
   sudo nano /etc/systemd/system/my-service.service
   ```
   添加内容：
   ```ini
   [Unit]
   Description=My Custom Service
   After=network.target

   [Service]
   ExecStart=/usr/bin/my-service
   Restart=on-failure
   User=service-user

   [Install]
   WantedBy=multi-user.target
   ```
   激活服务：
   ```bash
   sudo systemctl daemon-reload
   sudo systemctl start my-service
   ```

2. 资源限制测试：
   ```ini
   [Service]
   MemoryLimit=300M
   CPUQuota=50%
   ```

## 安全挑战
1. 服务权限限制：
   ```ini
   [Service]
   CapabilityBoundingSet=CAP_NET_BIND_SERVICE
   NoNewPrivileges=yes
   ```

2. 服务日志分析：
   ```bash
   journalctl -u my-service --since "1 hour ago"
   ```

## 问题思考
1. systemd与传统init系统有何区别？
2. 服务依赖管理在系统启动中有何重要性？
3. 如何确保服务故障时能自动恢复？
