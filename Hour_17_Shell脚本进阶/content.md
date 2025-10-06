# 第17小时：Shell脚本进阶 - 高级编程技巧

## 学习目标
- 掌握Shell函数定义和使用
- 熟练运用数组操作
- 学会脚本调试和错误处理
- 能够编写复杂的自动化脚本

## 1. 函数（Functions）

### 1.1 函数定义
```bash
# 方法1：使用function关键字
function greet() {
    echo "Hello, $1!"
}

# 方法2：直接定义
greet() {
    echo "Hello, $1!"
}

# 调用函数
greet "World"  # 输出: Hello, World!
```

### 1.2 函数参数
```bash
# 函数参数与脚本参数类似
show_info() {
    echo "函数名: $0"
    echo "参数1: $1"
    echo "参数2: $2"
    echo "参数数量: $#"
    echo "所有参数: $@"
}

show_info arg1 arg2 arg3

# 返回值（只能返回0-255的整数）
check_file() {
    if [ -f "$1" ]; then
        return 0  # 成功
    else
        return 1  # 失败
    fi
}

check_file "/etc/passwd"
if [ $? -eq 0 ]; then
    echo "文件存在"
fi
```

### 1.3 局部变量与全局变量
```bash
global_var="全局变量"

test_scope() {
    local local_var="局部变量"  # 只在函数内有效
    global_var="修改后的全局变量"

    echo "函数内: $local_var"
    echo "函数内: $global_var"
}

test_scope
echo "函数外: $global_var"
# echo "$local_var"  # 错误：局部变量不可访问
```

## 2. 数组（Arrays）

### 2.1 索引数组
```bash
# 定义数组
fruits=("apple" "banana" "orange")

# 访问元素
echo "${fruits[0]}"  # apple
echo "${fruits[1]}"  # banana

# 获取所有元素
echo "${fruits[@]}"  # 所有元素
echo "${fruits[*]}"  # 所有元素（作为单个字符串）

# 获取数组长度
echo "${#fruits[@]}"  # 3

# 添加元素
fruits+=("grape")
fruits[4]="melon"

# 遍历数组
for fruit in "${fruits[@]}"; do
    echo "水果: $fruit"
done
```

### 2.2 关联数组（Bash 4.0+）
```bash
# 声明关联数组
declare -A user_info

# 赋值
user_info[name]="Alice"
user_info[age]=25
user_info[email]="alice@example.com"

# 访问
echo "${user_info[name]}"  # Alice

# 遍历
for key in "${!user_info[@]}"; do
    echo "$key: ${user_info[$key]}"
done
```

## 3. 错误处理

### 3.1 退出状态检查
```bash
# $? 保存上一条命令的退出状态
mkdir /tmp/testdir
if [ $? -eq 0 ]; then
    echo "创建成功"
else
    echo "创建失败"
fi

# 更简洁的写法
if mkdir /tmp/testdir 2>/dev/null; then
    echo "创建成功"
else
    echo "创建失败"
fi
```

### 3.2 set选项
```bash
#!/bin/bash

# -e: 遇到错误立即退出
set -e

# -u: 使用未定义变量时报错
set -u

# -x: 打印执行的每条命令（调试用）
set -x

# 组合使用
set -euo pipefail  # 推荐的严格模式

# 示例
mkdir /tmp/test
cd /tmp/test
touch file.txt
```

### 3.3 trap错误捕获
```bash
#!/bin/bash

# 捕获EXIT信号（脚本退出时执行）
cleanup() {
    echo "清理临时文件..."
    rm -f /tmp/temp_*
}
trap cleanup EXIT

# 捕获错误
error_handler() {
    echo "错误发生在第 $1 行"
    exit 1
}
trap 'error_handler $LINENO' ERR

# 主逻辑
echo "开始执行..."
# ... 你的代码 ...
```

## 4. 脚本调试

### 4.1 调试技巧
```bash
# 1. 打印调试信息
debug() {
    [ "$DEBUG" = "1" ] && echo "[DEBUG] $*" >&2
}

DEBUG=1
debug "变量值: $var"

# 2. 使用bash -x
bash -x script.sh  # 显示执行过程

# 3. 部分启用调试
set -x  # 开启调试
# ... 需要调试的代码 ...
set +x  # 关闭调试

# 4. 检查语法
bash -n script.sh  # 只检查语法，不执行
```

### 4.2 日志记录
```bash
# 日志函数
log() {
    local level=$1
    shift
    echo "[$(date '+%Y-%m-%d %H:%M:%S')] [$level] $*" | tee -a script.log
}

log INFO "脚本开始执行"
log ERROR "发生错误: 文件不存在"
log WARN "警告: 磁盘空间不足"
```

## 5. 高级技巧

### 5.1 命令替换
```bash
# 使用$()（推荐）
current_date=$(date +%Y-%m-%d)
file_count=$(ls | wc -l)

# 使用反引号（旧式，不推荐）
current_date=`date +%Y-%m-%d`
```

### 5.2 Here文档
```bash
# 多行输出
cat << EOF
这是一个
多行文本
文档
EOF

# 写入文件
cat > config.txt << EOF
host=localhost
port=3306
user=root
EOF

# 变量替换
name="Alice"
cat << EOF
用户名: $name
时间: $(date)
EOF
```

### 5.3 并行执行
```bash
# 后台执行
task1() {
    sleep 2
    echo "任务1完成"
}

task2() {
    sleep 3
    echo "任务2完成"
}

# 并行运行
task1 &
task2 &
wait  # 等待所有后台任务完成

echo "所有任务完成"
```

### 5.4 管道与重定向
```bash
# 同时输出到文件和屏幕
command | tee output.txt

# 追加模式
command | tee -a output.txt

# 分离标准输出和错误输出
command > stdout.log 2> stderr.log

# 合并输出
command > all.log 2>&1
command &> all.log  # 简写

# 管道中的错误处理
set -o pipefail  # 管道中任一命令失败则失败
```

## 6. 实用模式

### 6.1 参数解析
```bash
#!/bin/bash

# 使用getopts解析参数
while getopts "h:p:u:" opt; do
    case $opt in
        h)
            host=$OPTARG
            ;;
        p)
            port=$OPTARG
            ;;
        u)
            user=$OPTARG
            ;;
        \?)
            echo "无效选项: -$OPTARG" >&2
            exit 1
            ;;
    esac
done

# 使用: script.sh -h localhost -p 3306 -u root
```

### 6.2 进度显示
```bash
# 简单进度条
show_progress() {
    local current=$1
    local total=$2
    local width=50
    local percentage=$((current * 100 / total))
    local completed=$((current * width / total))

    printf "\r["
    printf "%${completed}s" | tr ' ' '='
    printf "%$((width - completed))s" | tr ' ' '-'
    printf "] %d%%" $percentage
}

# 使用示例
for i in {1..100}; do
    show_progress $i 100
    sleep 0.1
done
echo
```

### 6.3 配置文件读取
```bash
# config.conf
# host=localhost
# port=3306
# user=root

# 读取配置
load_config() {
    local config_file=$1

    while IFS='=' read -r key value; do
        # 跳过注释和空行
        [[ $key =~ ^#.*$ ]] && continue
        [[ -z $key ]] && continue

        # 去除空格
        key=$(echo $key | xargs)
        value=$(echo $value | xargs)

        # 设置变量
        eval "$key='$value'"
    done < "$config_file"
}

load_config "config.conf"
echo "主机: $host, 端口: $port"
```

## 7. 脚本优化

### 7.1 性能优化
```bash
# 避免不必要的子shell
# 慢：
result=$(cat file.txt | grep "pattern")

# 快：
result=$(grep "pattern" file.txt)

# 避免重复执行命令
# 慢：
for file in $(ls); do
    echo $file
done

# 快：
for file in *; do
    echo "$file"
done

# 使用内置命令
# 慢：
count=$(cat file.txt | wc -l)

# 快：
count=$(wc -l < file.txt)
```

### 7.2 代码规范
```bash
#!/bin/bash
#
# 脚本名称: backup.sh
# 描述: 备份指定目录
# 作者: Your Name
# 日期: 2025-01-10
#

# 严格模式
set -euo pipefail

# 常量（大写）
readonly BACKUP_DIR="/var/backups"
readonly LOG_FILE="/var/log/backup.log"

# 变量（小写）
source_dir=""
backup_name=""

# 函数
backup() {
    local src=$1
    local dst=$2

    tar -czf "$dst" "$src" 2>&1 | tee -a "$LOG_FILE"
}

# 主逻辑
main() {
    source_dir=$1
    backup_name="backup_$(date +%Y%m%d).tar.gz"

    backup "$source_dir" "$BACKUP_DIR/$backup_name"
}

# 执行
main "$@"
```

## 8. 常用脚本模板

### 8.1 服务管理脚本
```bash
#!/bin/bash

SERVICE_NAME="myapp"
PID_FILE="/var/run/$SERVICE_NAME.pid"

start() {
    if [ -f "$PID_FILE" ]; then
        echo "服务已在运行"
        return 1
    fi

    /usr/local/bin/myapp &
    echo $! > "$PID_FILE"
    echo "服务已启动"
}

stop() {
    if [ ! -f "$PID_FILE" ]; then
        echo "服务未运行"
        return 1
    fi

    kill $(cat "$PID_FILE")
    rm "$PID_FILE"
    echo "服务已停止"
}

case $1 in
    start) start ;;
    stop) stop ;;
    restart) stop; sleep 1; start ;;
    *) echo "用法: $0 {start|stop|restart}" ;;
esac
```

## 实践建议

1. **模块化设计**：将复杂脚本拆分为多个函数
2. **错误处理**：始终检查命令执行状态
3. **日志记录**：记录关键操作和错误信息
4. **注释文档**：清晰说明脚本功能和参数
5. **测试验证**：在生产环境前充分测试

## 下一步

- 完成exercises.md中的练习
- 学习Hour 18文本处理，结合awk/sed
- 实践：编写系统管理脚本
