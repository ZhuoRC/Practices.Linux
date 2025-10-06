# 第17小时：Shell脚本进阶 - 练习题

## 基础练习

### 练习1：函数基础
```bash
#!/bin/bash

# 1. 创建计算器函数
calculator() {
    local num1=$1
    local op=$2
    local num2=$3

    case $op in
        +) echo $((num1 + num2)) ;;
        -) echo $((num1 - num2)) ;;
        *) echo $((num1 * num2)) ;;
        /) echo $((num1 / num2)) ;;
        *) echo "无效操作符" ;;
    esac
}

# 测试
calculator 10 + 5   # 15
calculator 20 - 8   # 12
calculator 6 '*' 7  # 42

# 2. 文件检查函数
check_file() {
    if [ -f "$1" ]; then
        echo "文件存在"
        echo "大小: $(stat -f%z "$1" 2>/dev/null || stat -c%s "$1") bytes"
        return 0
    else
        echo "文件不存在"
        return 1
    fi
}

check_file "/etc/passwd"
```

### 练习2：数组操作
```bash
#!/bin/bash

# 1. 索引数组
servers=("web1" "web2" "db1" "cache1")

echo "所有服务器: ${servers[@]}"
echo "服务器数量: ${#servers[@]}"
echo "第一台服务器: ${servers[0]}"

# 遍历
for server in "${servers[@]}"; do
    echo "检查 $server 状态..."
done

# 2. 关联数组
declare -A ports
ports[web]=80
ports[https]=443
ports[ssh]=22
ports[mysql]=3306

# 遍历关联数组
for service in "${!ports[@]}"; do
    echo "$service 服务端口: ${ports[$service]}"
done
```

### 练习3：错误处理
```bash
#!/bin/bash
set -euo pipefail

# 创建备份目录并处理错误
backup_dir="/tmp/backup_$(date +%Y%m%d)"

if mkdir -p "$backup_dir" 2>/dev/null; then
    echo "备份目录创建成功: $backup_dir"
else
    echo "错误：无法创建备份目录" >&2
    exit 1
fi

# 检查磁盘空间
available=$(df /tmp | awk 'NR==2 {print $4}')
if [ "$available" -lt 100000 ]; then
    echo "警告：磁盘空间不足" >&2
    exit 1
fi
```

## 进阶练习

### 练习4：脚本参数解析
```bash
#!/bin/bash

# 使用getopts处理命令行参数
usage() {
    cat << EOF
用法: $0 [-h host] [-p port] [-u user] [-d]
选项:
    -h  主机地址
    -p  端口号
    -u  用户名
    -d  开启调试模式
EOF
    exit 1
}

debug=0

while getopts "h:p:u:d" opt; do
    case $opt in
        h) host=$OPTARG ;;
        p) port=$OPTARG ;;
        u) user=$OPTARG ;;
        d) debug=1 ;;
        *) usage ;;
    esac
done

[ $debug -eq 1 ] && echo "主机:$host 端口:$port 用户:$user"
```

### 练习5：日志系统
```bash
#!/bin/bash

# 日志函数
LOG_FILE="app.log"

log() {
    local level=$1
    shift
    local timestamp=$(date '+%Y-%m-%d %H:%M:%S')

    case $level in
        INFO)  color="\033[0;32m" ;;
        WARN)  color="\033[0;33m" ;;
        ERROR) color="\033[0;31m" ;;
        *)     color="\033[0m" ;;
    esac

    echo -e "${color}[$timestamp] [$level] $*\033[0m" | tee -a "$LOG_FILE"
}

# 使用
log INFO "应用启动"
log WARN "配置文件缺失，使用默认值"
log ERROR "连接数据库失败"
```

### 练习6：并行任务执行
```bash
#!/bin/bash

# 定义任务
task() {
    local id=$1
    local duration=$2

    echo "任务 $id 开始..."
    sleep $duration
    echo "任务 $id 完成！"
}

# 并行执行
task 1 3 &
task 2 2 &
task 3 4 &

# 等待所有任务完成
wait
echo "所有任务完成"
```

## 实战项目

### 项目1：系统备份脚本
```bash
#!/bin/bash
#
# 系统备份脚本
# 功能：备份指定目录，支持增量备份
#

set -euo pipefail

# 配置
readonly BACKUP_SOURCE="/home"
readonly BACKUP_DEST="/var/backups"
readonly LOG_FILE="/var/log/backup.log"
readonly MAX_BACKUPS=7

# 日志函数
log() {
    echo "[$(date '+%Y-%m-%d %H:%M:%S')] $*" | tee -a "$LOG_FILE"
}

# 清理旧备份
cleanup() {
    local count=$(ls -1 "$BACKUP_DEST"/backup_*.tar.gz 2>/dev/null | wc -l)

    if [ "$count" -gt "$MAX_BACKUPS" ]; then
        log "清理旧备份..."
        ls -1t "$BACKUP_DEST"/backup_*.tar.gz | tail -n +$((MAX_BACKUPS + 1)) | xargs rm -f
    fi
}

# 执行备份
backup() {
    local backup_name="backup_$(date +%Y%m%d_%H%M%S).tar.gz"
    local backup_path="$BACKUP_DEST/$backup_name"

    log "开始备份: $BACKUP_SOURCE -> $backup_path"

    if tar -czf "$backup_path" "$BACKUP_SOURCE" 2>/dev/null; then
        local size=$(du -h "$backup_path" | cut -f1)
        log "备份成功，大小: $size"
    else
        log "备份失败"
        return 1
    fi
}

# 主函数
main() {
    mkdir -p "$BACKUP_DEST"

    # 执行备份
    backup

    # 清理旧备份
    cleanup

    log "备份任务完成"
}

main
```

### 项目2：服务监控脚本
```bash
#!/bin/bash
#
# 服务监控脚本
# 功能：监控关键服务，自动重启失败服务
#

# 要监控的服务列表
SERVICES=("nginx" "mysql" "redis")

# 检查服务状态
check_service() {
    local service=$1

    if systemctl is-active --quiet "$service"; then
        echo "✓ $service 正常运行"
        return 0
    else
        echo "✗ $service 已停止"
        return 1
    fi
}

# 重启服务
restart_service() {
    local service=$1

    echo "尝试重启 $service..."
    if sudo systemctl restart "$service"; then
        echo "✓ $service 重启成功"

        # 发送通知（需要安装mailutils）
        echo "$service 已自动重启" | mail -s "服务告警" admin@example.com
    else
        echo "✗ $service 重启失败"
    fi
}

# 主循环
while true; do
    echo "=== 服务检查 $(date '+%Y-%m-%d %H:%M:%S') ==="

    for service in "${SERVICES[@]}"; do
        if ! check_service "$service"; then
            restart_service "$service"
        fi
    done

    echo
    sleep 60  # 每分钟检查一次
done
```

### 项目3：批量服务器管理工具
```bash
#!/bin/bash
#
# 批量服务器管理工具
#

# 服务器列表文件格式：IP 用户名
SERVERS_FILE="servers.txt"

# 并行执行命令
run_parallel() {
    local command=$1

    while IFS=' ' read -r ip user; do
        {
            echo "=== $ip ==="
            ssh -o ConnectTimeout=5 "${user}@${ip}" "$command"
            echo
        } &
    done < "$SERVERS_FILE"

    wait
}

# 收集信息
collect_info() {
    run_parallel "hostname; uptime; df -h / | tail -1"
}

# 执行更新
update_all() {
    run_parallel "sudo apt update && sudo apt upgrade -y"
}

# 菜单
menu() {
    cat << EOF
批量服务器管理工具
1. 收集系统信息
2. 批量更新
3. 执行自定义命令
4. 退出
EOF

    read -p "请选择: " choice

    case $choice in
        1) collect_info ;;
        2) update_all ;;
        3)
            read -p "输入命令: " cmd
            run_parallel "$cmd"
            ;;
        4) exit 0 ;;
        *) echo "无效选择" ;;
    esac
}

# 主循环
while true; do
    menu
    echo
done
```

### 项目4：配置文件管理器
```bash
#!/bin/bash
#
# 配置文件管理器
#

CONFIG_DIR="/etc/myapp"
BACKUP_DIR="$CONFIG_DIR/backups"

# 备份配置
backup_config() {
    local config_file=$1
    local backup_name="$(basename "$config_file").$(date +%Y%m%d%H%M%S).bak"

    mkdir -p "$BACKUP_DIR"
    cp "$config_file" "$BACKUP_DIR/$backup_name"
    echo "已备份: $backup_name"
}

# 恢复配置
restore_config() {
    local config_name=$(basename "$1")

    echo "可用的备份："
    ls -1 "$BACKUP_DIR/$config_name".*.bak | nl

    read -p "选择编号: " num
    local backup_file=$(ls -1 "$BACKUP_DIR/$config_name".*.bak | sed -n "${num}p")

    if [ -n "$backup_file" ]; then
        cp "$backup_file" "$CONFIG_DIR/$config_name"
        echo "已恢复: $backup_file"
    fi
}

# 比较配置
diff_config() {
    local file1=$1
    local file2=$2

    diff -u "$file1" "$file2" || true
}

# 主菜单
case ${1:-} in
    backup)
        backup_config "$2"
        ;;
    restore)
        restore_config "$2"
        ;;
    diff)
        diff_config "$2" "$3"
        ;;
    *)
        echo "用法: $0 {backup|restore|diff} [参数]"
        exit 1
        ;;
esac
```

## 挑战题

### 挑战1：进度条实现
```bash
#!/bin/bash

# 高级进度条
progress_bar() {
    local current=$1
    local total=$2
    local width=50
    local percentage=$((current * 100 / total))
    local completed=$((current * width / total))
    local remaining=$((width - completed))

    # 计算速度和剩余时间
    local elapsed=$((SECONDS - start_time))
    local speed=$((current / (elapsed + 1)))
    local eta=$(((total - current) / (speed + 1)))

    printf "\r["
    printf "%${completed}s" | tr ' ' '█'
    printf "%${remaining}s" | tr ' ' '░'
    printf "] %3d%% | %d/%d | %ds 剩余" $percentage $current $total $eta
}

# 使用示例
start_time=$SECONDS
for i in $(seq 1 100); do
    progress_bar $i 100
    sleep 0.1
done
echo
```

### 挑战2：trap高级应用
```bash
#!/bin/bash

# 资源清理
temp_files=()

cleanup() {
    echo
    echo "清理临时文件..."
    for file in "${temp_files[@]}"; do
        rm -f "$file"
        echo "删除: $file"
    done
}

# 捕获多个信号
trap cleanup EXIT INT TERM

# 创建临时文件
for i in {1..5}; do
    temp_file=$(mktemp)
    temp_files+=("$temp_file")
    echo "创建: $temp_file"
done

echo "按Ctrl+C测试清理功能..."
sleep 30
```

## 技能检查清单

- [ ] 能够定义和调用函数
- [ ] 掌握函数参数和返回值
- [ ] 熟练使用索引数组和关联数组
- [ ] 能够实现错误处理机制
- [ ] 掌握set选项的使用
- [ ] 会使用trap捕获信号
- [ ] 能够编写调试友好的脚本
- [ ] 掌握并行任务执行
- [ ] 能够解析命令行参数
- [ ] 会编写日志系统

## 参考答案

练习答案已包含在题目中，建议：
1. 先独立完成练习
2. 对比参考答案
3. 优化代码实现
4. 应用到实际项目

## 下一步

- 学习Hour 18 文本处理，掌握awk/sed
- 实践：编写生产环境脚本
- 参考Hour 16 自动化部署，结合Ansible
