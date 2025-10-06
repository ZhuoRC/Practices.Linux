# 第18小时：文本处理 - 练习题

## 基础练习

### 练习1：awk基本操作
```bash
# 创建测试文件
cat > scores.txt << EOF
Alice 85 90 88
Bob 92 88 95
Charlie 78 85 82
David 90 92 88
EOF

# 任务：
# 1. 打印所有学生姓名（第1列）
awk '{ print $1 }' scores.txt

# 2. 打印姓名和第一门成绩
awk '{ print $1, $2 }' scores.txt

# 3. 计算每人平均分
awk '{ avg=($2+$3+$4)/3; print $1, avg }' scores.txt

# 4. 找出平均分>85的学生
awk '{ avg=($2+$3+$4)/3; if(avg>85) print $1, avg }' scores.txt
```

### 练习2：sed替换操作
```bash
# 创建测试文件
cat > config.txt << EOF
# 服务器配置
port=8080
host=localhost
debug=true
# 数据库配置
db_host=192.168.1.100
EOF

# 任务：
# 1. 修改端口为9000
sed 's/port=8080/port=9000/' config.txt

# 2. 删除所有注释行
sed '/^#/d' config.txt

# 3. 修改IP地址
sed 's/192.168.1/10.0.0/' config.txt

# 4. 在第一行插入标题
sed '1i\# 应用配置文件' config.txt
```

### 练习3：日志文件处理
```bash
# 创建模拟日志
cat > access.log << EOF
192.168.1.100 - - [10/Jan/2025:10:15:23] "GET /index.html 200"
192.168.1.101 - - [10/Jan/2025:10:16:45] "GET /about.html 200"
192.168.1.100 - - [10/Jan/2025:10:17:12] "POST /login 401"
192.168.1.102 - - [10/Jan/2025:10:18:33] "GET /api/data 500"
192.168.1.100 - - [10/Jan/2025:10:19:55] "GET /admin 403"
EOF

# 任务：
# 1. 提取所有IP地址
awk '{ print $1 }' access.log

# 2. 统计各IP访问次数
awk '{ print $1 }' access.log | sort | uniq -c

# 3. 找出所有错误请求（状态码4xx/5xx）
awk '$NF ~ /^[45]/ { print }' access.log

# 4. 统计不同状态码数量
awk '{ print $NF }' access.log | sed 's/"$//' | sort | uniq -c
```

## 进阶练习

### 练习4：CSV数据处理
```bash
# 创建销售数据
cat > sales.csv << EOF
产品,数量,单价
苹果,100,5.5
香蕉,150,3.2
橙子,80,6.8
西瓜,45,12.5
EOF

# 任务：
# 1. 提取产品名和单价
awk -F, 'NR>1 { print $1, $3 }' sales.csv

# 2. 计算每个产品的总销售额
awk -F, 'NR>1 { total=$2*$3; print $1, total }' sales.csv

# 3. 计算总销售额
awk -F, 'NR>1 { sum+=$2*$3 } END { print "总销售额:", sum }' sales.csv

# 4. 找出销售额最高的产品
awk -F, 'NR>1 { total=$2*$3; print total, $1 }' sales.csv | sort -rn | head -1
```

### 练习5：系统日志分析
```bash
# 分析系统日志
# 1. 统计ERROR级别日志数量
grep ERROR /var/log/syslog | wc -l

# 2. 提取今天的错误日志
awk -v today="$(date '+%b %d')" '$0 ~ today && /ERROR/ { print }' /var/log/syslog

# 3. 统计各服务的错误数
awk '/ERROR/ { print $5 }' /var/log/syslog | sed 's/\[//' | sed 's/\]//' | sort | uniq -c

# 4. 生成错误报告
awk '/ERROR/ {
    print "时间:", $1, $2, $3
    print "服务:", $5
    print "信息:", substr($0, index($0,$6))
    print "---"
}' /var/log/syslog | head -20
```

### 练习6：配置文件批量修改
```bash
# 批量修改Apache配置
# 1. 修改所有虚拟主机的端口
find /etc/apache2/sites-available -name "*.conf" -exec sed -i 's/:80>/:8080>/' {} \;

# 2. 启用所有被注释的模块
sed -i 's/^#LoadModule/LoadModule/' /etc/apache2/apache2.conf

# 3. 修改日志级别
sed -i 's/LogLevel warn/LogLevel info/' /etc/apache2/apache2.conf

# 4. 添加自定义头部
sed -i '/ServerName/a\    Header set X-Custom-Server "MyServer"' /etc/apache2/sites-available/000-default.conf
```

## 实战项目

### 项目1：服务器日志分析脚本
```bash
#!/bin/bash
# log_analyzer.sh - 分析Nginx访问日志

LOG_FILE="/var/log/nginx/access.log"

echo "=== Nginx日志分析报告 ==="
echo "生成时间: $(date)"
echo

# 1. 访问量统计
echo "总访问量: $(wc -l < $LOG_FILE)"
echo

# 2. Top 10 访问IP
echo "Top 10 访问IP:"
awk '{ print $1 }' $LOG_FILE | sort | uniq -c | sort -rn | head -10
echo

# 3. Top 10 访问页面
echo "Top 10 访问页面:"
awk '{ print $7 }' $LOG_FILE | sort | uniq -c | sort -rn | head -10
echo

# 4. HTTP状态码分布
echo "HTTP状态码分布:"
awk '{ print $9 }' $LOG_FILE | sort | uniq -c | sort -rn
echo

# 5. 每小时访问量
echo "每小时访问量:"
awk '{
    split($4, a, ":")
    hour = substr(a[1], 2)
    hours[hour]++
}
END {
    for (h in hours) print h":00 -", hours[h]
}' $LOG_FILE | sort
```

### 项目2：配置文件管理工具
```bash
#!/bin/bash
# config_tool.sh - 配置文件管理

case $1 in
    backup)
        # 备份配置文件
        for conf in /etc/nginx/sites-available/*.conf; do
            cp "$conf" "$conf.bak.$(date +%Y%m%d)"
        done
        echo "配置已备份"
        ;;

    replace)
        # 批量替换
        find /etc/nginx -name "*.conf" -exec sed -i "s/$2/$3/g" {} \;
        echo "已替换 $2 -> $3"
        ;;

    check)
        # 检查配置语法
        awk '
            /server_name/ { names++ }
            /listen/ { ports++ }
            /root/ { roots++ }
            END {
                print "服务器名配置:", names
                print "端口配置:", ports
                print "根目录配置:", roots
            }
        ' /etc/nginx/sites-available/*.conf
        ;;

    *)
        echo "用法: $0 {backup|replace|check}"
        ;;
esac
```

### 项目3：数据清洗工具
```bash
#!/bin/bash
# data_cleaner.sh - 清洗CSV数据

INPUT_FILE=$1
OUTPUT_FILE="${INPUT_FILE%.csv}_clean.csv"

# 数据清洗流程
cat "$INPUT_FILE" | \
    sed '/^$/d' | \                      # 删除空行
    sed 's/^[ \t]*//;s/[ \t]*$//' | \   # 删除首尾空格
    awk -F, '{
        # 去除引号
        for(i=1; i<=NF; i++) {
            gsub(/"/, "", $i)
        }
        # 输出清洗后的行
        for(i=1; i<=NF; i++) {
            printf "%s", $i
            if(i<NF) printf ","
        }
        print ""
    }' | \
    awk '!seen[$0]++' > "$OUTPUT_FILE"   # 去重

echo "清洗完成: $OUTPUT_FILE"
echo "原始行数: $(wc -l < $INPUT_FILE)"
echo "清洗后行数: $(wc -l < $OUTPUT_FILE)"
```

## 挑战题

### 挑战1：实时日志监控
```bash
# 实时监控错误日志，超过阈值发送告警
tail -f /var/log/syslog | awk '
    /ERROR/ {
        error_count++
        if (error_count >= 10) {
            system("echo \"错误数量超过10\" | mail -s \"告警\" admin@example.com")
            error_count = 0
        }
        print "错误数:", error_count, $0
    }
'
```

### 挑战2：复杂文本提取
```bash
# 从复杂格式日志中提取JSON字段
cat app.log | \
    grep "response:" | \
    sed 's/.*response: //' | \
    awk -F'[{}]' '{
        # 提取JSON中的status字段
        if (match($0, /"status":"([^"]+)"/, arr)) {
            print arr[1]
        }
    }' | \
    sort | uniq -c
```

## 技能检查清单

完成以下任务，确认你已掌握文本处理：

- [ ] 能够使用awk提取和处理列数据
- [ ] 掌握awk的内置变量（NR, NF, $0等）
- [ ] 能够使用sed进行文本替换和删除
- [ ] 会使用正则表达式匹配模式
- [ ] 能够处理CSV/日志等结构化文本
- [ ] 掌握BEGIN和END的使用
- [ ] 能够编写awk条件判断和循环
- [ ] 会使用管道组合多个命令
- [ ] 能够分析和处理真实日志文件
- [ ] 掌握文本处理性能优化技巧

## 参考答案

所有练习的完整解答已包含在题目中。建议：
1. 先独立思考解决方案
2. 参考答案验证思路
3. 尝试优化代码性能
4. 应用到实际场景

## 下一步

- 完成Hour 17 Shell脚本进阶，学习将文本处理集成到脚本
- 学习Hour 11 日志管理，了解日志系统架构
- 实践：分析服务器真实日志，生成报告
