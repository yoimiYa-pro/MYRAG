export enum UserRole {
  ADMIN = "ADMIN",
  EDITOR = "EDITOR",
  VIEWER = "VIEWER"
}

export enum DocumentClassification {
  PUBLIC = "PUBLIC",       // 公开级
  INTERNAL = "INTERNAL",   // 内部级
  CONFIDENTIAL = "CONFIDENTIAL" // 绝密级
}

export interface UserProfile {
  id: string;
  name: string;
  role: UserRole;
  department: string;
}

export interface DocumentInfo {
  id: string;
  name: string;
  type: string; // "pdf" | "docx" | "txt" | "md"
  size: string;
  classification: DocumentClassification;
  createdAt: string;
  createdBy: string;
  chunkCount: number;
  content: string; // Full text content
}

export interface DocumentChunk {
  id: string;
  docId: string;
  docName: string;
  classification: DocumentClassification;
  pageNumber: number;
  lineNumber: number;
  text: string;
  score?: number; // Retrieval similarity score
}

export enum AuditStatus {
  SUCCESS = "SUCCESS",
  BLOCKED = "BLOCKED",
  FAILED = "FAILED"
}

export enum RiskLevel {
  LOW = "LOW",
  MEDIUM = "MEDIUM",
  HIGH = "HIGH"
}

export interface AuditLog {
  id: string;
  operatorName: string;
  operatorRole: UserRole;
  operatorDept: string;
  action: string; // e.g. "检索知识库", "上传文档", "删除文档", "修改权限等级", "导出审计日志"
  targetName: string; // Document name, keyword, etc.
  status: AuditStatus;
  riskLevel: RiskLevel;
  description: string;
  timestamp: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
  referencedChunks?: DocumentChunk[];
}
