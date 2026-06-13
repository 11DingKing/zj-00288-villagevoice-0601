import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { adminApi } from "../../utils/api.js";

export default function AdminComments() {
  const [comments, setComments] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const limit = 20;

  useEffect(() => {
    loadComments();
  }, [page]);

  const loadComments = async () => {
    setLoading(true);
    try {
      const res = await adminApi.getComments({ page, limit });
      setComments(res.data.comments);
      setTotal(res.data.total);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("确定要删除这条留言吗？")) return;
    try {
      await adminApi.deleteComment(id);
      loadComments();
    } catch (err) {
      alert("删除失败");
    }
  };

  const handleApprove = async (id) => {
    try {
      await adminApi.approveComment(id);
      loadComments();
    } catch (err) {
      alert("操作失败");
    }
  };

  const totalPages = Math.ceil(total / limit);

  return (
    <div>
      <h1 className="text-2xl font-serif font-bold text-sage-800 mb-6">
        留言管理
      </h1>

      <div className="bg-white rounded-lg shadow-sm overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                留言内容
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                留言者
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                所属故事
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                状态
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                时间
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
                  colSpan="6"
                  className="px-4 py-12 text-center text-gray-400"
                >
                  加载中...
                </td>
              </tr>
            ) : comments.length > 0 ? (
              comments.map((comment) => (
                <tr key={comment.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <p className="text-sm text-gray-800 line-clamp-2">
                      {comment.content}
                    </p>
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-600">
                    {comment.author_name}
                  </td>
                  <td className="px-4 py-3">
                    <Link
                      to={`/admin/stories/${comment.story_id}`}
                      className="text-sm text-sage-600 hover:underline line-clamp-1"
                    >
                      {comment.story_title}
                    </Link>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                        comment.is_approved
                          ? "bg-green-100 text-green-700"
                          : "bg-yellow-100 text-yellow-700"
                      }`}
                    >
                      {comment.is_approved ? "已通过" : "待审核"}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-500">
                    {new Date(comment.created_at).toLocaleString("zh-CN")}
                  </td>
                  <td className="px-4 py-3 text-right text-sm space-x-2">
                    {!comment.is_approved && (
                      <button
                        onClick={() => handleApprove(comment.id)}
                        className="text-green-600 hover:text-green-800 font-medium"
                      >
                        通过
                      </button>
                    )}
                    <button
                      onClick={() => handleDelete(comment.id)}
                      className="text-red-500 hover:text-red-700 font-medium"
                    >
                      删除
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan="6"
                  className="px-4 py-12 text-center text-gray-400"
                >
                  暂无留言
                </td>
              </tr>
            )}
          </tbody>
        </table>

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
