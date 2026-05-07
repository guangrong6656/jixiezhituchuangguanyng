import type { FallbackConfigMap } from "../domain/types";

export const fallbackConfig: FallbackConfigMap = {
  emotionKeywords: ["烦躁", "焦虑", "不会", "好难", "想放弃"],
  comfortMessages: {
    default: "先停一下，深呼吸两次。你可以先从最确定的一条线开始，不需要一次把整张图画完。",
    anxious: "你已经完成到这里了，先把注意力放回当前这一步，我会继续陪你拆小问题。",
    frustrated: "遇到卡点很正常，先对照示意图检查一处投影关系，再继续往下画。"
  },
  remedialExercises: [
    {
      id: "projection-basics",
      title: "三视图投影补救练习",
      prompt: "重新判断主视图与左视图对应边线，先标出可见轮廓，再补齐隐藏关系。"
    },
    {
      id: "line-style-basics",
      title: "线型规范补救练习",
      prompt: "对照标准样例，区分可见轮廓线、中心线与虚线的使用场景。"
    }
  ],
  badgeReasonTemplates: {
    persistence: "连续完成多次重试并主动修正关键错误。",
    teamwork: "在组内协作和互评环节积极支持同伴。",
    breakthrough: "在本次闯关中实现了明显进步并稳定通过关键关卡。"
  },
  degradedReviewResults: [
    {
      id: "review-timeout",
      title: "离线辅助模式已启用",
      message: "当前 AI 批阅响应较慢，系统先返回离线辅助提示，你可以继续学习，稍后再查看更完整结果。"
    }
  ],
  dialectTermMappings: {
    倒角角角: "倒角",
    圆鼓鼓: "圆柱",
    看不清线: "线条模糊"
  }
};
