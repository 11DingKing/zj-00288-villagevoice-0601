import { Link } from "react-router-dom";

export default function StoryCard({
  story,
  compact = false,
  exhibitionSlug = null,
}) {
  const to = exhibitionSlug
    ? `/story/${story.id}?from=${exhibitionSlug}`
    : `/story/${story.id}`;

  const mediaCount = story.media_count || 0;
  const hasImage = story.has_media_image === 1 || mediaCount > 0;

  return (
    <Link
      to={to}
      className="paper-card group block overflow-hidden transition-all duration-300 hover:shadow-xl hover:-translate-y-1"
    >
      <div className="h-2 bg-gradient-to-r from-brown-600 to-brown-800" />
      <div className="p-5">
        <div className="flex flex-wrap gap-2 mb-3">
          <span className="tag tag-brown text-xs">{story.origin_province}</span>
          {story.theme && (
            <span className="tag tag-sage text-xs">{story.theme}</span>
          )}
          {story.timeline_year && (
            <span className="tag bg-blue-50 text-blue-600 border border-blue-100 text-xs">
              {story.timeline_year}年代
            </span>
          )}
          {mediaCount > 0 && (
            <span className="tag bg-amber-50 text-amber-700 border border-amber-100 text-xs flex items-center gap-1">
              <svg
                className="w-3 h-3"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                />
              </svg>
              {mediaCount}件素材
            </span>
          )}
        </div>
        <h3 className="font-serif text-lg font-semibold text-brown-800 mb-2 group-hover:text-brown-900 transition-colors line-clamp-2 leading-snug">
          {story.title}
        </h3>
        <p className="text-sm text-ink-light mb-3">
          讲述人：{story.storyteller_name} · {story.village_location}
        </p>
        {!compact && (
          <p className="text-sm text-ink-light/80 leading-relaxed line-clamp-3">
            {story.content}
          </p>
        )}
        <div className="flex items-center justify-between mt-4 pt-3 border-t border-paper-dark/30">
          <div className="flex items-center gap-3 text-xs text-ink-light/70">
            <span className="flex items-center gap-1">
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
                  d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                />
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                />
              </svg>
              {story.views || 0}
            </span>
            <span className="flex items-center gap-1">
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
                  d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
                />
              </svg>
              {story.likes || 0}
            </span>
          </div>
          {story.published_at && (
            <span className="text-xs text-ink-light/50">
              {new Date(story.published_at).toLocaleDateString("zh-CN")}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}
