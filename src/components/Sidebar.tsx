import React from "react";
import { 
  Database, 
  MessageSquare, 
  ShieldAlert, 
  Users, 
  Lock, 
  Settings,
  ShieldAlert as AuditIcon,
  ChevronRight
} from "lucide-react";
import { UserProfile, UserRole } from "../types";

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  currentUser: UserProfile;
}

export default function Sidebar({ activeTab, setActiveTab, currentUser }: SidebarProps) {
  const menuItems = [
    { id: "chat", name: "智能检索答疑", desc: "RAG 语义问答与精确溯源", icon: MessageSquare },
    { id: "docs", name: "知识库文献管理", desc: "文档切片、密级分类及控制", icon: Database },
    { id: "users", name: "角色与权限配置", desc: "多角色切换与密级过滤演示", icon: Users },
    { id: "audit", name: "操作合规审计", desc: "日志跟踪、等级评估与合规报表", icon: ShieldAlert },
    { id: "brain", name: "AI安防合规大脑", desc: "提示清洗、水印指纹与应急熔断", icon: Settings },
  ];

  const getRoleBadgeColor = (role: UserRole) => {
    switch (role) {
      case UserRole.ADMIN:
        return "bg-amber-100 text-amber-800 border-amber-200";
      case UserRole.EDITOR:
        return "bg-blue-100 text-blue-800 border-blue-200";
      case UserRole.VIEWER:
        return "bg-emerald-100 text-emerald-800 border-emerald-200";
    }
  };

  const getRoleBadgeLabel = (role: UserRole) => {
    switch (role) {
      case UserRole.ADMIN:
        return "系统安全管理员 (ADMIN)";
      case UserRole.EDITOR:
        return "库编辑专员 (EDITOR)";
      case UserRole.VIEWER:
        return "普通查阅员 (VIEWER)";
    }
  };

  return (
    <aside className="w-80 bg-slate-900 text-slate-100 flex flex-col justify-between border-r border-slate-800 h-screen sticky top-0" id="app-sidebar">
      {/* Upper Logo / Banner */}
      <div className="p-6">
        <div className="flex items-center space-x-3 mb-2">
          <div className="p-2 bg-blue-600 rounded-lg text-white shadow-lg shadow-blue-500/20">
            <Database className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold font-display tracking-tight text-white">熵控-Enterprise RAG</h1>
            <p className="text-[10px] text-slate-400 font-mono tracking-wider">SECURE KNOWLEDGE ENGINE</p>
          </div>
        </div>
        <div className="h-[1px] bg-slate-800 my-4" />

        {/* Menu Items */}
        <nav className="space-y-1.5">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const IsActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-start p-3 rounded-xl transition-all duration-200 cursor-pointer ${
                  IsActive
                    ? "bg-blue-600 text-white shadow-md shadow-blue-600/10"
                    : "text-slate-300 hover:bg-slate-800 hover:text-white"
                }`}
                id={`btn-tab-${item.id}`}
              >
                <Icon className={`h-5 w-5 mt-0.5 mr-3 shrink-0 ${IsActive ? "text-white" : "text-slate-400"}`} />
                <div className="text-left">
                  <p className="text-sm font-medium">{item.name}</p>
                  <p className={`text-[11px] mt-0.5 ${IsActive ? "text-blue-100" : "text-slate-400"}`}>
                    {item.desc}
                  </p>
                </div>
              </button>
            );
          })}
        </nav>
      </div>

      {/* User Status Block */}
      <div className="p-6 bg-slate-950/60 border-t border-slate-800/80">
        <div className="flex items-center space-x-3 mb-3">
          <div className="relative">
            <div className="h-10 w-10 rounded-full bg-slate-800 border-2 border-slate-700 flex items-center justify-center font-bold text-blue-400">
              {currentUser.name.substring(0, 1)}
            </div>
            <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full bg-emerald-500 border-2 border-slate-950" />
          </div>
          <div>
            <h4 className="text-sm font-semibold text-white">{currentUser.name}</h4>
            <p className="text-xs text-slate-400">{currentUser.department}</p>
          </div>
        </div>

        {/* Role Badge Indicator */}
        <div className={`text-center py-1.5 px-3 rounded-lg border text-xs font-medium ${getRoleBadgeColor(currentUser.role)}`}>
          {getRoleBadgeLabel(currentUser.role)}
        </div>

        <div className="mt-4 flex items-center justify-between text-[11px] text-slate-500 font-mono">
          <span>安全穿透机制: 激活</span>
          <Lock className="h-3.5 w-3.5 text-slate-400" />
        </div>
      </div>
    </aside>
  );
}
