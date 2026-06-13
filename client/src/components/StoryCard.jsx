import { Link } from "react-router-dom";

export default function StoryCard({ story, compact = false }) {
  return (
    <Link
      to={`/story/${story.id}`}
      className="paper-card group block overflow-hidden transition-all duration-300 hover:shadow-xl hover:-translate-y-1"
    >
      <div className="h-2 bg-gradient-to-r from-brown-600 to-brown-800" />
      <div className="p-5">
        <div className="flex gap-2 mb-3">
          <span className="tag tag-brown text-xs">{story.origin_province}</span>
          {story.theme && (
            <span className="tag tag-sage text-xs">{story.theme}</span>
          )}
        </div>
        <h3 className="font-serif text-lg font-semibold text-brown-800 mb-2 group-hover:text-brown-900 transition-colors line-clamp-2">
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
