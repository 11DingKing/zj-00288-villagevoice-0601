import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { publicApi } from "../utils/api.js";
import StoryCard from "../components/StoryCard.jsx";

const MODE_BADGE = {
  list: { text: "普通展陈", cls: "bg-paper-dark/30 text-ink" },
  timeline: { text: "年代时间轴", cls: "bg-amber-100 text-amber-700" },
  map: { text: "原籍地图", cls: "bg-emerald-100 text-emerald-700" },
};

export default function Home() {
  const [overview, setOverview] = useState(null);
  const [exhibitions, setExhibitions] = useState([]);
  const [recentStories, setRecentStories] = useState([]);
  const [guidedTour, setGuidedTour] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [overviewRes, exhibitionsRes, storiesRes, tourRes] =
          await Promise.all([
            publicApi.getOverview(),
            publicApi.getExhibitions(),
            publicApi.getStories({ limit: 6, sort: "newest" }),
            publicApi.getGuidedTour().catch(() => ({ data: null })),
          ]);
        setOverview(overviewRes.data);
        setExhibitions(exhibitionsRes.data.exhibitions);
        setRecentStories(storiesRes.data.stories);
        setGuidedTour(tourRes.data);
      } catch (err) {
        console.error("加载数据失败:", err);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-12">
        <div className="animate-pulse space-y-8">
          <div className="h-64 bg-paper-dark/30 rounded-lg" />
          <div className="grid md:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-48 bg-paper-dark/30 rounded-lg" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  const featuredExhibitions = guidedTour?.featured_exhibitions || [];
  const freshStories = guidedTour?.fresh_stories || [];

  return (
    <div>
      <section className="relative overflow-hidden bg-gradient-to-br from-brown-800 via-brown-700 to-brown-900 text-paper-light">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-10 left-10 w-32 h-32 rounded-full bg-paper-light" />
          <div className="absolute bottom-10 right-20 w-48 h-48 rounded-full bg-paper-light" />
          <div className="absolute top-1/2 left-1/3 w-24 h-24 rounded-full bg-paper-light" />
        </div>
        <div className="max-w-6xl mx-auto px-4 py-18 md:py-24 relative">
          <div className="max-w-2xl">
            <div className="inline-block px-4 py-1 bg-paper-light/10 rounded-full text-sm mb-6 backdrop-blur-sm">
              抢救记忆 · 留住乡音
            </div>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-serif font-bold mb-6 leading-tight">
              村声
              <span className="block text-2xl md:text-3xl font-normal mt-2 text-paper-light/80">
                赣台眷村口述史征集平台
              </span>
            </h1>
            <p className="text-lg text-paper-light/80 mb-8 leading-relaxed">
              在台湾眷村长大、根却在江西的那代人，他们的故事再不记就散了。
              <br />
              让我们一起，把这些珍贵的记忆留下来、传下去。
            </p>
            <div className="flex flex-wrap gap-4">
              <Link
                to="/submit"
                className="btn-primary bg-paper-light text-brown-800 hover:bg-paper text-base"
              >
                我要投稿
              </Link>
              <Link
                to="/exhibitions"
                className="btn-outline border-paper-light text-paper-light hover:bg-paper-light/10 text-base"
              >
                参观展览
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-14">
            {[
              { label: "征集故事", value: overview?.total_submissions || 0 },
              { label: "入展故事", value: overview?.total_stories || 0 },
              { label: "主题展区", value: overview?.total_exhibitions || 0 },
              { label: "浏览次数", value: overview?.total_views || 0 },
            ].map((stat, idx) => (
              <div
                key={idx}
                className="text-center p-4 bg-paper-light/5 backdrop-blur-sm rounded-lg"
              >
                <div className="text-3xl md:text-4xl font-serif font-bold mb-1">
                  {stat.value.toLocaleString()}
                </div>
                <div className="text-sm text-paper-light/70">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {guidedTour &&
        (featuredExhibitions.length > 0 || freshStories.length > 0) && (
          <section className="max-w-6xl mx-auto px-4 py-16">
            <div className="flex items-end justify-between mb-8">
              <div>
                <h2 className="section-title flex items-center gap-2">
                  <svg
                    className="w-6 h-6 text-terracotta-500"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7"
                    />
                  </svg>
                  导览路线
                </h2>
                <p className="text-ink-light">顺着走，沿着策展的脉络听故事</p>
              </div>
            </div>

            {featuredExhibitions.length > 0 && (
              <div className="mb-10">
                <div className="flex items-center gap-2 mb-5">
                  <div className="w-1.5 h-1.5 rounded-full bg-terracotta-500" />
                  <h3 className="text-sm font-medium text-ink/80">
                    第一站 · 走进主题展区
                  </h3>
                </div>
                <div className="relative">
                  <div className="absolute top-1/2 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-terracotta-200 to-transparent pointer-events-none" />
                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 relative">
                    {featuredExhibitions.map((ex, idx) => {
                      const mode = ex.organization_mode || "list";
                      const badge = MODE_BADGE[mode] || MODE_BADGE.list;
                      const first = ex.first_story;
                      return (
                        <div key={ex.id} className="relative">
                          <div className="absolute -top-2 left-6 w-9 h-9 rounded-full bg-gradient-to-br from-terracotta-500 to-brown-600 text-white flex items-center justify-center text-sm font-serif font-bold shadow-lg ring-4 ring-white z-10">
                            {idx + 1}
                          </div>
                          <Link
                            to={`/exhibitions/${ex.slug}`}
                            className="paper-card block overflow-hidden transition-all duration-300 hover:shadow-xl hover:-translate-y-1 pt-4"
                          >
                            <div
                              className="h-28 flex items-center justify-center relative overflow-hidden mx-4 rounded-lg"
                              style={{
                                backgroundColor: ex.cover_color || "#92400e",
                              }}
                            >
                              <div className="absolute inset-0 opacity-25 bg-gradient-to-br from-white to-transparent" />
                              <div className="text-white text-center relative z-10 px-3">
                                <h4 className="text-lg font-serif font-semibold mb-1 line-clamp-1">
                                  {ex.name}
                                </h4>
                                <p className="text-xs text-white/85">
                                  {ex.story_count || 0} 篇故事
                                </p>
                              </div>
                            </div>
                            <div className="p-4">
                              <div className="flex items-center justify-between mb-2">
                                <span
                                  className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium ${badge.cls}`}
                                >
                                  {badge.text}
                                </span>
                              </div>
                              <p className="text-sm text-ink-light line-clamp-2 mb-3 min-h-[2.5rem]">
                                {ex.description}
                              </p>
                              {first ? (
                                <div className="flex items-center gap-2 pt-3 border-t border-paper-dark/20 text-xs text-brown-700 group-hover:text-brown-900">
                                  <svg
                                    className="w-3.5 h-3.5 flex-shrink-0"
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                  >
                                    <path
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                      strokeWidth={2}
                                      d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                                    />
                                  </svg>
                                  <span className="truncate">
                                    从《{first.title}》开始看
                                  </span>
                                </div>
                              ) : (
                                <div className="pt-3 border-t border-paper-dark/20" />
                              )}
                            </div>
                          </Link>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {freshStories.length > 0 && (
              <div>
                <div className="flex items-center gap-2 mb-5">
                  <div className="w-1.5 h-1.5 rounded-full bg-sage-500" />
                  <h3 className="text-sm font-medium text-ink/80">
                    第二站 · 最新入展故事
                  </h3>
                </div>
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {freshStories.map((story) => (
                    <StoryCard key={story.id} story={story} />
                  ))}
                </div>
                <div className="mt-6 text-center">
                  <Link
                    to="/browse"
                    className="inline-flex items-center gap-1 text-sm text-brown-700 hover:text-brown-900 font-medium"
                  >
                    继续浏览全部故事
                    <svg
                      className="w-4 h-4"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M17 8l4 4m0 0l-4 4m4-4H3"
                      />
                    </svg>
                  </Link>
                </div>
              </div>
            )}
          </section>
        )}

      <section className="bg-paper-dark/20 py-16">
        <div className="max-w-6xl mx-auto px-4">
          <div className="flex items-end justify-between mb-8">
            <div>
              <h2 className="section-title">主题展区</h2>
              <p className="text-ink-light">按主题策展，走进不同的眷村记忆</p>
            </div>
            <Link
              to="/exhibitions"
              className="text-brown-700 hover:text-brown-900 text-sm font-medium flex items-center gap-1"
            >
              查看全部
              <svg
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 5l7 7-7 7"
                />
              </svg>
            </Link>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {exhibitions.slice(0, 3).map((exhibition) => {
              const mode = exhibition.organization_mode || "list";
              const badge = MODE_BADGE[mode] || MODE_BADGE.list;
              return (
                <Link
                  key={exhibition.id}
                  to={`/exhibitions/${exhibition.slug}`}
                  className="paper-card group block overflow-hidden transition-all duration-300 hover:shadow-xl hover:-translate-y-1"
                >
                  <div
                    className="h-32 flex items-center justify-center relative overflow-hidden"
                    style={{ backgroundColor: exhibition.cover_color }}
                  >
                    <div className="absolute inset-0 opacity-20 bg-gradient-to-br from-white to-transparent" />
                    <div className="text-white text-center relative z-10 px-3">
                      <div className="mb-1.5">
                        <span
                          className={`inline-block px-2 py-0.5 rounded-full text-[10px] bg-white/25 backdrop-blur-sm`}
                        >
                          {badge.text}
                        </span>
                      </div>
                      <h3 className="text-xl font-serif font-semibold mb-1 line-clamp-1">
                        {exhibition.name}
                      </h3>
                      <p className="text-sm text-white/80">
                        {exhibition.story_count} 篇故事
                      </p>
                    </div>
                  </div>
                  <div className="p-5">
                    <p className="text-sm text-ink-light line-clamp-2">
                      {exhibition.description}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-4 py-16">
        <div className="flex items-end justify-between mb-8">
          <div>
            <h2 className="section-title">最新入展</h2>
            <p className="text-ink-light">最新通过审核入展的口述故事</p>
          </div>
          <Link
            to="/browse"
            className="text-brown-700 hover:text-brown-900 text-sm font-medium flex items-center gap-1"
          >
            浏览更多
            <svg
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 5l7 7-7 7"
              />
            </svg>
          </Link>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {recentStories.map((story) => (
            <StoryCard key={story.id} story={story} />
          ))}
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-4 pb-16">
        <div className="paper-card p-8 md:p-12 text-center">
          <h2 className="text-2xl md:text-3xl font-serif font-semibold text-brown-800 mb-4">
            有故事，想说给我们听？
          </h2>
          <p className="text-ink-light mb-8 max-w-xl mx-auto leading-relaxed">
            如果你身边有眷村长辈、如果你自己就是眷村的孩子，
            欢迎把你们的故事告诉我们。可以附带老照片、讲述录音等素材，
            每一段记忆都很珍贵。
          </p>
          <Link to="/submit" className="btn-primary text-base">
            立即投稿
          </Link>
        </div>
      </section>
    </div>
  );
}
