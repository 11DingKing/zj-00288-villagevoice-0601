import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { publicApi } from "../utils/api.js";
import StoryCard from "../components/StoryCard.jsx";

const MODE_LABELS = {
  list: {
    label: "普通展陈",
    icon: "M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z",
  },
  timeline: {
    label: "年代时间轴",
    icon: "M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z",
  },
  map: {
    label: "原籍地图",
    icon: "M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z M15 11a3 3 0 11-6 0 3 3 0 016 0z",
  },
};

export default function ExhibitionDetail() {
  const { slug } = useParams();
  const [exhibition, setExhibition] = useState(null);
  const [timelineData, setTimelineData] = useState(null);
  const [mapData, setMapData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await publicApi.getExhibition(slug);
        setExhibition(res.data);
        const mode = res.data?.organization_mode || "list";

        if (mode === "timeline") {
          const tl = await publicApi.getExhibitionTimeline(slug);
          setTimelineData(tl.data);
        } else if (mode === "map") {
          const mp = await publicApi.getExhibitionMap(slug);
          setMapData(mp.data);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [slug]);

  const startTour = () => {
    if (!exhibition?.stories?.length) return;
    const first = exhibition.stories[0];
    window.location.href = `/story/${first.id}?from=${slug}`;
  };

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

  const mode = exhibition.organization_mode || "list";
  const modeInfo = MODE_LABELS[mode] || MODE_LABELS.list;
  const hasStories = exhibition.stories && exhibition.stories.length > 0;

  const renderListMode = () => (
    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
      {exhibition.stories.map((story) => (
        <StoryCard key={story.id} story={story} exhibitionSlug={slug} />
      ))}
    </div>
  );

  const renderTimelineMode = () => {
    const groups = timelineData?.year_groups || [];
    if (groups.length === 0) {
      return renderListMode();
    }
    return (
      <div className="relative pl-8 md:pl-12">
        <div className="absolute left-3 md:left-5 top-0 bottom-0 w-0.5 bg-gradient-to-b from-brown-200 via-brown-300 to-brown-200 rounded-full" />
        {groups.map((g, gi) => (
          <div key={g.year || "未分类"} className="mb-12 relative">
            <div className="absolute -left-8 md:-left-12 top-2 flex items-center gap-3">
              <div className="w-8 h-8 md:w-10 md:h-10 rounded-full bg-gradient-to-br from-brown-600 to-terracotta-600 text-white flex items-center justify-center font-serif font-bold shadow-md z-10 ring-4 ring-white">
                {g.year ? String(g.year).slice(-2) : "?"}
              </div>
            </div>
            <div className="pt-1">
              <h3 className="text-xl md:text-2xl font-serif font-bold text-brown-800 mb-1 flex items-center gap-2">
                {g.year ? `${g.year}年代` : "年代待定"}
                <span className="text-xs font-normal text-ink-light/70">
                  共 {g.stories.length} 篇
                </span>
              </h3>
              <div className="w-20 h-0.5 bg-gradient-to-r from-brown-400 to-transparent mb-5" />
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {g.stories.map((s) => (
                  <StoryCard key={s.id} story={s} exhibitionSlug={slug} />
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  };

  const renderMapMode = () => {
    const groups = mapData?.province_groups || [];
    if (groups.length === 0) {
      return renderListMode();
    }
    return (
      <div className="space-y-8">
        <div className="flex flex-wrap gap-2 mb-2">
          {groups.map((g) => (
            <a
              key={g.province || "未填写"}
              href={`#province-${encodeURIComponent(g.province || "未知")}`}
              className="px-3 py-1.5 rounded-full text-xs bg-sage-50 border border-sage-200 text-sage-700 hover:bg-sage-100 transition-colors"
            >
              {g.province || "未填写原籍"} · {g.stories.length}
            </a>
          ))}
        </div>
        {groups.map((g) => (
          <section
            key={g.province || "未分类"}
            id={`province-${encodeURIComponent(g.province || "未知")}`}
            className="scroll-mt-6"
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-sage-500 to-teal-600 text-white flex items-center justify-center shadow">
                <svg
                  className="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                  />
                </svg>
              </div>
              <div>
                <h3 className="text-xl font-serif font-bold text-brown-800">
                  {g.province || "原籍待定"}
                </h3>
                <p className="text-xs text-ink-light/70">
                  共 {g.stories.length} 篇来自{g.province || "未填写"}的故事
                </p>
              </div>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 pl-13">
              {g.stories.map((s) => (
                <StoryCard key={s.id} story={s} exhibitionSlug={slug} />
              ))}
            </div>
          </section>
        ))}
      </div>
    );
  };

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
        <div className="max-w-4xl mx-auto px-4 py-14 md:py-20 relative z-10 text-white text-center">
          <Link
            to="/exhibitions"
            className="inline-flex items-center gap-1 text-white/80 hover:text-white text-sm mb-5"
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
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 backdrop-blur-sm text-xs mb-5">
            <svg
              className="w-3.5 h-3.5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d={modeInfo.icon}
              />
            </svg>
            {modeInfo.label}
          </div>
          <h1 className="text-3xl md:text-5xl font-serif font-bold mb-4 leading-tight">
            {exhibition.name}
          </h1>
          <p className="text-white/80 text-base md:text-lg mb-3 leading-relaxed">
            {exhibition.description}
          </p>
          <p className="text-white/60 text-sm">
            {exhibition.stories?.length || 0} 篇口述故事
          </p>
        </div>
      </div>

      {exhibition.intro_text && (
        <div className="max-w-3xl mx-auto px-4 pt-12">
          <div className="paper-card p-6 md:p-8">
            <h2 className="text-xl font-serif font-semibold text-brown-800 mb-4 flex items-center gap-2">
              <svg
                className="w-5 h-5 text-brown-500"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
                />
              </svg>
              展区导语
            </h2>
            <p className="text-ink-light leading-relaxed whitespace-pre-line">
              {exhibition.intro_text}
            </p>
          </div>
        </div>
      )}

      <div className="max-w-4xl mx-auto px-4 pt-8">
        <div className="paper-card !p-5 md:!p-6 flex flex-col sm:flex-row items-start sm:items-center gap-4">
          <div className="flex-1">
            <h3 className="font-serif font-semibold text-brown-800 flex items-center gap-2">
              <svg
                className="w-5 h-5 text-terracotta-500"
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
              开启导览线
            </h3>
            <p className="text-sm text-ink-light/80 mt-1">
              沿着策展视角，一篇接一篇顺着听故事
            </p>
          </div>
          <button
            onClick={startTour}
            disabled={!hasStories}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-terracotta-500 to-brown-600 text-white font-medium shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all"
          >
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z"
              />
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            开始导览
            {hasStories && exhibition.stories.length > 0 && (
              <span className="text-xs bg-white/20 px-2 py-0.5 rounded-full">
                共 {exhibition.stories.length} 篇
              </span>
            )}
          </button>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-12 pb-16">
        <h2 className="section-title mb-8 flex items-center gap-2">
          <svg
            className="w-5 h-5 text-brown-500"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d={modeInfo.icon}
            />
          </svg>
          {mode === "timeline"
            ? "按年代看故事"
            : mode === "map"
              ? "按原籍看故事"
              : "展区故事"}
        </h2>
        {hasStories ? (
          mode === "timeline" ? (
            renderTimelineMode()
          ) : mode === "map" ? (
            renderMapMode()
          ) : (
            renderListMode()
          )
        ) : (
          <div className="text-center py-16 text-ink-light bg-paper-dark/20 rounded-lg">
            本展区暂无故事
          </div>
        )}
      </div>
    </div>
  );
}
