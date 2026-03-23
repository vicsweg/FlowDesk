import { fireEvent, render, screen } from '@testing-library/react';
import App from './App';

describe('FlowDesk App', () => {
  it('renders the three-pane workspace with the main sections', () => {
    render(<App />);

    expect(screen.getByText('项目列表')).toBeInTheDocument();
    expect(screen.getByText('AI 工作区')).toBeInTheDocument();
    expect(screen.getByText('表格工作区')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '👍 继续优化' })).toBeInTheDocument();
  });

  it('applies optimization and updates the status stream', () => {
    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: '👍 继续优化' }));

    expect(screen.getByText('AI 已将高优先级客户提到当天处理队列，并补充了下一轮建议。')).toBeInTheDocument();
    expect(screen.getByText('高优先级客户已标记为“今日优先”')).toBeInTheDocument();
    expect(screen.getByText('建立成交转介绍视图')).toBeInTheDocument();
  });

  it('rolls back the latest AI action', () => {
    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: '✏️ 改某列' }));
    expect(screen.getByText('第 5 列：统一重写为 AI 建议优先级')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: '🔙 回滚' }));

    expect(screen.queryByText('第 5 列：统一重写为 AI 建议优先级')).not.toBeInTheDocument();
    expect(screen.getByText('已回滚到上一步 AI 结果')).toBeInTheDocument();
  });
});
