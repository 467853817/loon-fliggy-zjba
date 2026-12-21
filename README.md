# 飞猪浙BA 三端远程规则

仓库：https://github.com/467853817/loon-fliggy-zjba

这里放的是 Loon、Surge、ProxyPin 三端可用的远程配置。Loon 和 Surge 的 JS 都从 URL 下载，不需要把 JS 导入本地；ProxyPin 走脚本 JSON 或远程 JS 脚本。

先说明为什么之前导入失败：

- Loon 没有本地 JS 导入入口，插件（`.plugin`）按 URL 安装，插件里的 `script-path` 再从 URL 拉 JS。
- Surge 没有单独的“补丁导入”入口，模块（`.sgmodule`）按 URL 安装。
- ProxyPin 使用的是脚本页 JSON 导入，和 Loon/Surge 的插件、模块不是同一种文件。

## 文件说明

| 文件 | 用途 |
| --- | --- |
| `fliggy_zjba_http.js` | Surge / Loon 共用的响应改写脚本 |
| `fliggy_zjba_proxypin.js` | ProxyPin 响应改写脚本，含 `onRequest` 和 `onResponse` |
| `fliggy_zjba_fastly.plugin` | Loon 插件，JS 从 jsDelivr Fastly 拉取 |
| `fliggy_zjba_gcore.plugin` | Loon 插件，JS 从 jsDelivr Gcore 拉取 |
| `fliggy_zjba.plugin` | Loon 插件，JS 从 jsDelivr CDN 拉取 |
| `fliggy_zjba_github.plugin` | Loon 插件，JS 从 GitHub raw 拉取 |
| `fliggy_zjba.sgmodule` | Surge 模块，JS 从 jsDelivr Fastly 拉取 |
| `fliggy_zjba_gcore.sgmodule` | Surge 模块，JS 从 jsDelivr Gcore 拉取 |
| `fliggy_zjba_github.sgmodule` | Surge 模块，JS 从 GitHub raw 拉取 |
| `ProxyPin_飞猪浙BA_稳定补丁.json` | ProxyPin 本地导入，JS 已内嵌 |
| `ProxyPin_飞猪浙BA_稳定补丁_remote.json` | ProxyPin 远程 JS 导入，指向仓库里的 `fliggy_zjba_proxypin.js` |

## Loon

入口：配置 → 插件 → 右上角 + → 从 URL 安装。下面任选一条，只装一个。

### 1. Fastly（推荐先试）

插件地址：

https://fastly.jsdelivr.net/gh/467853817/loon-fliggy-zjba@main/fliggy_zjba_fastly.plugin

一键安装：

https://www.nsloon.com/openloon/import?plugin=https%3A%2F%2Ffastly.jsdelivr.net%2Fgh%2F467853817%2Floon-fliggy-zjba%40main%2Ffliggy_zjba_fastly.plugin

### 2. Gcore

插件地址：

https://gcore.jsdelivr.net/gh/467853817/loon-fliggy-zjba@main/fliggy_zjba_gcore.plugin

一键安装：

https://www.nsloon.com/openloon/import?plugin=https%3A%2F%2Fgcore.jsdelivr.net%2Fgh%2F467853817%2Floon-fliggy-zjba%40main%2Ffliggy_zjba_gcore.plugin

### 3. GitHub raw

插件地址：

https://raw.githubusercontent.com/467853817/loon-fliggy-zjba/main/fliggy_zjba_github.plugin

一键安装：

https://www.nsloon.com/openloon/import?plugin=https%3A%2F%2Fraw.githubusercontent.com%2F467853817%2Floon-fliggy-zjba%2Fmain%2Ffliggy_zjba_github.plugin

### 4. 原 jsDelivr CDN

插件地址：

https://cdn.jsdelivr.net/gh/467853817/loon-fliggy-zjba@main/fliggy_zjba.plugin

一键安装：

https://www.nsloon.com/openloon/import?plugin=https%3A%2F%2Fcdn.jsdelivr.net%2Fgh%2F467853817%2Floon-fliggy-zjba%40main%2Ffliggy_zjba.plugin

## Surge

需要先确认仓库根目录里存在 `fliggy_zjba.sgmodule`、`fliggy_zjba_gcore.sgmodule` 或 `fliggy_zjba_github.sgmodule`。

入口：模块 → 安装新模块 → 粘贴 URL；或者在 Safari 打开下面的一键链接。

Fastly 模块：

https://fastly.jsdelivr.net/gh/467853817/loon-fliggy-zjba@main/fliggy_zjba.sgmodule

一键安装：

surge:///install-module?url=https%3A%2F%2Ffastly.jsdelivr.net%2Fgh%2F467853817%2Floon-fliggy-zjba%40main%2Ffliggy_zjba.sgmodule

Gcore 模块：

https://gcore.jsdelivr.net/gh/467853817/loon-fliggy-zjba@main/fliggy_zjba_gcore.sgmodule

一键安装：

surge:///install-module?url=https%3A%2F%2Fgcore.jsdelivr.net%2Fgh%2F467853817%2Floon-fliggy-zjba%40main%2Ffliggy_zjba_gcore.sgmodule

GitHub raw 模块：

https://raw.githubusercontent.com/467853817/loon-fliggy-zjba/main/fliggy_zjba_github.sgmodule

一键安装：

surge:///install-module?url=https%3A%2F%2Fraw.githubusercontent.com%2F467853817%2Floon-fliggy-zjba%2Fmain%2Ffliggy_zjba_github.sgmodule

## ProxyPin

### 方式一：导入 JSON

打开 ProxyPin → 脚本 → 导入，选择 `ProxyPin_飞猪浙BA_稳定补丁.json`。这个文件已经把 JS 内嵌在 `script` 字段里。

如果 ProxyPin 版本支持远程脚本，也可以导入 `ProxyPin_飞猪浙BA_稳定补丁_remote.json`，它指向：

https://fastly.jsdelivr.net/gh/467853817/loon-fliggy-zjba@main/fliggy_zjba_proxypin.js

### 方式二：手动新增远程脚本

如果脚本页没有导入按钮：

1. 点“添加脚本”。
2. 名称填“飞猪浙BA稳定补丁”。
3. URL 填下面这一条正则。
4. 脚本来源选远程 URL，填：
   `https://fastly.jsdelivr.net/gh/467853817/loon-fliggy-zjba@main/fliggy_zjba_proxypin.js`
5. 如果远程模式不可用，直接把 `fliggy_zjba_proxypin.js` 粘贴进本地脚本编辑器。

URL 正则：

```text
^https://acs\.m\.taobao\.com(?::443)?/gw/(?:mtop\.fliggy\.traveldetail\.taobao\.dynamic\.banner|fliggy\.combined\.ip\.detail|mtop\.fliggy\.traveldetail\.ultron\.detail\.firstscreen\.get|mtop\.fliggy\.traveldetail\.vacation\.sku\.get|fliggy\.concert\.detail\.sku\.layer|fliggy\.concert\.ip\.button)/1\.0$
```

ProxyPin 只会运行一条命中规则；不需要再给这个脚本建六条规则。

## 安装后

1. Loon/Surge：确认插件或模块已启用。
2. Loon/Surge：打开 MITM 总开关，hostname 里要有 `acs.m.taobao.com`。
3. 安装并信任对应工具的 HTTPS 根证书。
4. ProxyPin：开启脚本总开关、抓包、HTTPS 解密，并确认代理过滤没有排除 `acs.m.taobao.com`。
5. 打开飞猪目标页，在抓包记录里确认响应是明文 JSON。
6. 响应里应出现 `buyButtonSupport: true`、`立即购票` 或 `立即购买`。

同一台设备上只启用 Loon、Surge、ProxyPin 其中一个，避免代理冲突。

这些规则只改本机收到的响应，不改服务端库存、开售时间、购买资格和下单接口。
