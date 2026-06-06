import React, { useState } from "react";
import { 
  Send, 
  Sparkles, 
  FileText, 
  Layers, 
  HelpCircle, 
  CheckCircle,
  AlertTriangle,
  Lock,
  ChevronRight,
  Database,
  Search,
  BookOpen,
  Maximize2,
  Trash2
} from "lucide-react";
import { ChatMessage, DocumentChunk, UserProfile, UserRole, DocumentClassification } from "../types";

interface RAGChatProps {
  currentUser: UserProfile;
}

const PRESET_QUERIES = [
  {
    text: "上海出差的宿费报销限额是多少？普通员工级别",
    icon: "✈️"
  },
  {
    text: "网络一级突发事件发生后，要多久呈报给网信办应急备份？",
    icon: "⚠️"
  },
  {
    text: "战神-7项目的自研AI核心主芯片采购预算是多少？有何安全隔离要求？",
    icon: "🔥"
  }
];

export default function RAGChat({ currentUser }: RAGChatProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "init-msg-1",
      role: "assistant",
      content: `您好！我是企业安全合规级 RAG 智能助手。

我已接入平台底核的结构化向量及检索底池。您可以通过自然语言向我发问。我会为您全自动召回匹配的切片、在两侧对齐列出**精确的参考段落与分数(Cos Score)**，并由 AI 整合溯源生成可靠的回答。

当前为了体验细粒度数据级安防隔离，我建议您可以通过下方的**【预设高管合规提问】**一键跑通，或在此输入相关话题进行多维检索测试。`,
      timestamp: new Date().toISOString()
    }
  ]);

  const [inputValue, setInputValue] = useState("");
  const [loading, setLoading] = useState(false);
  const [referencedChunks, setReferencedChunks] = useState<DocumentChunk[]>([]);
  const [activeChunkDetail, setActiveChunkDetail] = useState<DocumentChunk | null>(null);

  const handleSend = async (textToSend: string) => {
    if (!textToSend.trim() || loading) return;

    const userMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      role: "user",
      content: textToSend,
      timestamp: new Date().toISOString()
    };

    setMessages(prev => [...prev, userMsg]);
    setInputValue("");
    setLoading(true);
    setReferencedChunks([]);
    setActiveChunkDetail(null);

    try {
      const response = await fetch("/api/query", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          query: textToSend,
          operator: {
            name: currentUser.name,
            role: currentUser.role,
            department: currentUser.department
          }
        })
      });

      if (!response.ok) {
        throw new Error("模型应答服务器暂休，连接被拒绝");
      }

      const data = await response.json();
      
      const assistantMsg: ChatMessage = {
        id: `msg-${Date.now() + 1}`,
        role: "assistant",
        content: data.answer,
        timestamp: new Date().toISOString(),
        referencedChunks: data.referencedChunks
      };

      setMessages(prev => [...prev, assistantMsg]);
      setReferencedChunks(data.referencedChunks || []);
      
      if (data.referencedChunks && data.referencedChunks.length > 0) {
        setActiveChunkDetail(data.referencedChunks[0]); // Default to first chunk details
      }

    } catch (err: any) {
      const errorMsg: ChatMessage = {
        id: `msg-${Date.now() + 1}`,
        role: "assistant",
        content: `**系统异常警告**：${err.message || "未能成功与Gemini认知计算网关取得安全握手。已进入降级应急模块。"}`,
        timestamp: new Date().toISOString()
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setLoading(false);
    }
  };

  const clearChat = () => {
    setMessages([
      {
        id: `msg-${Date.now()}`,
        role: "assistant",
        content: `对话池历史记录已安全脱敏物理擦除。您可以输入新内容进行全新维度的RAG语义召回。`,
        timestamp: new Date().toISOString()
      }
    ]);
    setReferencedChunks([]);
    setActiveChunkDetail(null);
  };

  const getClassificationColor = (classification: DocumentClassification) => {
    switch (classification) {
      case DocumentClassification.PUBLIC:
        return "bg-emerald-50 text-emerald-700 border-emerald-200/80";
      case DocumentClassification.INTERNAL:
        return "bg-blue-50 text-blue-700 border-blue-200/80";
      case DocumentClassification.CONFIDENTIAL:
        return "bg-rose-50 text-rose-700 border-rose-200/80 font-semibold";
    }
  };

  const getClassificationLabel = (classification: DocumentClassification) => {
    switch (classification) {
      case DocumentClassification.PUBLIC: return "公开";
      case DocumentClassification.INTERNAL: return "内部";
      case DocumentClassification.CONFIDENTIAL: return "绝密";
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-[calc(100vh-6.5rem)] relative p-2" id="rag-chat-workspace">
      {/* Dialogue Session Panel (Left - 7 cols) */}
      <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 shadow-xs flex flex-col justify-between overflow-hidden relative">
        
        {/* Chat Title bar */}
        <div className="px-5 py-3.5 border-b border-slate-200 bg-slate-50/60 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Sparkles className="h-4.5 w-4.5 text-blue-600 animate-pulse" />
            <span className="text-sm font-bold text-slate-900">RAG 认知合成与追溯沙盒</span>
          </div>
          <button 
            onClick={clearChat}
            className="text-xs text-slate-500 hover:text-rose-600 flex items-center space-x-1 cursor-pointer hover:bg-slate-100 px-2 py-1 rounded"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>擦除会话历史</span>
          </button>
        </div>

        {/* Message Streams view */}
        <div className="p-6 flex-1 overflow-y-auto space-y-5" id="messages-scroller">
          {messages.map((msg) => {
            const isAI = msg.role === "assistant";
            return (
              <div 
                key={msg.id} 
                className={`flex items-start space-x-3.5 ${isAI ? "" : "flex-row-reverse space-x-reverse"}`}
              >
                {/* Avatar */}
                <div className={`h-8 w-8 rounded-lg flex items-center justify-center font-bold text-xs select-none shadow-xs ${
                  isAI 
                    ? "bg-blue-600 text-white" 
                    : "bg-slate-800 text-slate-50"
                }`}>
                  {isAI ? "AI" : currentUser.name.substring(0, 1)}
                </div>

                {/* Sub message card */}
                <div className={`max-w-[85%] rounded-2xl p-4.5 text-sm leading-relaxed ${
                  isAI 
                    ? "bg-slate-50 border border-slate-100 text-slate-800" 
                    : "bg-blue-600 text-white shadow-md shadow-blue-600/10"
                }`}>
                  {/* Render content with basic markdown line breaks */}
                  <div className="whitespace-pre-line text-sm break-words prose prose-slate">
                    {msg.content}
                  </div>

                  {/* Attachment Traces inside AI response if any */}
                  {isAI && msg.referencedChunks && msg.referencedChunks.length > 0 && (
                    <div className="mt-4 pt-3 border-t border-slate-200/60">
                      <p className="text-[11px] text-slate-400 font-mono flex items-center">
                        <Database className="h-3 w-3 mr-1 text-slate-400" />
                        AI 在回答中归纳并使用了以下 {msg.referencedChunks.length} 个结构化信源：
                      </p>
                      <div className="flex flex-wrap mt-2 gap-1.5">
                        {msg.referencedChunks.map((chunk, j) => (
                          <button
                            key={chunk.id}
                            onClick={() => {
                              setReferencedChunks(msg.referencedChunks || []);
                              setActiveChunkDetail(chunk);
                            }}
                            className="bg-white border hover:border-blue-400 border-slate-200 text-slate-600 px-2 py-1 rounded text-xs font-mono flex items-center shadow-2xs hover:shadow-3xs active:scale-97 cursor-pointer transition-all"
                          >
                            <FileText className="h-3 w-3 mr-1 text-slate-400" />
                            <span className="truncate max-w-32">{chunk.docName}</span>
                            <span className="ml-1 text-[10px] text-blue-600 font-bold">P{chunk.pageNumber}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}

          {loading && (
            <div className="flex items-start space-x-3.5">
              <div className="h-8 w-8 rounded-lg bg-blue-600 text-white flex items-center justify-center font-bold text-xs select-none">
                AI
              </div>
              <div className="bg-slate-50 border border-slate-100 rounded-2xl p-5 text-sm text-slate-500 max-w-[80%]">
                <div className="flex items-center space-x-2">
                  <div className="h-1.5 w-1.5 rounded-full bg-blue-500 animate-bounce" style={{ animationDelay: "0ms" }} />
                  <div className="h-1.5 w-1.5 rounded-full bg-blue-500 animate-bounce" style={{ animationDelay: "150ms" }} />
                  <div className="h-1.5 w-1.5 rounded-full bg-blue-500 animate-bounce" style={{ animationDelay: "300ms text" }} />
                  <span className="text-xs font-mono ml-1 text-slate-400">后端多路向量命中计算中 ...</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Search Preset and Input Box */}
        <div className="p-5 border-t border-slate-200 bg-slate-50/50">
          
          {/* Presets */}
          {messages.length === 1 && (
            <div className="mb-4">
              <p className="text-[11px] font-semibold text-slate-400 tracking-wider mb-2 font-mono uppercase">
                🎯 预设探针合规测试（可完美验证账户密级控制）
              </p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
                {PRESET_QUERIES.map((p, i) => (
                  <button
                    key={i}
                    onClick={() => handleSend(p.text)}
                    className="text-left bg-white border border-slate-200/80 hover:border-blue-500 rounded-xl p-3 text-xs leading-relaxed hover:shadow-xs active:scale-98 transition-all cursor-pointer group"
                  >
                    <span className="mr-1.5 text-xs select-none">{p.icon}</span>
                    <span className="text-slate-700 group-hover:text-blue-700 font-medium">{p.text}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Form and Prompt box */}
          <form 
            onSubmit={(e) => {
              e.preventDefault();
              handleSend(inputValue);
            }} 
            className="flex items-center space-x-2"
          >
            <input 
              type="text" 
              placeholder={loading ? "向量比对引擎锁死计算中..." : `问问知识库... 当前登录角色为 [${currentUser.name}]`}
              disabled={loading}
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              className="flex-1 bg-white border border-slate-200 text-sm rounded-xl px-4 py-2.5 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
            <button
              type="submit"
              disabled={loading || !inputValue.trim()}
              className="p-2.5 bg-blue-600 text-white rounded-xl hover:bg-blue-700 text-sm font-medium transition-all shadow-md shadow-blue-500/15 disabled:bg-slate-200 disabled:shadow-none disabled:text-slate-400 shrink-0 cursor-pointer"
            >
              <Send className="h-4.5 w-4.5" />
            </button>
          </form>
          <div className="flex justify-between items-center text-[10px] text-slate-400 mt-2 font-mono">
            <span>数据泄露熔断预警: 运行中</span>
            <span>合规引擎: Gemini 2.4 SDK Powered</span>
          </div>
        </div>

      </div>

      {/* RAG Bottom-Level Retrieval Trace Panel (Right - 5 cols) */}
      <div className="lg:col-span-5 flex flex-col justify-between overflow-hidden h-full gap-5">
        
        {/* Metrices Panel */}
        <div className="bg-slate-900 text-white rounded-2xl border border-slate-800 p-5 flex flex-col flex-1 overflow-hidden shadow-md">
          <div className="flex items-center space-x-2 text-slate-100 border-b border-slate-800 pb-3 mb-4 shrink-0">
            <Search className="h-4.5 w-4.5 text-blue-400 animate-pulse" />
            <h3 className="text-sm font-bold font-display">🎯 RAG 语合比对 Trace 探针面</h3>
          </div>

          {referencedChunks.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center px-4">
              <BookOpen className="h-8 w-8 text-slate-600 mb-3" />
              <p className="text-slate-400 text-xs font-semibold">无调取命中的切片记录</p>
              <p className="text-[11px] text-slate-500 mt-1 max-w-xs leading-relaxed">
                一旦触发检索答疑，系统将在这里实时展示匹配到的相关参考语料与相似分数。
                您可以在此精确追溯文献出处、页底坐标及安全级别评定。
              </p>
            </div>
          ) : (
            <div className="flex-1 flex flex-col space-y-4 overflow-hidden">
              <div className="shrink-0 flex justify-between items-center text-xs text-slate-400 font-mono">
                <span>向量空间匹配分块 <strong>({referencedChunks.length})</strong></span>
                <span className="text-emerald-400">召回耗时估计: ~120ms</span>
              </div>

              {/* Chunks scroll list */}
              <div className="flex-1 overflow-y-auto space-y-2.5 pr-1">
                {referencedChunks.map((chunk) => {
                  const IsActive = activeChunkDetail?.id === chunk.id;
                  return (
                    <button
                      key={chunk.id}
                      onClick={() => setActiveChunkDetail(chunk)}
                      className={`w-full text-left p-3.5 rounded-xl border transition-all text-xs cursor-pointer ${
                        IsActive 
                          ? "bg-slate-800 border-blue-500 ring-1 ring-blue-500/30" 
                          : "bg-slate-950/80 border-slate-800/80 hover:bg-slate-950/40"
                      }`}
                    >
                      <div className="flex items-center justify-between font-mono mb-2">
                        <span className="text-blue-400 font-bold flex items-center">
                          <span className="bg-blue-950 text-blue-400 px-1.5 py-0.5 rounded text-[10px] mr-1.5">
                            SCORE
                          </span>
                          {(chunk.score || 0.85).toFixed(4)}
                        </span>
                        
                        <span className={`text-[10px] uppercase px-2 py-0.5 rounded-sm border ${getClassificationColor(chunk.classification)}`}>
                          {getClassificationLabel(chunk.classification)}
                        </span>
                      </div>

                      <p className="text-slate-300 line-clamp-3 leading-relaxed mb-2.5 font-sans">
                        {chunk.text}
                      </p>

                      <div className="flex items-center justify-between text-[10px] text-slate-400 border-t border-slate-800 pt-2 font-mono">
                        <span className="truncate max-w-44 text-slate-300">
                          📄 {chunk.docName}
                        </span>
                        <span>
                          第 {chunk.pageNumber} 页 · 约第 {chunk.lineNumber} 行
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Selected Chunk Active Highlights Details Panel */}
        {activeChunkDetail && (
          <div className="bg-white border border-slate-200 rounded-2xl p-4.5 shrink-0 shadow-xs animate-slideUp">
            <h4 className="text-xs font-bold text-slate-800 font-display flex items-center justify-between border-b border-slate-150 pb-2 mb-2.5">
              <span>🔍 命中分块深度解构</span>
              <span className="text-[10px] bg-slate-100 hover:bg-slate-200 border text-slate-500 cursor-pointer font-semibold px-2 py-0.5 rounded-sm">
                源位置跟踪
              </span>
            </h4>
            <div className="space-y-2 text-xs">
              <div className="bg-slate-50 p-3 rounded-xl max-h-36 overflow-y-auto leading-relaxed text-slate-700 font-normal">
                {activeChunkDetail.text}
              </div>
              <div className="grid grid-cols-2 gap-3 text-[11px] font-mono text-slate-500 pt-1">
                <div>
                  <span className="text-slate-400 mr-1">所属文献:</span>
                  <strong className="text-slate-700 break-all">{activeChunkDetail.docName}</strong>
                </div>
                <div>
                  <span className="text-slate-400 mr-1">物理分块ID:</span>
                  <strong className="text-slate-700 font-semibold">{activeChunkDetail.id}</strong>
                </div>
                <div>
                  <span className="text-slate-400 mr-1">密级判定:</span>
                  <span className={`font-semibold ${
                    activeChunkDetail.classification === DocumentClassification.CONFIDENTIAL ? "text-rose-600" :
                    activeChunkDetail.classification === DocumentClassification.INTERNAL ? "text-blue-600" :
                    "text-emerald-600"
                  }`}>{activeChunkDetail.classification}</span>
                </div>
                <div>
                  <span className="text-slate-400 mr-1">源起始座标:</span>
                  <strong className="text-slate-700 font-medium">Page {activeChunkDetail.pageNumber}, Line {activeChunkDetail.lineNumber}</strong>
                </div>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
