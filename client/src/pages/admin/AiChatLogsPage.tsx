import { AdminTopbar } from "../../components/layout/AdminTopbar";
import { ActivityLogFeed } from "../../components/common/cards/ActivityLogFeed";
import { adminApi } from "../../services/api/adminApi";

export function AiChatLogsPage() {
  return (
    <div>
      <AdminTopbar title="AI Chat Logs" />
      <div className="p-8">
        <div className="card p-6">
          <h2 className="mb-4 font-semibold text-ink-900">AI Chatbot Logs</h2>
          <ActivityLogFeed queryKey="admin-ai-chat-logs" fetcher={adminApi.aiChatLogs} />
        </div>
      </div>
    </div>
  );
}
