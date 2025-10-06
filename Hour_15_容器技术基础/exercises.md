# 第15小时：容器技术基础 - 练习

## 基础练习
1. 容器生命周期操作：
   ```bash
   docker run -d --name web nginx:alpine
   docker ps
   docker stop web
   docker rm web
   ```

2. 镜像管理实践：
   ```bash
   docker pull ubuntu:22.04
   docker images
   docker rmi ubuntu:22.04
   ```

## 进阶练习
1. Dockerfile构建：
   ```dockerfile
   FROM python:3.9-slim
   WORKDIR /app
   COPY . .
   RUN pip install -r requirements.txt
   CMD ["python", "app.py"]
   ```
   构建镜像：
   ```bash
   docker build -t myapp:v1 .
   ```

2. 容器网络与数据卷：
   ```bash
   docker network create app-net
   docker run -d --net=app-net --name db redis
   docker run -d --net=app-net -p 8080:80 myapp:v1
   docker volume create app-data
   docker run -d -v app-data:/data myapp:v1
   ```

## 安全挑战
1. 非root用户运行：
   ```dockerfile
   RUN adduser -D appuser && chown -R appuser /app
   USER appuser
   ```

2. 资源限制与漏洞扫描：
   ```bash
   docker run -d --memory="512m" --cpus="1.0" myapp:v1
   docker scan myapp:v1
   ```

## 问题思考
1. 容器与传统虚拟机有何本质区别？
2. 如何确保容器中的数据持久化？
3. 容器安全面临的主要威胁有哪些？
