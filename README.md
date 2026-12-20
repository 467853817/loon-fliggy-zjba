# 飞猪浙BA Loon 远程插件

不要把 js 丢进本地目录。用下面的链接让 Loon 自己下载。

## 安装（优先）

Safari 打开：

https://www.nsloon.com/openloon/import?plugin=https%3A%2F%2Fcdn.jsdelivr.net%2Fgh%2F467853817%2Floon-fliggy-zjba%40main%2Ffliggy_zjba.plugin

或在 Loon：配置 → 插件 → 右上角 + → 从 URL 安装，粘贴：

https://cdn.jsdelivr.net/gh/467853817/loon-fliggy-zjba@main/fliggy_zjba.plugin

## 备用（jsDelivr 打不开时）

插件地址：

https://raw.githubusercontent.com/467853817/loon-fliggy-zjba/main/fliggy_zjba_github.plugin

一键：

https://www.nsloon.com/openloon/import?plugin=https%3A%2F%2Fraw.githubusercontent.com%2F467853817%2Floon-fliggy-zjba%2Fmain%2Ffliggy_zjba_github.plugin

两条不要同时开。

## 装完必做

1. 插件列表里确认「飞猪浙BA稳定补丁」已启用。
2. 配置 → MitM → 打开总开关，hostname 里要有 `acs.m.taobao.com`。
3. 安装并信任 Loon 的 HTTPS 证书（设置 → 通用 → 关于本机 → 证书信任设置）。
4. 打开飞猪目标页，在 Loon 请求记录里要能看到明文 JSON，而不是只有 CONNECT。
5. 响应里应出现 `buyButtonSupport: true`、`立即购票` 或 `立即购买`。

只改手机上看到的响应，不改服务端库存、开售时间和下单接口。
