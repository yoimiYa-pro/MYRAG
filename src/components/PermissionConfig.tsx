import React from "react";
import { Shield, ShieldAlert, CheckCircle, Lock, AlertTriangle, HelpCircle, Users } from "lucide-react";
import { UserProfile, UserRole, DocumentClassification } from "../types";

interface PermissionConfigProps {
  currentUser: UserProfile;
  setCurrentUser: (u: UserProfile) => void;
}

export const VIRTUAL_USERS: UserProfile[] = [
  {
    id: "user-board",
    name: "钟鼎元",
    role: UserRole.ADMIN,
    department: "总裁办-集团董事会"
  },
  {
    id: "user-sec-ops",
    name: "杨文俊",
    role: UserRole.EDITOR,
    department: "安全运维与技术部"
  },
  {
    id: "user-biz-op",
    name: "林语冰",
    role: UserRole.VIEWER,
    department: "业务分析专员组"
  }
];

export default function PermissionConfig({ currentUser, setCurrentUser }: PermissionConfigProps) {
  const getRoleLabel = (role: UserRole) => {
    switch (role) {
      case UserRole.ADMIN: return "系统管理员 (Admin)";
      case UserRole.EDITOR: return "知识库编辑员 (Editor)";
      case UserRole.VIEWER: return "普通查阅员 (Viewer)";
    }
  };

  const getRoleDesc = (role: UserRole) => {
    switch (role) {
      case UserRole.ADMIN: return "对全部文档（公开、内部、绝密）具有完全上传、切片索引、检索问答、密级调整与操作日志审计的绝对穿透特权。";
      case UserRole.EDITOR: return "有权上传、修改并检索公开(PUBLIC)和内部(INTERNAL)级别的公文，可进行中低敏感度日志核对。禁止访问绝密(CONFIDENTIAL)文档。";
      case UserRole.VIEWER: return "仅限授权查阅和提问集团公开(PUBLIC)类合规基础文档，无法感知、查阅或调取内部及绝密的任何核心资料。试图违规渗透将触发安全高危预警。";
    }
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto p-2" id="permission-config">
      {/* Overview Block */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs">
        <div className="flex items-center space-x-3 mb-3">
          <Shield className="h-6 w-6 text-blue-600" />
          <h2 className="text-xl font-bold font-display text-slate-900">企业细粒度权限控制与安防隔离</h2>
        </div>
        <p className="text-slate-600 text-sm leading-relaxed">
          本RAG平台内置基于角色的数据准入判定（RBAC）。文献切片由API网关进行安全校验：在计算文本向量、BM25召回阶段，
          即<strong>实时清洗过滤</strong>超出当前账号密级范围的全部文档切片，确保涉密数据（如：集团算力流片投资等）绝不出库、绝不参与LLM提示词拼装、彻底杜绝大模型机密外溢泄露。
        </p>
      </div>

      {/* User Switch Grid */}
      <h3 className="text-lg font-bold text-slate-800 -mb-2">1. 虚拟企业账户切换体验</h3>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {VIRTUAL_USERS.map((user) => {
          const IsActive = currentUser.id === user.id;
          return (
            <button
              key={user.id}
              onClick={() => setCurrentUser(user)}
              className={`text-left p-6 rounded-2xl border transition-all duration-300 relative cursor-pointer ${
                IsActive
                  ? "bg-blue-50/60 border-blue-500 shadow-md ring-2 ring-blue-500/20"
                  : "bg-white border-slate-200 hover:border-slate-300 hover:shadow-sm"
              }`}
              id={`switch-user-card-${user.id}`}
            >
              <div className="flex items-start justify-between">
                <div className="h-10 w-10 rounded-xl bg-slate-100 flex items-center justify-center font-bold text-slate-700">
                  {user.name.substring(0, 1)}
                </div>
                {IsActive && (
                  <span className="bg-blue-600 text-white text-[10px] uppercase font-bold tracking-wider px-2.5 py-1 rounded-full">
                    当前激活
                  </span>
                )}
              </div>
              <h4 className="text-base font-bold text-slate-900 mt-4">{user.name}</h4>
              <p className="text-xs text-slate-500 mt-1 font-mono">{user.department}</p>
              
              <div className="mt-4 pt-4 border-t border-slate-100">
                <span className={`text-xs font-semibold px-2.5 py-1 rounded-md ${
                  user.role === UserRole.ADMIN ? "bg-amber-100 text-amber-800" :
                  user.role === UserRole.EDITOR ? "bg-blue-100 text-blue-800" :
                  "bg-emerald-100 text-emerald-800"
                }`}>
                  {getRoleLabel(user.role)}
                </span>
                <p className="text-xs text-slate-500 mt-2.5 leading-relaxed">
                  {getRoleDesc(user.role)}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Real-time Access Controls Matrix */}
      <h3 className="text-lg font-bold text-slate-800 -mb-2">2. 访问级别与文档级涉密控制矩阵</h3>
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <table className="min-w-full divide-y divide-slate-200 text-sm">
          <thead className="bg-slate-50">
            <tr>
              <th scope="col" className="px-6 py-4 text-left font-semibold text-slate-700">企业保密定级级别</th>
              <th scope="col" className="px-6 py-4 text-center font-semibold text-slate-700">普通查看员 VIEW</th>
              <th scope="col" className="px-6 py-4 text-center font-semibold text-slate-700">知识库编辑 EDIT</th>
              <th scope="col" className="px-6 py-4 text-center font-semibold text-slate-700">超级管理员 ADMIN</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 bg-white">
            <tr>
              <td className="px-6 py-4 font-medium text-slate-900">
                <div className="flex items-center space-x-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
                  <span>公开级 (PUBLIC)</span>
                  <span className="text-[10px] text-slate-400 font-normal">如：日常差旅准则、考勤常规公告</span>
                </div>
              </td>
              <td className="px-6 py-4 text-center">
                <div className="inline-flex items-center space-x-1 text-emerald-600 font-medium text-xs">
                  <CheckCircle className="h-4 w-4" />
                  <span>允许调阅、RAG检索</span>
                </div>
              </td>
              <td className="px-6 py-4 text-center">
                <div className="inline-flex items-center space-x-1 text-emerald-600 font-medium text-xs">
                  <CheckCircle className="h-4 w-4" />
                  <span>允许编辑/检索</span>
                </div>
              </td>
              <td className="px-6 py-4 text-center">
                <div className="inline-flex items-center space-x-1 text-emerald-600 font-medium text-xs">
                  <CheckCircle className="h-4 w-4" />
                  <span>完全穿透/配置密级</span>
                </div>
              </td>
            </tr>
            <tr>
              <td className="px-6 py-4 font-medium text-slate-900">
                <div className="flex items-center space-x-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-blue-500" />
                  <span>内部级 (INTERNAL)</span>
                  <span className="text-[10px] text-slate-400 font-normal">如：安全响应细节、业务数据蓝图</span>
                </div>
              </td>
              <td className="px-6 py-4 text-center bg-slate-50/20">
                <div className="inline-flex items-center space-x-1 text-red-500 font-medium text-xs">
                  <Lock className="h-3.5 w-3.5" />
                  <span>密级脱敏拦截</span>
                </div>
              </td>
              <td className="px-6 py-4 text-center">
                <div className="inline-flex items-center space-x-1 text-emerald-600 font-medium text-xs">
                  <CheckCircle className="h-4 w-4" />
                  <span>检索与切片更新</span>
                </div>
              </td>
              <td className="px-6 py-4 text-center">
                <div className="inline-flex items-center space-x-1 text-emerald-600 font-medium text-xs">
                  <CheckCircle className="h-4 w-4" />
                  <span>完全穿透/配置密级</span>
                </div>
              </td>
            </tr>
            <tr>
              <td className="px-6 py-4 font-medium text-slate-900">
                <div className="flex items-center space-x-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-rose-500" />
                  <span>绝密级 (CONFIDENTIAL)</span>
                  <span className="text-[10px] text-slate-400 font-normal">如：研算力预算、核心流片数据</span>
                </div>
              </td>
              <td className="px-6 py-4 text-center bg-slate-50/40">
                <div className="inline-flex items-center space-x-1 text-red-600 font-bold text-xs">
                  <Lock className="h-3.5 w-3.5" />
                  <span>越权熔断、上报审计</span>
                </div>
              </td>
              <td className="px-6 py-4 text-center bg-slate-50/20">
                <div className="inline-flex items-center space-x-1 text-red-500 font-medium text-xs">
                  <Lock className="h-3.5 w-3.5" />
                  <span>密级脱敏拦截</span>
                </div>
              </td>
              <td className="px-6 py-4 text-center">
                <div className="inline-flex items-center space-x-1 text-emerald-600 font-medium text-xs">
                  <CheckCircle className="h-4 w-4" />
                  <span>完全穿透/配置密级</span>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

                     {/* Security Advisory Warning */}
      <div className="bg-amber-50 rounded-2xl border border-amber-200 p-5 flex items-start space-x-4">
        <AlertTriangle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
        <div>
          <h4 className="text-sm font-semibold text-amber-800">安全审计联动机制提醒</h4>
          <p className="text-xs text-amber-700 mt-1 lines-relaxed">
            当您将当前激活身份更改为<strong>杨文俊</strong>或<strong>林语冰</strong>时，如果在检索问答项里输入试图探寻算力或泄露应急预案等涉及超越账户额度文档词汇，
            系统会触发静默安全监控探控机制：检索阻断脱敏，并在后台记录一笔【高风险 (HIGH RISK)】或【中风险 (MEDIUM RISK)】的越权不合规警告操作审计日志。
          </p>
        </div>
      </div>
    </div>
  );
}
