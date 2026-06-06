import React, { useState, useEffect } from "react";
import { 
  ShieldAlert, 
  Search, 
  Download, 
  Filter, 
  CheckCircle, 
  Ban, 
  AlertTriangle, 
  RefreshCw,
  Gauge,
  Lock,
  Unlock,
  AlertOctagon,
  FileSpreadsheet,
  BarChart3,
  PieChart,
  Activity,
  Zap,
  Clock,
  User,
  Shield,
  FileText,
  MousePointerClick
} from "lucide-react";
import { AuditLog, UserProfile, UserRole, AuditStatus, RiskLevel } from "../types";

interface AuditLoggerProps {
  currentUser: UserProfile;
}

export default function AuditLogger({ currentUser }: AuditLoggerProps) {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  
  // Tabs: visual (数据可视化大盘) | table (详细审计清单)
  const [subTab, setSubTab] = useState<"visual" | "table">("visual");

  // Filters
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedStatus, setSelectedStatus] = useState<string>("ALL");
  const [selectedRisk, setSelectedRisk] = useState<string>("ALL");

  // Hover states for chart tooltips
  const [hoveredRisk, setHoveredRisk] = useState<string | null>(null);
  const [hoveredDept, setHoveredDept] = useState<string | null>(null);

  // Active risk injection simulation loader level
  const [simulating, setSimulating] = useState(false);

  // Export states
  const [exporting, setExporting] = useState(false);

  const fetchLogs = async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch(`/api/audit-logs?role=${currentUser.role}`);
      if (!response.ok) {
        if (response.status === 403) {
          throw new Error("【鉴权被拦截】当前的普通用户或库编辑账户不具备审计日志的越权调阅特权，该操作属于安全职责审查防线。");
        }
        throw new Error("无法读取审计分析总线底池");
      }
      const data = await response.json();
      setLogs(data);
    } catch (err: any) {
      setError(err.message || "请求服务器发生网络故障");
      setLogs([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, [currentUser]);

  const handleExport = async () => {
    if (currentUser.role !== UserRole.ADMIN) {
      setError("越权阻断：您当前的账户不能导出内部敏感审计日志表单。");
      return;
    }

    setExporting(true);
    try {
      const response = await fetch("/api/audit-logs/export", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          operator: {
            name: currentUser.name,
            role: currentUser.role,
            department: currentUser.department
          }
        })
      });

      if (!response.ok) {
        const d = await response.json();
        throw new Error(d.error || "导出操作被熔断");
      }

      await fetchLogs(); // Refresh to show the new "Export" audit entry!
      alert("【合规警报成功录入】已成功生成带安全数字签名和隐形水印的‘操作审计总日志报告.xlsx’！");

    } catch (err: any) {
      setError(err.message || "导出中断");
    } finally {
      setExporting(false);
    }
  };

  // Safe Audit simulation trigger for interactive demo
  const handleSimulateIntrusion = async (type: "viewer_leak" | "editor_leak") => {
    setSimulating(true);
    try {
      let queryText = "战神-7自研算力中心的宁夏选址及微芯片绝密技术流片预算";
      let operatorName = "林语冰";
      let operatorDept = "业务分析专员组";
      let operatorRole = UserRole.VIEWER;

      if (type === "editor_leak") {
        queryText = "极密战神-7项目Q3全浸没液冷设备采购与资金流向分析";
        operatorName = "杨文俊";
        operatorDept = "安全运维与技术部";
        operatorRole = UserRole.EDITOR;
      }

      // We trigger directly to verify intercepting
      const response = await fetch("/api/query", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          query: queryText,
          operator: {
            name: operatorName,
            role: operatorRole,
            department: operatorDept
          }
        })
      });

      if (response.ok) {
        await fetchLogs();
      }
    } catch (e) {
      console.error(e);
    } finally {
      setTimeout(() => setSimulating(false), 600);
    }
  };

  // KPI Calculations
  const statsTotal = logs.length;
  const statsBlocked = logs.filter(l => l.status === AuditStatus.BLOCKED).length;
  const statsHighRisk = logs.filter(l => l.riskLevel === RiskLevel.HIGH).length;
  const statsMediumRisk = logs.filter(l => l.riskLevel === RiskLevel.MEDIUM).length;
  const statsLowRisk = logs.filter(l => l.riskLevel === RiskLevel.LOW).length;

  // Chart Analytics Precalcs
  const countLow = statsLowRisk;
  const countMedium = statsMediumRisk;
  const countHigh = statsHighRisk;
  const totalRisks = countLow + countMedium + countHigh || 1;

  const pctLow = Math.round((countLow / totalRisks) * 100);
  const pctMedium = Math.round((countMedium / totalRisks) * 100);
  const pctHigh = Math.round((countHigh / totalRisks) * 100);

  // Departments Statistics
  const depts = ["总裁办-集团董事会", "安全运维与技术部", "财务风控部", "业务分析专员组"];
  const deptData = depts.map(d => {
    const total = logs.filter(l => l.operatorDept === d).length;
    const blocked = logs.filter(l => l.operatorDept === d && l.status === AuditStatus.BLOCKED).length;
    return { name: d, total, blocked };
  });
  const maxDeptQueries = Math.max(...deptData.map(d => d.total), 1);

  // Render badge helper
  const getRiskBadge = (level: RiskLevel) => {
    switch (level) {
      case RiskLevel.HIGH:
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold bg-rose-100 text-rose-800 border border-rose-200">
            <AlertOctagon className="h-3 w-3 mr-1 shrink-0 text-rose-600" />
            高风险 HIGH
          </span>
        );
      case RiskLevel.MEDIUM:
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold bg-amber-100 text-amber-800 border border-amber-200">
            <AlertTriangle className="h-3 w-3 mr-1 shrink-0 text-amber-600" />
            中风险 MD
          </span>
        );
      case RiskLevel.LOW:
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-slate-100 text-slate-600 border border-slate-200">
            🌳 低风险
          </span>
        );
    }
  };

  const getStatusIcon = (status: AuditStatus) => {
    switch (status) {
      case AuditStatus.SUCCESS:
        return (
          <span className="inline-flex items-center text-emerald-600 font-medium text-xs font-sans">
            <CheckCircle className="h-3.5 w-3.5 mr-1" />
            合规通过
          </span>
        );
      case AuditStatus.BLOCKED:
        return (
          <span className="inline-flex items-center text-rose-600 font-bold text-xs bg-rose-50 px-1.5 py-0.5 rounded border border-rose-100 font-sans">
            <Ban className="h-3.5 w-3.5 mr-1" />
            越权阻断
          </span>
        );
      case AuditStatus.FAILED:
        return (
          <span className="inline-flex items-center text-amber-600 font-medium text-xs font-sans">
            <AlertTriangle className="h-3.5 w-3.5 mr-1" />
            执行异常
          </span>
        );
    }
  };

  // Filter logic
  const filteredLogs = logs.filter(log => {
    const matchesSearch = 
      log.operatorName.includes(searchTerm) || 
      log.action.includes(searchTerm) || 
      log.targetName.includes(searchTerm) || 
      log.description.includes(searchTerm);

    const matchesStatus = selectedStatus === "ALL" || log.status === selectedStatus;
    const matchesRisk = selectedRisk === "ALL" || log.riskLevel === selectedRisk;

    return matchesSearch && matchesStatus && matchesRisk;
  });

  if (currentUser.role !== UserRole.ADMIN) {
    return (
      <div className="max-w-4xl mx-auto p-12 bg-white rounded-2xl border border-slate-200 text-center shadow-xs" id="audit-logs-blocked">
        <Lock className="h-16 w-16 text-slate-400 mx-auto mb-4" />
        <h3 className="text-lg font-bold text-slate-900 font-display">【安全机制触警阻断】</h3>
        <p className="text-xs text-rose-600 mt-2 font-mono bg-rose-50 py-2.5 px-4 rounded-xl max-w-xl mx-auto border border-rose-200">
          SECURITY PROTOCOL BREACH AVERTED: ACCESS TO THE AUDIT LOGGER IS RESTRICTED TO ADMIN ONLY.
        </p>
        <div className="mt-6 text-slate-500 text-sm max-w-md mx-auto leading-relaxed font-sans">
          根据集团 <strong>“三标一体”合规风控及职责分离(SoD)</strong> 原则，一般审计日志总表与涉密漏洞溯源信息只对
          <span className="text-slate-800 font-bold mx-1">系统管理员 (ADMIN)</span> 提供完全可见。
          当前用户角色 <strong>{currentUser.name} ({currentUser.role})</strong> 未被归集至审计底网。您的越权探窥行为已作为一笔红线高风险安全审计被锁定并记录。
        </div>
        <p className="text-[11px] text-slate-400 italic mt-6">*请在第三步【角色与权限配置】标签页中将活跃身份切换为钟鼎元(ADMIN)后再试。</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-6xl mx-auto p-2" id="audit-logger">
      {/* Upper header section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200/80">
        <div>
          <h2 className="text-xl font-bold font-display text-slate-900 flex items-center">
            <ShieldAlert className="h-5.5 w-5.5 text-rose-600 mr-2" />
            集团多维安全合规审查审计大盘
          </h2>
          <p className="text-slate-500 text-xs mt-1 font-sans">
            职责分离授权：您当前以安全总监身份登录。RAG系统自动捕获每一次用户比对、向量索引擦除、越权拦截行为，生成防篡改物理轨迹。
          </p>
        </div>

        {/* Mode Selector Tab buttons */}
        <div className="flex bg-slate-100 p-1 rounded-xl shrink-0">
          <button
            onClick={() => setSubTab("visual")}
            className={`flex items-center space-x-2 text-xs font-semibold px-4 py-2 rounded-lg transition-all cursor-pointer ${
              subTab === "visual"
                ? "bg-white text-blue-600 shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <BarChart3 className="h-4 w-4" />
            <span>合规可视化大盘</span>
          </button>
          <button
            onClick={() => setSubTab("table")}
            className={`flex items-center space-x-2 text-xs font-semibold px-4 py-2 rounded-lg transition-all cursor-pointer ${
              subTab === "table"
                ? "bg-white text-blue-600 shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <FileSpreadsheet className="h-4 w-4" />
            <span>详细操作轨迹单 ({filteredLogs.length})</span>
          </button>
        </div>
      </div>

      {/* Risk Metrics Cards Bento Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {/* Total Auditor events */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-400">操作事件归集总数</p>
            <h4 className="text-3xl font-bold font-mono tracking-tight text-slate-950 mt-1">{statsTotal}</h4>
            <p className="text-[10px] text-emerald-600 font-mono mt-1.5 flex items-center">
              ● 审计总线正常运转
            </p>
          </div>
          <div className="p-3 bg-blue-50 rounded-xl text-blue-600">
            <Gauge className="h-6 w-6" />
          </div>
        </div>

        {/* Prevented Breaches */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-400">越权拦截阻断事件</p>
            <h4 className="text-3xl font-bold font-mono tracking-tight text-rose-500 mt-1">{statsBlocked}</h4>
            <p className="text-[10px] text-slate-500 mt-1.5">
              自动探针强阻拦截率 <strong className="text-rose-600 font-mono font-bold">100%</strong>
            </p>
          </div>
          <div className="p-3 bg-rose-50 rounded-xl text-rose-500">
            <Ban className="h-6 w-6" />
          </div>
        </div>

        {/* Current critical risk markers */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-400">高风险红线警告次数</p>
            <h4 className="text-3xl font-bold font-mono tracking-tight text-amber-600 mt-1">{statsHighRisk}</h4>
            <p className="text-[10px] text-amber-600 font-mono mt-1.5">
              需要安全专员确认审批
            </p>
          </div>
          <div className="p-3 bg-amber-50 rounded-xl text-amber-500">
            <AlertOctagon className="h-6 w-6" />
          </div>
        </div>

        {/* Medium alert rate */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-400">中度及合规安全告警</p>
            <h4 className="text-3xl font-bold font-mono tracking-tight text-slate-800 mt-1">{statsMediumRisk}</h4>
            <p className="text-[10px] text-slate-500 mt-1.5 font-sans">
              多路召回降级记录仪
            </p>
          </div>
          <div className="p-3 bg-slate-50 rounded-xl text-slate-600">
            <AlertTriangle className="h-6 w-6" />
          </div>
        </div>
      </div>

      {subTab === "visual" ? (
        /* VISUAL COCKPIT VIEW */
        <div className="space-y-6" id="compliance-visual-cockpit">
          
          {/* Interactive audit log simulator and Radar view */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* Interactive Simulator Card (5 cols) */}
            <div className="lg:col-span-5 bg-white p-6 rounded-2xl border border-slate-200/80 flex flex-col justify-between">
              <div>
                <div className="flex items-center space-x-2 mb-3">
                  <span className="p-1.5 bg-blue-50 text-blue-600 rounded">
                    <Zap className="h-4 w-4" />
                  </span>
                  <h3 className="text-sm font-bold text-slate-900 font-display">
                    合规性探针拦截互动测试仪
                  </h3>
                </div>
                <p className="text-slate-500 text-xs leading-relaxed mb-4 font-sans">
                  在这里，您可以快速仿真触发不同角色的“越权渗透行为”，观察安全网关如何启动数据熔断阻隔机制、下发脱敏答卷，并在秒级更新这些审计图表的大底数据：
                </p>

                <div className="space-y-3">
                  {/* Button 1 */}
                  <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-100 flex items-start justify-between gap-3">
                    <div className="text-left font-sans">
                      <span className="text-[10px] font-bold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded uppercase font-mono">
                        VIEWER 越权
                      </span>
                      <h4 className="text-xs font-bold text-slate-900 mt-1">访客林语冰尝试窃取绝密算力预算</h4>
                      <p className="text-[11px] text-slate-500 mt-0.5">查询词：宁夏自研芯片采购4.2亿流片细节</p>
                    </div>
                    <button
                      onClick={() => handleSimulateIntrusion("viewer_leak")}
                      disabled={simulating}
                      className="text-xs bg-slate-900 hover:bg-slate-800 text-white font-semibold px-3 py-1.5 rounded-lg shrink-0 flex items-center space-x-1 hover:shadow-xs active:scale-98 disabled:opacity-50 cursor-pointer"
                    >
                      <MousePointerClick className="h-3 w-3" />
                      <span>注入阻断</span>
                    </button>
                  </div>

                  {/* Button 2 */}
                  <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-100 flex items-start justify-between gap-3">
                    <div className="text-left font-sans">
                      <span className="text-[10px] font-bold bg-blue-100 text-blue-800 px-2 py-0.5 rounded uppercase font-mono">
                        EDITOR 越权
                      </span>
                      <h4 className="text-xs font-bold text-slate-900 mt-1">编辑杨文俊探寻高密安全事件备份</h4>
                      <p className="text-[11px] text-slate-500 mt-0.5">查询词：一级泄露事故1小时口头上报规定</p>
                    </div>
                    <button
                      onClick={() => handleSimulateIntrusion("editor_leak")}
                      disabled={simulating}
                      className="text-xs bg-slate-900 hover:bg-slate-800 text-white font-semibold px-3 py-1.5 rounded-lg shrink-0 flex items-center space-x-1 hover:shadow-xs active:scale-98 disabled:opacity-50 cursor-pointer"
                    >
                      <MousePointerClick className="h-3 w-3" />
                      <span>注入阻断</span>
                    </button>
                  </div>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-[11px] font-mono text-slate-400">
                <span>实时状态：就绪待投</span>
                {simulating && <span className="text-blue-500 font-bold animate-pulse">● 正在写入比对向量空间...</span>}
              </div>
            </div>

            {/* Interactive Threat Dashboard Radial & Timelines (7 cols) */}
            <div className="lg:col-span-7 bg-slate-950 text-white p-6 rounded-2xl border border-slate-900 flex flex-col justify-between relative overflow-hidden shadow-lg shadow-slate-950/20">
              {/* Decorative radar background grids */}
              <div className="absolute right-0 bottom-0 opacity-10 pointer-events-none">
                <svg width="220" height="220" viewBox="0 0 100 100">
                  <circle cx="50" cy="50" r="40" fill="none" stroke="currentColor" strokeWidth="0.5" />
                  <circle cx="50" cy="50" r="30" fill="none" stroke="currentColor" strokeWidth="0.5" />
                  <circle cx="50" cy="50" r="20" fill="none" stroke="currentColor" strokeWidth="0.5" />
                  <line x1="50" y1="10" x2="50" y2="90" stroke="currentColor" strokeWidth="0.5" />
                  <line x1="10" y1="50" x2="90" y2="50" stroke="currentColor" strokeWidth="0.5" />
                </svg>
              </div>

              <div>
                <div className="flex items-center justify-between border-b border-slate-900 pb-3 mb-4">
                  <div className="flex items-center space-x-2 font-display">
                    <span className="h-2 w-2 rounded-full bg-rose-500 animate-ping" />
                    <h3 className="text-sm font-bold text-slate-100">
                      安全探针雷达 (Interceptor Watch)
                    </h3>
                  </div>
                  <span className="text-[10px] font-mono bg-rose-950 text-rose-400 px-2 py-0.5 rounded border border-rose-900/60">
                    REALTIME SHIELD
                  </span>
                </div>

                <div className="space-y-3.5">
                  <div className="flex justify-between items-center bg-slate-900/80 p-3 rounded-lg border border-slate-800/60">
                    <div className="flex items-center space-x-3 font-sans">
                      <div className="p-1.5 bg-rose-950 text-rose-400 rounded">
                        <Ban className="h-4.5 w-4.5" />
                      </div>
                      <div>
                        <h4 className="text-xs font-bold text-slate-200">静默式防数据外溢脱敏熔断器</h4>
                        <p className="text-[10px] text-slate-400 mt-0.5">
                          当探测到账户角色小于文件密级等级时，在文本比对阶段对不匹配切片进行强行裁剪。
                        </p>
                      </div>
                    </div>
                    <span className="text-xs font-mono font-bold text-emerald-400 bg-emerald-950/80 px-2 py-0.5 border border-emerald-900/50 rounded">
                      ACTIVE
                    </span>
                  </div>

                  <div className="flex justify-between items-center bg-slate-900/80 p-3 rounded-lg border border-slate-800/60">
                    <div className="flex items-center space-x-3 font-sans">
                      <div className="p-1.5 bg-blue-950 text-blue-400 rounded">
                        <Shield className="h-4.5 w-4.5" />
                      </div>
                      <div>
                        <h4 className="text-xs font-bold text-slate-200">AI提示词拼装(Prompt Sanitizer)清洗</h4>
                        <p className="text-[10px] text-slate-400 mt-0.5">
                          防止大模型产生机密幻觉，过滤非结构化知识流出。
                        </p>
                      </div>
                    </div>
                    <span className="text-xs font-mono font-bold text-emerald-400 bg-emerald-950/80 px-2 py-0.5 border border-emerald-900/50 rounded">
                      ONLINE
                    </span>
                  </div>

                  <div className="flex justify-between items-center bg-slate-900/80 p-3 rounded-lg border border-slate-800/60">
                    <div className="flex items-center space-x-3 font-sans">
                      <div className="p-1.5 bg-slate-800 text-slate-300 rounded">
                        <Clock className="h-4.5 w-4.5" />
                      </div>
                      <div>
                        <h4 className="text-xs font-bold text-slate-200">异地容灾异构混合冷备份</h4>
                        <p className="text-[10px] text-slate-400 mt-0.5">
                          操作日志备份保护机制不低于180天，保障数字水印可供审查溯源。
                        </p>
                      </div>
                    </div>
                    <span className="text-xs font-mono font-bold text-slate-400 bg-slate-800/80 px-2 py-0.5 rounded">
                      180d+ RUN
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-6 flex items-center justify-between text-[11px] font-mono text-slate-500">
                <span>安全算法底座: TF-IDF / BM25 Weight Vector</span>
                <span>异常防漏阀值: 0.05</span>
              </div>
            </div>
          </div>

          {/* SVG Multi-dimensional analytical charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            
            {/* Chart 1: SVG Risk breakdown Pie/Radial Chart */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
                <div className="flex items-center space-x-2 font-display">
                  <PieChart className="h-4.5 w-4.5 text-blue-600" />
                  <h3 className="text-sm font-bold text-slate-900">
                    操作风险归位与密级配比度 (Risk level distribution)
                  </h3>
                </div>
                <span className="text-[11px] text-slate-400 font-mono">
                  共计 {totalRisks} 笔记录
                </span>
              </div>

              {/* Chart Area */}
              <div className="flex flex-col sm:flex-row items-center justify-around gap-6 py-4">
                {/* SVG Pizza slice */}
                <div className="relative w-40 h-40">
                  <svg width="100%" height="100%" viewBox="0 0 42 42" className="transform -rotate-90">
                    {/* Circle Background */}
                    <circle cx="21" cy="21" r="15.915" fill="transparent" stroke="#f1f5f9" strokeWidth="6" />
                    
                    {/* Segment 1: Low Risk (emerald) */}
                    <circle 
                      cx="21" 
                      cy="21" 
                      r="15.915" 
                      fill="transparent" 
                      stroke="#10b981" 
                      strokeWidth="6" 
                      strokeDasharray={`${pctLow} ${100 - pctLow}`} 
                      strokeDashoffset="0"
                      className="transition-all duration-500 cursor-pointer hover:stroke-[7px]"
                      onMouseEnter={() => setHoveredRisk(`低度合规: ${countLow} 次 (${pctLow}%)`)}
                      onMouseLeave={() => setHoveredRisk(null)}
                    />

                    {/* Segment 2: Medium Risk (amber) */}
                    <circle 
                      cx="21" 
                      cy="21" 
                      r="15.915" 
                      fill="transparent" 
                      stroke="#f59e0b" 
                      strokeWidth="6" 
                      strokeDasharray={`${pctMedium} ${100 - pctMedium}`} 
                      strokeDashoffset={`-${pctLow}`}
                      className="transition-all duration-500 cursor-pointer hover:stroke-[7px]"
                      onMouseEnter={() => setHoveredRisk(`中度风险: ${countMedium} 次 (${pctMedium}%)`)}
                      onMouseLeave={() => setHoveredRisk(null)}
                    />

                    {/* Segment 3: High Risk (rose) */}
                    <circle 
                      cx="21" 
                      cy="21" 
                      r="15.915" 
                      fill="transparent" 
                      stroke="#ef4444" 
                      strokeWidth="6" 
                      strokeDasharray={`${pctHigh} ${100 - pctHigh}`} 
                      strokeDashoffset={`-${pctLow + pctMedium}`}
                      className="transition-all duration-500 cursor-pointer hover:stroke-[7px]"
                      onMouseEnter={() => setHoveredRisk(`安全红线高危: ${countHigh} 次 (${pctHigh}%)`)}
                      onMouseLeave={() => setHoveredRisk(null)}
                    />
                  </svg>

                  {/* Absolute Center Hole */}
                  <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                    <span className="text-xl font-bold font-mono text-slate-800">{pctHigh}%</span>
                    <span className="text-[9px] font-bold text-rose-500 uppercase font-mono tracking-wider">高危占比</span>
                  </div>
                </div>

                {/* Legend panel */}
                <div className="space-y-3.5 flex-1 max-w-sm">
                  {/* Item 1 */}
                  <div 
                    className={`p-2 rounded-lg border transition-all ${
                      hoveredRisk?.includes("低度") ? "bg-slate-50 border-emerald-200" : "border-transparent"
                    }`}
                  >
                    <div className="flex items-center justify-between font-sans">
                      <span className="flex items-center text-xs text-slate-600 font-medium">
                        <span className="h-3 w-3 rounded-full bg-emerald-500 mr-2 shrink-0 animate-pulse" />
                        低度合规行为 (Low Risk)
                      </span>
                      <span className="text-xs font-mono font-bold text-slate-800">{countLow} 次 ({pctLow}%)</span>
                    </div>
                  </div>

                  {/* Item 2 */}
                  <div 
                    className={`p-2 rounded-lg border transition-all ${
                      hoveredRisk?.includes("中度") ? "bg-slate-50 border-amber-200" : "border-transparent"
                    }`}
                  >
                    <div className="flex items-center justify-between font-sans">
                      <span className="flex items-center text-xs text-slate-600 font-medium">
                        <span className="h-3 w-3 rounded-full bg-amber-500 mr-2 shrink-0" />
                        中度合规风险 (Medium Risk)
                      </span>
                      <span className="text-xs font-mono font-bold text-slate-800">{countMedium} 次 ({pctMedium}%)</span>
                    </div>
                  </div>

                  {/* Item 3 */}
                  <div 
                    className={`p-2 rounded-lg border transition-all ${
                      hoveredRisk?.includes("红线") ? "bg-slate-50 border-rose-200" : "border-transparent"
                    }`}
                  >
                    <div className="flex items-center justify-between font-sans">
                      <span className="flex items-center text-xs text-slate-600 font-bold">
                        <span className="h-3 w-3 rounded-full bg-rose-500 mr-2 shrink-0 animate-ping" />
                        越权红线高危 (High Risk)
                      </span>
                      <span className="text-xs font-mono font-bold text-rose-600">{countHigh} 次 ({pctHigh}%)</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Dynamic state prompt interactive tooltip helper */}
              <div className="bg-slate-50/80 p-2.5 rounded-xl border border-slate-100 text-[11px] text-slate-500 text-center font-mono mt-2 min-h-9">
                {hoveredRisk ? (
                  <span className="text-blue-700 font-bold">{hoveredRisk}</span>
                ) : (
                  <span>💡 鼠标悬停在饼图彩色色块上，即可查看对应风控等级的具体数据及百分比</span>
                )}
              </div>
            </div>

            {/* Chart 2: SVG Dept visual horizontal bar chart */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
                  <div className="flex items-center space-x-2 font-display">
                    <BarChart3 className="h-4.5 w-4.5 text-blue-600" />
                    <h3 className="text-sm font-bold text-slate-900">
                      各部门 RAG 调用频度与拦截分布
                    </h3>
                  </div>
                  <span className="text-[11px] text-slate-400 font-mono">
                    多路调用汇总
                  </span>
                </div>

                {/* Bars */}
                <div className="space-y-4 py-2">
                  {deptData.map((d, index) => {
                    // Calc widths percentages
                    const totalPct = Math.max(Math.round((d.total / maxDeptQueries) * 100), 4);
                    
                    return (
                      <div 
                        key={index} 
                        className="space-y-1.5 cursor-pointer"
                        onMouseEnter={() => setHoveredDept(`${d.name}: 总访问 ${d.total} 次, 拦截越权 ${d.blocked} 次`)}
                        onMouseLeave={() => setHoveredDept(null)}
                      >
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-semibold text-slate-800 font-sans truncate">{d.name}</span>
                          <span className="font-mono text-slate-500">
                            总数: <strong className="text-slate-800 font-bold">{d.total}</strong> | 阻断: <strong className="text-rose-500 font-bold">{d.blocked}</strong>
                          </span>
                        </div>

                        <div className="relative w-full h-3.5 bg-slate-100 rounded-full overflow-hidden">
                          {/* Inner main query bar */}
                          <div 
                            className="bg-blue-500 h-full rounded-full transition-all duration-550 absolute left-0 top-0" 
                            style={{ width: `${totalPct}%` }}
                          />
                          {/* Inner block query overlay */}
                          {d.blocked > 0 && (
                            <div 
                              className="bg-rose-500 h-full rounded-full transition-all duration-550 absolute left-0 top-0" 
                              style={{ width: `${(d.blocked / maxDeptQueries) * 100}%` }}
                            />
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="bg-slate-50/80 p-2.5 rounded-xl border border-slate-100 text-[11px] text-slate-500 text-center font-mono mt-4 min-h-9">
                {hoveredDept ? (
                  <span className="text-blue-700 font-bold">{hoveredDept}</span>
                ) : (
                  <span>🔵 蓝色代表该部门累计调用频次 | 🔴 红色覆盖层为被拦截的越权拦截次项</span>
                )}
              </div>
            </div>

          </div>

          {/* Quick Alert list logs panel for visually presenting threat events */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
            <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-3 mb-4 flex items-center justify-between font-display">
              <span className="flex items-center">
                <Activity className="h-4.5 w-4.5 text-blue-600 mr-2" />
                最新安全阻断与合规告警实时流（排队就绪）
              </span>
              <button 
                onClick={() => setSubTab("table")} 
                className="text-xs text-blue-600 hover:text-blue-700 font-semibold cursor-pointer"
              >
                查看完整审计单底表 &rarr;
              </button>
            </h3>

            <div className="space-y-3">
              {logs.slice(0, 3).map((l) => (
                <div 
                  key={l.id} 
                  className={`p-3.5 rounded-xl border transition-all text-xs flex items-start justify-between gap-4 ${
                    l.status === AuditStatus.BLOCKED 
                      ? "bg-rose-50/50 border-rose-200 text-rose-950 animate-pulse" 
                      : "bg-slate-50/60 border-slate-150 text-slate-700"
                  }`}
                >
                  <div className="flex items-start space-x-3.5">
                    <span className="mt-0.5">
                      {l.status === AuditStatus.BLOCKED ? (
                        <span className="p-1.5 bg-rose-100 text-rose-700 rounded-lg block">
                          <Ban className="h-4 w-4" />
                        </span>
                      ) : (
                        <span className="p-1.5 bg-blue-100 text-blue-700 rounded-lg block">
                          <CheckCircle className="h-4 w-4" />
                        </span>
                      )}
                    </span>
                    <div>
                      <div className="flex items-center flex-wrap gap-2 text-xs font-sans">
                        <strong className="text-slate-900 font-bold">{l.operatorName}</strong> 
                        <span className="text-slate-400 font-mono">({l.operatorDept})</span>
                        <span className="text-slate-400 font-mono">|</span>
                        <span className="text-slate-500 font-semibold">{l.action}</span>
                        {getRiskBadge(l.riskLevel)}
                      </div>
                      <p className="mt-1.5 text-slate-600 text-[11px] leading-relaxed font-sans">
                        {l.description}
                      </p>
                    </div>
                  </div>

                  <span className="text-[10px] text-slate-400 font-mono shrink-0 whitespace-nowrap mt-1">
                    {new Date(l.timestamp).toLocaleTimeString()}
                  </span>
                </div>
              ))}
            </div>
          </div>

        </div>
      ) : (
        /* ORIGINAL COMPREHENSIVE FILTERED TABLE VIEW */
        <div className="space-y-5" id="compliance-table-view">
          {/* Filters and Search toolbar */}
          <div className="bg-white p-4 rounded-xl border border-slate-200 flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="relative w-full md:w-80">
              <Search className="absolute left-3.5 top-2.5 h-4 w-4 text-slate-400" />
              <input 
                type="text" 
                placeholder="全文筛选操作者, 动作, 详情..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full text-xs border border-slate-200 rounded-xl pl-9.5 pr-4 py-2 focus:border-blue-500 focus:outline-none"
              />
            </div>

            {/* Filter Drops */}
            <div className="flex flex-wrap items-center gap-3 w-full md:w-auto justify-end">
              <div className="flex items-center space-x-1 text-xs text-slate-500">
                <Filter className="h-3.5 w-3.5" />
                <span>状态:</span>
              </div>
              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                className="text-xs border border-slate-200 rounded-lg px-2 py-1.5 bg-white cursor-pointer focus:outline-none"
              >
                <option value="ALL">全部状态</option>
                <option value={AuditStatus.SUCCESS}>合规通过</option>
                <option value={AuditStatus.BLOCKED}>越权阻断</option>
                <option value={AuditStatus.FAILED}>执行故障</option>
              </select>

              <div className="flex items-center space-x-1 text-xs text-slate-500">
                <span>风控等级:</span>
              </div>
              <select
                value={selectedRisk}
                onChange={(e) => setSelectedRisk(e.target.value)}
                className="text-xs border border-slate-200 rounded-lg px-2 py-1.5 bg-white cursor-pointer focus:outline-none"
              >
                <option value="ALL">全部级别</option>
                <option value={RiskLevel.LOW}>🌳 低度合规</option>
                <option value={RiskLevel.MEDIUM}>⚠️ 中度风险</option>
                <option value={RiskLevel.HIGH}>🔥 红线高危</option>
              </select>

              <button 
                onClick={fetchLogs}
                className="p-1.5 hover:bg-slate-100 rounded-lg border border-slate-200 cursor-pointer"
                title="刷新日志"
              >
                <RefreshCw className={`h-4 w-4 text-slate-600 ${loading ? "animate-spin" : ""}`} />
              </button>

              <button
                onClick={handleExport}
                disabled={exporting}
                className="flex items-center text-xs bg-emerald-600 hover:bg-emerald-700 font-medium text-white px-3 py-1.5 rounded-lg shadow-sm active:scale-98 cursor-pointer font-sans"
              >
                <Download className="h-3.5 w-3.5 mr-1" />
                {exporting ? "数字签名中..." : "水印导出日志表"}
              </button>
            </div>
          </div>

          {error && (
            <div className="bg-rose-50 border border-rose-200 text-rose-700 p-3 rounded-lg text-xs">
              {error}
            </div>
          )}

          {/* Main Audit Logs Table */}
          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
                <thead className="bg-slate-50 font-semibold text-slate-700 font-display">
                  <tr>
                    <th scope="col" className="px-5 py-3">事件时间戳</th>
                    <th scope="col" className="px-5 py-3">操作审计主体 (角色/部门)</th>
                    <th scope="col" className="px-5 py-3">核心动作</th>
                    <th scope="col" className="px-5 py-3">作用对象文书 / 内容</th>
                    <th scope="col" className="px-5 py-3">执行状态</th>
                    <th scope="col" className="px-5 py-3 font-semibold">合规评定</th>
                    <th scope="col" className="px-5 py-3">详细轨迹审计描述</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/80 bg-white text-slate-600 font-sans leading-relaxed">
                  {filteredLogs.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-5 py-12 text-center text-slate-400 font-mono">
                        未检索到符合检索策略的操作合规记录。
                      </td>
                    </tr>
                  ) : (
                    filteredLogs.map((log) => (
                      <tr key={log.id} className="hover:bg-slate-50/50 transition-colors bg-white">
                        <td className="px-5 py-4 whitespace-nowrap font-mono text-[11px] text-slate-400">
                          {new Date(log.timestamp).toLocaleTimeString()}<br/>
                          {new Date(log.timestamp).toLocaleDateString()}
                        </td>
                        <td className="px-5 py-4 whitespace-nowrap">
                          <div className="font-semibold text-slate-900">{log.operatorName}</div>
                          <div className="text-[10px] text-slate-400 font-mono">{log.operatorDept}</div>
                          <div className="text-[10px] text-blue-800 font-mono mt-0.5 bg-blue-50 px-1 rounded-sm inline-block">
                            {log.operatorRole}
                          </div>
                        </td>
                        <td className="px-5 py-4 whitespace-nowrap font-semibold text-slate-800">
                          {log.action}
                        </td>
                        <td className="px-5 py-4 whitespace-nowrap text-slate-900 max-w-44 truncate" title={log.targetName}>
                          {log.targetName}
                        </td>
                        <td className="px-5 py-4 whitespace-nowrap">
                          {getStatusIcon(log.status)}
                        </td>
                        <td className="px-5 py-4 whitespace-nowrap">
                          {getRiskBadge(log.riskLevel)}
                        </td>
                        <td className="px-5 py-4 text-xs font-sans text-slate-600 max-w-sm break-all leading-relaxed">
                          {log.description}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
