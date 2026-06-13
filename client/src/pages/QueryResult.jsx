import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { publicApi } from "../utils/api.js";

export default function QueryResult() {
  const navigate = useNavigate();
  const [queryNumber, setQueryNumber] = useState("");
  const [result, setResult] = useState(null);
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleQuery = async (e) => {
    e.preventDefault();
    if (!queryNumber.trim()) return;

    setLoading(true);
    setSearched(true);
    try {
      const res = await publicApi.queryByNumber(queryNumber.trim());
      setResult(res.data);
    } catch (err) {
      setResult({ error: err.response?.data?.error || "未找到该投稿" });
    } finally {
      setLoading(false);
    }
  };

  const statusMap = {
    draft: { label: "草稿", color: "bg-gray-100 text-gray-600" },
    pending: { label: "待审核", color: "bg-yellow-100 text-yellow-700" },
    exhibited: { label: "已入展", color: "bg-green-100 text-green-700" },
    removed: { label: "已下架", color: "bg-red-100 text-red-700" },
  };

  return (
    <div className="max-w-xl mx-auto px-4 py-16">
      <div className="text-center mb-10">
        <h1 className="page-title">投稿查询</h1>
        <p className="text-ink-light mt-2">
          输入投稿编号，查询您的稿件审核状态
        </p>
      </div>

      <div className="paper-card p-8">
        <form onSubmit={handleQuery} className="mb-8">
          <label className="form-label">投稿编号</label>
          <div className="flex gap-3">
            <input
              type="text"
              value={queryNumber}
              onChange={(e) => setQueryNumber(e.target.value)}
              placeholder="请输入投稿编号，如 VS20240001"
              className="form-input flex-1"
            />
            <button type="submit" disabled={loading} className="btn-secondary">
              {loading ? "查询中..." : "查询"}
            </button>
          </div>
        </form>

        {searched && !loading && (
          <div className="border-t border-paper-dark/30 pt-6">
            {result?.error ? (
              <div className="text-center py-8">
                <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-red-100 flex items-center justify-center">
                  <svg
                    className="w-8 h-8 text-red-500"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </div>
                <p className="text-ink-light">{result.error}</p>
              </div>
            ) : (
              result && (
                <div>
                  <h3 className="font-serif text-lg font-semibold text-brown-800 mb-4">
                    {result.title}
                  </h3>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-ink-light">投稿编号</span>
                      <span className="font-medium">
                        {result.submission_number}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-ink-light">当前状态</span>
                      <span
                        className={`px-3 py-1 rounded-full text-sm ${statusMap[result.status]?.color}`}
                      >
                        {statusMap[result.status]?.label}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-ink-light">投稿时间</span>
                      <span>
                        {new Date(result.created_at).toLocaleString("zh-CN")}
                      </span>
                    </div>
                  </div>

                  {result.status === "exhibited" && (
                    <button
                      onClick={() => navigate(`/story/${result.id}`)}
                      className="btn-primary w-full mt-6"
                    >
                      查看故事
                    </button>
                  )}

                  {result.status === "pending" && (
                    <div className="mt-6 p-4 bg-yellow-50 rounded-lg text-sm text-yellow-800">
                      您的稿件正在审核中，通常需要 3-5 个工作日，请耐心等待。
                    </div>
                  )}
                </div>
              )
            )}
          </div>
        )}
      </div>
    </div>
  );
}
