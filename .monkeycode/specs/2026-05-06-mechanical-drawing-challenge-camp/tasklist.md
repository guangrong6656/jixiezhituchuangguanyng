# 需求实施计划

- [x] 1. 搭建平台基础工程骨架并统一角色路由边界
  - 建立学生端与教师端的信息架构、布局骨架、导航入口和 RBAC 边界，对应 Requirement 1、Requirement 9、Requirement 13。
  - 预留学生端 5 Tab 与教师端 11 模块的页面目录、布局组件、状态容器和 API 调用封装，对应 design.md 的学生端组件域、教师端组件域和网站 API 边界。
  - 统一 AI 内容标识、错误页、无权限页和离线辅助模式提示的全局基础设施，对应 Requirement 6、Requirement 16。
  - [ ]* 1.1 为学生端与教师端路由守卫编写自动化测试
    - 覆盖学生、组长、教师三类身份的路由可达性和权限拒绝路径，对应 Requirement 7、Requirement 9、Requirement 13。

- [x] 2. 实现核心数据模型、配置读取与持久化接口
  - 建立 `users`、`progress`、`mental_monitor`、`review_log`、`student_portraits`、互评活动相关实体和 `badges` 的数据模型与服务层，对应 Requirement 2、Requirement 8、Requirement 14。
  - 实现动态配置读取策略和前端 JSON fallback 机制，覆盖情绪词库、安抚话术、补救练习、勋章理由和降级结果，对应 Requirement 5、Requirement 13。
  - 为画像扩展字段和画像触发记录预留兼容结构，保证后续可扩展到 `portrait_update_triggers` 等设计字段，对应 design.md 的画像扩展模型。
  - [x]* 2.1 为核心模型和配置回退逻辑编写单元测试
    - 验证关键字段完整性、默认值、唯一约束和 fallback 读取顺序，对应 Requirement 13、Requirement 14。

- [x] 3. 实现学生端预习、闯关和作业主链路
  - 实现学生端 `首页`、`预习`、`闯关`、`作业`、`我的` 五个主页面与基础数据绑定，对应 Requirement 1。
  - 实现 7 关解锁规则、关卡状态、重复挑战和单关完整流程容器，对应 Requirement 2、Requirement 3。
  - 实现作业结果、错题回顾、补救练习、成长反馈和个人画像展示所需页面骨架，对应 Requirement 1、Requirement 14。
  - [x]* 3.1 为关卡解锁和重复挑战规则编写规则测试
    - 覆盖预习未完成、前序通过、重复失败等状态组合，对应 Requirement 2。

- [x] 4. 实现端侧图纸增强、预检和上传处理
  - 接入端侧图纸增强流程，封装自动扶正、灰度转换、对比度增强、主体识别和线条增强处理链，对应 Requirement 3、Requirement 4。
  - 实现图纸模糊、倾斜、主体占比和亮度异常的预检逻辑与用户提示，对应 Requirement 4 和 design.md 的图纸质量错误处理。
  - 打通图纸上传、OSS 存储和批阅请求前处理流程，对应 design.md 的网站层与文件存储边界。
  - [x]* 4.1 为端侧预检阈值和上传前处理编写自动化测试
    - 覆盖模糊、倾斜、占比、亮度四类判断分支，对应 Requirement 4。

- [x] 5. 集成小匠智能体批阅、对话、降级和人机回环
  - 封装网站到小匠智能体的 `POST /v1/chat` 与 `GET /v1/chat/retrieve` 调用链，统一请求模型、重试和错误映射，对应 Requirement 6、Requirement 13。
  - 实现批阅结果解析、XAI 展示数据结构、超时 25 秒降级提示和 `review_log.degraded` 状态写入，对应 Requirement 6。
  - 实现 `>=0.8` 自动生效、`0.5-0.8` 待确认复核、`<0.5` 人工介入优先处理三档规则、教师复核前状态管理和网站侧统一置信度映射，并保证 `<0.5` 时学生端仅展示待教师确认状态，对应 Requirement 6 和 design.md 的人机回环一致性。
  - [x]* 5.1 为批阅降级与低置信度挂起逻辑编写集成测试
    - 覆盖正常返回、超时降级、`0.5-0.8` 待确认和 `<0.5` 人工介入优先处理四条主路径，对应 Requirement 6。

- [x] 6. 实现学生端情绪安抚、悬浮球和复盘反馈
  - 实现关键词命中安抚、前端即时话术展示和未命中后的深度情感分析分流，对应 Requirement 5。
  - 实现关 3 完成后的间隙自查弹窗、焦虑引导动画和求助预警触发，对应 Requirement 5。
  - 实现悬浮球、多模态输入入口、对话历史容器和复盘微动画触发机制，对应 Requirement 3、Requirement 5。
  - [x]* 6.1 为情绪安抚分流和复盘动画条件编写测试
    - 覆盖关键词命中、间隙自查选项和分数变化触发条件，对应 Requirement 3、Requirement 5。

- [x] 7. 实现组长能力、展示区和组间互评主流程
  - 实现组长作品筛选、展示区推荐、参赛作品提交和进度查看入口，对应 Requirement 7。
  - 实现互评活动、维度配置可视化、匿名评价、单次评价限制和去极值统计服务，对应 Requirement 8。
  - 实现展示区作品流、教师推荐标签和学生首页轮播的联动数据流，对应 Requirement 1、Requirement 7、Requirement 11。
  - [x]* 7.1 为互评唯一性和去极值统计编写测试
    - 覆盖单组单作品、单人单次评价和评价人数不少于 3 的统计规则，对应 Requirement 8 和 design.md 的互评唯一性。

- [ ] 8. 检查点 - 确保所有测试通过
  - 确保当前阶段核心功能可运行，如有疑问请询问用户。

- [x] 9. 实现教师端数据大屏、课堂观察与批阅复核
  - 实现教师端桌面布局、侧边导航、数据大屏卡片、情绪分布、预警轮播和演示模式切换，对应 Requirement 9。
  - 实现三看三记符号记录、AI 预填、快捷键和情境自查触发流程，对应 Requirement 10。
  - 实现批阅复核工作台、课堂练习/作业切换、快速修正、XAI 查看、教师确认和一键推送展示区，对应 Requirement 11。
  - [x]* 9.1 为教师端批阅复核和情境自查流程编写测试
    - 覆盖待确认高亮、快速修正推荐和展示区推送状态，对应 Requirement 10、Requirement 11。

- [x] 10. 实现心理预警、干预记录与纵向成长视图
  - 实现多监测点聚合后的心理预警名单、四级干预记录和重点关注学生视图，对应 Requirement 10。
  - 实现成长纵向对比、洞察报告摘要和按班级过滤的数据视图，对应 Requirement 9、Requirement 10、Requirement 16。
  - 统一心理数据脱敏策略和教师班级范围过滤逻辑，对应 Requirement 16 和 design.md 的心理数据最小暴露。
  - [x]* 10.1 为心理预警分级和教师权限过滤编写测试
    - 覆盖焦虑风险识别、班级隔离和脱敏展示规则，对应 Requirement 10、Requirement 16。

- [ ] 11. 实现班级管理、课程配置、模型库与预习管理后台
  - 实现学生 Excel 导入、分组管理、组长设置、数据导出等班级管理功能，对应 Requirement 12。
  - 实现关卡模板、难度版本、动态及格线和配置保存能力，对应 Requirement 12。
  - 实现模型库上传预览、预习视频与题目管理、AI 出题草稿展示和错题讲解配置，对应 Requirement 12。
  - [ ]* 11.1 为资源管理与配置保存逻辑编写测试
    - 覆盖导入校验、格式限制、模板保存和动态及格线配置，对应 Requirement 12、Requirement 16。

- [ ] 12. 实现学生画像生成、查询与班级画像概览
  - 实现画像摘要收集、触发策略和对小匠智能体的画像生成请求，对应 Requirement 14。
  - 实现 `/api/teacher/portrait/generate`、`/api/teacher/portrait/query`、`/api/teacher/portrait/generate_batch`、`/api/teacher/portrait/class_overview` 和 `GET /api/portrait/me`，并分别施加教师按班级范围查询和学生本人查询限制，对应 Requirement 14、Requirement 15 和 design.md 的画像域接口。
  - 实现三维画像写库、触发状态记录、失败重试上下文和班级统计结果聚合，首期只强制落地三维核心字段，对应 Requirement 14、Requirement 15。
  - [ ]* 12.1 为画像生成链路和班级概览统计编写测试
    - 覆盖四类触发时机、字段校验、写库失败、班级均值统计和学生本人查询权限，对应 Requirement 14、Requirement 15。

- [ ] 13. 完成安全、性能、兼容性与发布前收口
  - 补齐输入校验、文件上传大小与类型限制、AI 内容标识、姓名脱敏和教师班级数据隔离，对应 Requirement 16。
  - 优化首屏加载、端侧增强耗时、AI 调用超时策略和关键数据缓存，对应 Requirement 16。
  - 完成移动端与桌面端响应式收口、主流浏览器兼容性修复和离线辅助模式文案统一，对应 Requirement 1、Requirement 9、Requirement 16。
  - [ ]* 13.1 为性能预算和安全校验编写测试或检查脚本
    - 覆盖首屏、上传校验、AI 内容标识和浏览器兼容性检查，对应 Requirement 16。

- [ ] 14. 检查点 - 确保所有测试通过
  - 确保所有测试通过,如有疑问请询问用户。
