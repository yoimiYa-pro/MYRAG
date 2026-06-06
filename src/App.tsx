import React, { useState } from "react";
import Sidebar from "./components/Sidebar.tsx";
import RAGChat from "./components/RAGChat.tsx";
import DocumentManager from "./components/DocumentManager.tsx";
import PermissionConfig, { VIRTUAL_USERS } from "./components/PermissionConfig.tsx";
import AuditLogger from "./components/AuditLogger.tsx";
import SecurityBrain from "./components/SecurityBrain.tsx";
import { UserProfile } from "./types.ts";
import { Shield, Clock, HardDrive, ShieldCheck } from "lucide-react";

export default function App() {
  const [activeTab, setActiveTab] = useState<string>("chat");
  const [currentUser, setCurrentUser] = useState<UserProfile>(VIRTUAL_USERS[0]); // Default to board leader (Admin)

  // Render main window tabs dynamically
  const renderTabContent = () => {
    switch (activeTab) {
      case "chat":
        return <RAGChat currentUser={currentUser} />;
      case "docs":
        return <DocumentManager currentUser={currentUser} />;
      case "users":
        return <PermissionConfig currentUser={currentUser} setCurrentUser={setCurrentUser} />;
      case "audit":
        return <AuditLogger currentUser={currentUser} />;
      case "brain":
        return <SecurityBrain currentUser={currentUser} />;
      default:
        return <RAGChat currentUser={currentUser} />;
    }
  };

  const getBreadcrumb = () => {
    switch (activeTab) {
      case "chat": return "智能检索答疑 (RAG Session)";
      case "docs": return "知识分类管理 (Document Library)";
      case "users": return "用户与权限配置 (Policies & Users)";
      case "audit": return "操作审计日志 (Operations Trails)";
      case "brain": return "控制大脑与防泄沙盒 (Security Sandbox)";
      default: return "仪表盘";
    }
  };

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50 text-slate-800" id="main-viewport">
      {/* 1. Left Navigation Sidebar */}
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        currentUser={currentUser} 
      />

      {/* 2. Right Workspace Content Area */}
      <main className="flex-1 flex flex-col overflow-hidden h-screen">
        
        {/* Upper Header strip */}
        <header className="h-16 border-b border-slate-200 bg-white flex items-center justify-between px-8 shrink-0">
          <div>
            <nav className="text-xs text-slate-400 font-mono tracking-wide">
              <span>RAG SYSTEM</span>
              <span className="mx-1.5">/</span>
              <span className="text-slate-600 font-medium uppercase">{getBreadcrumb()}</span>
            </nav>
          </div>

          <div className="flex items-center space-x-6">
            {/* Server Status Indicators */}
            <div className="flex items-center space-x-4 border-r border-slate-200 pr-5 text-slate-500 text-xs font-mono">
              <span className="flex items-center text-emerald-600">
                <span className="h-2 w-2 rounded-full bg-emerald-500 mr-1.5 animate-pulse" />
                检索节点在线
              </span>
              <span className="flex items-center text-slate-500">
                <HardDrive className="h-3.5 w-3.5 mr-1" />
                3 / 3 索引就绪
              </span>
              <span className="flex items-center text-slate-500">
                <Clock className="h-3.5 w-3.5 mr-1 text-slate-400" />
                UTC 2026
              </span>
            </div>

            {/* Top Right Mini Profile indicator */}
            <div className="flex items-center space-x-2.5">
              <div className="h-8 w-8 rounded-full bg-blue-50 border border-blue-200 flex items-center justify-center font-bold text-xs text-blue-600">
                {currentUser.name.substring(0, 1)}
              </div>
              <div className="text-left hidden sm:block">
                <p className="text-xs font-bold text-slate-800 leading-none">
                  {currentUser.name}
                </p>
                <span className="text-[9px] font-semibold font-mono text-slate-400 leading-none block mt-0.5 uppercase">
                  {currentUser.role}
                </span>
              </div>
            </div>
          </div>
        </header>

        {/* Workspace body with tab rendering */}
        <section className="flex-1 p-6 overflow-y-auto" id="workspace-container">
          {renderTabContent()}
        </section>
      </main>
    </div>
  );
}
