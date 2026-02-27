import request from '@/utils/request';

/**
 * 爬虫任务状态常量
 */
export const TaskStatus = {
  PENDING: 'PENDING',      // 等待处理
  PROCESSING: 'PROCESSING', // 正在爬取
  COMPLETED: 'COMPLETED',   // 爬取成功
  FAILED: 'FAILED',         // 爬取失败
} as const;
export type TaskStatus = typeof TaskStatus[keyof typeof TaskStatus]

/**
 * 爬虫任务类型
 */
export interface CrawlTask {
  id: number;
  createdAt: string;
  updatedAt: string;
  completedAt: string | null;
  userId: number;
  url: string;
  status: TaskStatus;
  content: string | null;
  errorMessage: string | null;
}

/**
 * 添加爬虫任务（返回任务 ID）
 * @param url - 要爬取的 URL
 * @returns 创建的任务 ID
 */
export const addCrawlTask = async (url: string): Promise<{ id: number }> => {
  let targetUrl = url.trim();
  if (!targetUrl) throw new Error('输入为空');
  if (!/^https?:\/\//i.test(url)) targetUrl = 'https://' + targetUrl;

  try {
    new URL(targetUrl);
  } catch (error) {
    console.error(error);
    throw new Error('非法url');
  }

  const response = await request({
    url: 'crawl',
    method: 'post',
    data: {
      url: targetUrl,
    },
    _silent: true
  });

  return response.data;
};

/**
 * 获取用户已完成的爬虫任务（分页）
 * @param offset - 偏移量（默认0）
 * @param limit - 每页数量（默认3）
 * @param signal - AbortSignal 用于取消请求
 * @returns 任务列表
 */
export const getUserTasks = async (
  offset: number = 0,
  limit: number = 3,
  signal?: AbortSignal
): Promise<CrawlTask[]> => {
  const response = await request({
    url: 'crawl/tasks',
    method: 'get',
    params: {
      offset,
      limit,
    },
    signal, // 传入 signal，如果未提供则不会被 abort
    _silent: true,
  });

  return response.data;
};

/**
 * 根据 ID 查询单个任务（用于轮询任务状态）
 * @param taskId - 任务 ID
 * @returns 任务详情
 */
export const getTaskById = async (taskId: number): Promise<CrawlTask> => {
  const response = await request({
    url: `crawl/task/${taskId}`,
    method: 'get',
    _silent: true
  });

  return response.data;
};

// 默认导出，保持向后兼容
const crawl = addCrawlTask;
export default crawl;
