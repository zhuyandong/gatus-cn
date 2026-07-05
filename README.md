# Gatus 中文版

这是一个开箱即用的 Gatus 中文组合项目：保留 [TwiN/gatus](https://github.com/TwiN/gatus) 的状态页与监控能力，并集成中文配置后台，用表单管理监控规则、通知告警、备份回滚和运维操作。

## 项目内容

- `gatus`：Gatus 状态页和监控服务，使用官方稳定版镜像运行
- `config-editor/`：Gatus 中文配置后台，支持监控规则、通知、备份和容器运维
- `docker-compose.gatus-cn.yml`：一键启动 Gatus 和中文配置后台
- `config.yaml`：本地示例监控配置
- `README_UPSTREAM.md`：上游 Gatus 原始 README，便于查阅完整官方文档

## 快速启动

```bash
docker compose -f docker-compose.gatus-cn.yml up -d --build
```

启动后访问：

- Gatus 状态页：http://127.0.0.1:8081
- 中文配置后台：http://127.0.0.1:8082

默认后台账号：

```text
username: admin
password: gatus-admin-2026
```

生产环境请务必通过环境变量修改 `ADMIN_PASSWORD` 和 `SESSION_SECRET`。

## 常用命令

查看运行状态：

```bash
docker compose -f docker-compose.gatus-cn.yml ps
```

查看日志：

```bash
docker compose -f docker-compose.gatus-cn.yml logs -f
```

重启服务：

```bash
docker compose -f docker-compose.gatus-cn.yml restart
```

停止服务：

```bash
docker compose -f docker-compose.gatus-cn.yml down
```

## 配置说明

默认监控配置文件位于仓库根目录：

```text
./config.yaml
```

中文配置后台会直接读写该文件。保存配置前会自动创建备份，默认备份目录为：

```text
./backups
```

后台已做中文化，并对“编辑监控规则”弹窗做了重新设计：基础信息、请求头、健康判断条件、告警和高级选项集中在一个页面中，健康判断条件使用结构化表单配置，更接近 Gatus 官方 Demo 的交互方式。

## 安全提醒

配置后台为了支持查看日志和重启 Gatus 容器，会挂载 Docker socket：

```text
/var/run/docker.sock
```

这等价于给后台较高的 Docker 管理权限。请仅在本机或可信内网使用；如果要部署到公网，必须配置强密码、HTTPS、访问控制，并建议放在反向代理或内网 VPN 后面。

## 与上游项目的关系

本仓库是组合版项目，主要用于中文化和便捷部署：

- Gatus 上游项目：[TwiN/gatus](https://github.com/TwiN/gatus)
- 配置后台来源：[dwiprawira/gatus-config-editor](https://github.com/dwiprawira/gatus-config-editor)

上游 Gatus 的原始 README 已保留在 `README_UPSTREAM.md`。

## 许可证

本项目组合了多个开源项目，相关代码许可证以各自上游项目为准。
