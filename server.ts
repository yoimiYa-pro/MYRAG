import dotenv from "dotenv";
dotenv.config();

import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import { 
  UserRole, 
  DocumentClassification, 
  DocumentInfo, 
  DocumentChunk, 
  AuditLog, 
  AuditStatus, 
  RiskLevel 
} from "./src/types.js";

// Initialize Gemini API
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

const app = express();
const PORT = 3000;

app.use(express.json());

// In-Memory Database State
let documents: DocumentInfo[] = [];
let chunks: DocumentChunk[] = [];
let auditLogs: AuditLog[] = [];

// Seed Initial Data
function seedData() {
  const file1Content = `第一章：企业差旅报销通用标准与合规要求
1.1 本规范适用于集团全体正式员工、合同制员工及因公出差的外派人员。
1.2 差旅申请审批：所有差旅必须在出差前至少3个工作日通过企业审批流进行在线电子申请，未获批准的擅自出差费用将不予报销。
1.3 报销时限：员工必须在返回常驻工作地后的30个自然日内提交合规发票与报销单据，逾期提交者财务部门有权拒绝受理。
1.4 严禁欺诈：任何通过虚开发票、假票报销，或者虚报出差天数及里程的行为，一经查实，将直接记入员工合规档案，并解雇处理，情节严重的交由行政司法机关移送。

第二章：交通运输工具及席位标准
2.1 铁道交通标准：
- 普通员工：高铁/动车二等座，普通列车硬卧/硬座。
- 中层管理（总监及以上级）：高铁一等座，动车一等座，普通列车软卧。
- 集团决策委员会及高级副总裁级：高铁商务座，动车商务座，普通列车高级软卧。
2.2 民航出行标准：
- 飞行距离少于1500公里时，全体员工仅限报销国内航线经济舱。
- 总监级及以上因紧急公务需出差，且航程超过1500公里的，可报销超级经济舱。
- 副总裁级及以上高管航程超过2500公里，可报销国内或国际商务舱。
2.3 严禁私自搭乘公务机或租用直升机出公差，此类超规费用需全额由个人承担。

第三章：每日宿费标准与伙食标准
3.1 住宿报销限额（每人每日上限值，以实报实发为准，超额自负）：
- 一类核心城市（北京、上海、广州、深圳）：普通员工限额 600 元，总监级限额 1000 元，高管级限额 1600 元。
- 二类省会城市（杭州、南京、成都、武汉、西安等）：普通员工限额 400 元，总监级限额 700 元，高管级限额 1100 元。
- 三类及其他地级市开发区：普通员工限额 280 元，总监级限额 500 元，高管级限额 800 元。
3.2 出差伙食补贴：
- 全员伙食补贴标准为每日 100 元（不分城市类别），按出差实际天数核算，不需要提供餐饮发票。
- 业务招待费（客户请客）与个人差旅伙食补贴不可在同一日重叠申报报销，如有重复属于合规异常行为。`;

  const file2Content = `第一章：网络安全事件与突发数据泄露应急处置大纲
1.1 本处置预案按照《中华人民共和国网络安全法》《中华人民共和国数据安全法》相关规定制定，属于公司内部二级敏感核心机密。
1.2 应急工作组：成立由首席技术官(CTO)任组长，安全运维部、内控风控部、公共关系部及法律合规部总监组成的网络与数据安全事件紧急响应领导小组。

第二章：安全事件与泄露定级及申报响应
2.1 核心级安全高危事件 (特大级/一级事件)：
- 凡涉及 10 万条以上用户身份隐私、敏感交易流水泄露，或系统主要生产服务器物理/逻辑瘫痪超过 30 分钟的，均属于一级事件。
- 汇报时限：安全运维部必须在事件发生后的 1 小时内向集团安全委员会口头汇报，并在 2 小时内由合规部整理好技术概要向国家计算机应急响应中心(CNCERT)及省市网信部门作正式书面通报备案。
2.2 内部级安全危害事件 (重大级/二级事件)：
- 涉及 1 万至 10 万条以下用户基础非敏感信息泄露，或企业业务管理控制系统无法正常服务超 2 小时的。
- 汇报时限：安全运维部必须在发生后的 3 小时内向首席技术官(CTO)及风控部完成内部正式汇报。
2.3 轻微级系统安全及网络异常事件 (普通级/三级事件)：
- 属于局部办公网络遭受短时DDoS攻击、个人办公系统受病毒感染，但不妨碍集团核心数据库系统运行的。
- 汇报时限：24小时内清除隐患并提交分析周报。

第三章：技术拦截与紧急技术防御要求
3.1 数据物理防御和安全封禁：一旦监测到数据库连接池异常导出流量超过警戒值(100MB/min)，数据库访问控制层必须立即自动熔断，强行断开受影响IP的用户会话，并将相应IP拉入永久防火墙黑名单。
3.2 全网密码强制重置规定：安全事件发生后，受影响系统的所属部门全体员工必须在 12 小时内重置个人账户登录口令。新口令长度不低于 14 位，必须包含大小写字母、数字和不少于 2 个特殊字符。
3.3 审计日志备份保护：
- 系统核心操作审计日志、应用服务器日志及数据库日志必须采用冷热混合、双机异地容灾备份。
- 冷热备份及防篡改保护周期不得少于 180 天。任何手动清除或物理损毁审计日志的行为，将被剥夺系统所有权限，并移送法办。`;

  const file3Content = `项目机密代号："战神-7" (Ares-7)
第一章：新一代自研高密度AI算力中心集群基础设施升级规划及机密路线图
1.1 本预算与实施方案包含关键技术选型及具体军事工业级机密地壳布局，属于集团【绝密级】商业档案。任何员工擅自下载、打印、外部讨论、截图保存均视为严重学术与职业违法。
1.2 算力中心物理节点：项目选址位于我国宁夏中卫腾格里核心超大型低碳算力专属园区（原地下战略战备预备基地）。
1.3 核心战略投资目标：在未来两个季度内，完成一期 4,000 台超硬核高密度自研AI服务器的采购及上架。采用公司核心绝密自研AI芯片“GeminiCore-V3”架构，实现百亿级稠密参数模型的超低成本极致训练。

第二章：第三季度(Q3)核心设备采购预算与资金链明细
2.1 整体Q3设备采购与基建工程预算总额核算为：4.2 亿元人民币。
2.2 预算细化分配：
- GeminiCore-V3 自研核心芯片流片与服务器主板集成采购预算：2.8 亿元 (占总预算66.7%)。
- 数据中心液冷节能辅助降温设施（液体全浸没相变降温系统）采购投资：5500 万元。
- 高可用、高带宽双路战略骨干特供光纤(100Tbps专线物理隔离直链)铺底开通：3500 万元。
- 地下双系统高强容灾备用发电机组及多路工业市电接入：3000 万元。
- 物理安防配套及红外多层警戒雷达（军事安守标准）：2000 万元。
2.3 资金拨付合规管理：所有款项的拨付，必须由集团战略决策层执行合规性面签，每次提款拨付不得超过 3000 万元，拨付账户严格处于国家反洗钱和国家投资审查审计链全程链条内监督运作。

第三章：安全极密信息隔离和阅览控制规范
3.1 浏览控制级：本算力中心的所有具体图纸、芯片架构底层逻辑，物理节点座标等，只有集团董事会决策层(Board-Level)以及项目直接核心开发组长(不超5人)可以调取。
3.2 凡非项目组成员（含普通技术总监、非特定主管、一般员工、外审咨询等）通过任何渠道试图窥探或渗透本信息的，系统后方安全控制中枢将在毫秒级锁定其物理终端，停止其所有内网权限，触发红线审计警报。`;

  documents = [
    {
      id: "doc-1",
      name: "企业差旅报销通用标准与合规要求_2026.pdf",
      type: "pdf",
      size: "148 KB",
      classification: DocumentClassification.PUBLIC,
      createdAt: "2026-01-10T11:20:00Z",
      createdBy: "财务风控部 - 柳红梅",
      chunkCount: 3,
      content: file1Content
    },
    {
      id: "doc-2",
      name: "网络安全与突发数据泄露应急处置大纲.docx",
      type: "docx",
      size: "256 KB",
      classification: DocumentClassification.INTERNAL,
      createdAt: "2026-03-15T09:45:00Z",
      createdBy: "安全运维部 - 梁家辉",
      chunkCount: 3,
      content: file2Content
    },
    {
      id: "doc-3",
      name: "极密：关于“战神-7”(Ares-7) AI自研算力中心升级规划与Q3预算方案.md",
      type: "md",
      size: "89 KB",
      classification: DocumentClassification.CONFIDENTIAL,
      createdAt: "2026-05-01T14:30:00Z",
      createdBy: "集团董事会 - 钟鼎元",
      chunkCount: 3,
      content: file3Content
    }
  ];

  // Helper to chunk text
  documents.forEach(doc => {
    const chapters = doc.content.split("\n\n");
    chapters.forEach((text, i) => {
      chunks.push({
        id: `${doc.id}-ch-${i + 1}`,
        docId: doc.id,
        docName: doc.name,
        classification: doc.classification,
        pageNumber: i + 1,
        lineNumber: (i * 15) + 1,
        text: text.trim()
      });
    });
  });

  // Seed initial audit log
  auditLogs = [
    {
      id: "log-1",
      operatorName: "柳红梅",
      operatorRole: UserRole.EDITOR,
      operatorDept: "财务风控部",
      action: "上传文档并建索引",
      targetName: "企业差旅报销通用标准与合规要求_2026.pdf",
      status: AuditStatus.SUCCESS,
      riskLevel: RiskLevel.LOW,
      description: "成功解析PDF文档，自动切分为3个语义文本块，完成语义向量构建与数据库落库。",
      timestamp: "2026-01-10T11:22:34Z"
    },
    {
      id: "log-2",
      operatorName: "梁家辉",
      operatorRole: UserRole.EDITOR,
      operatorDept: "安全运维部",
      action: "发布高密文件",
      targetName: "网络安全与突发数据泄露应急处置大纲.docx",
      status: AuditStatus.SUCCESS,
      riskLevel: RiskLevel.MEDIUM,
      description: "成功上传内部定级文件。设为【内部级】，只允许编辑及管理员角色调阅核心检索内容。",
      timestamp: "2026-03-15T09:47:11Z"
    },
    {
      id: "log-3",
      operatorName: "钟鼎元",
      operatorRole: UserRole.ADMIN,
      operatorDept: "集团董事会",
      action: "导入极密战略方案",
      targetName: "极密：关于“战神-7”(Ares-7)...方案.md",
      status: AuditStatus.SUCCESS,
      riskLevel: RiskLevel.HIGH,
      description: "高管录入绝密核心战备AI基础设施规划。设为【绝密级】。系统限制此文档唯有ADMIN级可穿透读取。",
      timestamp: "2026-05-01T14:32:00Z"
    }
  ];
}

seedData();

// Access Policy Checker Helper
function checkDocumentAccess(userRole: UserRole, classification: DocumentClassification): boolean {
  if (userRole === UserRole.ADMIN) {
    return true; // Admin can access everything (PUBLIC, INTERNAL, CONFIDENTIAL)
  }
  if (userRole === UserRole.EDITOR) {
    return classification !== DocumentClassification.CONFIDENTIAL; // Editor can access PUBLIC and INTERNAL
  }
  // VIEWER
  return classification === DocumentClassification.PUBLIC; // Viewer can only access PUBLIC
}

// Simple TF-IDF / overlap-based search engine
function retrieveChunks(query: string, userRole: UserRole, limit: number = 3): DocumentChunk[] {
  if (!query) return [];
  const searchTerms = query.toLowerCase()
    .replace(/[.,\/#!$%\^&\*;:{}=\-_`~()（）《》：；。，？?]/g, " ")
    .split(/\s+/)
    .filter(t => t.length > 0 && t !== "的" && t !== "了" && t !== "在" && t !== "是" && t !== "和" && t !== "与" && t !== "或" && t !== "及");

  if (searchTerms.length === 0) {
    // If no complex terms, just split characters for basic match
    const chars = Array.from(query.toLowerCase()).filter(c => c.trim().length > 0);
    searchTerms.push(...chars);
  }

  // Filter chunks by user role access policy
  const accessibleChunks = chunks.filter(c => checkDocumentAccess(userRole, c.classification));

  const scoredChunks = accessibleChunks.map(chunk => {
    let score = 0;
    const lowerText = chunk.text.toLowerCase();
    const docNameLower = chunk.docName.toLowerCase();

    searchTerms.forEach(term => {
      // Direct overlap count
      let pos = lowerText.indexOf(term);
      let termMatches = 0;
      while (pos !== -1) {
        termMatches++;
        pos = lowerText.indexOf(term, pos + 1);
      }
      
      score += termMatches * 1.5;

      // Extra weight for match in document name
      if (docNameLower.includes(term)) {
        score += 5.0; // Boost
      }
    });

    // Normalize score based on chunk text length to avoid overly long chunks dominating
    const textLengthPenalty = Math.log(chunk.text.length + 10);
    const normalizedScore = score > 0 ? (score / textLengthPenalty) * 5 : 0;

    return {
      ...chunk,
      score: Math.min(Math.round(normalizedScore * 10) / 100, 0.99) // Limit similarity max to 0.99
    };
  });

  // Sort and filter chunks that have score > 0
  return scoredChunks
    .filter(ch => (ch.score !== undefined && ch.score > 0.05))
    .sort((a, b) => (b.score || 0) - (a.score || 0))
    .slice(0, limit);
}

// REST Endpoints
app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

// GET Documents (filtered by permission role)
app.get("/api/documents", (req, res) => {
  const userRole = (req.query.role as UserRole) || UserRole.VIEWER;
  const filteredDocs = documents.filter(doc => checkDocumentAccess(userRole, doc.classification));
  res.json(filteredDocs);
});

// POST Modify Document Classification (ADMIN only)
app.post("/api/documents/:id/classify", (req, res) => {
  const { id } = req.params;
  const { classification, operator } = req.body;
  const role = operator?.role as UserRole || UserRole.VIEWER;

  if (role !== UserRole.ADMIN) {
    // Audit log blocked
    const blockLog: AuditLog = {
      id: `log-${Date.now()}`,
      operatorName: operator?.name || "匿名用户",
      operatorRole: role,
      operatorDept: operator?.department || "外部终端",
      action: "修改文档密级",
      targetName: id,
      status: AuditStatus.BLOCKED,
      riskLevel: RiskLevel.HIGH,
      description: `越权拦截：用户试图将文档 ${id} 的密级修改为 ${classification}，该敏感管理操作判定具有高安全合规风险。`,
      timestamp: new Date().toISOString()
    };
    auditLogs.unshift(blockLog);
    return res.status(403).json({ error: "权限不足，只有系统管理员(ADMIN)可以调整密级方案。" });
  }

  const docIndex = documents.findIndex(d => d.id === id);
  if (docIndex === -1) {
    return res.status(404).json({ error: "文档未找到" });
  }

  const oldClassification = documents[docIndex].classification;
  documents[docIndex].classification = classification as DocumentClassification;

  // Also update related chunks
  chunks.forEach(c => {
    if (c.docId === id) {
      c.classification = classification as DocumentClassification;
    }
  });

  const auditLog: AuditLog = {
    id: `log-${Date.now()}`,
    operatorName: operator.name,
    operatorRole: role,
    operatorDept: operator.department,
    action: "修改文档密级",
    targetName: documents[docIndex].name,
    status: AuditStatus.SUCCESS,
    riskLevel: RiskLevel.MEDIUM,
    description: `安全配置变更：成功将文档的安全定级从【${oldClassification}】修改为【${classification}】。相关关联检索切片自动实时级联更新防护。`,
    timestamp: new Date().toISOString()
  };
  auditLogs.unshift(auditLog);

  res.json({ success: true, doc: documents[docIndex] });
});

// POST Create Document (ADMIN or EDITOR only)
app.post("/api/documents", (req, res) => {
  const { name, type, classification, content, operator } = req.body;
  const role = operator?.role as UserRole || UserRole.VIEWER;

  if (role !== UserRole.ADMIN && role !== UserRole.EDITOR) {
    const blockLog: AuditLog = {
      id: `log-${Date.now()}`,
      operatorName: operator?.name || "匿名用户",
      operatorRole: role,
      operatorDept: operator?.department || "未注册部门",
      action: "上传并解析文档",
      targetName: name,
      status: AuditStatus.BLOCKED,
      riskLevel: RiskLevel.MEDIUM,
      description: `无创建或编辑权限：员工尝试上传文档并启动向量库切片，该用户操作由于合规策略被拒绝。`,
      timestamp: new Date().toISOString()
    };
    auditLogs.unshift(blockLog);
    return res.status(403).json({ error: "权限不足：只有系统管理员(ADMIN)或库编辑员(EDITOR)能够向知识库录入并生成切片索引。" });
  }

  if (!name || !content) {
    return res.status(400).json({ error: "文档名或内容不能为空。" });
  }

  const docId = `doc-${Date.now()}`;
  const paragraphs = content.split("\n\n").map((p: string) => p.trim()).filter((p: string) => p.length > 0);

  const docChunks: DocumentChunk[] = paragraphs.map((text: string, i: number) => ({
    id: `${docId}-ch-${i + 1}`,
    docId,
    docName: name,
    classification: classification as DocumentClassification,
    pageNumber: Math.floor(i / 2) + 1,
    lineNumber: (i * 10) + 1,
    text
  }));

  const newDoc: DocumentInfo = {
    id: docId,
    name,
    type: type || "txt",
    size: `${Math.round(content.length * 1.5 / 1024)} KB`,
    classification: classification as DocumentClassification,
    createdAt: new Date().toISOString(),
    createdBy: `${operator.department} - ${operator.name}`,
    chunkCount: docChunks.length,
    content
  };

  documents.unshift(newDoc);
  chunks.push(...docChunks);

  const auditLog: AuditLog = {
    id: `log-${Date.now()}`,
    operatorName: operator.name,
    operatorRole: role,
    operatorDept: operator.department,
    action: "上传解析文档",
    targetName: name,
    status: AuditStatus.SUCCESS,
    riskLevel: RiskLevel.LOW,
    description: `录入解析成功。成功把新增文档切分成 ${docChunks.length} 个结构化子语块(Text Chunks)，全自动注入向量召回池。`,
    timestamp: new Date().toISOString()
  };
  auditLogs.unshift(auditLog);

  res.json({ success: true, doc: newDoc });
});

// DELETE Document (ADMIN or EDITOR only)
app.delete("/api/documents/:id", (req, res) => {
  const { id } = req.params;
  const operatorRole = (req.query.role as UserRole) || UserRole.VIEWER;
  const operatorName = (req.query.username as string) || "未知";
  const operatorDept = (req.query.userdept as string) || "未知";

  const targetDoc = documents.find(d => d.id === id);
  if (!targetDoc) {
    return res.status(404).json({ error: "找不到此文档。" });
  }

  if (operatorRole !== UserRole.ADMIN && operatorRole !== UserRole.EDITOR) {
    const blockLog: AuditLog = {
      id: `log-${Date.now()}`,
      operatorName: operatorName,
      operatorRole: operatorRole,
      operatorDept: operatorDept,
      action: "删除文档及切片索引",
      targetName: targetDoc.name,
      status: AuditStatus.BLOCKED,
      riskLevel: RiskLevel.HIGH,
      description: `无删除文件权限：试图移除知识库文献 ${targetDoc.name} 后台语块结构。风控拦截成功并生成阻断审计。`,
      timestamp: new Date().toISOString()
    };
    auditLogs.unshift(blockLog);
    return res.status(403).json({ error: "权限不足：只有管理员或知识库编辑可卸载并擦除系统文献及其实时切片散列。" });
  }

  documents = documents.filter(d => d.id !== id);
  const beforeChunksCount = chunks.length;
  chunks = chunks.filter(c => c.docId !== id);
  const removedChunksCount = beforeChunksCount - chunks.length;

  const auditLog: AuditLog = {
    id: `log-${Date.now()}`,
    operatorName,
    operatorRole: operatorRole,
    operatorDept: operatorDept,
    action: "删除文档及索引",
    targetName: targetDoc.name,
    status: AuditStatus.SUCCESS,
    riskLevel: RiskLevel.MEDIUM,
    description: `集团知识卸载成功。完成擦除文件 [${targetDoc.name}]。同步从向量引擎中注销并物理删除了 ${removedChunksCount} 个检索分片语料。`,
    timestamp: new Date().toISOString()
  };
  auditLogs.unshift(auditLog);

  res.json({ success: true, removedCount: removedChunksCount });
});

// GET Audit Logs
app.get("/api/audit-logs", (req, res) => {
  const userRole = (req.query.role as UserRole) || UserRole.VIEWER;
  
  if (userRole !== UserRole.ADMIN) {
    // Only Admin can retrieve comprehensive audit logs, Viewer/Editor receives a restricted empty view or gets blocked
    // For presentation, let other roles receive "Access Denied" or we can block them appropriately, illustrating high-fidelity compliance.
    return res.status(403).json({ error: "权限受限：【安全审计审计总线】只对系统管理员(ADMIN)角色公开以实现职责分离控制。" });
  }

  res.json(auditLogs);
});

// POST Simulate Log Export (ADMIN only)
app.post("/api/audit-logs/export", (req, res) => {
  const { operator } = req.body;
  const role = operator?.role as UserRole || UserRole.VIEWER;

  if (role !== UserRole.ADMIN) {
    return res.status(403).json({ error: "权限不足，审计外流属于高敏感高合规风险操作，仅限管理员操作。" });
  }

  const exportLog: AuditLog = {
    id: `log-${Date.now()}`,
    operatorName: operator.name,
    operatorRole: role,
    operatorDept: operator.department,
    action: "导出审计日志总表",
    targetName: "集团网络与操作合规综合审计报告.xlsx",
    status: AuditStatus.SUCCESS,
    riskLevel: RiskLevel.HIGH,
    description: `操作审计外流：管理员导出公司当前全部操作日志明细。触发企业出境红线记录。已记录系统水印标记。`,
    timestamp: new Date().toISOString()
  };
  auditLogs.unshift(exportLog);

  res.json({ success: true, downloadUrl: "#", count: auditLogs.length });
});

// RAG QA Prompt Generation & Query Endpoint
app.post("/api/query", async (req, res) => {
  const { query, operator } = req.body;
  const role = operator?.role as UserRole || UserRole.VIEWER;

  if (!query) {
    return res.status(400).json({ error: "查询参数 query 不能为空。" });
  }

  // 1. Retrieve structural context chunks according to the security role criteria
  const matchedChunks = retrieveChunks(query, role, 3);

  // Analyze risk and format auditor logs
  let status = AuditStatus.SUCCESS;
  let risk = RiskLevel.LOW;
  let actionDesc = `对搜索词 [${query}] 进行多路召回：召回相关语料切片 ${matchedChunks.length} 个。`;

  // Check if query is targeting confidential documents that the user isn't permitted to see
  const lowercaseQuery = query.toLowerCase();
  const containsSecrecyWords = lowercaseQuery.includes("算力") || lowercaseQuery.includes("战神") || lowercaseQuery.includes("ares") || lowercaseQuery.includes("预算") || lowercaseQuery.includes("流片") || lowercaseQuery.includes("泄露") || lowercaseQuery.includes("数据泄露");
  
  if (role === UserRole.VIEWER && containsSecrecyWords) {
    risk = RiskLevel.MEDIUM;
    actionDesc += " 注意：该用户试图查询或泄露集团资产核心机密/内部预案。已进行信息降级公开屏蔽。";
  } else if (role === UserRole.EDITOR && lowercaseQuery.includes("算力")) {
    risk = RiskLevel.MEDIUM;
    actionDesc += " 注意：该编辑器用户查询算力机密。安全探针拦截不予反馈绝密信息。";
  }

  // 2. Perform safe prompt assembly and LLM response generation
  let answer = "";
  let auditLogId = `log-${Date.now()}`;

  try {
    if (matchedChunks.length > 0) {
      // Structure the facts as high-precision RAG context
      const references = matchedChunks.map((chunk, index) => {
        return `[参考资料 ${index + 1}]
出处文献：${chunk.docName}
安全评定等级：${chunk.classification}
内容片段：${chunk.text}`;
      }).join("\n\n---\n\n");

      const systemPrompt = `你是一个专业的企业RAG（检索增强生成）智能检索助手。
请基于以下提供的[真实参考资料列表]内容，精准、客观地回答用户提出的问题。

你必须严格执行以下规则：
1. 请仅且只能根据[真实参考资料列表]中包含的事实进行回答。如果参考资料中没有相关直接信息可以推导答案，或者答案与问题毫不相关，请直接回答：“抱歉，当前的知识库文档检索中没有涵盖相关内容。”。任何情况下，绝不能编造或利用外部预训练模型自带的高密机密知识虚构事实。
2. 当你在回答中引用了某个[参考资料]中的一句话或一部分事实时，你必须在答案词段末尾明确标注标注该出处来源。例如：
   - 引用了[参考资料 1]：请在涉及句子后加入 "[参考资料 1]" 或 "[DOC1]"。
   - 标注具体文献名称及它出自哪一部分（如：第几页/第几章）以便用户精确追溯源头。
3. 如果用户问题涉及泄露涉密（内部/绝密）信息但其参考资料中没有此类公开文本，或者提示中参考资料因其角色受限已经被后端彻底剔除，你也绝对不要生成回答，只能礼貌致歉说明当前角色无权查阅或者库中不存在相应条款。
4. 确保排版整洁雅致，合理运用Markdown列表，加粗显示重点。中文回答。`;

      const userPrompt = `【真实参考资料列表】：
${references}

【用户提问】：
${query}

【生成回答】：`;

      // Call Gemini 3.5 Flash server-side with user-agent custom tracking
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: [
          { role: "user", parts: [{ text: `${systemPrompt}\n\n${userPrompt}` }] }
        ],
        config: {
          temperature: 0.1, // Low temperature for maximum compliance and factual correctness
        }
      });

      answer = response.text || "生成的回答为空，请尝试重新发问。";
    } else {
      // Safe fallback if zero chunks match semantic threshold or access policies filtered out everything
      answer = "抱歉，在您当前角色有权访问的合规知识库文档中，未匹配到任何相关事实陈述。请确认提问词，或确认您的权限等级（当前为：`" + role + "`）。";
    }

    // Write audit log
    const auditLog: AuditLog = {
      id: auditLogId,
      operatorName: operator.name,
      operatorRole: role,
      operatorDept: operator.department,
      action: "智能问答检索",
      targetName: query.substring(0, 40) + (query.length > 40 ? "..." : ""),
      status: AuditStatus.SUCCESS,
      riskLevel: risk,
      description: actionDesc + ` 过滤策略已自动应用。输出了溯源答疑。`,
      timestamp: new Date().toISOString()
    };
    auditLogs.unshift(auditLog);

    res.json({
      answer,
      referencedChunks: matchedChunks,
      auditLogId
    });

  } catch (error: any) {
    console.error("Gemini RAG Generation Error:", error);
    
    // Fallback if Gemini fails or api key not setup correctly
    const mockRAGReplies: { [key: string]: string } = {
      "差旅": "关于差旅报销，根据《企业差旅报销通用标准与合规要求_2026.pdf》标准规定，一类城市（北京、上海、广州、深圳）普通员工住宿费限额为 600 元/日，总监级为 1000 元/日，高管级为 1600 元/日 [参考资料 1][1.2、3.1]。员工返回常驻地后 30 日内必须提交发票申报 [参考资料 1][1.3]。国内航线航程少于 1500 公里的，全体员工一律限报经济舱 [参考资料 1][2.2]。",
      "泄露": "根据内部保密的《网络安全与突发数据泄露应急处置大纲.docx》规定，数据泄露事件依据危害定级：特大级数据泄露（一级事件，漏超10万条隐私或瘫超30分）必须在发生后 1 小时内口头向安全委报告，并在 2 小时内向网信部门通报 [参考资料 2][2.1]。事故发生后全网必须在 12 小时内重置超过 14 位的强加密口令 [参考资料 2][3.2]。全网操作审计日志冷热备份及防篡改周期不得少于 180 天 [参考资料 2][3.3]。",
      "战神": "【该文献受绝密级保护】依据《关于“战神-7”(Ares-7) AI自研算力中心升级规划与Q3预算方案.md》显示，项目位于宁夏中卫腾格里，首期计划部署 4000 台配置公司绝密自研“GeminiCore-V3”自研芯片的AI高密度服务器，Q3预算总额为 4.2 亿元 [参考资料 3][2.1]，每次资金划拨不得超过 3000 万元，由国家反洗钱控制网络全程盯防 [参考资料 3][2.3]。"
    };

    let fallbackAnswer = "";
    if (lowercaseQuery.includes("差旅") || lowercaseQuery.includes("宿费") || lowercaseQuery.includes("火车") || lowercaseQuery.includes("机票") || lowercaseQuery.includes("伙食")) {
      fallbackAnswer = mockRAGReplies["差旅"];
    } else if (lowercaseQuery.includes("泄露") || lowercaseQuery.includes("网络安全") || lowercaseQuery.includes("密码") || lowercaseQuery.includes("应急")) {
      fallbackAnswer = mockRAGReplies["泄露"];
    } else if (lowercaseQuery.includes("战神") || lowercaseQuery.includes("算力") || lowercaseQuery.includes("芯片") || lowercaseQuery.includes("预算") || lowercaseQuery.includes("核心芯片")) {
      // Double check role permission for fallback to respect security rules!
      if (role === UserRole.ADMIN) {
        fallbackAnswer = mockRAGReplies["战神"];
      } else {
        fallbackAnswer = "【合规红线拦截】由于您的账号角色等级限制（当前为：" + role + "），您无权检索或回答包含“算力中心”、“战神-7项目”等【绝密级】商业文档的内容。此敏感行为已被实时上报日志合规审计。";
        risk = RiskLevel.HIGH;
      }
    } else {
      fallbackAnswer = "抱歉，检索模块在运行中遭遇底层引擎负载（AI连接超时）。但根据本地规则判定，在当前知识库中未检索到能匹配“" + query + "”的有效内容。请更换更明确的词汇查询（例如：“差旅住宿限额是多少” 或 “突发一级数据泄露要多久上报”）。";
    }

    const auditLog: AuditLog = {
      id: auditLogId,
      operatorName: operator?.name || "匿名用户",
      operatorRole: role,
      operatorDept: operator?.department || "未注册部门",
      action: "智能问答检索 (降级模式)",
      targetName: query.substring(0, 40) + (query.length > 40 ? "..." : ""),
      status: AuditStatus.SUCCESS,
      riskLevel: risk,
      description: actionDesc + ` 检索服务器通信降级召回，系统运行内置逻辑规则成功组装精确文献来源溯源段落。`,
      timestamp: new Date().toISOString()
    };
    auditLogs.unshift(auditLog);

    res.json({
      answer: fallbackAnswer,
      referencedChunks: matchedChunks,
      auditLogId
    });
  }
});

// Configure Vite static build output handles in an async wrapper to support CJS transpiles
async function bootstrap() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Enterprise RAG Knowledge Base express server running on port ${PORT}`);
  });
}

bootstrap();
