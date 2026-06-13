import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { publicApi } from "../utils/api.js";
import StoryCard from "../components/StoryCard.jsx";

export default function Home() {
  const [overview, setOverview] = useState(null);
  const [exhibitions, setExhibitions] = useState([]);
  const [recentStories, setRecentStories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [overviewRes, exhibitionsRes, storiesRes] = await Promise.all([
          publicApi.getOverview(),
          publicApi.getExhibitions(),
          publicApi.getStories({ limit: 6, sort: "newest" }),
        ]);
        setOverview(overviewRes.data);
        setExhibitions(exhibitionsRes.data.exhibitions);
        setRecentStories(storiesRes.data.stories);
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

  return (
    <div>
      <section className="relative overflow-hidden bg-gradient-to-br from-brown-800 via-brown-700 to-brown-900 text-paper-light">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-10 left-10 w-32 h-32 rounded-full bg-paper-light" />
          <div className="absolute bottom-10 right-20 w-48 h-48 rounded-full bg-paper-light" />
          <div className="absolute top-1/2 left-1/3 w-24 h-24 rounded-full bg-paper-light" />
        </div>
        <div className="max-w-6xl mx-auto px-4 py-20 md:py-28 relative">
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

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-16">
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

      <section className="max-w-6xl mx-auto px-4 py-16">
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
          {exhibitions.slice(0, 3).map((exhibition) => (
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
                <div className="text-white text-center relative z-10">
                  <h3 className="text-xl font-serif font-semibold mb-1">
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
          ))}
        </div>
      </section>

      <section className="bg-paper-dark/20 py-16">
        <div className="max-w-6xl mx-auto px-4">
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
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-4 py-16">
        <div className="paper-card p-8 md:p-12 text-center">
          <h2 className="text-2xl md:text-3xl font-serif font-semibold text-brown-800 mb-4">
            有故事，想说给我们听？
          </h2>
          <p className="text-ink-light mb-8 max-w-xl mx-auto">
            如果你身边有眷村长辈、如果你自己就是眷村的孩子，
            欢迎把你们的故事告诉我们。每一段记忆都很珍贵。
          </p>
          <Link to="/submit" className="btn-primary text-base">
            立即投稿
          </Link>
        </div>
      </section>
    </div>
  );
}
