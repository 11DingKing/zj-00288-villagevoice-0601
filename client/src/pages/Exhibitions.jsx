import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { publicApi } from "../utils/api.js";

export default function Exhibitions() {
  const [exhibitions, setExhibitions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await publicApi.getExhibitions();
        setExhibitions(res.data.exhibitions);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  return (
    <div className="max-w-6xl mx-auto px-4 py-12">
      <div className="text-center mb-12">
        <h1 className="page-title">主题展览</h1>
        <p className="text-ink-light mt-2">
          按主题策展的口述故事集合，每个展区都是一段独特的记忆旅程
        </p>
      </div>

      {loading ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="paper-card animate-pulse overflow-hidden">
              <div className="h-32 bg-paper-dark/30" />
              <div className="p-5 space-y-3">
                <div className="h-6 bg-paper-dark/30 rounded w-3/4" />
                <div className="h-4 bg-paper-dark/30 rounded w-full" />
                <div className="h-4 bg-paper-dark/30 rounded w-2/3" />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {exhibitions.map((exhibition) => (
            <Link
              key={exhibition.id}
              to={`/exhibitions/${exhibition.slug}`}
              className="paper-card group block overflow-hidden transition-all duration-300 hover:shadow-xl hover:-translate-y-1"
            >
              <div
                className="h-36 flex items-center justify-center relative overflow-hidden"
                style={{ backgroundColor: exhibition.cover_color }}
              >
                <div className="absolute inset-0 opacity-20 bg-gradient-to-br from-white to-transparent" />
                <div className="text-white text-center relative z-10 px-4">
                  <h3 className="text-xl md:text-2xl font-serif font-semibold mb-2">
                    {exhibition.name}
                  </h3>
                  <p className="text-sm text-white/80">
                    {exhibition.story_count} 篇口述故事
                  </p>
                </div>
              </div>
              <div className="p-5">
                <p className="text-sm text-ink-light line-clamp-3 leading-relaxed">
                  {exhibition.description}
                </p>
                <div className="mt-4 text-right">
                  <span className="text-brown-700 text-sm font-medium group-hover:text-brown-900 inline-flex items-center gap-1">
                    进入展区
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
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}

      {!loading && exhibitions.length === 0 && (
        <div className="text-center py-16 text-ink-light">暂无展览</div>
      )}
    </div>
  );
}
