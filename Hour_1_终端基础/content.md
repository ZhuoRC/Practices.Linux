# 第1小时：终端基础 - 掌握命令行的第一步

## 学习目标
- 深入理解Linux终端和Shell的概念
- 掌握20+个常用基础命令
- 熟练使用命令行快捷键和技巧
- 能够完成日常文件浏览和基本操作
- 理解命令结构和参数使用

## 1. 终端与Shell详解

### 1.1 什么是终端？
终端（Terminal）是用户与Linux系统交互的文本界面。在Linux Mint中：
- **图形终端**：在桌面环境中运行的终端模拟器
- **虚拟终端**：Ctrl+Alt+F1~F6切换的全屏终端
- **SSH远程终端**：通过网络连接的远程Shell

### 1.2 什么是Shell？
Shell是命令解释器，将用户输入的命令转换为系统操作：
- **Bash**：Linux Mint默认Shell（Bourne Again Shell）
- **其他Shell**：Zsh、Fish、Dash等

查看当前Shell：
```bash
echo $SHELL
# 输出：/bin/bash

# 查看系统可用Shell
cat /etc/shells
```

### 1.3 命令提示符详解
```bash
username@hostname:~/directory$
```
- `username`：当前用户名
- `hostname`：计算机名称
- `~`：当前目录（~代表家目录）
- `$`：普通用户提示符（root用户为#）

## 2. 打开和使用终端

### 2.1 多种打开方式
```bash
# 方法1：键盘快捷键（最快）
Ctrl + Alt + T

# 方法2：应用菜单
菜单 → 系统工具 → 终端

# 方法3：右键菜单
在文件管理器中右键 → "在终端中打开"

# 方法4：运行命令
Alt + F2 → 输入 "gnome-terminal"
```

### 2.2 终端窗口操作
```bash
# 新建标签页
Ctrl + Shift + T

# 新建窗口
Ctrl + Shift + N

# 切换标签页
Ctrl + Page Up/Down

# 关闭标签页
Ctrl + Shift + W

# 全屏模式
F11

# 调整字体大小
Ctrl + "+"  # 放大
Ctrl + "-"  # 缩小
Ctrl + "0"  # 重置
```

## 3. 核心基础命令

### 3.1 目录导航命令

#### pwd - 显示当前目录
```bash
pwd
# 输出示例：/home/username

# 显示物理路径（解析符号链接）
pwd -P
```

#### cd - 切换目录
```bash
# 切换到指定目录
cd /usr/local

# 回到家目录
cd ~
cd      # 不带参数也回到家目录

# 回到上一次所在目录
cd -

# 上级目录
cd ..

# 上两级目录
cd ../..

# 相对路径导航
cd Documents/Projects
```

#### ls - 列出目录内容
```bash
# 基本用法
ls              # 列出当前目录
ls /etc         # 列出指定目录

# 常用选项
ls -l           # 详细列表（long format）
ls -a           # 显示隐藏文件（all）
ls -h           # 人类可读的文件大小（human-readable）
ls -t           # 按修改时间排序
ls -r           # 反向排序（reverse）
ls -R           # 递归列出子目录

# 组合使用
ls -lah         # 详细、全部、可读
ls -ltr         # 详细、时间、反向（最新在下）

# 按类型显示颜色
ls --color=auto

# 只显示目录
ls -d */

# 显示inode号
ls -i
```

### 3.2 文件查看命令

#### cat - 查看文件内容
```bash
# 查看整个文件
cat filename.txt

# 查看多个文件
cat file1.txt file2.txt

# 显示行号
cat -n filename.txt

# 合并文件
cat file1.txt file2.txt > merged.txt
```

#### less - 分页查看
```bash
# 分页查看大文件
less /var/log/syslog

# 在less中的操作：
# Space    - 下一页
# b        - 上一页
# /keyword - 向下搜索
# ?keyword - 向上搜索
# n        - 下一个搜索结果
# q        - 退出
```

#### head/tail - 查看文件头尾
```bash
# 查看前10行
head filename.txt

# 查看前20行
head -n 20 filename.txt

# 查看后10行
tail filename.txt

# 实时查看日志更新
tail -f /var/log/syslog

# 查看最后50行并实时更新
tail -n 50 -f app.log
```

### 3.3 文件和目录信息

#### file - 识别文件类型
```bash
file document.pdf
# 输出：PDF document, version 1.4

file script.sh
# 输出：Bash script, ASCII text executable

file image.jpg
# 输出：JPEG image data
```

#### stat - 详细文件信息
```bash
stat filename.txt
# 显示：大小、权限、inode、时间戳等
```

#### du - 磁盘使用情况
```bash
# 查看目录大小
du -sh Documents/
# 输出：1.2G    Documents/

# 查看当前目录所有文件/目录大小
du -sh *

# 查看前10个最大目录
du -sh * | sort -h | tail -10
```

#### df - 磁盘空间
```bash
# 查看磁盘使用
df -h

# 只看本地文件系统
df -h --local

# 查看inode使用
df -i
```

### 3.4 系统信息命令

#### whoami - 当前用户
```bash
whoami
# 输出：username
```

#### hostname - 主机名
```bash
hostname
# 输出：my-computer

# 显示FQDN
hostname -f
```

#### uname - 系统信息
```bash
# 内核名称
uname

# 所有信息
uname -a

# 内核版本
uname -r

# 硬件架构
uname -m
```

#### date - 日期时间
```bash
# 当前日期时间
date

# 自定义格式
date '+%Y-%m-%d %H:%M:%S'
# 输出：2025-01-10 15:30:45

# 时间戳
date +%s
```

#### uptime - 运行时间
```bash
uptime
# 输出：15:30:45 up 5 days, 3:24, 2 users, load average: 0.15, 0.20, 0.18
```

#### cal - 日历
```bash
# 当月日历
cal

# 全年日历
cal 2025

# 指定月份
cal 12 2025
```

## 4. 命令行快捷键大全

### 4.1 光标移动
```bash
Ctrl + A    # 移到行首
Ctrl + E    # 移到行尾
Ctrl + F    # 向前移动一个字符（→）
Ctrl + B    # 向后移动一个字符（←）
Alt + F     # 向前移动一个单词
Alt + B     # 向后移动一个单词
```

### 4.2 文本编辑
```bash
Ctrl + K    # 删除光标到行尾
Ctrl + U    # 删除光标到行首
Ctrl + W    # 删除光标前一个单词
Alt + D     # 删除光标后一个单词
Ctrl + Y    # 粘贴删除的内容
Ctrl + L    # 清屏（等同于clear命令）
```

### 4.3 命令控制
```bash
Ctrl + C    # 终止当前命令
Ctrl + Z    # 暂停当前命令（后台）
Ctrl + D    # 退出当前Shell（EOF）
Ctrl + S    # 暂停屏幕输出
Ctrl + Q    # 恢复屏幕输出
```

### 4.4 历史命令
```bash
↑/↓         # 浏览命令历史
Ctrl + R    # 反向搜索历史命令
Ctrl + P    # 上一条命令
Ctrl + N    # 下一条命令
!!          # 执行上一条命令
!n          # 执行历史中第n条命令
!string     # 执行最近以string开头的命令
```

### 4.5 Tab补全
```bash
Tab         # 自动补全命令/文件名
Tab Tab     # 显示所有可能的补全选项
```

## 5. 命令历史管理

### 5.1 history命令
```bash
# 查看命令历史
history

# 查看最近10条
history 10

# 搜索历史
history | grep "keyword"

# 清空历史
history -c

# 删除指定行
history -d 100
```

### 5.2 历史配置
```bash
# 查看历史大小
echo $HISTSIZE      # 内存中保存的命令数
echo $HISTFILESIZE  # 文件中保存的命令数

# 查看历史文件
cat ~/.bash_history

# 立即保存当前历史
history -a
```

## 6. 通配符和模式匹配

### 6.1 基本通配符
```bash
*           # 匹配任意字符
?           # 匹配单个字符
[abc]       # 匹配a、b或c
[0-9]       # 匹配0到9
[!abc]      # 不匹配a、b、c

# 示例
ls *.txt        # 所有txt文件
ls file?.txt    # file1.txt, fileA.txt
ls [Dd]oc*      # Doc开头或doc开头
ls file[0-9].txt # file0.txt到file9.txt
```

### 6.2 大括号展开
```bash
# 创建多个文件
touch file{1,2,3}.txt
# 等同于：touch file1.txt file2.txt file3.txt

# 数字序列
echo {1..10}
# 输出：1 2 3 4 5 6 7 8 9 10

# 字母序列
echo {a..z}

# 嵌套使用
mkdir -p project/{src,bin,doc}/{main,test}
```

## 7. 输入输出重定向（基础）

### 7.1 输出重定向
```bash
# 覆盖写入
ls > file_list.txt

# 追加写入
date >> log.txt

# 错误重定向
command 2> error.log

# 合并输出和错误
command > output.log 2>&1
command &> all.log
```

### 7.2 输入重定向
```bash
# 从文件读取输入
command < input.txt

# Here Document
cat << EOF
这是多行文本
可以包含变量: $USER
EOF
```

## 8. 管道命令

### 8.1 基础管道
```bash
# 连接命令
ls -l | less
ls -l | grep "txt"
cat file.txt | wc -l

# 多级管道
ps aux | grep "nginx" | wc -l
```

### 8.2 常用管道组合
```bash
# 排序和去重
ls | sort
ls | sort | uniq

# 统计
ls | wc -l          # 统计文件数

# 搜索
ls -l | grep "Jan"  # 查找一月份的文件
```

## 9. 帮助系统详解

### 9.1 man手册
```bash
# 查看命令手册
man ls

# man手册的章节：
# 1: 用户命令
# 5: 文件格式
# 8: 系统管理命令

# 指定章节
man 5 passwd

# 搜索关键字
man -k keyword
apropos keyword
```

### 9.2 其他帮助
```bash
# 命令内置帮助
ls --help
command --help

# 简短描述
whatis ls

# 查看命令类型
type ls
type cd  # cd是Shell内置命令
```

## 10. 环境变量基础

### 10.1 查看环境变量
```bash
# 查看所有环境变量
env
printenv

# 查看特定变量
echo $HOME
echo $PATH
echo $USER
echo $SHELL
```

### 10.2 常用环境变量
```bash
$HOME       # 用户家目录
$PATH       # 可执行文件搜索路径
$USER       # 当前用户名
$SHELL      # 当前Shell
$PWD        # 当前工作目录
$OLDPWD     # 上一个工作目录
$LANG       # 系统语言
```

## 11. 实用技巧集锦

### 11.1 命令别名
```bash
# 查看已有别名
alias

# 临时创建别名
alias ll='ls -lah'
alias ..='cd ..'
alias rm='rm -i'  # 删除前确认

# 使用别名
ll
```

### 11.2 命令组合
```bash
# 命令分隔符
command1 ; command2    # 顺序执行
command1 && command2   # 前一个成功才执行后一个
command1 || command2   # 前一个失败才执行后一个

# 示例
cd /tmp && ls          # 切换成功才列出
mkdir test || echo "创建失败"
```

### 11.3 后台执行
```bash
# 后台运行
command &

# 查看后台任务
jobs

# 前台运行
fg %1
```

## 12. 常见问题和解决方案

### Q1: 命令找不到（command not found）
```bash
# 原因：命令不在PATH中或未安装
# 解决：
which command     # 查找命令位置
echo $PATH        # 查看PATH
sudo apt install package  # 安装软件
```

### Q2: 权限不足（Permission denied）
```bash
# 解决：
sudo command      # 使用管理员权限
chmod +x script   # 添加执行权限
```

### Q3: 目录不存在
```bash
# 检查路径
ls /path/to/check
# 创建目录
mkdir -p /path/to/directory
```

### Q4: 终端卡住不响应
```bash
# 可能原因：
# - 按了Ctrl+S（暂停输出）
# 解决：按Ctrl+Q恢复

# - 命令在运行
# 解决：Ctrl+C终止
```

## 13. 练习建议

### 初级练习
1. 熟练使用cd、ls、pwd在目录间导航
2. 练习所有快捷键，特别是Ctrl+R搜索历史
3. 使用Tab补全减少打字
4. 尝试管道组合命令

### 中级练习
1. 自定义命令别名提高效率
2. 使用通配符批量操作文件
3. 练习输入输出重定向
4. 使用history和grep查找历史命令

### 高级挑战
1. 一条命令完成复杂任务
2. 编写简单的命令组合
3. 探索man手册学习新命令
4. 自定义Shell提示符

## 14. 扩展资源

- [GNU Bash Manual](https://www.gnu.org/software/bash/manual/)
- [Linux Command Line Basics](https://ubuntu.com/tutorials/command-line-for-beginners)
- [Bash快捷键速查表](https://github.com/fliptheweb/bash-shortcuts-cheat-sheet)
- `man bash` - Bash完整手册

## 下一步

完成本节学习后，继续：
- Hour 2: 文件导航 - 深入Linux文件系统
- Hour 3: 文件操作 - 创建、复制、移动、删除
- 完成exercises.md中的全部练习
