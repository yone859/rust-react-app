/**
 * 職歴データの変換ユーティリティ
 */

import { WorkExperienceRaw, WorkExperienceItem, ToolCategory, TOOL_CATEGORIES } from '@/types/career';

/**
 * 生のAPIデータを表示用データに変換
 */
export function transformWorkExperience(rawData: WorkExperienceRaw): WorkExperienceItem {
  // ツールカテゴリを抽出
  const tools: ToolCategory[] = [];
  const knownCategories = Object.values(TOOL_CATEGORIES);

  // 基本プロパティ以外をツールとして分類
  const excludedKeys = [
    'project_no', 'project_title', 'member_headcount',
    'participate_date', 'leave_date', 'program_language',
    'work_kind', 'pjt_content'
  ];

  Object.entries(rawData).forEach(([key, value]) => {
    if (!excludedKeys.includes(key) && value && typeof value === 'string') {
      tools.push({
        category: key,
        tools: value
      });
    }
  });

  return {
    projectNo: parseInt(rawData.project_no) || 0,
    projectTitle: rawData.project_title || '',
    memberHeadcount: parseInt(rawData.member_headcount) || 0,
    participateDate: rawData.participate_date || '',
    leaveDate: rawData.leave_date || '',
    programLanguage: rawData.program_language || '',
    workKind: rawData.work_kind || '',
    projectContent: rawData.pjt_content || '',
    tools: tools.sort((a, b) => a.category.localeCompare(b.category))
  };
}

/**
 * 日付文字列をDateオブジェクトに変換
 */
export function parseJapaneseDate(dateStr: string): Date {
  // "yyyy年mm月dd日" の形式から "yyyy-mm-dd" 形式に変換
  const formattedDateStr = dateStr.replace(/年|月/g, '-').replace(/日/g, '');
  return new Date(formattedDateStr);
}

/**
 * 期間を計算（開始日から終了日まで）
 */
export function calculateDuration(startDate: string, endDate: string): string {
  const start = parseJapaneseDate(startDate);
  const end = parseJapaneseDate(endDate);

  const yearDiff = end.getFullYear() - start.getFullYear();
  const monthDiff = end.getMonth() - start.getMonth();

  // 総月数を計算（開始月も含めるため+1）
  const totalMonths = yearDiff * 12 + monthDiff + 1;

  const years = Math.floor(totalMonths / 12);
  const months = totalMonths % 12;

  if (years > 0 && months > 0) {
    return `${years}年${months}ヶ月`;
  } else if (years > 0) {
    return `${years}年`;
  } else {
    return `${months}ヶ月`;
  }
}

/**
 * 職歴データのバリデーション
 */
export function validateWorkExperience(data: WorkExperienceRaw): boolean {
  const requiredFields = ['project_no', 'project_title', 'participate_date', 'leave_date'];
  return requiredFields.every(field => data[field] && data[field].trim() !== '');
}