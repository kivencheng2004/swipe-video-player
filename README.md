# Swipe Player

一个轻量级的抖音风格本地视频播放器，支持滑动切换视频。

## 功能特性

- 选择文件夹或文件导入视频
- 鼠标滚轮/拖拽上下滑动切换视频
- 键盘快捷键控制
- 进度条拖动跳转
- 视频自动播放下一个
- 支持 mp4/webm/mkv/avi/mov 格式

## 快捷键

| 按键 | 功能 |
|------|------|
| ↑ | 上一个视频 |
| ↓ | 下一个视频 |
| 空格 | 暂停/播放 |
| ← | 后退5秒 |
| → | 前进5秒 |

## 使用方法

### 开发模式

```bash
npm install
npm start
```

### 打包发布

```bash
npm run build
```

打包后的可执行文件在 `dist/win-unpacked/` 目录。

## 技术栈

- Electron
- HTML/CSS/JavaScript

## 系统要求

- Windows 10 及以上
- Node.js 18+（仅开发需要）

## License

MIT
