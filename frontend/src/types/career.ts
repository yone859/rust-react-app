/**
 * 職歴関連の型定義
 */

// APIレスポンスの生データ型
export interface WorkExperienceRaw {
  project_no: string;
  project_title: string;
  member_headcount: string;
  participate_date: string;
  leave_date: string;
  program_language: string;
  work_kind: string;
  pjt_content: string;
  // 動的なツール項目（AIツール、DB、開発ツール、インフラ、調査ツールなど）
  [key: string]: string;
}

// APIレスポンス型
export interface WorkExperienceResponse {
  status: number;
  message: string;
  data: {
    work_experience: WorkExperienceRaw[];
  };
}

// 表示用に変換されたデータ型
export interface WorkExperienceItem {
  projectNo: number;
  projectTitle: string;
  memberHeadcount: number;
  participateDate: string;
  leaveDate: string;
  programLanguage: string;
  workKind: string;
  projectContent: string;
  tools: ToolCategory[];
}

// ツールカテゴリ
export interface ToolCategory {
  category: string;
  tools: string;
}

// 既知のツールカテゴリ
export const TOOL_CATEGORIES = {
  INFRASTRUCTURE: 'インフラ',
  DATABASE: 'DB',
  FRAMEWORK: 'フレームワーク',
  DEPLOY: 'デプロイ',
  INVESTIGATION: '調査ツール',
  OS: '使用OS',
  DESIGN: 'デザインツール',
  AI: 'AIツール',
  DEVELOPMENT: '開発ツール',
  TASK_MANAGEMENT: 'タスク管理ツール',
  DOCUMENT_MANAGEMENT: 'ドキュメント管理',
} as const;

export type ToolCategoryKey = keyof typeof TOOL_CATEGORIES;