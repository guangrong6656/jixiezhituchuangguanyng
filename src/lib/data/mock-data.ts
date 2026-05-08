import type {
  BadgeRecord,
  GroupEvaluationActivityRecord,
  GroupEvaluationScoreRecord,
  GroupEvaluationWorkRecord,
  MentalInterventionRecord,
  MentalMonitorRecord,
  ProgressRecord,
  ReviewLogRecord,
  StudentPortraitRecord,
  UserRecord,
  StudentImportRecord,
  GroupRecord,
  LevelConfigRecord,
  ModelLibraryRecord,
  PreLessonVideoRecord,
  PreLessonQuestionRecord
} from "../domain/types";

export const mockUsers: UserRecord[] = [
  {
    id: "student-demo",
    username: "李同学",
    role: "student",
    classId: "class-2401",
    groupId: "group-a",
    isGroupLeader: false,
    previewCompletionRate: 0.92
  },
  {
    id: "leader-demo",
    username: "组长同学",
    role: "group_leader",
    classId: "class-2401",
    groupId: "group-a",
    isGroupLeader: true,
    previewCompletionRate: 0.95
  },
  {
    id: "student-peer-1",
    username: "周同学",
    role: "student",
    classId: "class-2401",
    groupId: "group-b",
    isGroupLeader: false,
    previewCompletionRate: 0.88
  },
  {
    id: "student-peer-2",
    username: "吴同学",
    role: "student",
    classId: "class-2401",
    groupId: "group-c",
    isGroupLeader: false,
    previewCompletionRate: 0.83
  },
  {
    id: "teacher-demo",
    username: "张老师",
    role: "teacher",
    classId: "class-2401",
    isGroupLeader: false
  }
];

export const mockProgressRecords: ProgressRecord[] = [
  {
    userId: "student-demo",
    courseId: "mechanical-drawing-camp",
    levelId: "level-1",
    status: "passed",
    score: 86,
    attemptCount: 2
  },
  {
    userId: "student-demo",
    courseId: "mechanical-drawing-camp",
    levelId: "level-2",
    status: "in_progress",
    score: 58,
    attemptCount: 1
  }
];

export const mockMentalMonitorRecords: MentalMonitorRecord[] = [
  {
    id: "mental-1",
    userId: "student-demo",
    checkPoint: "preview",
    confidenceLevel: 0.74,
    difficultyLevel: 0.38,
    expectationLevel: 0.66,
    emotionStatus: "stable",
    createdAt: "2026-05-07T09:00:00.000Z"
  },
  {
    id: "mental-2",
    userId: "student-demo",
    checkPoint: "gap_check",
    confidenceLevel: 0.58,
    difficultyLevel: 0.72,
    expectationLevel: 0.6,
    emotionStatus: "anxious",
    createdAt: "2026-05-07T11:30:00.000Z"
  },
  {
    id: "mental-3",
    userId: "leader-demo",
    checkPoint: "scene_check",
    confidenceLevel: 0.41,
    difficultyLevel: 0.81,
    expectationLevel: 0.52,
    emotionStatus: "watch",
    createdAt: "2026-05-07T12:10:00.000Z"
  }
];

export const mockMentalInterventionRecords: MentalInterventionRecord[] = [
  {
    id: "intervention-1",
    userId: "student-demo",
    classId: "class-2401",
    level: "medium",
    action: "课间谈话",
    note: "提醒先拆解局部步骤，降低一次性任务压力。",
    createdAt: "2026-05-07T11:40:00.000Z"
  },
  {
    id: "intervention-2",
    userId: "leader-demo",
    classId: "class-2401",
    level: "high",
    action: "教师重点关注",
    note: "已纳入重点关注名单，并安排后续持续观察。",
    createdAt: "2026-05-07T12:20:00.000Z"
  }
];

export const mockReviewLogs: ReviewLogRecord[] = [
  {
    id: "review-1",
    userId: "student-demo",
    levelId: "level-2",
    imageUrl: "https://example.com/review-1.png",
    score: 78,
    errors: ["投影关系偏移", "线型使用不一致"],
    teacherConfirmed: false,
    teacherModified: false,
    degraded: false,
    workType: "challenge",
    isPushedToShowcase: false,
    confidenceBand: "review",
    confidenceLevel: 0.74,
    reviewStatus: "pending_teacher_review",
    findings: [
      {
        category: "projection",
        title: "投影关系偏移",
        detail: "主视图与左视图的对应边线未完全对齐。"
      },
      {
        category: "line_style",
        title: "线型使用不一致",
        detail: "局部虚线与可见轮廓线混用。"
      }
    ],
    xaiRationales: ["系统检测到对应边线在两个视图中的位置偏差超过阈值。"],
    statusMessage: "AI 已完成批阅，当前结果等待教师确认。",
    agentSource: "mock",
    createdAt: "2026-05-07T11:00:00.000Z"
  }
];

export const mockPortraits: StudentPortraitRecord[] = [
  {
    id: "portrait-1",
    userId: "student-demo",
    levelId: "level-2",
    generatedAt: "2026-05-07T10:00:00.000Z",
    source: "agent",
    core: {
      subjectAbility: "能够识别基础三视图关系，但在复杂结构的投影转换上仍需要更多练习。",
      craftsmanship: "绘图步骤较稳定，线条控制在持续提升，但局部细节仍需更严格的规范意识。",
      mentalState: "整体学习状态稳定，遇到难点时偶有焦虑，但能够在引导后恢复专注。"
    },
    extension: {
      learningProgress: "已完成预习与前两关训练，正在攻克支承板相关视图表达。",
      skillTags: ["三视图", "线型规范"],
      growthTags: ["持续修正", "愿意复盘"],
      recommendations: ["优先复习支承板和肋板的投影关系", "作图前先标出主视图可见轮廓"]
    }
  }
];

export const mockBadges: BadgeRecord[] = [
  {
    id: "badge-1",
    userId: "student-demo",
    code: "persistence",
    title: "坚持修正者",
    reason: "连续完成多次重试并主动修正关键错误。",
    awardedAt: "2026-05-07T10:30:00.000Z"
  }
];

export const mockEvaluationActivities: GroupEvaluationActivityRecord[] = [
  {
    id: "eval-1",
    classId: "class-2401",
    title: "组合体作品互评",
    startsAt: "2026-05-08T08:00:00.000Z",
    endsAt: "2026-05-09T18:00:00.000Z",
    teacherRecommendedTag: "教师推荐"
  }
];

export const mockEvaluationDimensions = [
  {
    id: "dimension-1",
    activityId: "eval-1",
    name: "投影关系",
    maxScore: 40,
    checkpoint: "主视图、俯视图与左视图是否对应准确"
  },
  {
    id: "dimension-2",
    activityId: "eval-1",
    name: "线型规范",
    maxScore: 30,
    checkpoint: "可见轮廓线、虚线和中心线是否使用正确"
  },
  {
    id: "dimension-3",
    activityId: "eval-1",
    name: "版面与标注",
    maxScore: 30,
    checkpoint: "版面布局、标题栏和必要标注是否完整"
  }
];

export const mockEvaluationWorks: GroupEvaluationWorkRecord[] = [
  {
    id: "work-1",
    activityId: "eval-1",
    classId: "class-2401",
    groupId: "group-a",
    submittedBy: "student-demo",
    title: "支承板组合体作业",
    imageUrl: "https://example.com/work-1.png",
    levelId: "level-2",
    score: 84,
    recommendedToShowcase: true,
    submittedToEvaluation: true,
    teacherRecommendedTag: "教师推荐"
  },
  {
    id: "work-2",
    activityId: "eval-1",
    classId: "class-2401",
    groupId: "group-b",
    submittedBy: "student-peer-1",
    title: "底座组合体参赛稿",
    imageUrl: "https://example.com/work-2.png",
    levelId: "level-3",
    score: 90,
    recommendedToShowcase: true,
    submittedToEvaluation: true,
    teacherRecommendedTag: "展示区精选"
  },
  {
    id: "work-3",
    activityId: "eval-1",
    classId: "class-2401",
    groupId: "group-c",
    submittedBy: "student-peer-2",
    title: "肋板组合体参赛稿",
    imageUrl: "https://example.com/work-3.png",
    levelId: "level-3",
    score: 88,
    recommendedToShowcase: false,
    submittedToEvaluation: true
  },
  {
    id: "work-4",
    activityId: "eval-1",
    classId: "class-2401",
    groupId: "group-a",
    submittedBy: "leader-demo",
    title: "轴套组合体候选稿",
    imageUrl: "https://example.com/work-4.png",
    levelId: "level-4",
    score: 79,
    recommendedToShowcase: false,
    submittedToEvaluation: false
  }
];

export const mockEvaluationScores: GroupEvaluationScoreRecord[] = [
  {
    id: "score-1",
    activityId: "eval-1",
    workId: "work-1",
    scorerId: "student-demo",
    totalScore: 87,
    comment: "结构清楚，但局部线型还能更统一。",
    anonymous: true
  },
  {
    id: "score-2",
    activityId: "eval-1",
    workId: "work-2",
    scorerId: "leader-demo",
    totalScore: 92,
    comment: "投影关系非常清晰。",
    anonymous: true
  },
  {
    id: "score-3",
    activityId: "eval-1",
    workId: "work-2",
    scorerId: "student-demo",
    totalScore: 81,
    comment: "整体不错，局部标注还能更完整。",
    anonymous: true
  },
  {
    id: "score-4",
    activityId: "eval-1",
    workId: "work-2",
    scorerId: "student-peer-2",
    totalScore: 88,
    comment: "版面干净，结构表达比较稳定。",
    anonymous: true
  }
];

export const mockStudentImports: StudentImportRecord[] = [
  {
    id: "import-1",
    classId: "class-2401",
    studentNo: "240101",
    username: "李同学",
    password: "123456",
    status: "imported",
    createdAt: "2026-05-07T08:00:00.000Z"
  },
  {
    id: "import-2",
    classId: "class-2401",
    studentNo: "240102",
    username: "周同学",
    password: "123456",
    status: "imported",
    createdAt: "2026-05-07T08:01:00.000Z"
  }
];

export const mockGroups: GroupRecord[] = [
  {
    id: "group-a",
    classId: "class-2401",
    groupName: "A组",
    leaderId: "leader-demo",
    memberIds: ["student-demo", "leader-demo"],
    createdAt: "2026-05-07T08:10:00.000Z"
  },
  {
    id: "group-b",
    classId: "class-2401",
    groupName: "B组",
    memberIds: ["student-peer-1"],
    createdAt: "2026-05-07T08:10:00.000Z"
  },
  {
    id: "group-c",
    classId: "class-2401",
    groupName: "C组",
    memberIds: ["student-peer-2"],
    createdAt: "2026-05-07T08:10:00.000Z"
  }
];

export const mockLevelConfigs: LevelConfigRecord[] = [
  {
    id: "level-config-1",
    levelId: "level-1",
    version: "基础版",
    passingScore: 60,
    timeLimit: 20,
    maxAttempts: 0,
    config: { focus: "三视图基础识别" },
    isActive: true,
    createdAt: "2026-05-07T09:00:00.000Z"
  },
  {
    id: "level-config-2",
    levelId: "level-2",
    version: "进阶版",
    passingScore: 65,
    timeLimit: 25,
    maxAttempts: 0,
    config: { focus: "支承板结构表达" },
    isActive: true,
    createdAt: "2026-05-07T09:10:00.000Z"
  }
];

export const mockModelLibraryRecords: ModelLibraryRecord[] = [
  {
    id: "model-1",
    classId: "class-2401",
    name: "支承板组合体",
    format: "glb",
    url: "https://example.com/models/support-plate.glb",
    thumbnailUrl: "https://example.com/models/support-plate.png",
    category: "组合体",
    tags: ["支承板", "三视图"],
    uploadedBy: "teacher-demo",
    createdAt: "2026-05-07T10:00:00.000Z"
  },
  {
    id: "model-2",
    classId: "class-2401",
    name: "底座训练模型",
    format: "obj",
    url: "https://example.com/models/base.obj",
    category: "零件体",
    tags: ["底座", "投影"],
    uploadedBy: "teacher-demo",
    createdAt: "2026-05-07T10:20:00.000Z"
  }
];

export const mockPreLessonVideos: PreLessonVideoRecord[] = [
  {
    id: "preview-video-1",
    classId: "class-2401",
    title: "三视图入门微课",
    url: "https://example.com/videos/lesson-1.mp4",
    duration: 480,
    order: 1,
    isActive: true,
    createdAt: "2026-05-07T07:30:00.000Z"
  }
];

export const mockPreLessonQuestions: PreLessonQuestionRecord[] = [
  {
    id: "preview-question-1",
    classId: "class-2401",
    question: "主视图主要用于表达物体的哪一部分信息？",
    options: ["高度和宽度", "深度和宽度", "厚度和材质", "颜色和工艺"],
    correctAnswer: 0,
    explanation: "主视图通常优先表达物体最主要的形状特征。",
    aiGenerated: false,
    isActive: true,
    createdAt: "2026-05-07T07:40:00.000Z"
  },
  {
    id: "preview-question-2",
    classId: "class-2401",
    question: "如果侧视图线型混乱，优先检查哪一项？",
    options: ["标题栏颜色", "虚线与可见轮廓线使用", "纸张大小", "模型材质"],
    correctAnswer: 1,
    explanation: "线型规范是机械制图最基础的检查项之一。",
    aiGenerated: true,
    isActive: false,
    createdAt: "2026-05-07T07:45:00.000Z"
  }
];
