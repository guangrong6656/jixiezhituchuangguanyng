# 用户指令记忆

本文件记录了用户的指令、偏好和教导，用于在未来的交互中提供参考。

## 格式

### 用户指令条目
用户指令条目应遵循以下格式：

[用户指令摘要]
- Date: [YYYY-MM-DD]
- Context: [提及的场景或时间]
- Instructions:
  - [用户教导或指示的内容，逐行描述]

### 项目知识条目
Agent 在任务执行过程中发现的条目应遵循以下格式：

[项目知识摘要]
- Date: [YYYY-MM-DD]
- Context: Agent 在执行 [具体任务描述] 时发现
- Category: [代码结构|代码模式|代码生成|构建方法|依赖关系|环境配置]
- Instructions:
  - [具体的知识点，逐行描述]

## 去重策略
- 添加新条目前，检查是否存在相似或相同的指令
- 若发现重复，跳过新条目或与已有条目合并
- 合并时，更新上下文或日期信息
- 这有助于避免冗余条目，保持记忆文件整洁

## 条目

[机械制图闯关营产品架构摘要]
- Date: 2026-05-06
- Context: Agent 在执行 PRD 理解任务时发现
- Category: 代码结构
- Instructions:
  - 项目目标是面向中职机械制图课程的 Next.js Web 应用，区分学生端移动优先 5 Tab 与教师端桌面优先 11 模块。
  - 前端仅负责 UI、交互、数据读写、端侧图像增强和调用小匠智能体接口，不实现生成式 AI 推理。
  - 小匠智能体 v18.0 是唯一 AI 能力提供方，前端需要以集成方式接入而非本地实现替代逻辑。

[机械制图闯关营技术约束摘要]
- Date: 2026-05-06
- Context: Agent 在执行 PRD 理解任务时发现
- Category: 依赖关系
- Instructions:
  - 技术栈以 Next.js 14、React 18、Shadcn/ui、Tailwind CSS、Zustand、TanStack Query、Three.js、Recharts、OpenCV.js 为核心。
  - 数据层面包含 TiDB Serverless、Prisma、阿里云 OSS，且智能体对 TiDB 仅只读，所有写入由网站负责。
  - 前端需内置 JSON fallback 数据，包括情绪词库、安抚话术、补救练习、勋章理由模板、降级结果和方言术语映射。

[机械制图闯关营关键业务规则摘要]
- Date: 2026-05-06
- Context: Agent 在执行 PRD 理解任务时发现
- Category: 代码模式
- Instructions:
  - 学生闯关主流程为预习完成后进入 7 关递进挑战，关 3 后强制触发间隙自查，未通过可无限重试。
  - AI 批阅存在优雅降级和人机回环机制：超时 25 秒返回预置提示，置信度按三档分流为 `>=0.8` 自动生效、`0.5-0.8` 待确认复核、`<0.5` 人工介入优先处理。
  - 心理监测贯穿预习自查、情境自查、间隙自查、三看三记和智能体情感识别五个节点。

[小匠智能体接入约束摘要]
- Date: 2026-05-06
- Context: Agent 在执行完整 PRD 与智能体 README 对齐时发现
- Category: 依赖关系
- Instructions:
  - 网站侧调用小匠智能体主要通过扣子 Bot API `/v1/chat` 和 `/v1/chat/retrieve`，不在前端或网站侧复刻 AI 推理。
  - 智能体侧存在只读 TiDB Data Service 查询接口 `POST /query_student_info`，按 `query_type` 区分 full、portrait、attempts、session、mental、level_config、class_overview 等查询用途。
  - 智能体 README 中的人机回环分档已统一到网站业务语义：`>=0.8` 自动生效、`0.5-0.8` 待确认复核、`<0.5` 人工介入优先处理。

[学生画像系统实现摘要]
- Date: 2026-05-06
- Context: Agent 在执行学生画像系统技术文档阅读时发现
- Category: 代码模式
- Instructions:
  - 学生画像支持预习完成、单关完成并更新成绩、课后作业完成、教师手动触发四类生成时机。
  - 网站侧画像接口包括 `/api/teacher/portrait/generate`、`/api/teacher/portrait/query`、`/api/teacher/portrait/generate_batch` 与班级概览查询接口。
  - 画像结果采用结构化 JSON 三维字段 `subject_ability`、`craftsmanship`、`mental_state`，并持久化到 `student_portraits` 表。
  - 学生端本人画像查询应使用收紧后的本人语义接口，不应暴露可表达查询他人的路径参数形式。

[人机回环分档统一规则]
- Date: 2026-05-06
- Context: 用户在规格审查阶段明确统一回环分档
- Instructions:
  - 人机回环分档统一为三档：`>=0.8` 自动批阅生效，`0.5-0.8` 进入 AI+人工复核，`<0.5` 进入人工介入优先处理。
  - 后续需求、设计和实现不得再使用“低于 60% 才进入回环”的旧规则。

[平台壳子构建验证摘要]
- Date: 2026-05-07
- Context: Agent 在执行平台壳子初始化与构建验证时发现
- Category: 构建方法
- Instructions:
  - 当前前端骨架使用 `npm install` 安装依赖，并以 `npm run build` 和 `npm run lint` 作为基础可用性验证命令。
  - `Next.js 14.2.30` 不识别 `next.config.mjs` 中的 `experimental.allowedHosts`，当前版本应避免加入该字段，待升级框架后再评估预览域名配置方案。

[任务 2 数据层骨架摘要]
- Date: 2026-05-07
- Context: Agent 在执行核心数据模型与 fallback 配置初始化时发现
- Category: 代码结构
- Instructions:
  - 当前项目先以 `src/lib/domain/types.ts` 统一承载用户、进度、心理监测、批阅记录、画像、互评和 fallback 配置的领域类型。
  - 首轮数据层使用 `src/lib/config/fallback-data.ts` 与 `src/lib/data/mock-data.ts` 提供前端 fallback 配置和内存示例数据，避免在数据库层尚未接入前阻塞页面骨架联调。
  - 学生画像页当前通过 `src/lib/services/profile.ts` 调用仓储读取学生本人画像骨架，后续应替换为 `GET /api/portrait/me` 的真实接口实现。

[开发态会话模拟摘要]
- Date: 2026-05-07
- Context: Agent 在为画像接口补最小 API 形态时发现
- Category: 代码模式
- Instructions:
  - 当前 API 路由使用 `x-demo-user-id` 请求头模拟开发态登录用户，默认回退到 `student-demo`，以便在正式鉴权接入前验证角色与本人范围限制。
  - `GET /api/portrait/me` 仅允许学生或组长读取自己的画像；`GET /api/teacher/portrait/class_overview` 仅允许教师读取本人班级范围数据。

[教师画像接口骨架摘要]
- Date: 2026-05-07
- Context: Agent 在继续推进任务 2 的画像接口骨架时发现
- Category: 接口模式
- Instructions:
  - 教师画像域当前已补齐 `query`、`generate`、`generate_batch`、`class_overview` 四个最小接口形态，均通过服务层集中执行班级范围校验。
  - 在数据库与智能体尚未接入前，画像生成暂以默认结构化三维文案写入内存仓储，保持接口契约先稳定，后续再替换为真实摘要收集与智能体调用链。

[任务 2.1 测试基建摘要]
- Date: 2026-05-07
- Context: Agent 在为核心模型和 fallback 回退逻辑补单元测试时发现
- Category: 测试方法
- Instructions:
  - 当前项目使用 Node 22 内置 `node:test` 运行 `.test.ts`，通过 `npm test` 执行，不额外引入 Vitest 或 Jest。
  - 为避免内存仓储测试相互污染，`src/lib/data/repositories.ts` 提供 `resetDataSnapshot()` 作为测试前置重置入口。

[任务 3 学生端聚合服务摘要]
- Date: 2026-05-07
- Context: Agent 在执行学生端五页数据绑定时发现
- Category: 代码结构
- Instructions:
  - 学生端页面数据目前通过 `src/lib/services/student-home.ts`、`student-preview.ts`、`student-homework.ts`、`challenge.ts`、`profile.ts` 聚合，不在页面组件内直接拼装底层仓储数据。
  - `challenge.ts` 当前会输出完整 7 关状态；已存在进度记录的关卡沿用真实状态，其余关卡按前序是否通过推导为 `unlocked` 或 `locked`。

[任务 3.1 闯关规则摘要]
- Date: 2026-05-07
- Context: Agent 在为闯关解锁和重复挑战补规则测试时发现
- Category: 代码模式
- Instructions:
  - 第 1 关解锁状态当前取决于 `users.previewCompletionRate`，当预习完成度小于 `0.8` 时保持 `locked`，达到或超过 `0.8` 时为 `unlocked`。
  - 已存在进度记录的关卡优先展示真实状态，因此失败关卡会保留 `failed` 与原始 `attemptCount`，以支持无限次重复挑战的规则验证。

[任务 4 图纸上传骨架摘要]
- Date: 2026-05-07
- Context: Agent 在执行端侧图纸增强、预检和上传处理骨架时发现
- Category: 代码结构
- Instructions:
  - 图纸上传能力当前拆分为 `drawing-precheck.ts`、`drawing-enhancement.ts`、`drawing-upload.ts` 三层，分别负责质量预检、增强步骤描述和上传记录组装。
  - `POST /api/challenge/upload` 当前只做开发态文件元信息校验、预检和增强结果返回，不接真实二进制上传、OSS 或 OpenCV，后续可以在保持接口契约不变的前提下替换实现。

[任务 4.1 图纸测试约定摘要]
- Date: 2026-05-07
- Context: Agent 在为端侧图纸预检阈值和上传前处理补自动化测试时发现
- Category: 测试方法
- Instructions:
  - 图纸能力测试沿用 Node 内置 `node:test`，测试文件放在 `src/lib/services/*.test.ts`，通过 `tsconfig.test.json` 显式纳入对应服务文件。
  - `drawing-precheck` 当前至少覆盖清晰度、倾斜角、主体占比、亮度四类阈值分支；`drawing-upload` 当前至少覆盖类型限制、8MB 大小限制和上传记录组装结果。

[任务 5 批阅回环骨架摘要]
- Date: 2026-05-07
- Context: Agent 在实现小匠智能体批阅、降级和人机回环骨架时发现
- Category: 代码结构
- Instructions:
  - 批阅主链路拆分为 `agent-review.ts` 和 `review.ts`：前者负责小匠智能体 `POST /v1/chat`、`GET /v1/chat/retrieve` 的 live/mock 双通道与降级映射，后者负责 `review_log` 落库、学生摘要和教师复核队列聚合。
  - 网站侧统一采用三档回环规则：`confidenceLevel >= 0.8` 映射为 `auto/completed`，`0.5-0.8` 映射为 `review/pending_teacher_review`，`< 0.5` 映射为 `manual_priority`，且学生端隐藏未确认分数。
  - 当小匠智能体超时或配置缺失时，批阅结果回退到 `degraded` 预置结果，并通过 `reviewStatus = degraded` 与 `agentSource = fallback` 明确标识离线辅助模式。

[任务 5.1 批阅测试约定摘要]
- Date: 2026-05-07
- Context: Agent 在为批阅降级与低置信度挂起逻辑补测试时发现
- Category: 测试方法
- Instructions:
  - 批阅主链路测试当前放在 `src/lib/services/review.test.ts`，覆盖正常返回、超时降级、中置信度待确认、低置信度人工优先四条主路径。
  - 教师复核队列需要验证低置信度结果在排序上优先于普通待确认结果，避免后续教师端页面偏离 Requirement 11 的高亮优先规则。

[任务 6 情绪支持骨架摘要]
- Date: 2026-05-07
- Context: Agent 在实现学生端情绪安抚、悬浮球和复盘反馈骨架时发现
- Category: 代码结构
- Instructions:
  - 情绪支持主链路拆分为 `emotion-support.ts` 和 `challenge-reflection.ts`：前者负责关键词即时安抚、未命中后的深度情感分析分流与间隙自查结果映射，后者负责第 3 关后间隙自查与复盘微动画触发聚合。
  - 悬浮球当前通过 `AgentSupportDrawer` 提供文字对话入口，并调用 `POST /api/agent/support`；语音、图片和跨场景对话历史暂保留为后续扩展位，不在当前任务强行落地。
  - 复盘微动画触发条件统一为：修正前分数低于 `60`、修正后分数不低于 `60`、且提升超过 `5` 分。

[任务 6.1 情绪测试约定摘要]
- Date: 2026-05-07
- Context: Agent 在为情绪安抚分流和复盘动画条件补测试时发现
- Category: 测试方法
- Instructions:
  - 情绪支持测试当前放在 `src/lib/services/emotion-support.test.ts`，至少覆盖关键词命中、关键词未命中的深度分析分流、间隙自查的焦虑/求助分支，以及复盘动画触发条件。
  - 情绪关键词命中时优先走前端即时安抚，不应再触发深度情感分析调用；只有未命中时才进入 agent 分流。

[任务 7 互评与展示区骨架摘要]
- Date: 2026-05-07
- Context: Agent 在实现组长能力、展示区和组间互评主流程骨架时发现
- Category: 代码结构
- Instructions:
  - 互评主链路当前集中在 `group-evaluation.ts`，统一承载组长作品筛选、展示区推荐、参赛提交、匿名互评和统计摘要，首页与我的页只消费该服务的聚合结果。
  - `evaluationWorks` 当前扩展了 `recommendedToShowcase`、`submittedToEvaluation`、`teacherRecommendedTag`、`score`、`levelId` 等字段，用于同时支持展示区轮播、组长候选作品和互评可见作品筛选。
  - 学生互评视图当前只暴露“非本组且已提交参赛”的作品；组长视图当前按作品得分降序排序组内候选作品。

[任务 7.1 互评测试约定摘要]
- Date: 2026-05-07
- Context: Agent 在为互评唯一性和去极值统计补测试时发现
- Category: 测试方法
- Instructions:
  - 互评测试当前放在 `src/lib/services/group-evaluation.test.ts`，至少覆盖单组单作品限制、单人单次评价限制、非本组作品可见性，以及评价人数不少于 3 时的去极值平均分计算。
  - 当同班 mock 学生数量扩展时，旧测试不应再写死班级人数；涉及批量画像或互评覆盖范围的断言应优先按当前数据快照动态计算。

[任务 9 教师工作台骨架摘要]
- Date: 2026-05-07
- Context: Agent 在实现教师端数据大屏、三看三记和批阅复核骨架时发现
- Category: 代码结构
- Instructions:
  - 教师端工作台主聚合当前集中在 `teacher-workbench.ts`，统一承载数据大屏聚合、观察预填、情境自查触发、批阅复核工作台、教师确认和展示区推送状态更新。
  - `teacher-dashboard.ts` 当前只作为兼容导出层，真实聚合逻辑已经迁移到 `teacher-workbench.ts`，后续扩展教师端能力时优先改后者。
  - 教师批阅复核页当前通过 `reviewStatus === manual_priority || pending_teacher_review` 进行高亮展示，快速修正推荐以 `matchedConfidence >= 0.8` 作为骨架阈值。

[任务 9.1 教师测试约定摘要]
- Date: 2026-05-07
- Context: Agent 在为教师端批阅复核和情境自查流程补测试时发现
- Category: 测试方法
- Instructions:
  - 教师工作台测试当前放在 `src/lib/services/teacher-workbench.test.ts`，至少覆盖待确认高亮优先级、快速修正推荐存在性、展示区推送状态联动和情境自查触发结果。
  - 教师端页面展示层尽量只消费 `teacher-workbench.ts` 的聚合结果，避免在页面内重复拼装复核排序、预警轮播或预填覆盖率逻辑。

[任务 10 心理预警骨架摘要]
- Date: 2026-05-07
- Context: Agent 在实现心理预警、干预记录与纵向成长视图骨架时发现
- Category: 代码结构
- Instructions:
  - 心理预警主聚合当前集中在 `src/lib/services/mental-health.ts`，统一负责预警分级、四级干预记录聚合、重点关注名单、纵向成长摘要和教师班级范围校验。
  - 心理数据展示遵循最小暴露原则，教师端页面只展示按班级过滤后的学生脱敏姓名，不直接输出完整姓名。
  - 教师权限校验不能只信任会话里传入的 `classId`，还需要回查真实教师记录并与目标班级比对，避免跨班访问绕过。

[任务 10.1 心理测试约定摘要]
- Date: 2026-05-07
- Context: Agent 在为心理预警分级和教师权限过滤补测试时发现
- Category: 测试方法
- Instructions:
  - 心理预警测试当前放在 `src/lib/services/mental-health.test.ts`，至少覆盖高风险学生进入重点关注名单、教师班级隔离、干预记录写入和脱敏趋势视图输出。
  - 涉及心理权限的测试应显式校验异常抛出路径，避免出现只比较传入会话字段导致的伪隔离通过。

[任务 11 教师资源后台骨架摘要]
- Date: 2026-05-08
- Context: Agent 在实现班级管理、课程配置、模型库与预习管理后台时发现
- Category: 代码结构
- Instructions:
  - 教师资源后台主聚合当前集中在 `src/lib/services/teacher-admin.ts`，统一负责学生文本导入、分组与组长设置、关卡模板保存、动态及格线更新、模型元数据录入和预习资源管理。
  - 任务 11 当前采用“半真实实现”：Excel 导入先用 CSV/制表符文本近似导入校验，模型/视频仅保存元数据和格式，不接真实文件存储与解析链路。
  - 班级后台相关页面应继续只消费聚合服务，不在页面内直接拼接仓储字段或重复实现权限判断。

[任务 11.1 教师资源测试约定摘要]
- Date: 2026-05-08
- Context: Agent 在为资源管理与配置保存逻辑补测试时发现
- Category: 测试方法
- Instructions:
  - 教师资源后台测试当前放在 `src/lib/services/teacher-admin.test.ts`，至少覆盖导入校验、组长设置、模板保存、动态及格线范围校验、模型分类聚合和预习题选项数校验。
  - 配置类测试要同时覆盖成功写入与非法输入抛错路径，避免只有 happy path 导致后台配置页失去约束。

[任务 12 画像链路聚合摘要]
- Date: 2026-05-08
- Context: Agent 在完善学生画像生成、查询与班级画像概览时发现
- Category: 代码结构
- Instructions:
  - 画像主链路当前集中在 `src/lib/services/teacher-portrait.ts`，统一负责画像摘要收集、四类触发生成、失败触发记录、班级概览聚合和教师班级范围校验。
  - 班级画像概览已从教师大屏聚合中解耦，`/api/teacher/portrait/class_overview` 直接走画像服务，避免把画像统计和大屏展示逻辑绑死在一起。
  - 失败触发场景当前通过 `createStudentPortrait` 的 `triggerStatus`、`triggerErrorMessage`、`retryContext` 记录，不在失败时落画像正文。

[任务 12.1 画像测试约定摘要]
- Date: 2026-05-08
- Context: Agent 在为画像生成链路和班级概览统计补测试时发现
- Category: 测试方法
- Instructions:
  - 画像测试当前放在 `src/lib/services/teacher-portrait.test.ts`，至少覆盖四类触发时机、失败触发记录、班级概览聚合和教师跨班访问拒绝。
  - 失败写库类测试需要同时验证触发记录被保留且最新画像未被错误覆盖，避免失败路径污染学生可见画像数据。

[任务 13 平台合规收口摘要]
- Date: 2026-05-08
- Context: Agent 在完成安全、性能、兼容性与发布前收口时发现
- Category: 代码结构
- Instructions:
  - 平台级安全与合规约束当前集中在 `src/lib/services/platform-guard.ts`，统一负责性能预算、浏览器/网络兼容范围、姓名脱敏、输入文本校验、远程资源 HTTPS 校验和上传元数据校验。
  - 业务层应尽量复用统一校验工具，再在需要时补充领域专属错误文案，避免破坏已有用户提示契约。
  - 教师端涉及 AI 预填、XAI、AI 草稿或教学建议的页面需要显式展示 `AI 生成内容` 标识，离线场景继续复用统一的 `离线辅助模式` 文案。

[任务 13.1 平台合规测试约定摘要]
- Date: 2026-05-08
- Context: Agent 在为性能预算和安全校验补测试时发现
- Category: 测试方法
- Instructions:
  - 平台合规测试当前放在 `src/lib/services/platform-guard.test.ts`，至少覆盖性能预算、浏览器兼容目标、AI 标识文案、姓名脱敏、HTTPS 地址校验和上传元数据校验。
  - 引入统一校验层后，回归测试必须额外检查旧业务错误文案是否仍然保留，避免通用错误替换掉原有需求文案。

[最终检查点执行约定]
- Date: 2026-05-08
- Context: Agent 在完成机械制图闯关营任务 14 收口时发现
- Category: 测试方法
- Instructions:
  - 当前项目的最终检查点以 `npm test`、`npm run lint`、`npm run build` 三个命令全部通过为完成标准。
  - `tasklist.md` 中的阶段性任务只有在三项验证全部通过后才标记为完成，避免仅测试通过但构建或静态检查失败的假收口。
