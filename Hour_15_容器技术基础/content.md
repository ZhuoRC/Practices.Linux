# 第15小时：容器技术基础

## 学习目标
- 理解容器技术原理
- 掌握Docker核心概念
- 能够创建和管理容器
- 学会构建自定义镜像

## 核心概念
1. **容器本质**
   - 轻量级虚拟化
   - 进程隔离（cgroups/namespaces）
   - 镜像分层结构

2. **容器生态系统**
   - Docker引擎
   - 容器编排（Kubernetes）
   - 容器注册表（Docker Hub）

## 详细学习内容

### 1. Docker基础
- **容器生命周期**：
  ```bash
  docker run -d --name web nginx:alpine  # 运行容器
  docker stop web                        # 停止容器
  docker start web                       # 启动容器
  docker rm web                          # 删除容器
  ```

- **镜像管理**：
  ```bash
  docker pull ubuntu:22.04               # 拉取镜像
  docker images                          # 查看镜像
  docker rmi ubuntu:22.04                # 删除镜像
  ```

### 2. Dockerfile构建
- **基础Dockerfile**：
  ```dockerfile
  FROM python:3.9-slim
  WORKDIR /app
  COPY requirements.txt .
  RUN pip install --no-cache-dir -r requirements.txt
  COPY . .
  CMD ["python", "app.py"]
  ```

- **构建与推送**：
  ```bash
  docker build -t myapp:v1 .             # 构建镜像
  docker push myrepo/myapp:v1            # 推送镜像
  ```

### 3. 容器网络
- **网络模式**：
  ```bash
  docker network create app-net         # 创建网络
  docker run -d --net=app-net --name db redis
  docker run -d --net=app-net --name app myapp
  ```

- **端口映射**：
  ```bash
  docker run -d -p 8080:80 nginx        # 映射主机8080到容器80
  ```

### 4. 数据持久化
- **卷管理**：
  ```bash
  docker volume create app-data         # 创建卷
  docker run -d -v app-data:/data myapp # 挂载卷
  ```

- **绑定挂载**：
  ```bash
  docker run -d -v /host/path:/container/path nginx
  ```

## 安全实践
1. 使用非root用户运行容器：
   ```dockerfile
   RUN adduser -D appuser && chown -R appuser /app
   USER appuser
   ```

2. 定期扫描镜像漏洞：
   ```bash
   docker scan myapp:v1
   ```

3. 限制容器资源：
   ```bash
   docker run -d --memory="512m" --cpus="1.0" myapp
   ```

## 练习建议
1. 运行基础服务容器（Nginx/Redis）
2. 构建自定义应用镜像
3. 实践容器网络和数据卷
