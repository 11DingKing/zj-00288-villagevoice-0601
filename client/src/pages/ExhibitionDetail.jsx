import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { publicApi } from "../utils/api.js";
import StoryCard from "../components/StoryCard.jsx";

export default function ExhibitionDetail() {
  const { slug } = useParams();
  const [exhibition, setExhibition] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await publicApi.getExhibition(slug);
        setExhibition(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [slug]);

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-12">
        <div className="animate-pulse space-y-8">
          <div className="h-48 bg-paper-dark/30 rounded-lg" />
          <div className="grid md:grid-cols-2 gap-6">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-40 bg-paper-dark/30 rounded-lg" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!exhibition) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-12 text-center">
        <p className="text-ink-light">展区不存在</p>
        <Link
          to="/exhibitions"
          className="text-brown-700 hover:underline mt-4 inline-block"
        >
          返回展览列表
        </Link>
      </div>
    );
  }

  return (
    <div>
      <div
        className="relative overflow-hidden"
        style={{ backgroundColor: exhibition.cover_color }}
      >
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 right-0 w-96 h-96 rounded-full bg-white" />
          <div className="absolute bottom-0 left-0 w-64 h-64 rounded-full bg-white" />
        </div>
        <div className="max-w-4xl mx-auto px-4 py-16 md:py-20 relative z-10 text-white text-center">
          <Link
            to="/exhibitions"
            className="inline-flex items-center gap-1 text-white/80 hover:text-white text-sm mb-6"
          >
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
                d="M15 19l-7-7 7-7"
              />
            </svg>
            返回展览列表
          </Link>
          <h1 className="text-3xl md:text-5xl font-serif font-bold mb-4">
            {exhibition.name}
          </h1>
          <p className="text-white/80 text-lg mb-2">{exhibition.description}</p>
          <p className="text-white/60 text-sm">
            {exhibition.stories?.length || 0} 篇口述故事
          </p>
        </div>
      </div>

      {exhibition.intro_text && (
        <div className="max-w-3xl mx-auto px-4 py-12">
          <div className="paper-card p-6 md:p-8">
            <h2 className="text-xl font-serif font-semibold text-brown-800 mb-4">
              展区导语
            </h2>
            <p className="text-ink-light leading-relaxed whitespace-pre-line">
              {exhibition.intro_text}
            </p>
          </div>
        </div>
      )}

      <div className="max-w-6xl mx-auto px-4 pb-16">
        <h2 className="section-title mb-8">展区故事</h2>
        {exhibition.stories && exhibition.stories.length > 0 ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {exhibition.stories.map((story, index) => (
              <StoryCard key={story.id} story={story} />
            ))}
          </div>
        ) : (
          <div className="text-center py-16 text-ink-light bg-paper-dark/20 rounded-lg">
            本展区暂无故事
          </div>
        )}
      </div>
    </div>
  );
}
