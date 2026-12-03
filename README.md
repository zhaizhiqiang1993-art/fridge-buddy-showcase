# 冰箱搭子 · 展示型交互原型

此版本用于作品集展示，使用预设示例内容与临时界面状态；不接入真实业务数据、账号、相机、麦克风、识别服务或系统通知。刷新页面即可恢复演示内容。

![四屏展示](docs/overview-open.png)

## 查看

[GitHub Pages 在线预览](https://zhaizhiqiang1993-art.github.io/fridge-buddy-showcase/)（公开展示，无需登录即可访问）

[备用展示地址](https://fridge-buddy-dida-20261203.suedeflag17.chatgpt.site)

推送 `dist/` 中的更新到 `main` 分支后，GitHub Actions 会自动发布到 GitHub Pages；也可在 Actions 中手动运行 `Publish GitHub Pages`。

`dist/index.html` 可直接在浏览器打开。也可在此目录运行：

```sh
python3 -m http.server 4173 --directory dist
```

浏览 `http://localhost:4173`。桌面默认四屏总览，右上角可切换单屏；手机显示单屏。`?view=single&screen=chat` 可直接展示对话入库页。

## 展示内容

- 首页：点击冰箱开关门，进入食材清单；分区筛选位于清单页。
- 入库：文字示例、拍照示例、语音示例、常用食材，数量/位置/日期修改与确认入库演示。
- 清单：全部/临期/过期筛选，右置状态标签，详情编辑。
- 临期提醒：吃完了、撤销、我知道了、返回冰箱。
- 容量提醒：通过「体验冰箱塞满提醒」开关展示。

## 视觉规范

每个手机内容画布为 402 × 875 CSS px；四屏展示导出为 3840 × 2160 px。

顶部品牌和页面标题统一为 20px、650 字重；内容标题 24px，正文及主要按钮 16px，标签和次要按钮 14px，次要说明 12px。时钟与品牌标识独立设置。使用系统中文字体、雾白背景、浅绿强调色和银白冰箱。

## 素材与参考

- 交互及食材示例插图参考用户提供的 [FreshCue 演示](https://fanjingjingsg-byte.github.io/Amyfan522/freshcue/demo/)。
- 冰箱开门/关门图由内置 image_gen 根据用户附件生成，已去除小猫，采用透明背景；见 `asset-prompts.json`。
- 界面由 HTML/CSS/JavaScript 实现，文字可编辑，不是整屏截图覆盖。

## 检查结果

已检查四屏 402 × 875 画布、20px 顶部标题、纯白首页、三横杠菜单、开关冰箱、入库示例、数量编辑、清单筛选、临期提醒及撤销、容量提醒、重置及手机适配。浏览器未发现脚本错误或失败资源请求。

这是展示原型，所有操作均使用内存中的示例内容；不连接真实数据。刷新恢复初始状态。

## 文件结构

- `dist/`：可直接运行的 HTML、CSS、JavaScript 与图片素材。
- `docs/overview-open.png`：3840 × 2160 开门状态作品集展示图。
- `docs/overview-closed.png`：3840 × 2160 关门状态作品集展示图。
- `asset-prompts.json`：冰箱图片的生成说明。
