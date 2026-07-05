# Gatus 中文版组合项目

本项目组合了两部分：

- Gatus 状态页：基于 `TwiN/gatus`
- Gatus 中文配置后台：位于 `config-editor/`，支持中文界面、监控规则表单配置、告警配置、备份回滚、日志查看和容器重启

## 本地启动

```bash
docker compose -f docker-compose.gatus-cn.yml up -d --build
```

启动后访问：

- 状态页：http://127.0.0.1:8081
- 配置后台：http://127.0.0.1:8082

默认后台账号：

```text
username: admin
password: gatus-admin-2026
```

生产环境请务必通过环境变量修改 `ADMIN_PASSWORD` 和 `SESSION_SECRET`。

## 配置文件

默认读取仓库根目录的 `config.yaml`：

```text
./config.yaml
```

配置后台保存前会自动创建备份，默认备份目录：

```text
./backups
```

## 安全提醒

配置后台为了支持“重启 Gatus”和“查看日志”，会挂载 Docker socket：

```text
/var/run/docker.sock
```

这等价于给后台较高的 Docker 管理权限。请仅在本机或可信内网使用；如果要部署到公网，必须配置认证、HTTPS 和访问控制。
