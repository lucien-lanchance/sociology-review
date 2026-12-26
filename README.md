# 国社下 · 社会理论知识图谱

以大纲顺序组织的社会理论复习网站。包含章节精讲、主题脉络、概念词典、理论比较、模拟题与闪卡。复习进度保存在访问网站的同一浏览器内。

「全课程知识图谱」按五条问题主线展开各章的基本观点、分论点与概念，并提供跨章节串讲和直达精讲的链接。

「往年题与预测」收录 2015、2023 年的题意整理、原创参考答案和 2026 年预测练习。预测页可跳回所依据的往年题。

「原著精读」提供戈夫曼《日常生活中的自我呈现》的版本、案例导读与考场答题练习。章节精讲增加具体案例及辨析。本地课程版可查看配套的课件和录音核对笔记。

## 本地运行

需要 Node.js 20.19+ 或 22.12+，推荐 22 LTS。

```powershell
npm ci
npm run dev
```

打开 Vite 在终端显示的地址，默认 `http://localhost:5173/`。

```powershell
npm run check
npm run build
npm run preview
```

## 内容维护

- `content/chapters/` 和 `content/concepts/` 按模块保存章节和概念，跨文件关系使用稳定 ID。
- `content/graph/` 保存主题及关系类型，`content/comparisons/` 保存成对和跨章节专题。题库复用章节、概念和比较的数据，`content/questions/` 保存独立编写的材料题。
- `content/graph/course-map.json` 保存全课程提纲和跨章节串讲，通过现有章节与概念 ID 链接精讲及词典。
- `content/chapter-guides.json` 保存公开精讲及教学案例。`.local/lecture-guides.json` 保存含资料定位的课堂核对笔记，仅进入本地构建。
- 本地课程版在存在 `.local/course.json` 时显示课程导读和核对过的资料定位。原始资料、课堂笔记补充、完整来源清单及进度日志仅存本地。
- 概念优先级由复习资料整理者归纳。所有练习均为模拟题。

## GitHub Pages

在目标仓库的 Settings → Pages 中将 Source 设为 GitHub Actions。`main` 上的推送会触发工作流。也可在 Actions 中手动触发。工作流使用 `/sociology-review/` 作为基础路径，并仅部署 `dist`。哈希路由支持直接访问章节和浏览器刷新。

可用以下命令预检公开版本：

```powershell
npm run build -- --mode pages
npm run preview
```

然后访问终端显示的地址并附加 `/sociology-review/`。公开构建仅包含独立撰写的理论导读与模拟练习，自动排除本地课堂层。
