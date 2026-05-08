import { AppLanguage } from './AppContext';
import { NewsItem } from './types';

export function pickNewsText(item: NewsItem, language: AppLanguage): NewsItem {
  if (language === 'en') {
    return {
      ...item,
      title: item.titleEn || item.title,
      summary: item.summaryEn || item.summary,
      body: item.bodyEn || item.body || item.summaryEn || item.summary,
      category: item.categoryEn || item.category,
      time: item.timeEn || item.time,
    };
  }

  return {
    ...item,
    title: item.titleZh || item.title,
    summary: item.summaryZh || item.summary,
    body: item.bodyZh || item.body || item.summaryZh || item.summary,
    category: item.categoryZh || item.category,
    time: item.timeZh || item.time,
  };
}

export function ui(language: AppLanguage, zh: string, en: string) {
  return language === 'zh' ? zh : en;
}

export function raceStatusLabel(status: string, language: AppLanguage) {
  const normalized = status.toUpperCase();
  if (language === 'en') {
    if (normalized === 'LIVE') return 'LIVE NOW';
    if (normalized === 'UPCOMING') return 'NEXT RACE';
    if (normalized === 'FINISHED') return 'FINISHED';
    return status;
  }
  if (normalized === 'LIVE') return '实时进行';
  if (normalized === 'UPCOMING') return '下一场赛事';
  if (normalized === 'FINISHED') return '已结束';
  return status;
}

export function localizeSessionName(value: string | undefined, language: AppLanguage) {
  if (!value) return value || '';
  if (language === 'zh') return value;
  const map: Record<string, string> = {
    '一练': 'FP1',
    '二练': 'FP2',
    '三练': 'FP3',
    '排位赛': 'Qualifying',
    '冲刺排位': 'Sprint Qualifying',
    '冲刺赛': 'Sprint',
    '正赛': 'Race',
    '下一节': 'Next',
  };
  return map[value] || value;
}

export function localizeRaceTime(value: string | undefined, language: AppLanguage) {
  if (!value || language === 'zh') return value || '';
  return value.replace(/(\d{1,2})月(\d{1,2})日/g, (_, month, day) => {
    const names = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return `${names[Number(month) - 1] || month} ${Number(day)}`;
  });
}

export function localizeCountdown(value: string | undefined, language: AppLanguage) {
  if (!value || language === 'zh') return value || '';
  return value
    .replace(/已结束/g, 'Finished')
    .replace(/待定/g, 'TBC')
    .replace(/(\d+)天/g, '$1d ')
    .replace(/(\d+)小时/g, '$1h')
    .replace(/(\d+)分钟/g, '$1m');
}
