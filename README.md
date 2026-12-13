# Cockpit Tools Community 1.3.16 · Windows x64

这是基于 [jlcodes99/cockpit-tools v1.3.16](https://github.com/jlcodes99/cockpit-tools/tree/v1.3.16) 的非官方定制版。仓库只保存补丁、测试、构建流程和仪表盘横幅配置。横幅初始关闭，公告、通知和赞助模块仍使用上游服务。

## 修改仪表盘横幅

1. 仓库维护者打开 [编辑 promo.json](https://github.com/hao858712-dot/cockpit-tools-promo/edit/main/promo.json)，填写文案和可选的 HTTPS 链接，把 `enabled` 改成 `true`。
2. 点击 **Commit changes**，提交到 `main`。只改这一份文件不会重新构建安装包。可打开 [在线配置](https://raw.githubusercontent.com/hao858712-dot/cockpit-tools-promo/main/promo.json) 查看实际返回值。
3. 定制版启动时读取配置，运行中每 10 分钟刷新。GitHub 可能有缓存。要撤下横幅，将 `enabled` 改回 `false` 并提交。客户端的本地显示开关仍然有效。

以下为示例，替换地址和内容后再使用。

```json
{
  "enabled": true,
  "badge": "推广",
  "text": "了解社区项目的最新进展",
  "ctaLabel": "查看详情",
  "ctaUrl": "https://example.org/"
}
```

标签、正文、按钮文字的上限分别为 8、120、12 个 UTF-16 代码单元。链接留空时只显示文字。配置关闭、文字为空、链接无效、网络请求失败或超过 10 秒时隐藏横幅。推广只在仪表盘显示，原顶部推广不会回填。

**此配置和历史记录对外公开。** 不要写入密钥、账号信息、私人地址或带登录凭证的链接。客户端直接读取此仓库的公开 JSON，不附带应用内账户数据。旧安装包依赖该地址，请保留仓库和分支名。

## 构建和安装

在 [Build Windows](https://github.com/hao858712-dot/cockpit-tools-promo/actions/workflows/windows.yml) 中打开成功的运行记录，从 **Artifacts** 下载 `Cockpit-Tools-Community-Windows-x64`，解压后可得到未签名的 NSIS 安装程序。构建产物保留 30 天，可用 **Run workflow** 重新构建。

工作流从上游固定提交 [e1ef55c](https://github.com/jlcodes99/cockpit-tools/commit/e1ef55ce9f158dd1ee9fd682cf8d9aa1b79601e8) 获取源码，应用 [community.patch](community.patch)，运行 [横幅测试](promo.test.mjs) 和 Tauri 构建。补丁更换了 Windows 产品名称和应用标识，去掉原版安装器的旧快捷方式清理操作，保留手动更新检查，关闭静默安装官方更新。安装官方更新会切回官方版本。

定制版沿用上游的本地账号数据目录和协议处理方式。安装前请备份数据，避免与官方版同时运行。如需隔离测试，请使用独立的 Windows 用户或虚拟机。

## 署名与许可

原项目由 [jlcodes99 及贡献者](https://github.com/jlcodes99/cockpit-tools) 开发。本仓库的定制修改及衍生发行版沿用 [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/deed.zh-hans)，保留原作者署名，按相同方式共享。第三方依赖沿用各自许可。[上游许可说明](https://github.com/jlcodes99/cockpit-tools/blob/v1.3.16/README.md#许可证) 要求商业使用事先取得作者单独书面授权。
