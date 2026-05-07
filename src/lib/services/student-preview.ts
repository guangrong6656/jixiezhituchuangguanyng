import { getDataSnapshot } from "../data/repositories";
import { getComfortMessages } from "./config";
import { resolveGapCheck } from "./emotion-support";

export function getStudentPreviewSummary(userId: string) {
  const snapshot = getDataSnapshot();
  const previewMentalState = snapshot.mentalMonitor.find((record) => record.userId === userId && record.checkPoint === "preview") ?? null;
  const comfortMessages = getComfortMessages().value;

  return {
    videoTitle: "组合体三视图拆解微课",
    questionCount: 5,
    aiGuidePrompt: "可以向小匠提问投影关系、线型规范或课前难点。",
    previewMentalState,
    comfortTip: comfortMessages.default,
    sceneCheckOptions: ["状态还行", "有点焦虑", "需要帮忙"],
    anxiousSupport: resolveGapCheck("anxious"),
    helpSupport: resolveGapCheck("need_help")
  };
}
