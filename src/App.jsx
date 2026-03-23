import { useMemo, useState } from 'react';

const baseProjects = [
  { id: 'crm', name: '客户跟进', status: '进行中', tone: 'active', description: '围绕销售跟进节奏构建客户表' },
  { id: 'side', name: '副业计划', status: '待确认', tone: 'pending', description: '等待确认收入结构与时间安排' },
  { id: 'invest', name: '投资分析', status: '已完成', tone: 'done', description: '上周已整理完资产观察面板' },
];

const initialRows = [
  { id: 1, customer: '张三', contact: '138-0000-1122', status: '初次联系', owner: 'Mia', priority: '中' },
  { id: 2, customer: '李四', contact: '139-0000-3344', status: '已成交', owner: 'Leo', priority: '高' },
  { id: 3, customer: '王五', contact: '137-0000-5566', status: '待回访', owner: 'Nina', priority: '低' },
  { id: 4, customer: '赵六', contact: '136-0000-7788', status: '演示中', owner: 'Alex', priority: '高' },
];

const initialSteps = [
  { id: 'fields', label: '设计字段结构', state: 'done' },
  { id: 'table', label: '创建表格', state: 'done' },
  { id: 'seed', label: '填充初始数据', state: 'done' },
  { id: 'logic', label: '优化字段逻辑', state: 'current' },
];

const initialSuggestions = ['增加跟进优先级', '添加销售负责人', '自动提醒机制'];
const initialChangeLog = ['第 3 列：跟进状态 → 优先级', '新增列：销售负责人', '为高优先级客户添加高亮'];

const nextSuggestionMap = {
  '增加跟进优先级': '同步 CRM 评分规则',
  '添加销售负责人': '基于负责人显示工作负载',
  '自动提醒机制': '增加逾期客户自动催办',
};

function toneForStatus(status) {
  if (status === '高') return 'high';
  if (status === '中') return 'medium';
  return 'low';
}

function cloneSnapshot(state) {
  return JSON.parse(JSON.stringify(state));
}

function App() {
  const [selectedProjectId, setSelectedProjectId] = useState('crm');
  const [rows, setRows] = useState(initialRows);
  const [steps, setSteps] = useState(initialSteps);
  const [suggestions, setSuggestions] = useState(initialSuggestions);
  const [changeLog, setChangeLog] = useState(initialChangeLog);
  const [summary, setSummary] = useState('已同步在右侧工作区创建字段、填入示例数据，并将高优先级客户突出显示。');
  const [statusMessage, setStatusMessage] = useState('优化字段逻辑中...');
  const [history, setHistory] = useState([]);

  const selectedProject = useMemo(
    () => baseProjects.find((project) => project.id === selectedProjectId) ?? baseProjects[0],
    [selectedProjectId],
  );

  const pushHistory = () => {
    setHistory((current) => [
      ...current,
      cloneSnapshot({ rows, steps, suggestions, changeLog, summary, statusMessage }),
    ]);
  };

  const handleOptimize = () => {
    pushHistory();
    setRows((currentRows) =>
      currentRows.map((row) =>
        row.priority === '高' ? { ...row, status: `${row.status} · 今日优先` } : row,
      ),
    );
    setSteps((currentSteps) =>
      currentSteps.map((step) => (step.id === 'logic' ? { ...step, state: 'done' } : step)),
    );
    setSuggestions((current) => [...current, '建立成交转介绍视图']);
    setChangeLog((current) => ['高优先级客户已标记为“今日优先”', ...current]);
    setSummary('AI 已将高优先级客户提到当天处理队列，并补充了下一轮建议。');
    setStatusMessage('已完成 4/4 步，等待你的下一步指令');
  };

  const handleChangeColumn = () => {
    pushHistory();
    setRows((currentRows) =>
      currentRows.map((row, index) => ({
        ...row,
        priority: index < 2 ? '高' : '中',
      })),
    );
    setChangeLog((current) => ['第 5 列：统一重写为 AI 建议优先级', ...current]);
    setSummary('AI 已直接改写优先级列，让工作区和中控状态保持一致。');
    setStatusMessage('已更新字段映射，请在右侧直接确认');
  };

  const handleApplySuggestion = (item) => {
    pushHistory();
    setSuggestions((current) => current.filter((suggestion) => suggestion !== item));
    setChangeLog((current) => [`已采纳建议：${item}`, ...current]);
    setSummary(`AI 已采纳“${item}”，并生成后续动作。`);
    setStatusMessage(`正在推进：${nextSuggestionMap[item] ?? item}`);
    if (item === '自动提醒机制') {
      setRows((currentRows) =>
        currentRows.map((row) =>
          row.status.includes('待回访') ? { ...row, status: '待回访 · 已计划提醒' } : row,
        ),
      );
    }
    if (nextSuggestionMap[item]) {
      setSuggestions((current) => [...current, nextSuggestionMap[item]]);
    }
  };

  const handleCellEdit = (rowId, field, value) => {
    setRows((currentRows) =>
      currentRows.map((row) => (row.id === rowId ? { ...row, [field]: value.trim() || row[field] } : row)),
    );
  };

  const handleRollback = () => {
    if (history.length === 0) {
      setStatusMessage('当前没有可回滚的 AI 操作');
      return;
    }

    const previous = history.at(-1);
    setHistory((current) => current.slice(0, -1));
    setRows(previous.rows);
    setSteps(previous.steps);
    setSuggestions(previous.suggestions);
    setChangeLog(previous.changeLog);
    setSummary(previous.summary);
    setStatusMessage('已回滚到上一步 AI 结果');
  };

  return (
    <div className="app-shell">
      <header className="topbar">
        <div>
          <p className="eyebrow">FlowDesk Workspace</p>
          <h1>AI 在工作，用户随时接管。</h1>
        </div>
        <div className="topbar-actions">
          <button className="ghost-button" type="button">分享视图</button>
          <button className="primary-button" type="button">+ 新建项目</button>
        </div>
      </header>

      <main className="workspace-grid">
        <aside className="panel nav-panel">
          <div className="panel-header">
            <div>
              <p className="panel-kicker">项目列表</p>
              <h2>当前任务</h2>
            </div>
            <button className="icon-button" aria-label="筛选项目" type="button">
              ⌕
            </button>
          </div>

          <div className="project-list">
            {baseProjects.map((project) => (
              <button
                className={`project-card ${project.id === selectedProjectId ? 'selected' : ''}`}
                key={project.id}
                onClick={() => setSelectedProjectId(project.id)}
                type="button"
              >
                <div>
                  <span className="project-icon">📁</span>
                  <div>
                    <strong>{project.name}</strong>
                    <p>{project.description}</p>
                  </div>
                </div>
                <span className={`status-pill ${project.tone}`}>{project.status}</span>
              </button>
            ))}
          </div>

          <button className="add-project-button" type="button">
            + 新建项目
          </button>
        </aside>

        <section className="panel center-panel">
          <div className="panel-header">
            <div>
              <p className="panel-kicker">AI 工作区</p>
              <h2>{selectedProject.name}</h2>
            </div>
            <span className="live-pill">● {statusMessage}</span>
          </div>

          <div className="ai-summary-card">
            <p className="muted-label">🤖 当前目标</p>
            <h3>正在帮你完成：{selectedProject.name}</h3>
            <p>
              中间区域不再是聊天窗口，而是可见的任务流。用户无需写复杂 prompt，直接看 AI
              在右侧如何落地结果。
            </p>
          </div>

          <div className="task-flow" aria-label="AI 任务流">
            {steps.map((step) => (
              <div className={`task-step ${step.state}`} key={step.id}>
                <span className="task-icon">{step.state === 'done' ? '✓' : '→'}</span>
                <span>{step.label}</span>
              </div>
            ))}
          </div>

          <div className="insight-grid">
            <article className="info-card">
              <p className="muted-label">📌 已完成</p>
              <h3>生成了基础客户表</h3>
              <p>{summary}</p>
            </article>

            <article className="info-card">
              <p className="muted-label">📌 下一步建议</p>
              <ol>
                {suggestions.map((item) => (
                  <li key={item}>
                    <button className="suggestion-button" onClick={() => handleApplySuggestion(item)} type="button">
                      {item}
                    </button>
                  </li>
                ))}
              </ol>
              <p className="hint">请选择下一步，或直接修改右侧表格。</p>
            </article>
          </div>

          <div className="quick-actions">
            <button className="primary-button" onClick={handleOptimize} type="button">👍 继续优化</button>
            <button className="ghost-button" onClick={handleChangeColumn} type="button">✏️ 改某列</button>
            <button className="ghost-button" onClick={handleRollback} type="button">🔙 回滚</button>
          </div>
        </section>

        <section className="panel table-panel">
          <div className="panel-header">
            <div>
              <p className="panel-kicker">表格工作区</p>
              <h2>可编辑客户表</h2>
            </div>
            <div className="table-actions">
              <button className="ghost-button" type="button">手动编辑</button>
              <button className="ghost-button" onClick={handleChangeColumn} type="button">AI 修改</button>
            </div>
          </div>

          <div className="binding-banner">
            🤖 已在右侧表格完成优化，<strong>请直接查看或修改</strong>
          </div>

          <div className="table-frame">
            <table>
              <thead>
                <tr>
                  <th>客户名</th>
                  <th>联系方式</th>
                  <th>跟进状态</th>
                  <th>销售负责人</th>
                  <th>优先级</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.id} className={row.priority === '高' ? 'priority-row' : ''}>
                    <td contentEditable onBlur={(event) => handleCellEdit(row.id, 'customer', event.currentTarget.textContent ?? '')} suppressContentEditableWarning>{row.customer}</td>
                    <td contentEditable onBlur={(event) => handleCellEdit(row.id, 'contact', event.currentTarget.textContent ?? '')} suppressContentEditableWarning>{row.contact}</td>
                    <td contentEditable onBlur={(event) => handleCellEdit(row.id, 'status', event.currentTarget.textContent ?? '')} suppressContentEditableWarning>{row.status}</td>
                    <td contentEditable onBlur={(event) => handleCellEdit(row.id, 'owner', event.currentTarget.textContent ?? '')} suppressContentEditableWarning>{row.owner}</td>
                    <td contentEditable onBlur={(event) => handleCellEdit(row.id, 'priority', event.currentTarget.textContent ?? '')} suppressContentEditableWarning>
                      <span className={`priority-badge ${toneForStatus(row.priority)}`}>
                        {row.priority}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="change-log-card">
            <p className="muted-label">🟡 AI 修改了</p>
            <ul>
              {changeLog.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        </section>
      </main>
    </div>
  );
}

export default App;
