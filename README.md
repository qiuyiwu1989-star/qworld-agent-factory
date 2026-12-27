# QWorld Agent Factory · 数字工场

**让人看懂 Agent 之间交接了什么。** 在 3D 工位旁听一次委托，核对机器人交回的文件，打开作品，再写下自己的判断。

[下载离线版 HTML](https://github.com/qiuyiwu1989-star/qworld-agent-factory/releases/latest/download/qworld-agent-factory.html) · [观看 13 秒演示](https://github.com/qiuyiwu1989-star/qworld-agent-factory/releases/latest/download/qworld-demo.mp4) · [English](docs/README.en.md)

![Pico 和 Ember 在交接台递交星港导览样稿](docs/replay.gif)

## 先试一张工单

下载后直接用浏览器打开 HTML。无需账号、API 密钥或本地服务。

1. **看交接。** 在「星港导览」点「回放交接」，或点选「发出委托」「认领工单」「交回结果」逐步查看。点气泡核对三条事件摘要。
2. **看作品。** 点交接台上的「打开样稿」，试着把轻松漫游切换成完整路线。检查时间和途经站点有没有一起变化。
3. **留意见。** 写下默认展示哪条路线，下载绑定工单编号和交回时间的草稿。意见只保存在当前页面，刷新前记得下载。
4. **查差异。** 进入「本机成果盘」，点「重新核对工单」。报告会标出由团队收件箱接收、由具体成员回报的示例。

![数字工场的交接记录与成果入口](docs/workshop.png)

## 数据边界

- 三段交接和共享收件箱案例均为虚构示例。动画压缩了时间。认领、在线、提交、验收分别需要不同的证据。
- 本机成果盘可以实际预览选定的文本文件。在支持目录读取的浏览器中，可跟看指定目录顶层的新增、更新和移出。只依据名称、大小和修改时间判断，无法确认作者。
- 仅跟看 MD、TXT、HTML、PDF、CSV、JSON，最多 500 个文件，约每 3 秒检查一次。仅点开时读取文本前 64 KB，HTML 按纯文本显示，PDF 仅列出文件信息。切换页面或关闭窗口会停止跟看。
- 演示在浏览器中运行，没有后端、账号、遥测、自动派单或审批写回。请勿将私人日志、真实工单、客户材料或凭据提交到公开仓库。

## 从源码运行

使用 Node.js 22 或更高版本。

```bash
git clone https://github.com/qiuyiwu1989-star/qworld-agent-factory.git
cd qworld-agent-factory
npm ci
npm run check
```

打开生成的 `dist/index.html`。要验证 3D、交互样稿、意见导出、目录变更和窄屏布局，可以再运行以下命令。

```bash
npx playwright-core install chromium
npm run test:browser
```

也可将 `CHROME` 环境变量指向本机 Chromium 可执行文件。浏览器测试以模拟目录事件检查界面，无需授权个人目录。

## 从哪里开始改

| 文件 | 用途 |
| --- | --- |
| [examples/team.js](examples/team.js) | 三个角色、工单事件与共享收件箱示例 |
| [examples/index.html](examples/index.html) | 随包提供的星港交互样稿 |
| [src/scene.js](src/scene.js) | 3D 工位、行走、递交和视角 |
| [src/view.js](src/view.js) | 交接回放、工作气泡、成果盘与本地意见 |
| [src/check.js](src/check.js) | 工单核对与目录变化检测 |
| [scripts/build.mjs](scripts/build.mjs) | 打包可离线打开的单文件应用 |

下一步计划接入只读事件源，为每次运行、交付版本与人工决定分别保留可追溯记录。欢迎通过 [Issues](https://github.com/qiuyiwu1989-star/qworld-agent-factory/issues) 提出使用场景或报告问题。

本仓库公开展示源码。项目自身暂未指定开源许可证。Three.js 的许可见 [第三方许可](licenses/three.txt)。
