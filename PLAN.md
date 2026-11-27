# 做菜助手：完整规划与分工

IN4MATX 133 · A5 · Kazuha Mo & Wanke Hou · **截止 12 月 7 日（周一）23:59**

Ionic + Angular 手机 app。用户输入冰箱里有的食材，app 找出能做的菜；做菜时进入"一步一屏"的做菜模式，屏幕常亮，计时结束时会震动、响铃、弹通知。演示设备是 Kazuha 的 iPhone 真机，不做相机功能。

## 1. 已定的决定

| 项目 | 决定 |
| --- | --- |
| 框架 | Ionic + Angular（standalone 组件）+ Capacitor |
| 平台 | iOS；开发用 `ionic serve` 和模拟器，demo 用真 iPhone 录 |
| API | TheMealDB，免费测试 key `1` |
| 存储 | IndexedDB（用 Dexie）存冰箱、收藏、改良版和菜谱缓存；Preferences 存设置项 |
| 设备功能 | Keep Awake、Haptics、Local Notifications |
| 不做 | Camera、登录、云同步、付费 API 功能 |

## 2. 对照评分标准

每一项都对应一个看得见的功能，写 README 的时候直接照着这张表填。

| 评分项 | 分值 | 我们用什么拿分 |
| --- | --- | --- |
| Styling | 1 | 自定义标题字体 + 罗勒绿/番茄红配色 + 大圆角、大点击区域的按钮和卡片，在 `theme/variables.scss` 全局覆盖 Ionic 的默认样式 |
| Re-used Component | 1 | `RecipeCard` 在冰箱结果、发现、我的三个页面复用；`IngredientChip` 在冰箱、详情、编辑页复用 |
| Multiple pages | 1 | 3 个 tab + 详情 / 做菜模式 / 编辑 / 设置，共 7 个页面 |
| Interactivity | 2 | 增删冰箱食材、按食材找菜、按菜名搜、按分类浏览、收藏、编辑改良版、做菜计时 |
| Advanced feature | 3 | 三项都做，每项都够"高难度"：① 按每样食材分别带参数调 API，前端求交集后再调 `lookup` 拉详情；② IndexedDB 存 JSON 结构的菜谱；③ 设备功能在真机上演示 |
| Design / accessibility | 1+1 | 两条都写：UX（手上有油时也好用：大按钮、一步一屏、滑动切换，参照 HIG）和无障碍（VoiceOver 播报、多种方式同时提醒、大字模式） |
| Overall compelling | 1+1 | "只差一样食材"的排序、离线缓存（做过的菜断网也能看）、后台计时通知、VoiceOver 真机测试过 |

## 3. 页面与路由

| 页面 | 路由 | 内容 | 负责 |
| --- | --- | --- | --- |
| 冰箱（tab 1） | `/tabs/fridge` | 输入食材时自动补全（只能从 `list.php?i=list` 返回的列表里选），用 chip 显示已有食材；"找菜"按钮出结果，分"全部匹配"和"只差一样"两组 | Wanke |
| 发现（tab 2） | `/tabs/discover` | 按菜名搜索（`search.php?s=`），按分类浏览（`categories.php` → `filter.php?c=`） | Wanke |
| 我的（tab 3） | `/tabs/mine` | 分段切换"收藏"和"我的改良版"，可以删除，点开进详情 | Wanke |
| 菜谱详情 | `/recipe/:id` | 图、食材（标出冰箱里"有"和"缺"）、步骤预览、收藏、"做改良版"、大号"开始做菜"按钮 | Wanke |
| 改良版编辑 | `/mine/edit/:id` | 以原菜谱为底稿，改食材和步骤，加备注和 1–5 星评分，存进 IndexedDB | Wanke |
| 做菜模式 | `/cook/:id` | 一步一屏，左右滑或点大按钮切换；步骤里写了时长的，显示"开始计时"按钮；进入时开启 Keep Awake，离开时关闭 | Kazuha |
| 设置 | `/settings` | 大字模式、高对比度、声音开关、震动开关（存在 Preferences）；从页头齿轮图标进入 | Kazuha |

### 可复用组件

- `AppHeaderComponent`：每页共用的标题栏和设置入口（Kazuha）
- `RecipeCardComponent`：输入是 `RecipeSummary`，可选显示"匹配 3/4"徽标（Wanke）
- `IngredientChipComponent`：分有、缺、可删除三种状态（Wanke）
- `StepTimerComponent`：倒计时圆环 + 开始/暂停/重置（Kazuha）
- `EmptyStateComponent`：空冰箱、没结果、还没收藏时显示（Wanke）

## 4. 第一天要先定好的接口

两个人能并行开发的前提是数据结构和 service 的方法签名先定下来。Kazuha 搭项目时把这些文件建好（只写签名，返回假数据），两个人各自填实现。

```ts
// src/app/models/recipe.ts
export interface Ingredient { name: string; measure: string; }

export interface Recipe {
  id: string;              // TheMealDB idMeal；改良版用 'my-' + uuid
  title: string;
  thumb: string;
  category?: string;
  area?: string;
  ingredients: Ingredient[];  // 由 strIngredient1..20 / strMeasure1..20 整理而来
  steps: string[];            // 由 strInstructions 拆分而来
  source: 'api' | 'mine';
}

export interface MyRecipe extends Recipe {
  baseId: string;          // 原菜谱 id
  notes: string;
  rating: 1 | 2 | 3 | 4 | 5;
  updatedAt: number;
}

export interface RecipeSummary {
  id: string; title: string; thumb: string;
  matched?: number;        // 冰箱里命中了几样
  total?: number;          // 冰箱里一共几样
}
```

```ts
// MealApiService        (Wanke)
listIngredients(): Promise<string[]>
searchByName(q: string): Promise<RecipeSummary[]>
listCategories(): Promise<string[]>
filterByCategory(c: string): Promise<RecipeSummary[]>
findByFridge(names: string[]): Promise<RecipeSummary[]>   // 按 matched 降序
lookup(id: string): Promise<Recipe>                      // 先查缓存

// StorageService (Dexie)  (Wanke)
fridge:    list() / add(name) / remove(name)
favorites: list() / toggle(recipe) / has(id)
myRecipes: list() / get(id) / save(r) / remove(id)
cache:     get(id) / put(recipe)

// SettingsService (Preferences)   (Kazuha)
get(): Promise<Settings>;  set(patch: Partial<Settings>)
// Settings = { largeText, highContrast, sound, haptics }

// CookFeedbackService             (Kazuha)
keepAwake(on: boolean)
scheduleTimerEnd(stepIndex: number, endsAt: Date)   // 本地通知
cancelTimerEnd(stepIndex: number)
timerDone()                                         // 震动 + 声音 + 视觉提示
```

## 5. 实现要点

### 冰箱找菜（核心算法）

1. 对冰箱里每样食材并行调用 `filter.php?i=<name>`（`Promise.all`），食材名里的空格换成下划线。
2. 用 `Map<idMeal, count>` 统计每道菜命中了几样。`count === n` 的放进"全部匹配"，`count === n-1` 的放进"只差一样"，按命中数降序排列。
3. 只有用户点进某道菜时才调 `lookup.php?i=`，结果写进缓存，下次打开直接读缓存，没网也能看。

### 整理 TheMealDB 的数据

- 食材：遍历 `strIngredient1..20`，跳过空字符串和 null，和 `strMeasure` 配成一对。
- 步骤：`strInstructions` 是一整段文字。按 `\r\n` 拆开，去掉空行和单独的 "STEP 1" 这类行；只拆出一段的，再按句号拆。
- 识别时长：用正则 `/(\d+)\s*(?:-\s*\d+\s*)?(min|minute|hour|hr|sec)/i`，匹配到了就给这一步显示计时按钮。

### 做菜模式的设备功能

- 进入页面（`ionViewDidEnter`）开启 Keep Awake，离开（`ionViewWillLeave`）时关闭。
- 开始计时时，同时安排一条到点触发的本地通知，这样 app 在后台或锁屏时也能提醒。如果 app 在前台计时结束，就取消通知，改为震动（`Haptics.notification`）+ 声音 + 全屏闪色。
- 通知权限在第一次开始计时时申请，不要在 app 一打开就弹。

### 无障碍

- 步骤区域加 `aria-live="polite"`，切换步骤时播报"第 3 步，共 8 步：……"。计时结束用 `assertive`。
- 倒计时不能每秒播报一次，只在剩 1 分钟和结束时播报。
- 大字模式通过根元素上的一个 class 切换，整套字号用 CSS 变量控制。

> **注意：** VoiceOver 开启后，单指左右滑会被系统拿去切换焦点，我们的滑动切步骤就失效了。所以"上一步 / 下一步"必须是看得见的大按钮，滑动只是额外的快捷方式。这一点写进 README 第 12 题，能说明我们在真机上实际测试过。

## 6. 分工

按"是否需要真机"来分：凡是要 iPhone 和 Xcode 才能测的都给 Kazuha，Wanke 在浏览器里用 `ionic serve` 就能完成自己的全部部分，两边基本不会互相卡。作业建议结对编程，所以接口约定和联调日两个人一起做。

### Kazuha：做菜模式、设备功能、无障碍

- [ ] 搭建项目、加 Capacitor iOS 平台、在真机上签名运行
- [ ] tabs 和路由骨架、`AppHeader`、接口文件（第 4 节）
- [ ] 全局主题：字体、配色、按钮和卡片的样式
- [ ] 做菜模式页 + `StepTimer`
- [ ] `CookFeedbackService`：Keep Awake / Haptics / 通知 / 声音
- [ ] 设置页 + `SettingsService`（大字、高对比度）
- [ ] VoiceOver 真机测试，修无障碍问题
- [ ] 录 demo，打包 zip 提交
- [ ] README：第 7 题、第 11 题设备部分、第 12 题

### Wanke：数据、API、存储、浏览类页面

- [ ] `MealApiService` + 数据整理（食材、步骤、时长识别）
- [ ] `StorageService`（Dexie 建表和读写方法）
- [ ] 冰箱页 + 交集找菜 + "只差一样"
- [ ] 发现页（按名搜索、分类浏览）
- [ ] 菜谱详情页（有/缺标记、收藏、跳转到做菜模式）
- [ ] 我的页 + 改良版编辑表单
- [ ] `RecipeCard` / `IngredientChip` / `EmptyState`
- [ ] README：第 8–10 题、第 11 题 API 和存储部分

### 一起

- [ ] 接口约定（第 4 节）
- [ ] 联调日
- [ ] README 第 1–6 题
- [ ] 上线前互相 review 对方的 PR
- [ ] Canvas 上的分工评估各自填

## 7. 时间线

| 日期 | 谁 | 做什么 |
| --- | --- | --- |
| **11/25 周三 · 开工** | Kazuha | 建项目，推到 main，建好接口文件 |
| | 一起 | 过一遍第 4 节，确认没问题；在 Canvas 上报组（11/30 截止） |
| 11/26–11/29 | Kazuha | 主题样式、tabs 骨架；真机跑通 Keep Awake、Haptics、通知三个插件（越早验证越好） |
| | Wanke | `MealApiService`、`StorageService`、冰箱页能出结果 |
| 11/30–12/2 | Kazuha | 做菜模式：分步、滑动、计时、提醒；设置页 |
| | Wanke | 详情页、发现页、`RecipeCard` |
| **12/3 周四 · 联调日** | 一起 | 把详情页接到做菜模式，在真机上走一遍完整流程 |
| | Wanke | 我的页、改良版编辑 |
| **12/4 周五 · 功能冻结** | Kazuha | VoiceOver 全流程测试 |
| | 一起 | 只修 bug，不加新功能 |
| 12/5 周六 | 一起 | 打磨细节、写 README |
| 12/6 周日 | Kazuha | 录 demo、打包 zip（不包含 `node_modules`） |
| **12/7 周一 · 提交** | Kazuha | 上传 Canvas；这一天留作缓冲 |

## 8. Git 协作

- 每次开始写代码前先 `git pull`，小步提交，每次提交都能跑。
- 每个功能开一个分支，比如 `feat/fridge-search`、`feat/cook-mode`，开 PR 后由对方 review 再合并进 main。
- `ios/` 文件夹要提交，`node_modules`、`www` 和 `ios/App/Pods` 不提交（检查一下 `.gitignore`）。
- 两个人都会改的文件只有 `app.routes.ts` 和 `variables.scss`，改之前在群里说一声。

## 9. Demo 脚本（约 90 秒，真机录）

| 时间 | 演示内容 | 对应评分项 |
| --- | --- | --- |
| 0:00 | 冰箱里加鸡肉、洋葱、大蒜 → 点"找菜" → 显示"全部匹配"和"只差一样"两组 | API 多次调用、交互 |
| 0:15 | 点进一道菜 → 食材标出有/缺 → 收藏 | 多页面、复用组件 |
| 0:25 | 开始做菜 → 左右滑切步骤 → 开始计时 → 放下手机不碰，屏幕一直亮着 | Keep Awake、UX |
| 0:45 | 切到后台 → 时间到弹通知；回到前台再计一次 → 震动 + 闪色 | 通知、Haptics |
| 1:00 | 打开 VoiceOver → 用按钮切到下一步，听播报 | 无障碍 |
| 1:10 | 做一个改良版并保存 → 彻底关掉 app 再打开 → 收藏和改良版都还在 | IndexedDB 持久化 |
| 1:20 | 设置里打开大字模式 | Styling、无障碍 |

## 10. 风险与提前验证

| 风险 | 应对 |
| --- | --- |
| Keep Awake 是社区插件，可能不兼容当前的 Capacitor 版本 | 11/29 前在真机上验证；不行就改用 Web 的 Wake Lock API |
| 免费 Apple ID 签名 7 天就过期；iPhone 需要打开开发者模式 | 12/5 左右重新签一次，确保录 demo 时还有效 |
| iPhone 静音键会把网页声音静掉 | 所以提醒必须同时有震动和视觉提示，正好写进无障碍部分 |
| 食材名对不上，`filter.php` 查不到结果 | 输入框只允许从 `list.php?i=list` 的列表里选 |
| 有些菜的步骤文字格式很乱 | 挑 3–4 道拆分效果好的菜作为 demo 用例 |
| VoiceOver 和滑动手势冲突 | 见第 5 节，保留大按钮 |

---

相关文件：[A5-Open-Ended-Web-App-Dev-Project.md](A5-Open-Ended-Web-App-Dev-Project.md)（作业要求）和 [README.md](README.md)（提交时要填的模板）。
