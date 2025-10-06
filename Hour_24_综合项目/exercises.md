# 第24小时：综合项目 - 实战练习

## 项目任务

### 任务1：部署静态网站

1. 安装Nginx
2. 创建网站目录 `/var/www/mysite`
3. 配置Nginx虚拟主机
4. 创建简单的HTML页面
5. 测试访问

### 任务2：部署Python Flask应用

```python
# app.py
from flask import Flask
app = Flask(__name__)

@app.route('/')
def hello():
    return 'Hello, Linux Mint!'

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000)
```

步骤：
1. 安装Flask：`pip3 install flask`
2. 创建应用文件
3. 配置systemd服务
4. 配置Nginx反向代理
5. 测试访问

### 任务3：数据库集成

1. 安装MySQL
2. 创建数据库和用户
3. 编写简单的CRUD应用
4. 实现数据持久化

### 任务4：安全加固

1. 配置UFW防火墙
2. 禁用root SSH登录
3. 设置SSH密钥认证
4. 配置fail2ban

### 任务5：监控和日志

1. 安装并配置htop
2. 设置应用日志
3. 配置logrotate
4. 创建监控脚本

示例监控脚本：
```bash
#!/bin/bash
# monitor.sh

LOG_FILE="/var/log/system_monitor.log"

echo "=== $(date) ===" >> $LOG_FILE

# CPU使用率
echo "CPU: $(top -bn1 | grep "Cpu(s)" | awk '{print $2}')%" >> $LOG_FILE

# 内存使用
echo "Memory: $(free -m | awk 'NR==2{printf "%.2f%%", $3*100/$2 }')" >> $LOG_FILE

# 磁盘使用
echo "Disk: $(df -h / | awk 'NR==2{print $5}')" >> $LOG_FILE

# 检查服务状态
if systemctl is-active --quiet nginx; then
    echo "Nginx: Running" >> $LOG_FILE
else
    echo "Nginx: Stopped - ALERT!" >> $LOG_FILE
fi
```

### 任务6：自动化脚本

创建部署脚本 `deploy.sh`：
```bash
#!/bin/bash

set -e

echo "开始部署..."

# 备份
echo "备份当前版本..."
tar -czf backup_$(date +%Y%m%d_%H%M%S).tar.gz /var/www/myapp

# 拉取最新代码
echo "更新代码..."
cd /var/www/myapp
git pull origin main

# 安装依赖
echo "安装依赖..."
pip3 install -r requirements.txt

# 数据库迁移
echo "数据库迁移..."
python3 migrate.py

# 重启服务
echo "重启服务..."
sudo systemctl restart myapp
sudo systemctl restart nginx

echo "部署完成！"
```

## 评估标准

- [ ] 应用可以正常访问
- [ ] 数据库连接正常
- [ ] 防火墙配置正确
- [ ] 日志记录完整
- [ ] 服务自动启动
- [ ] 监控脚本运行正常
- [ ] 备份策略已实施

## 故障排查

1. **服务无法启动**
   ```bash
   systemctl status myapp
   journalctl -u myapp -n 50
   ```

2. **网络无法访问**
   ```bash
   netstat -tuln | grep 80
   sudo ufw status
   ```

3. **数据库连接失败**
   ```bash
   mysql -u appuser -p
   systemctl status mysql
   ```

## 下一步

- 学习Kubernetes容器编排
- 探索CI/CD流程
- 深入学习云服务部署
- 研究高可用架构
