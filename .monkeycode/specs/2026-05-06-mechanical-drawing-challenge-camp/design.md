# 机械制图闯关营平台规格设计

Feature Name: mechanical-drawing-challenge-camp
Updated: 2026-05-06

## Description

本文档描述“机械制图闯关营”整个平台的目标架构、核心模块、接口边界、数据模型和关键约束。设计目标是将完整 PRD、小匠智能体说明和学生画像技术文档统一收敛为一套面向实现的技术规格。

系统由三部分组成：
- 学生端 Web：移动优先，覆盖预习、闯关、作业、画像与互评闭环。
- 教师端 Web：桌面优先，覆盖课堂管理、批阅复核、心理干预与资源配置。
- 小匠智能体：部署在扣子平台，作为唯一 AI 能力提供方，负责批阅、对话、画像、评语和洞察生成。

## Architecture

```mermaid
flowchart TD
    A["Student Web"] --> B["Next.js Website Layer"]
    C["Teacher Web"] --> B
    B --> D["Bot API /v1/chat"]
    B --> E["Bot API /v1/chat/retrieve"]
    D --> F["Xiaojiang Agent v18.0"]
    E --> F
    B --> G["TiDB Write APIs"]
    F --> H["TiDB Data Service /query_student_info"]
    B --> I["OSS File Storage"]
    B --> J["Frontend JSON Fallback"]
```

### 分层说明

1. 用户层
学生和教师分别通过不同信息架构访问同一网站系统。学生端以手机竖屏为主，教师端以桌面宽屏为主。

2. 网站层
网站层使用 Next.js 统一承载页面渲染、API 路由、文件上传、数据持久化、端侧图像增强、权限控制与 UI 状态管理。网站层不实现生成式 AI 推理。

3. 智能体层
小匠智能体运行在扣子平台，通过网站调用提供图纸批阅、对话、洞察、评语和画像生成等能力。智能体只读业务数据，不承担业务数据写入。

4. 数据层
TiDB 负责核心业务数据，OSS 负责图像和模型文件存储，前端 JSON 负责离线兜底配置。

## Components and Interfaces

### 1. 学生端组件域

- `HomeModule`
  - 作品轮播、标签筛选、互评活动入口、通知聚合。
- `PreviewModule`
  - 视频学习、预习题、心理自查、AI 导学入口。
- `ChallengeModule`
  - 7 关地图、单关流程、图纸上传、端侧增强、AI 批阅、复盘动画。
- `HomeworkModule`
  - 作业列表、批阅详情、错题与补救练习。
- `ProfileModule`
  - 画像图谱、勋章墙、成长曲线、错题本、我的小组、互评记录。
- `FloatingAgentWidget`
  - 悬浮球、消息红点、文字/语音/图片输入、跨场景对话历史。

### 2. 教师端组件域

- `DashboardModule`
  - 实时进度、情绪图、数字孪生沙盘、预警轮播、演示模式切换。
- `ObservationModule`
  - 三看三记符号记录、AI 预填、快捷键、情境自查触发。
- `ReviewModule`
  - 课堂练习/作业分流、XAI 展示、快速修正、教师确认、展示区推送。
- `MentalModule`
  - 四级干预、洞察报告、成长纵向对比。
- `AdminModules`
  - 班级管理、课程配置、模型库、预习管理、课前反馈、课堂总结、展示与互评管理。

### 3. 网站 API 边界

网站内部 API 应至少覆盖以下能力域：

- 学生学习域
  - 预习、闯关、作业、错题、补救练习、勋章。
- 批阅域
  - 图纸上传、批阅请求、批阅查询、复核确认、展示区推送。
- 心理监测域
  - 预习自查、情境自查、间隙自查、聊天情绪记录、干预记录。
- 画像域
  - `POST /api/teacher/portrait/generate`
  - `GET /api/teacher/portrait/query`（教师端单个学生画像查询）
  - `POST /api/teacher/portrait/generate_batch`
  - `GET /api/teacher/portrait/class_overview`
  - `GET /api/portrait/me`（学生端本人画像查询）
- 互评域
  - 活动管理、维度管理、参赛作品提交、匿名评分、结果统计。

### 4. 智能体集成边界

- 网站到小匠智能体
  - `POST /v1/chat`
  - `GET /v1/chat/retrieve`
- 智能体到数据服务
  - `POST /query_student_info`
  - 通过 `query_type` 区分 `full`、`portrait`、`attempts`、`session`、`mental`、`level_config`、`class_overview` 共 7 种场景。

### 5. 角色与权限边界

- 学生：个人学习、上传图纸、参与互评、查看个人画像与成长数据。
- 组长：继承学生权限并拥有推荐作品、选择参赛作品、查看组内进度的额外权限。
- 教师：仅可访问本人班级的数据与管理模块，负责展示审核、复核、预警和干预。
- 学生画像查询接口必须遵守角色隔离：教师接口仅用于教师端按班级范围查询，学生接口使用固定的本人查询路径且仅允许返回当前登录学生本人数据。

## Data Models

### 核心实体

1. `users`
- 关键字段：`id`、`username`、`role`、`class_id`、`group_id`、`is_group_leader`
- 用途：统一承载学生、组长、教师身份。

2. `progress`
- 关键字段：`user_id`、`course_id`、`level_id`、`status`、`score`、`attempt_count`
- 用途：记录闯关状态与通关条件依据。

3. `mental_monitor`
- 关键字段：`check_point`、`confidence_level`、`difficulty_level`、`expectation_level`、`emotion_status`
- 用途：承载五个心理监测点的记录。

4. `review_log`
- 关键字段：`image_url`、`score`、`errors`、`teacher_confirmed`、`teacher_modified`、`degraded`、`work_type`、`is_pushed_to_showcase`
- 用途：承载 AI 批阅、降级状态、教师复核和展示区推送状态。

5. `student_portraits`
- 关键字段：`user_id`、`subject_ability`、`craftsmanship`、`mental_state`、`level_id`
- 用途：存储三维画像主结果。

6. `group_evaluation_activity`、`evaluation_dimensions`、`group_evaluation_works`、`group_evaluation_scores`
- 用途：承载互评活动配置、参赛作品、评分记录和结果统计。

### 画像扩展模型

首期上线范围仅强制要求三维核心字段：
- `subject_ability`
- `craftsmanship`
- `mental_state`

以下内容定义为二期扩展字段或扩展表：
- `learning_progress`
- `skill_tags`
- `growth_tags`
- `recommendations`
- `portrait_update_triggers`

设计上应为这些字段保留兼容扩展位，但首期实施不得以这些二期字段阻塞核心三维画像能力落地。

### 前端 JSON Fallback

前端需内置以下兜底数据：
- 情绪词库
- 安抚话术库
- 补救练习题库
- 勋章理由模板
- 降级预置结果
- 方言术语映射

## Correctness Properties

1. 单一 AI 来源
所有 AI 生成、批阅、分析、画像和评语能力必须由小匠智能体提供，网站层不得实现替代性生成式逻辑。

2. 写入职责单一
所有业务数据写入必须由网站层完成，智能体仅读取业务摘要信息。

3. 关卡解锁一致性
学生后续关卡解锁状态必须由预习完成度和前序关卡达标状态共同决定。

4. 降级透明性
AI 超时或异常时必须以“离线辅助模式”明确展示，禁止伪装成正常 AI 返回。

5. 人机回环一致性
网站业务规则必须统一为三档：置信度不低于 `0.8` 直接生效，置信度处于 `0.5-0.8` 进入待确认复核，置信度低于 `0.5` 进入人工介入优先处理。

6. 互评唯一性
同一评价活动中每个小组只能提交一个参赛作品，每个学生对同一作品只能评价一次。

7. 心理数据最小暴露
心理相关数据只允许在教师权限下以脱敏方式使用，且不得向非授权角色扩散。

## Error Handling

### 1. AI 批阅失败

- 触发条件：超时超过 25 秒、网络错误、智能体返回异常。
- 处理方式：返回预置结果，标记 `degraded = true`，继续保留后续学习操作入口。

### 2. AI 中低置信度

- 触发条件：批阅结果置信度处于 `0.5-0.8` 区间或低于 `0.5`。
- 处理方式：`0.5-0.8` 结果标记为待确认并推送教师复核，低于 `0.5` 的结果标记为人工介入优先处理并置顶；学生端对低于 `0.5` 的结果仅展示待教师确认状态，不展示未确认最终分数。

### 3. 图纸质量不达标

- 触发条件：模糊、倾斜、占比过低、亮度异常。
- 处理方式：即时提示重拍或调整，但不阻断继续提交路径。

### 4. 画像生成失败

- 触发条件：数据摘要不完整、智能体调用失败、落库失败。
- 处理方式：记录触发记录与错误原因，支持后续重试或教师手动触发。

### 4.1 画像接口越权

- 触发条件：学生调用教师画像接口、教师跨班级查询、学生以非本人身份请求画像数据。
- 处理方式：拒绝请求并记录权限审计信息。

### 5. 配置读取失败

- 触发条件：TiDB 配置缺失、接口异常。
- 处理方式：回退到前端 JSON 兜底配置。

### 6. 权限异常

- 触发条件：学生访问教师模块、非组长尝试组长操作、教师访问非本人班级数据。
- 处理方式：拒绝请求并返回权限错误页或无权限提示。

## Test Strategy

### 1. 需求映射测试

- 学生端 5 Tab 路由与模块可达性测试。
- 教师端 11 模块路由与权限测试。
- 7 关解锁与无限重试规则测试。

### 2. AI 集成测试

- Bot API 成功路径、超时路径、降级路径测试。
- 中低置信度结果分流、挂起与教师复核流测试。
- XAI 字段回传和展示结构测试。

### 3. 数据一致性测试

- `review_log` 状态流转测试。
- `student_portraits` 写入与查询测试。
- 互评唯一约束与去极值计算测试。

### 4. 端侧能力测试

- 图纸预检阈值判断测试。
- 关键词安抚命中与未命中分流测试。
- 复盘动画触发条件测试。

### 5. 非功能测试

- 首屏、批阅、增强处理性能指标测试。
- 文件上传安全校验与输入验证测试。
- 移动端与桌面端响应式测试。

## References

[^1]: (`.monkeycode-tmp-files/76affa1a-机械制图闯关营 · 产品需求文档 PRD v7.2（最终版）.md#L14-L72`) - 产品定位、价值与核心约束。
[^2]: (`.monkeycode-tmp-files/76affa1a-机械制图闯关营 · 产品需求文档 PRD v7.2（最终版）.md#L184-L445`) - 学生端模块、7 关流程、端侧增强、安抚、互评、悬浮球。
[^3]: (`.monkeycode-tmp-files/76affa1a-机械制图闯关营 · 产品需求文档 PRD v7.2（最终版）.md#L446-L645`) - 教师端 11 模块与智能体总体说明。
[^4]: (`.monkeycode-tmp-files/76affa1a-机械制图闯关营 · 产品需求文档 PRD v7.2（最终版）.md#L781-L1037`) - 核心表结构、画像流程、混合存储。
[^5]: (`.monkeycode-tmp-files/ea11bd0d-小匠智能体README.md#L27-L176`) - 小匠智能体能力矩阵、人机回环与画像能力。
[^6]: (`.monkeycode-tmp-files/ea11bd0d-小匠智能体README.md#L564-L592`) - README 中独立服务 API 样例。
[^7]: (`.monkeycode-tmp-files/46ab28f9-学生画像系统技术文档.md#L7-L166`) - 学生画像触发时机与教师侧画像接口。
[^8]: (`.monkeycode-tmp-files/46ab28f9-学生画像系统技术文档.md#L217-L400`) - 班级画像概览、画像扩展模型与触发记录表。
