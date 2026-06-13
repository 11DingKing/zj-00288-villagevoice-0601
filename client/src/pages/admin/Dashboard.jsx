import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { adminApi } from "../../utils/api.js";

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await adminApi.getDashboard();
        setData(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading) {
    return (
      <div className="animate-pulse space-y-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-24 bg-white rounded-lg" />
          ))}
        </div>
        <div className="h-64 bg-white rounded-lg" />
      </div>
    );
  }

  const statCards = [
    {
      label: "总稿件数",
      value: data?.summary?.total_stories || 0,
      color: "from-blue-500 to-blue-600",
    },
    {
      label: "待审核",
      value: data?.summary?.pending_stories || 0,
      color: "from-yellow-500 to-orange-500",
    },
    {
      label: "已入展",
      value: data?.summary?.exhibited_stories || 0,
      color: "from-green-500 to-emerald-600",
    },
    {
      label: "主题展区",
      value: data?.summary?.total_exhibitions || 0,
      color: "from-purple-500 to-purple-600",
    },
  ];

  return (
    <div>
      <h1 className="text-2xl font-serif font-bold text-sage-800 mb-6">
        数据看板
      </h1>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {statCards.map((stat, idx) => (
          <div key={idx} className="bg-white rounded-lg shadow-sm p-5">
            <p className="text-gray-500 text-sm mb-1">{stat.label}</p>
            <p className="text-2xl md:text-3xl font-bold text-gray-800">
              {stat.value}
            </p>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">
            按原籍省份统计
          </h2>
          <div className="space-y-3">
            {data?.by_province?.slice(0, 8).map((item, idx) => (
              <div key={idx}>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-gray-600">{item.province}</span>
                  <span className="text-gray-500">
                    {item.total_count} 篇 · {item.exhibition_rate}% 入展
                  </span>
                </div>
                <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-sage-500 to-sage-600 rounded-full"
                    style={{
                      width: `${Math.max((item.total_count / (data?.by_province?.[0]?.total_count || 1)) * 100, 5)}%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">
            按主题统计
          </h2>
          <div className="space-y-3">
            {data?.by_theme?.slice(0, 8).map((item, idx) => (
              <div key={idx}>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-gray-600">{item.theme}</span>
                  <span className="text-gray-500">
                    {item.total_count} 篇 · {item.exhibition_rate}% 入展
                  </span>
                </div>
                <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-brown-500 to-brown-600 rounded-full"
                    style={{
                      width: `${Math.max((item.total_count / (data?.by_theme?.[0]?.total_count || 1)) * 100, 5)}%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-800">最新投稿</h2>
            <Link
              to="/admin/stories"
              className="text-sm text-sage-600 hover:underline"
            >
              查看全部
            </Link>
          </div>
          <div className="space-y-3">
            {data?.recent_stories?.map((story, idx) => (
              <Link
                key={story.id}
                to={`/admin/stories/${story.id}`}
                className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0 hover:bg-gray-50 -mx-2 px-2 rounded"
              >
                <div>
                  <p className="text-sm font-medium text-gray-800 line-clamp-1">
                    {story.title}
                  </p>
                  <p className="text-xs text-gray-500">
                    {story.storyteller_name}
                  </p>
                </div>
                <StatusBadge status={story.status} />
              </Link>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-800">热度排行</h2>
            <Link
              to="/admin/stats"
              className="text-sm text-sage-600 hover:underline"
            >
              详细统计
            </Link>
          </div>
          <div className="space-y-3">
            {data?.popular_stories?.map((story, idx) => (
              <div
                key={story.id}
                className="flex items-center gap-3 py-2 border-b border-gray-50 last:border-0"
              >
                <span
                  className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                    idx < 3
                      ? "bg-yellow-100 text-yellow-700"
                      : "bg-gray-100 text-gray-500"
                  }`}
                >
                  {idx + 1}
                </span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-800 line-clamp-1">
                    {story.title}
                  </p>
                  <p className="text-xs text-gray-500">
                    {story.storyteller_name}
                  </p>
                </div>
                <span className="text-xs text-gray-500 whitespace-nowrap">
                  {story.views} 浏览
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function StatusBadge({ status }) {
  const statusMap = {
    draft: { label: "草稿", className: "bg-gray-100 text-gray-600" },
    pending: { label: "待审核", className: "bg-yellow-100 text-yellow-700" },
    exhibited: { label: "已入展", className: "bg-green-100 text-green-700" },
    removed: { label: "已下架", className: "bg-red-100 text-red-700" },
  };
  const info = statusMap[status] || statusMap.draft;
  return (
    <span
      className={`px-2 py-0.5 rounded-full text-xs font-medium ${info.className}`}
    >
      {info.label}
    </span>
  );
}
