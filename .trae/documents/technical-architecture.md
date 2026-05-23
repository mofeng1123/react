## 1. 架构设计

```mermaid
graph TD
    A["Frontend (React + Vite)"] --> B["UI Components (Tailwind CSS)"]
    A --> C["State Management (React Hooks)"]
    B --> D["Data Display Cards"]
    B --> E["Central Visualization"]
    B --> F["Control Buttons"]
```

## 2. 技术说明

* **前端框架**: React\@18 + Vite

* **样式方案**: Tailwind CSS + 自定义 CSS (用于特殊发光、切角效果)

* **图标方案**: Lucide React 配合自定义样式实现科技感图标

* **动画方案**: Framer Motion (用于卡片入场和按钮交互动画)

* **构建工具**: vite-init

## 3. 路由定义

| 路由 | 目的           |
| -- | ------------ |
| /  | 看板主页 (单页面应用) |

## 4. 数据模型 (前端Mock)

前端直接硬编码参数数据进行展示，无需后端接口。
数据结构示例：

```typescript
interface CarStat {
  label: string;
  value: string;
  unit: string;
  icon: string;
}
```

