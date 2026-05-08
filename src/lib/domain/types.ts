export type UserRole = "student" | "group_leader" | "teacher";

export type ProgressStatus = "locked" | "unlocked" | "in_progress" | "passed" | "failed";

export type ReviewWorkType = "challenge" | "homework";

export type ConfidenceBand = "auto" | "review" | "manual_priority";

export type ReviewWorkflowStatus = "completed" | "pending_teacher_review" | "manual_priority" | "degraded";

export type ReviewFindingCategory = "projection" | "line_style" | "intersection" | "proportion";

export type PortraitTriggerType = "preview_completed" | "level_completed" | "homework_completed" | "teacher_manual";

export type TriggerStatus = "pending" | "succeeded" | "failed";

export type ConfigSource = "remote" | "fallback";

export type FallbackConfigKey =
  | "emotionKeywords"
  | "comfortMessages"
  | "remedialExercises"
  | "badgeReasonTemplates"
  | "degradedReviewResults"
  | "dialectTermMappings";

export type UserRecord = {
  id: string;
  username: string;
  role: UserRole;
  classId: string;
  groupId?: string;
  isGroupLeader: boolean;
  previewCompletionRate?: number;
};

export type ProgressRecord = {
  userId: string;
  courseId: string;
  levelId: string;
  status: ProgressStatus;
  score?: number;
  attemptCount: number;
};

export type MentalMonitorRecord = {
  id: string;
  userId: string;
  checkPoint: string;
  confidenceLevel: number;
  difficultyLevel: number;
  expectationLevel: number;
  emotionStatus: string;
  createdAt: string;
};

export type MentalAlertLevel = "low" | "medium" | "high" | "critical";

export type MentalInterventionRecord = {
  id: string;
  userId: string;
  classId: string;
  level: MentalAlertLevel;
  action: string;
  note: string;
  createdAt: string;
};

export type ReviewLogRecord = {
  id: string;
  userId: string;
  levelId?: string;
  imageUrl: string;
  score?: number;
  errors: string[];
  teacherConfirmed: boolean;
  teacherModified: boolean;
  degraded: boolean;
  workType: ReviewWorkType;
  isPushedToShowcase: boolean;
  confidenceBand: ConfidenceBand;
  confidenceLevel: number;
  reviewStatus: ReviewWorkflowStatus;
  findings: Array<{
    category: ReviewFindingCategory;
    title: string;
    detail: string;
  }>;
  xaiRationales: string[];
  statusMessage: string;
  agentTaskId?: string;
  agentSource: "live" | "mock" | "fallback";
  createdAt: string;
};

export type PortraitCore = {
  subjectAbility: string;
  craftsmanship: string;
  mentalState: string;
};

export type PortraitExtension = {
  learningProgress?: string;
  skillTags?: string[];
  growthTags?: string[];
  recommendations?: string[];
};

export type PortraitTriggerRecord = {
  id: string;
  userId: string;
  triggerType: PortraitTriggerType;
  status: TriggerStatus;
  levelId?: string;
  errorMessage?: string;
  retryContext?: string;
  createdAt: string;
};

export type StudentPortraitRecord = {
  id: string;
  userId: string;
  levelId?: string;
  generatedAt: string;
  source: "agent" | "fallback";
  core: PortraitCore;
  extension?: PortraitExtension;
};

export type BadgeRecord = {
  id: string;
  userId: string;
  code: string;
  title: string;
  reason: string;
  awardedAt: string;
};

export type GroupEvaluationActivityRecord = {
  id: string;
  classId: string;
  title: string;
  startsAt: string;
  endsAt: string;
  teacherRecommendedTag?: string;
};

export type EvaluationDimensionRecord = {
  id: string;
  activityId: string;
  name: string;
  maxScore: number;
  checkpoint: string;
};

export type GroupEvaluationWorkRecord = {
  id: string;
  activityId: string;
  classId: string;
  groupId: string;
  submittedBy: string;
  title: string;
  imageUrl: string;
  levelId?: string;
  score?: number;
  recommendedToShowcase: boolean;
  submittedToEvaluation: boolean;
  teacherRecommendedTag?: string;
};

export type GroupEvaluationScoreRecord = {
  id: string;
  activityId: string;
  workId: string;
  scorerId: string;
  totalScore: number;
  comment?: string;
  anonymous: boolean;
};

export type GroupLeaderDashboard = {
  canManage: boolean;
  groupId?: string;
  candidateWorks: GroupEvaluationWorkRecord[];
  showcaseRecommendations: GroupEvaluationWorkRecord[];
  selectedEvaluationWork: GroupEvaluationWorkRecord | null;
  progress: {
    submittedCount: number;
    evaluatedCount: number;
    completionRate: number;
  };
};

export type EvaluationWorkbenchSummary = {
  activeActivity: GroupEvaluationActivityRecord | null;
  dimensions: EvaluationDimensionRecord[];
  visibleWorks: GroupEvaluationWorkRecord[];
  scoreSummary: Array<{
    workId: string;
    scoreCount: number;
    averageScore: number | null;
    trimmedAverageScore: number | null;
  }>;
};

export type FallbackConfigMap = {
  emotionKeywords: string[];
  comfortMessages: Record<string, string>;
  remedialExercises: Array<{ id: string; title: string; prompt: string }>;
  badgeReasonTemplates: Record<string, string>;
  degradedReviewResults: Array<{ id: string; title: string; message: string }>;
  dialectTermMappings: Record<string, string>;
};

export type ClassPortraitOverview = {
  classId: string;
  coverageRate: number;
  studentCount: number;
  portraitCount: number;
  dimensionAverages: {
    subjectAbility: number;
    craftsmanship: number;
    mentalState: number;
  };
  anxietyDistribution: Array<{ level: string; count: number }>;
  focusStudentIds: string[];
};

export type CreatePortraitInput = {
  userId: string;
  triggerType: PortraitTriggerType;
  classId: string;
  levelId?: string;
  core: PortraitCore;
  extension?: PortraitExtension;
  source?: "agent" | "fallback";
  triggerStatus?: TriggerStatus;
  triggerErrorMessage?: string;
  retryContext?: string;
};

export type PortraitSummaryContext = {
  userId: string;
  classId: string;
  triggerType: PortraitTriggerType;
  levelId?: string;
  latestProgress?: {
    levelId: string;
    status: ProgressStatus;
    score?: number;
    attemptCount: number;
  } | null;
  latestMentalState?: {
    emotionStatus: string;
    confidenceLevel: number;
    difficultyLevel: number;
  } | null;
  latestReview?: {
    reviewStatus: ReviewWorkflowStatus;
    score?: number;
    confidenceLevel: number;
    errors: string[];
  } | null;
};

export type DrawingQualityMetrics = {
  blurScore: number;
  tiltAngle: number;
  subjectRatio: number;
  brightness: number;
};

export type DrawingPrecheckWarningCode = "blur" | "tilt" | "subject_ratio" | "brightness";

export type DrawingPrecheckWarning = {
  code: DrawingPrecheckWarningCode;
  message: string;
  severity: "info" | "warning";
};

export type DrawingPrecheckResult = {
  accepted: boolean;
  metrics: DrawingQualityMetrics;
  warnings: DrawingPrecheckWarning[];
};

export type DrawingEnhancementStep = "deskew" | "grayscale" | "contrast" | "subject_detect" | "line_enhance";

export type DrawingEnhancementResult = {
  steps: DrawingEnhancementStep[];
  processedUrl: string;
  previewUrl: string;
};

export type DrawingUploadRecord = {
  id: string;
  userId: string;
  levelId: string;
  originalFileName: string;
  mimeType: string;
  fileSize: number;
  uploadedAt: string;
  precheck: DrawingPrecheckResult;
  enhancement: DrawingEnhancementResult;
};

export type AgentReviewRequest = {
  userId: string;
  levelId?: string;
  workType: ReviewWorkType;
  imageUrl: string;
};

export type AgentReviewResponsePayload = {
  score: number;
  confidenceLevel: number;
  findings: Array<{
    category: ReviewFindingCategory;
    title: string;
    detail: string;
  }>;
  xaiRationales: string[];
  statusMessage: string;
};

export type TeacherReviewQueueItem = {
  id: string;
  studentName: string;
  userId: string;
  classId: string;
  score?: number;
  confidenceLevel: number;
  confidenceBand: ConfidenceBand;
  reviewStatus: ReviewWorkflowStatus;
  degraded: boolean;
  workType: ReviewWorkType;
  imageUrl: string;
  errors: string[];
  xaiRationales: string[];
  findings: Array<{
    category: ReviewFindingCategory;
    title: string;
    detail: string;
  }>;
  statusMessage: string;
  createdAt: string;
};

export type TeacherDashboardSummary = {
  classId: string;
  studentCount: number;
  activeReviewCount: number;
  overview: ClassPortraitOverview;
  progressMetrics: {
    passedLevels: number;
    inProgressLevels: number;
  };
  emotionDistribution: Array<{ label: string; count: number }>;
  alertCarousel: Array<{ studentName: string; message: string }>;
  displayMode: "课堂模式" | "演示模式";
};

export type ObservationSymbol = "emotion" | "participation" | "interaction";

export type TeacherObservationItem = {
  userId: string;
  studentName: string;
  prefilledTags: string[];
  suggestedNote: string;
  quickKeys: string[];
};

export type ObservationSummary = {
  classId: string;
  prefillCoverageRate: number;
  observationItems: TeacherObservationItem[];
  sceneCheckTriggerMessage: string;
};

export type TeacherReviewWorkspace = {
  challengeQueue: TeacherReviewQueueItem[];
  homeworkQueue: TeacherReviewQueueItem[];
  quickFixRecommendations: Array<{
    reviewId: string;
    studentName: string;
    message: string;
    matchedConfidence: number;
  }>;
};

export type MentalAlertItem = {
  userId: string;
  maskedStudentName: string;
  classId: string;
  alertLevel: MentalAlertLevel;
  alertScore: number;
  latestEmotionStatus: string;
  interventionHistory: MentalInterventionRecord[];
  growthInsight: string;
};

export type MentalAlertSummary = {
  classId: string;
  alerts: MentalAlertItem[];
  focusStudentIds: string[];
  trendSummary: Array<{
    userId: string;
    maskedStudentName: string;
    checkpoints: Array<{
      checkPoint: string;
      emotionStatus: string;
      confidenceLevel: number;
    }>;
    insight: string;
  }>;
};

export type StudentImportRecord = {
  id: string;
  classId: string;
  studentNo: string;
  username: string;
  password: string;
  status: "pending" | "imported" | "failed";
  errorMessage?: string;
  createdAt: string;
};

export type GroupRecord = {
  id: string;
  classId: string;
  groupName: string;
  leaderId?: string;
  memberIds: string[];
  createdAt: string;
};

export type LevelConfigRecord = {
  id: string;
  levelId: string;
  version: string;
  passingScore: number;
  timeLimit?: number;
  maxAttempts?: number;
  config: Record<string, unknown>;
  isActive: boolean;
  createdAt: string;
};

export type ModelLibraryRecord = {
  id: string;
  classId: string;
  name: string;
  format: "step" | "glb" | "obj";
  url: string;
  thumbnailUrl?: string;
  category: string;
  tags: string[];
  uploadedBy: string;
  createdAt: string;
};

export type PreLessonVideoRecord = {
  id: string;
  classId: string;
  title: string;
  url: string;
  duration: number;
  order: number;
  isActive: boolean;
  createdAt: string;
};

export type PreLessonQuestionRecord = {
  id: string;
  classId: string;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation?: string;
  aiGenerated: boolean;
  isActive: boolean;
  createdAt: string;
};

export type ClassManagementSummary = {
  classId: string;
  importHistory: StudentImportRecord[];
  groups: GroupRecord[];
  students: UserRecord[];
};

export type CourseConfigSummary = {
  activeConfigs: LevelConfigRecord[];
  versionOptions: string[];
};

export type ModelLibrarySummary = {
  classId: string;
  models: ModelLibraryRecord[];
  categories: string[];
};

export type PreviewManagementSummary = {
  classId: string;
  videos: PreLessonVideoRecord[];
  questions: PreLessonQuestionRecord[];
  aiDraftQuestions: PreLessonQuestionRecord[];
};
