import React, { useState, useEffect } from "react";
import { 
  FileText, 
  Trash2, 
  Shield, 
  Plus, 
  RefreshCw, 
  Calendar, 
  User, 
  Hash, 
  CornerDownRight, 
  Lock, 
  ShieldCheck, 
  Upload,
  Layers,
  AlertCircle,
  HelpCircle,
  LockKeyhole
} from "lucide-react";
import { DocumentInfo, DocumentClassification, UserProfile, UserRole } from "../types";

interface DocumentManagerProps {
  currentUser: UserProfile;
}

export default function DocumentManager({ currentUser }: DocumentManagerProps) {
  const [docs, setDocs] = useState<DocumentInfo[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  
  // New Document Paste states
  const [isAdding, setIsAdding] = useState(false);
  const [newName, setNewName] = useState("");
  const [newContent, setNewContent] = useState("");
  const [newType, setNewType] = useState("txt");
  const [newClassification, setNewClassification] = useState<DocumentClassification>(DocumentClassification.PUBLIC);
  const [previewChunks, setPreviewChunks] = useState<string[]>([]);
  const [uploadProgress, setUploadProgress] = useState(0);

  const fetchDocs = async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch(`/api/documents?role=${currentUser.role}`);
      if (!response.ok) {
        throw new Error("同步知识库状态失败。");
      }
      const data = await response.json();
      setDocs(data);
    } catch (err: any) {
      setError(err.message || "请求服务器发生网络故障");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDocs();
  }, [currentUser]);

  // Handle chunking simulation live
  useEffect(() => {
    if (newContent) {
      const paras = newContent
        .split("\n\n")
        .map(p => p.trim())
        .filter(p => p.length > 0);
      setPreviewChunks(paras);
    } else {
      setPreviewChunks([]);
    }
  }, [newContent]);

  const handleCreateDocument = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName || !newContent) {
      setError("文件名语料和正文内容不能留空。");
      return;
    }

    setLoading(true);
    setError("");
    setUploadProgress(10);
    
    // Simulate progression flow
    const interval = setInterval(() => {
      setUploadProgress(prev => {
        if (prev >= 90) {
          clearInterval(interval);
          return 90;
        }
        return prev + 25;
      });
    }, 150);

    try {
      const response = await fetch("/api/documents", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newName,
          type: newType,
          classification: newClassification,
          content: newContent,
          operator: {
            name: currentUser.name,
            role: currentUser.role,
            department: currentUser.department
          }
        })
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || "构建新切片及注册索引失败");
      }

      // Success
      setUploadProgress(100);
      setTimeout(() => {
        setIsAdding(false);
        setNewName("");
        setNewContent("");
        setNewClassification(DocumentClassification.PUBLIC);
        setUploadProgress(0);
        fetchDocs();
      }, 300);

    } catch (err: any) {
      setError(err.message || "请求网络失败");
      clearInterval(interval);
      setUploadProgress(0);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`您确定要彻底从后台清除公文[${name}]及其实时索引语块分片吗？此操作物理不可逆。`)) {
      return;
    }

    setError("");
    try {
      const response = await fetch(`/api/documents/${id}?role=${currentUser.role}&username=${encodeURIComponent(currentUser.name)}&userdept=${encodeURIComponent(currentUser.department)}`, {
        method: "DELETE"
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || "执行物理删除公文失败。");
      }

      fetchDocs();
    } catch (err: any) {
      setError(err.message || "后端鉴权服务器失败");
    }
  };

  const handleChangeClassification = async (id: string, newClass: DocumentClassification) => {
    setError("");
    try {
      const response = await fetch(`/api/documents/${id}/classify`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          classification: newClass,
          operator: {
            name: currentUser.name,
            role: currentUser.role,
            department: currentUser.department
          }
        })
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || "越权修改密级定等失败。");
      }

      fetchDocs();
    } catch (err: any) {
      setError(err.message || "修改密级时服务连接断开");
    }
  };

  const getClassificationBadge = (classification: DocumentClassification) => {
    switch (classification) {
      case DocumentClassification.PUBLIC:
        return (
          <span className="inline-flex items-center px-2.5 py-1 rounded-sm text-xs font-medium bg-emerald-100 text-emerald-800 border border-emerald-200">
            <ShieldCheck className="h-3 w-3 mr-1" />
            公开 (PUBLIC)
          </span>
        );
      case DocumentClassification.INTERNAL:
        return (
          <span className="inline-flex items-center px-2.5 py-1 rounded-sm text-xs font-medium bg-blue-100 text-blue-800 border border-blue-200">
            <Shield className="h-3 w-3 mr-1" />
            内部 (INTERNAL)
          </span>
        );
      case DocumentClassification.CONFIDENTIAL:
        return (
          <span className="inline-flex items-center px-2.5 py-1 rounded-sm text-xs font-bold bg-rose-100 text-rose-800 border border-rose-200">
            <Lock className="h-3 w-3 mr-1" />
            绝密 (CONFIDENTIAL)
          </span>
        );
    }
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto p-2" id="doc-manager">
      {/* Overview action bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200/80">
        <div>
          <h2 className="text-xl font-bold font-display text-slate-900 flex items-center">
            <Layers className="h-5.5 w-5.5 text-blue-600 mr-2" />
            知识库资产库管理
          </h2>
          <p className="text-slate-500 text-xs mt-1">
            当前身份：<span className="font-semibold text-slate-800">{currentUser.name} ({currentUser.role})</span> · 
            可查阅可见公开及以上等级共 <span className="font-semibold text-blue-600 font-mono">{docs.length}</span> 篇。
          </p>
        </div>

        <div className="flex space-x-3 w-full sm:w-auto">
          <button 
            onClick={fetchDocs}
            className="flex items-center justify-center px-4 py-2 text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 active:scale-98 rounded-xl text-sm font-medium transition-all cursor-pointer"
            id="btn-refresh-docs"
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${loading ? "animate-spin" : ""}`} />
            同步状态
          </button>
          
          {(currentUser.role === UserRole.ADMIN || currentUser.role === UserRole.EDITOR) && (
            <button 
              onClick={() => setIsAdding(!isAdding)}
              className="flex items-center justify-center px-4 py-2 text-white bg-blue-600 hover:bg-blue-700 active:scale-98 rounded-xl text-sm font-medium transition-all shadow-md shadow-blue-600/15 cursor-pointer"
              id="btn-toggle-add-doc"
            >
              <Plus className="h-4 w-4 mr-1.5" />
              导入语料并建索引
            </button>
          )}
        </div>
      </div>

      {/* NEW: Knowledge Distribution Metrics bar */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs grid grid-cols-1 md:grid-cols-4 gap-4 items-center">
        {/* Metric 1 */}
        <div className="border-r border-slate-100 last:border-none pr-4">
          <div className="flex justify-between items-center text-xs font-semibold text-slate-400">
            <span>公开类知识库 (Public)</span>
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
          </div>
          <p className="text-2xl font-bold font-mono text-slate-900 mt-1">
            {docs.filter(d => d.classification === DocumentClassification.PUBLIC).length} <span className="text-xs text-slate-400 font-normal">篇</span>
          </p>
          <div className="text-[10px] text-slate-400 mt-1">
            全员可见，包含基础公共合规规章
          </div>
        </div>

        {/* Metric 2 */}
        <div className="border-r border-slate-100 last:border-none pr-4">
          <div className="flex justify-between items-center text-xs font-semibold text-slate-400">
            <span>内部级知识库 (Internal)</span>
            <span className="h-2 w-2 rounded-full bg-blue-500" />
          </div>
          <p className="text-2xl font-bold font-mono text-slate-900 mt-1">
            {docs.filter(d => d.classification === DocumentClassification.INTERNAL).length} <span className="text-xs text-slate-400 font-normal">篇</span>
          </p>
          <div className="text-[10px] text-slate-400 mt-1">
            仅限正式员工、主管与审计专员可见
          </div>
        </div>

        {/* Metric 3 */}
        <div className="border-r border-slate-100 last:border-none pr-4">
          <div className="flex justify-between items-center text-xs font-semibold text-slate-400">
            <span>绝密级资产 (Confidential)</span>
            <span className="h-2 w-2 rounded-full bg-rose-500 animate-ping" />
          </div>
          <p className="text-2xl font-bold font-mono text-slate-900 mt-1">
            {docs.filter(d => d.classification === DocumentClassification.CONFIDENTIAL).length} <span className="text-xs text-slate-400 font-normal">篇</span>
          </p>
          <div className="text-[10px] text-slate-400 mt-1">
            受芯片级物理加密隔离的高管级涉密卷宗
          </div>
        </div>

        {/* Metric 4: Combined multi-segment progress bar */}
        <div>
          <div className="flex justify-between text-xs font-semibold text-slate-500 mb-2">
            <span>分片定级权重结构</span>
            <span className="font-mono text-slate-700">VISIBLE TOTAL: {docs.length}</span>
          </div>
          <div className="h-3 w-full bg-slate-100 rounded-full flex overflow-hidden">
            <div 
              className="bg-emerald-500 h-full transition-all duration-500" 
              style={{ width: `${(docs.filter(d => d.classification === DocumentClassification.PUBLIC).length / (docs.length || 1)) * 100}%` }}
              title="Public Proportion"
            />
            <div 
              className="bg-blue-500 h-full transition-all duration-500" 
              style={{ width: `${(docs.filter(d => d.classification === DocumentClassification.INTERNAL).length / (docs.length || 1)) * 100}%` }}
              title="Internal Proportion"
            />
            <div 
              className="bg-rose-500 h-full transition-all duration-500" 
              style={{ width: `${(docs.filter(d => d.classification === DocumentClassification.CONFIDENTIAL).length / (docs.length || 1)) * 100}%` }}
              title="Confidential Proportion"
            />
          </div>
          <div className="flex justify-between text-[9px] text-slate-400 font-mono mt-1 w-full">
            <span>PRO</span>
            <span>INT</span>
            <span>SEC</span>
          </div>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-800 p-4 rounded-xl flex items-start space-x-3 text-sm">
          <AlertCircle className="h-5 w-5 text-red-600 shrink-0 mt-0.5" />
          <div>
            <h4 className="font-semibold">合规限制或异常警告</h4>
            <p className="mt-0.5 text-xs text-red-700">{error}</p>
          </div>
        </div>
      )}

      {/* Upload/Pasting Block Slider */}
      {isAdding && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm shadow-slate-100 animate-fadeIn" id="doc-creation-form">
          <h3 className="text-base font-bold text-slate-800 mb-4 flex items-center">
            <Upload className="h-4.5 w-4.5 text-blue-600 mr-2" />
            快速注册上传文档 (智能自动切段分片)
          </h3>
          <form onSubmit={handleCreateDocument} className="space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="md:col-span-1.5">
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">文档名称 (包含后缀)</label>
                <input 
                  type="text" 
                  placeholder="例如: 财务分析_2026.docx"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="w-full text-sm border border-slate-200 rounded-xl px-3.5 py-2 focus:border-blue-500 focus:outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">文件格式分类</label>
                <select 
                  value={newType}
                  onChange={(e) => setNewType(e.target.value)}
                  className="w-full text-sm border border-slate-200 rounded-xl px-3.5 py-2 focus:border-blue-500 focus:outline-none bg-white"
                >
                  <option value="txt">普通文本文档 (*.txt)</option>
                  <option value="md">Markdown语法文件 (*.md)</option>
                  <option value="pdf">电子书扫描件 (*.pdf)</option>
                  <option value="docx">电子病历与公文 (*.docx)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">保密定级级别 (SECURITY LEVEL)</label>
                <select 
                  value={newClassification}
                  onChange={(e) => setNewClassification(e.target.value as DocumentClassification)}
                  className="w-full text-sm border border-slate-200 rounded-xl px-3.5 py-2 focus:border-blue-500 focus:outline-none bg-white"
                >
                  <option value={DocumentClassification.PUBLIC}>🌳 公开级 (PUBLIC)</option>
                  <option value={DocumentClassification.INTERNAL}>🛡️ 内部级 (INTERNAL)</option>
                  {currentUser.role === UserRole.ADMIN && (
                    <option value={DocumentClassification.CONFIDENTIAL}>🔥 绝密级 (CONFIDENTIAL)</option>
                  )}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">知识库正文内容段落 (双回车 \\n\\n 自动划分文本切片切段)</label>
              <textarea 
                rows={6}
                placeholder="请输入公文资料段落。两段内容可以用双回车进行空行隔离，系统在上传后将调用TF-IDF重分析，为您预估并构造出多个索引语块(Text Chunks)。"
                value={newContent}
                onChange={(e) => setNewContent(e.target.value)}
                className="w-full p-3.5 border border-slate-200 rounded-2xl text-sm focus:border-blue-500 focus:outline-none font-sans leading-relaxed"
                required
              />
            </div>

            {/* Simulated interactive live feedback */}
            {previewChunks.length > 0 && (
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                <div className="flex items-center justify-between text-xs font-mono text-slate-500 mb-2">
                  <span>实时分词分析：预备分割出 <strong className="text-blue-600 font-bold">{previewChunks.length}</strong> 个切片</span>
                  <span>单切段最长: {Math.max(...previewChunks.map(p => p.length))}字</span>
                </div>
                <div className="max-h-28 overflow-y-auto space-y-2">
                  {previewChunks.map((chunk, index) => (
                    <div key={index} className="flex items-start text-xs text-slate-600">
                      <CornerDownRight className="h-3 ml-1 mr-1.5 text-blue-500 shrink-0 mt-0.5" />
                      <div className="bg-white p-1.5 rounded-md border border-slate-200/60 truncate w-full">
                        <span className="font-mono text-[10px] text-slate-400 mr-2">[块{index+1}]</span>
                        {chunk}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {uploadProgress > 0 && (
              <div className="space-y-1">
                <div className="flex justify-between text-xs text-slate-500 font-mono">
                  <span>数据分析、算力分配、索引落库中...</span>
                  <span>{uploadProgress}%</span>
                </div>
                <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                  <div className="bg-blue-600 h-full transition-all duration-300" style={{ width: `${uploadProgress}%` }} />
                </div>
              </div>
            )}

            <div className="flex justify-end space-x-3 pt-2">
              <button
                type="button"
                onClick={() => setIsAdding(false)}
                className="px-4 py-2 text-sm font-medium text-slate-600 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 cursor-pointer"
              >
                取消
              </button>
              <button
                type="submit"
                disabled={loading}
                className="px-5 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 active:scale-98 rounded-xl shadow-md cursor-pointer"
              >
                开始切割注册
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Documents List */}
      {loading && docs.length === 0 ? (
        <div className="flex flex-col items-center justify-center p-20 bg-white rounded-2xl border border-slate-200">
          <RefreshCw className="h-8 w-8 text-blue-500 animate-spin" />
          <p className="text-sm text-slate-500 mt-4 font-mono">正在根据安全策略解密获取合规文档切片元数据...</p>
        </div>
      ) : docs.length === 0 ? (
        <div className="flex flex-col items-center justify-center p-16 bg-white rounded-2xl border border-slate-200/80 text-center">
          <LockKeyhole className="h-10 w-10 text-slate-400 mb-3" />
          <p className="text-slate-700 font-semibold text-sm">知识库为空或无可访问公文</p>
          <p className="text-xs text-slate-400 mt-1 max-w-sm">当前权限 {currentUser.role} 条件下未召回到能匹配的合规载体，请尝试提升管理员角色或向知识库灌入全新的文本切片。</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4" id="documents-grid-list">
          {docs.map((doc) => (
            <div 
              key={doc.id}
              className="bg-white border hover:border-slate-300 transition-all rounded-2xl hover:shadow-xs p-5 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 relative overflow-hidden"
              id={`document-row-${doc.id}`}
            >
              <div className="flex items-start space-x-3.5">
                <div className="p-3 bg-slate-100 rounded-xl text-slate-600 shrink-0 select-none">
                  <FileText className="h-6 w-6" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                    {doc.name}
                    <span className="text-[10px] bg-slate-100 border border-slate-200 text-slate-500 py-0.5 px-1.5 uppercase font-mono rounded">
                      {doc.type}
                    </span>
                  </h4>
                  
                  {/* Meta tag chips */}
                  <div className="flex flex-wrap items-center mt-2.5 text-xs text-slate-500 gap-y-1.5 gap-x-4">
                    <span className="flex items-center">
                      <Calendar className="h-3.5 w-3.5 text-slate-400 mr-1" />
                      创建时间: {new Date(doc.createdAt).toLocaleDateString()}
                    </span>
                    <span className="flex items-center">
                      <User className="h-3.5 w-3.5 text-slate-400 mr-1" />
                      责任人: {doc.createdBy}
                    </span>
                    <span className="flex items-center font-mono bg-blue-50/50 text-blue-800 px-1.5 py-0.5 rounded">
                      <Hash className="h-3 w-3 text-blue-500 mr-1.5 shrink-0" />
                      {doc.chunkCount} 个切片子块
                    </span>
                    <span className="text-slate-400 font-mono">
                      文件大小: {doc.size}
                    </span>
                  </div>
                </div>
              </div>

              {/* Operations and Security actions */}
              <div className="flex items-center space-x-3 w-full md:w-auto justify-end border-t md:border-t-0 pt-3 md:pt-0 border-slate-100/80">
                <div className="flex items-center space-x-2.5">
                  <span className="text-xs text-slate-400 hidden lg:inline">合规涉密评级:</span>
                  {getClassificationBadge(doc.classification)}
                </div>

                {/* Adjust confidentiality level: Admin permissions required */}
                {currentUser.role === UserRole.ADMIN ? (
                  <select
                    value={doc.classification}
                    onChange={(e) => handleChangeClassification(doc.id, e.target.value as DocumentClassification)}
                    className="text-xs border border-slate-200/80 rounded-lg px-2.5 py-1.5 focus:border-amber-500 focus:outline-none bg-slate-50 hover:bg-slate-100/60 font-medium cursor-pointer"
                  >
                    <option value={DocumentClassification.PUBLIC}>改为公开 (PUBLIC)</option>
                    <option value={DocumentClassification.INTERNAL}>改为内部 (INTERNAL)</option>
                    <option value={DocumentClassification.CONFIDENTIAL}>改为绝密 (CONFIDENTIAL)</option>
                  </select>
                ) : (
                  <div className="h-1" />
                )}

                {/* Delete button: ADMIN and EDITOR */}
                {(currentUser.role === UserRole.ADMIN || currentUser.role === UserRole.EDITOR) ? (
                  <button
                    onClick={() => handleDelete(doc.id, doc.name)}
                    className="p-2 text-rose-500 hover:bg-rose-50 rounded-lg border border-transparent hover:border-rose-100 transition-colors cursor-pointer"
                    title="注销此文件索引"
                  >
                    <Trash2 className="h-4.5 w-4.5" />
                  </button>
                ) : (
                  <span className="p-1 px-2.5 bg-slate-50 border border-slate-100 text-slate-400 font-mono text-[10px] rounded-sm flex items-center">
                    <Lock className="h-3 w-3 mr-1" /> 只读
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
