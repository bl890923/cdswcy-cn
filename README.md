# cdswcy-cn

成都舜王科技有限公司综合业务部官网（帝国 CMS 导出的静态站）。

## 目录结构

- 根目录：PC 站页面（`index.html`、`cpzx/`、`cgal/`、`xwzx/`、`gywm/`、`404.html`）
- `mobile/`：手机站页面，栏目与 PC 一一对应
- `cdn/ys/`：**全站唯一静态资源目录**
  - `css/` 样式（site.css、home.css、ui.css、pc-*.css、common.css）
  - `js/` 脚本（base.js、pagemode.js、JQuery.js 等）
  - `images/` 站点 UI 图、LOGO、团队照、图标
  - `d/file/` 内容图片（产品、案例、新闻、设备）
  - `pic/` 图片素材
  - `mobile/images/` 手机端专用图（二维码等）

## 约定

- 所有资源一律用 `/cdn/ys/...` 绝对路径引用，站内不再保留其他 css/js/图片目录。
- 页面 canonical 统一为 `http://www.cdswcy.cn/...`。
- `favicon.ico` 固定在根目录，供浏览器默认请求。
- 公共样式：手机端 `cdn/ys/css/ui.css`，PC 端 `cdn/ys/css/site.css`。

## 本地预览

```
python -m http.server 8765 --bind 127.0.0.1
```

PC：`http://127.0.0.1:8765/index.html`
手机：`http://127.0.0.1:8765/mobile/index.html`
