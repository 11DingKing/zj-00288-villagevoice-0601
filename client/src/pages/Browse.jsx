import { useState, useEffect } from "react";
import { publicApi } from "../utils/api.js";
import StoryCard from "../components/StoryCard.jsx";

const PROVINCES = [
  "江西",
  "台湾",
  "福建",
  "浙江",
  "江苏",
  "湖南",
  "湖北",
  "河南",
  "河北",
  "山东",
  "四川",
  "广东",
];
const THEMES = [
  "故乡记忆",
  "日常纪事",
  "两岸情缘",
  "饮食记忆",
  "军旅岁月",
  "亲情故事",
  "求学经历",
  "创业打拼",
];

export default function Browse() {
  const [stories, setStories] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [province, setProvince] = useState("");
  const [theme, setTheme] = useState("");
  const [sort, setSort] = useState("newest");
  const [loading, setLoading] = useState(true);
  const [queryNumber, setQueryNumber] = useState("");
  const [queryResult, setQueryResult] = useState(null);

  const limit = 12;

  useEffect(() => {
    loadStories();
  }, [page, province, theme, sort]);

  const loadStories = async () => {
    setLoading(true);
    try {
      const params = { page, limit, sort };
      if (province) params.origin_province = province;
      if (theme) params.theme = theme;
      const res = await publicApi.getStories(params);
      setStories(res.data.stories);
      setTotal(res.data.total);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleQuery = async (e) => {
    e.preventDefault();
    if (!queryNumber.trim()) return;
    try {
      const res = await publicApi.queryByNumber(queryNumber.trim());
      setQueryResult(res.data);
    } catch (err) {
      setQueryResult({ error: err.response?.data?.error || "未找到该投稿" });
    }
  };

  const resetFilters = () => {
    setProvince("");
    setTheme("");
    setPage(1);
  };

  const totalPages = Math.ceil(total / limit);

  return (
    <div className="max-w-6xl mx-auto px-4 py-12">
      <div className="text-center mb-10">
        <h1 className="page-title">浏览故事</h1>
        <p className="text-ink-light mt-2">
          按原籍地、主题筛选，发现更多眷村故事
        </p>
      </div>

      <div className="paper-card p-6 mb-8">
        <h3 className="font-serif text-lg font-semibold text-brown-800 mb-4">
          查询投稿状态
        </h3>
        <form onSubmit={handleQuery} className="flex gap-3 flex-wrap">
          <input
            type="text"
            value={queryNumber}
            onChange={(e) => setQueryNumber(e.target.value)}
            placeholder="请输入投稿编号，如 VS20240001"
            className="form-input flex-1 min-w-[200px]"
          />
          <button type="submit" className="btn-secondary">
            查询
          </button>
        </form>
        {queryResult && (
          <div
            className={`mt-4 p-4 rounded-md ${queryResult.error ? "bg-red-50 text-red-700" : "bg-sage-50 text-sage-700"}`}
          >
            {queryResult.error ? (
              <p>{queryResult.error}</p>
            ) : (
              <div>
                <p className="font-medium">《{queryResult.title}》</p>
                <p className="text-sm mt-1">
                  状态：
                  {
                    {
                      draft: "草稿",
                      pending: "待审核",
                      exhibited: "已入展",
                      removed: "已下架",
                    }[queryResult.status]
                  }
                </p>
                <p className="text-sm">
                  投稿时间：
                  {new Date(queryResult.created_at).toLocaleString("zh-CN")}
                </p>
              </div>
            )}
          </div>
        )}
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        <aside className="lg:w-64 flex-shrink-0">
          <div className="paper-card p-5 sticky top-24">
            <div className="mb-6">
              <h3 className="font-serif font-semibold text-brown-800 mb-3">
                原籍地
              </h3>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => {
                    setProvince("");
                    setPage(1);
                  }}
                  className={`px-3 py-1 text-sm rounded-full transition-colors ${
                    !province
                      ? "bg-brown-700 text-white"
                      : "bg-paper-dark/50 text-ink-light hover:bg-paper-dark"
                  }`}
                >
                  全部
                </button>
                {PROVINCES.filter((p) => p === "江西").map((p) => (
                  <button
                    key={p}
                    onClick={() => {
                      setProvince(p);
                      setPage(1);
                    }}
                    className={`px-3 py-1 text-sm rounded-full transition-colors ${
                      province === p
                        ? "bg-brown-700 text-white"
                        : "bg-paper-dark/50 text-ink-light hover:bg-paper-dark"
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>

            <div className="mb-6">
              <h3 className="font-serif font-semibold text-brown-800 mb-3">
                主题
              </h3>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => {
                    setTheme("");
                    setPage(1);
                  }}
                  className={`px-3 py-1 text-sm rounded-full transition-colors ${
                    !theme
                      ? "bg-sage-600 text-white"
                      : "bg-paper-dark/50 text-ink-light hover:bg-paper-dark"
                  }`}
                >
                  全部
                </button>
                {THEMES.map((t) => (
                  <button
                    key={t}
                    onClick={() => {
                      setTheme(t);
                      setPage(1);
                    }}
                    className={`px-3 py-1 text-sm rounded-full transition-colors ${
                      theme === t
                        ? "bg-sage-600 text-white"
                        : "bg-paper-dark/50 text-ink-light hover:bg-paper-dark"
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            <div className="mb-6">
              <h3 className="font-serif font-semibold text-brown-800 mb-3">
                排序
              </h3>
              <select
                value={sort}
                onChange={(e) => {
                  setSort(e.target.value);
                  setPage(1);
                }}
                className="form-input text-sm"
              >
                <option value="newest">最新入展</option>
                <option value="popular">最多浏览</option>
                <option value="liked">最多点赞</option>
              </select>
            </div>

            {(province || theme) && (
              <button
                onClick={resetFilters}
                className="text-sm text-brown-700 hover:underline w-full text-center"
              >
                清除筛选
              </button>
            )}
          </div>
        </aside>

        <div className="flex-1">
          <div className="flex items-center justify-between mb-6">
            <p className="text-ink-light text-sm">
              共 <span className="font-semibold text-brown-700">{total}</span>{" "}
              篇故事
            </p>
          </div>

          {loading ? (
            <div className="grid md:grid-cols-2 gap-6">
              {[1, 2, 3, 4].map((i) => (
                <div
                  key={i}
                  className="paper-card animate-pulse overflow-hidden"
                >
                  <div className="h-2 bg-paper-dark/30" />
                  <div className="p-5 space-y-3">
                    <div className="h-5 bg-paper-dark/30 rounded w-3/4" />
                    <div className="h-4 bg-paper-dark/30 rounded w-full" />
                    <div className="h-16 bg-paper-dark/30 rounded" />
                  </div>
                </div>
              ))}
            </div>
          ) : stories.length > 0 ? (
            <>
              <div className="grid md:grid-cols-2 gap-6">
                {stories.map((story) => (
                  <StoryCard key={story.id} story={story} />
                ))}
              </div>

              {totalPages > 1 && (
                <div className="flex justify-center items-center gap-2 mt-10">
                  <button
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={page === 1}
                    className="px-4 py-2 rounded-md border border-paper-dark disabled:opacity-50 disabled:cursor-not-allowed hover:bg-paper-dark/30 transition-colors"
                  >
                    上一页
                  </button>
                  <span className="px-4 text-sm text-ink-light">
                    第 {page} / {totalPages} 页
                  </span>
                  <button
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    disabled={page === totalPages}
                    className="px-4 py-2 rounded-md border border-paper-dark disabled:opacity-50 disabled:cursor-not-allowed hover:bg-paper-dark/30 transition-colors"
                  >
                    下一页
                  </button>
                </div>
              )}
            </>
          ) : (
            <div className="text-center py-16 text-ink-light bg-paper-dark/20 rounded-lg">
              没有找到符合条件的故事
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
