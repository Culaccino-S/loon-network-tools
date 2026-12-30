# Loon Network Tools

两个可独立启用的 Loon 插件，适配中文 V7 策略组。无需另加脚本，不需要添加 HTTPS 解密域名。

| 插件 | 安装 | 订阅地址 |
| --- | --- | --- |
| 网络看板 V7 | [在 Loon 中安装](https://www.nsloon.com/openloon/import?plugin=https://raw.githubusercontent.com/Culaccino-S/loon-network-tools/main/LoonBoardV7.plugin) | [原始文件](https://raw.githubusercontent.com/Culaccino-S/loon-network-tools/main/LoonBoardV7.plugin) |
| 订阅节点变化 | [在 Loon 中安装](https://www.nsloon.com/openloon/import?plugin=https://raw.githubusercontent.com/Culaccino-S/loon-network-tools/main/LoonNodeWatch.plugin) | [原始文件](https://raw.githubusercontent.com/Culaccino-S/loon-network-tools/main/LoonNodeWatch.plugin) |

也可以复制原始文件的链接，在 Loon 的「配置 → 插件」中按 URL 添加。保持脚本总开关开启。安装远程版前，请停用同功能的本地版本。

## 网络看板

保持 Loon 已连接，在 iPhone 的 Safari 输入 [http://loonboard.test/](http://loonboard.test/)，保留 HTTP。备用入口为 [http://192.0.2.77/](http://192.0.2.77/)，不需要 DNS。建议固定使用一个入口，两个地址的浏览器本地设置各自独立。插件用 Host 映射和单个 /32 包含路由处理该地址，需支持 include-tun 的 Loon 版本（Build 1007 或以上）。仅在本机启用插件时可用。

- 概览显示策略选择和候选数量。依赖「默认代理」「全局自动优选」「手动选择」「AI服务」等组名，缺失时可能显示预设值或空值。订阅余量和到期日支持手工录入，不会自动刷新订阅。
- 节点页可以手动测试常用策略组。检测耗时和 Loon 原生 URL Test 的结果可能不同。
- 点击出口查询或节点测速会访问 Cloudflare。AI 检测访问 ChatGPT、Gemini、Claude 的公开首页，HTTP 状态不代表账号可用。所有外部检测均由用户触发。
- 页内提醒只在打开看板时显示。历史测速、分流记录、办公检测为可选设备数据，没有本机数据时隐藏。办公检测仅向已在本机预设的目标发送直连 HTTP HEAD，不接收网页传入的地址。

## 订阅节点变化

每小时第 17 分钟读取「手动选择」的合并名单。首次建立基线，之后在节点新增或移除时发出 Loon 本机通知。更名按一增一减计，列表排序不影响结果。忽略空列表，数量下降超过 30% 时等待下一次读数确认。此功能只比较节点名称，不判断同名节点的服务器是否变化，不主动请求订阅。请允许 Loon 发送通知。

## 本机数据与维护

脚本在设备上运行，不向仓库回传节点记录。看板设置存放在浏览器本地，节点基线与可选快照存放在 Loon 的持久化存储中。不要在本机快照或仓库中保存密钥。通知可能显示节点名称。

编辑 `handler.js` 或 `page.html` 后，使用 Node.js 运行 `node package.cjs` 生成 `LoonBoardV7.js`。节点变化脚本可直接编辑。插件订阅引用 main 分支，更新前可在此检查变更。
