# 第8小时：网络基础 - 练习题

## 基础练习

1. **查看网络接口信息**
   ```bash
   ip addr show
   # 或
   ifconfig
   ```
   问题：找出你的主网络接口名称和IP地址

2. **测试网络连通性**
   ```bash
   ping -c 4 8.8.8.8
   ping -c 4 www.google.com
   ```
   问题：两个命令有什么区别？

3. **查看路由表**
   ```bash
   ip route show
   # 或
   route -n
   ```
   问题：找出默认网关的IP地址

4. **DNS查询**
   ```bash
   nslookup www.baidu.com
   dig www.github.com
   ```
   问题：记录返回的IP地址

5. **查看网络连接**
   ```bash
   netstat -tuln
   # 或
   ss -tuln
   ```
   问题：找出正在监听的端口

## 进阶练习

6. **追踪路由**
   ```bash
   traceroute www.google.com
   # 或
   tracepath www.google.com
   ```
   问题：数据包经过了多少跳？

7. **查看ARP缓存**
   ```bash
   ip neigh show
   # 或
   arp -a
   ```

8. **测试端口连通性**
   ```bash
   nc -zv 192.168.1.1 80
   telnet www.baidu.com 80
   ```

9. **下载速度测试**
   ```bash
   wget -O /dev/null http://speedtest.tele2.net/1MB.zip
   curl -o /dev/null http://speedtest.tele2.net/1MB.zip
   ```

10. **网络配置文件**
    查看NetworkManager配置：
    ```bash
    nmcli connection show
    nmcli device status
    ```

## 实战项目

创建一个网络诊断脚本 `network_check.sh`：
```bash
#!/bin/bash

echo "=== 网络诊断报告 ==="
echo "时间: $(date)"
echo ""

echo "1. 网络接口状态:"
ip addr show | grep -E "^[0-9]|inet "
echo ""

echo "2. 默认网关:"
ip route show | grep default
echo ""

echo "3. DNS服务器:"
cat /etc/resolv.conf | grep nameserver
echo ""

echo "4. 互联网连通性:"
if ping -c 2 8.8.8.8 > /dev/null 2>&1; then
    echo "✓ 可以访问互联网"
else
    echo "✗ 无法访问互联网"
fi

echo ""
echo "5. DNS解析测试:"
if nslookup www.google.com > /dev/null 2>&1; then
    echo "✓ DNS解析正常"
else
    echo "✗ DNS解析失败"
fi
```

## 常见问题

Q: 如何临时修改IP地址？
A: `sudo ip addr add 192.168.1.100/24 dev eth0`

Q: 如何启用/禁用网络接口？
A: `sudo ip link set eth0 up/down` 或 `nmcli connection up/down 连接名`

Q: 如何刷新DHCP获取新IP？
A: `sudo dhclient -r && sudo dhclient` 或 `nmcli connection down/up 连接名`
