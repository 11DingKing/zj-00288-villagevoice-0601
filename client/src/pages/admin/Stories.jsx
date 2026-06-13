import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { adminApi } from "../../utils/api.js";

const STATUS_MAP = {
  all: "全部",
  draft: "草稿",
  pending: "待审核",
  exhibited: "已入展",
  removed: "已下架",
};

export default function AdminStories() {
  const [stories, setStories] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("all");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const limit = 20;

  useEffect(() => {
    loadStories();
  }, [page, status, search]);

  const loadStories = async () => {
    setLoading(true);
    try {
      const params = { page, limit };
      if (status !== "all") params.status = status;
      if (search.trim()) params.search = search.trim();
      const res = await adminApi.getStories(params);
      setStories(res.data.stories);
      setTotal(res.data.total);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const totalPages = Math.ceil(total / limit);

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
    loadStories();
  };

  const getStatusBadge = (status) => {
    const map = {
      draft: "bg-gray-100 text-gray-600",
      pending: "bg-yellow-100 text-yellow-700",
      exhibited: "bg-green-100 text-green-700",
      removed: "bg-red-100 text-red-700",
    };
    return map[status] || map.draft;
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-serif font-bold text-sage-800">
          稿件管理
        </h1>
      </div>

      <div className="bg-white rounded-lg shadow-sm p-4 mb-6">
        <div className="flex flex-wrap gap-3 items-center">
          <div className="flex gap-1 flex-wrap">
            {Object.entries(STATUS_MAP).map(([key, label]) => (
              <button
                key={key}
                onClick={() => {
                  setStatus(key);
                  setPage(1);
                }}
                className={`px-3 py-1.5 text-sm rounded-md transition-colors ${
                  status === key
                    ? "bg-sage-600 text-white"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <form onSubmit={handleSearch} className="flex gap-2 ml-auto">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="搜索标题、讲述人..."
              className="px-3 py-1.5 text-sm border border-gray-200 rounded-md focus:border-sage-500 focus:outline-none"
            />
            <button
              type="submit"
              className="px-4 py-1.5 text-sm bg-sage-600 text-white rounded-md hover:bg-sage-700"
            >
              搜索
            </button>
          </form>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  标题
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  讲述人
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  原籍
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  眷村
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  状态
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  浏览/点赞
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  投稿时间
                </th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  操作
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td
                    colSpan="8"
                    className="px-4 py-12 text-center text-gray-400"
                  >
                    加载中...
                  </td>
                </tr>
              ) : stories.length > 0 ? (
                stories.map((story) => (
                  <tr key={story.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3">
                      <p className="text-sm font-medium text-gray-900 line-clamp-1">
                        {story.title}
                      </p>
                      <p className="text-xs text-gray-400">
                        {story.submission_number}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">
                      {story.storyteller_name}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">
                      {story.origin_province}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">
                      {story.village_location}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`px-2 py-0.5 rounded-full text-xs font-medium ${getStatusBadge(story.status)}`}
                      >
                        {STATUS_MAP[story.status]}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">
                      {story.views} / {story.likes}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-500">
                      {new Date(story.created_at).toLocaleDateString("zh-CN")}
                    </td>
                    <td className="px-4 py-3 text-right text-sm">
                      <Link
                        to={`/admin/stories/${story.id}`}
                        className="text-sage-600 hover:text-sage-800 font-medium"
                      >
                        编辑
                      </Link>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan="8"
                    className="px-4 py-12 text-center text-gray-400"
                  >
                    暂无数据
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {totalPages > 1 && (
          <div className="px-4 py-3 border-t border-gray-100 flex items-center justify-between">
            <p className="text-sm text-gray-500">
              共 {total} 条，第 {page} / {totalPages} 页
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="px-3 py-1 text-sm border border-gray-200 rounded disabled:opacity-50 hover:bg-gray-50"
              >
                上一页
              </button>
              <button
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="px-3 py-1 text-sm border border-gray-200 rounded disabled:opacity-50 hover:bg-gray-50"
              >
                下一页
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
