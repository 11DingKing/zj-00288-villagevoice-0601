import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { publicApi } from "../utils/api.js";

export default function StoryDetail() {
  const { id } = useParams();
  const [story, setStory] = useState(null);
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [liked, setLiked] = useState(false);
  const [commentForm, setCommentForm] = useState({
    author_name: "",
    content: "",
  });
  const [submittingComment, setSubmittingComment] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const storyRes = await publicApi.getStory(id);
        setStory(storyRes.data);

        const commentsRes = await publicApi.getComments(id);
        setComments(commentsRes.data.comments);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id]);

  const handleLike = async () => {
    if (liked) return;
    try {
      const res = await publicApi.likeStory(id);
      setStory((prev) => ({ ...prev, likes: res.data.likes }));
      setLiked(true);
    } catch (err) {
      console.error(err);
    }
  };

  const handleCommentSubmit = async (e) => {
    e.preventDefault();
    if (!commentForm.author_name.trim() || !commentForm.content.trim()) return;

    setSubmittingComment(true);
    try {
      const res = await publicApi.addComment(id, commentForm);
      setComments((prev) => [res.data, ...prev]);
      setCommentForm({ author_name: "", content: "" });
    } catch (err) {
      alert(err.response?.data?.error || "留言失败");
    } finally {
      setSubmittingComment(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12">
        <div className="animate-pulse space-y-6">
          <div className="h-8 bg-paper-dark/30 rounded w-3/4" />
          <div className="h-4 bg-paper-dark/30 rounded w-1/2" />
          <div className="space-y-3">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="h-4 bg-paper-dark/30 rounded w-full" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!story) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12 text-center">
        <p className="text-ink-light">故事不存在</p>
        <Link
          to="/browse"
          className="text-brown-700 hover:underline mt-4 inline-block"
        >
          返回浏览
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <Link
        to="/browse"
        className="inline-flex items-center gap-1 text-brown-700 hover:text-brown-900 text-sm mb-6"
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
        返回列表
      </Link>

      <article className="paper-card p-8 md:p-12 mb-8">
        <div className="flex flex-wrap gap-2 mb-4">
          <span className="tag tag-brown">
            {story.origin_province}
            {story.origin_city ? `·${story.origin_city}` : ""}
          </span>
          <span className="tag tag-sage">
            {story.village_location}
            {story.village_name ? `·${story.village_name}` : ""}
          </span>
          {story.theme && (
            <span className="tag bg-terracotta-500/10 text-terracotta-600">
              {story.theme}
            </span>
          )}
        </div>

        <h1 className="text-3xl md:text-4xl font-serif font-bold text-brown-800 mb-4">
          {story.title}
        </h1>

        <div className="flex flex-wrap items-center gap-4 text-sm text-ink-light pb-6 border-b border-paper-dark/30 mb-8">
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
                d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
              />
            </svg>
            讲述人：{story.storyteller_name}
            {story.storyteller_age && `（${story.storyteller_age}岁）`}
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
                d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
              />
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
              />
            </svg>
            {story.views} 次浏览
          </span>
          {story.published_at && (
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
                  d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                />
              </svg>
              {new Date(story.published_at).toLocaleDateString("zh-CN")}
            </span>
          )}
        </div>

        <div className="prose prose-brown max-w-none">
          <div className="text-ink leading-loose whitespace-pre-line text-base first-letter:text-5xl first-letter:font-serif first-letter:font-bold first-letter:text-brown-700 first-letter:float-left first-letter:mr-2 first-letter:leading-none">
            {story.content}
          </div>
        </div>

        {story.research_notes && (
          <div className="mt-10 p-5 bg-sage-50 border-l-4 border-sage-500 rounded-r-lg">
            <h4 className="font-serif font-semibold text-sage-700 mb-2 flex items-center gap-2">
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
                  d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
                />
              </svg>
              背景考据
            </h4>
            <p className="text-sage-700 text-sm leading-relaxed">
              {story.research_notes}
            </p>
          </div>
        )}

        {story.exhibitions && story.exhibitions.length > 0 && (
          <div className="mt-8 pt-6 border-t border-paper-dark/30">
            <p className="text-sm text-ink-light mb-3">收录于：</p>
            <div className="flex flex-wrap gap-2">
              {story.exhibitions.map((ex) => (
                <Link
                  key={ex.id}
                  to={`/exhibitions/${ex.slug}`}
                  className="text-sm text-brown-700 hover:text-brown-900 hover:underline"
                >
                  #{ex.name}
                </Link>
              ))}
            </div>
          </div>
        )}

        <div className="mt-8 pt-6 border-t border-paper-dark/30 flex items-center justify-between">
          <button
            onClick={handleLike}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-full transition-all ${
              liked
                ? "bg-red-50 text-red-600"
                : "bg-paper-dark/50 text-ink-light hover:bg-paper-dark"
            }`}
          >
            <svg
              className={`w-5 h-5 ${liked ? "fill-current" : ""}`}
              fill={liked ? "currentColor" : "none"}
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
            <span>{liked ? "已点赞" : "点赞"}</span>
            <span className="font-medium">{story.likes}</span>
          </button>

          <div className="text-sm text-ink-light/70">
            投稿编号：{story.submission_number}
          </div>
        </div>
      </article>

      <section className="paper-card p-8">
        <h2 className="text-xl font-serif font-semibold text-brown-800 mb-6">
          留言 ({comments.length})
        </h2>

        <form onSubmit={handleCommentSubmit} className="mb-8">
          <div className="grid md:grid-cols-3 gap-4 mb-4">
            <div className="md:col-span-1">
              <label className="form-label text-sm">昵称</label>
              <input
                type="text"
                value={commentForm.author_name}
                onChange={(e) =>
                  setCommentForm((prev) => ({
                    ...prev,
                    author_name: e.target.value,
                  }))
                }
                className="form-input text-sm"
                placeholder="请输入昵称"
              />
            </div>
          </div>
          <div className="mb-4">
            <label className="form-label text-sm">留言</label>
            <textarea
              value={commentForm.content}
              onChange={(e) =>
                setCommentForm((prev) => ({ ...prev, content: e.target.value }))
              }
              className="form-input h-24 resize-none text-sm"
              placeholder="写下你的感受..."
            />
          </div>
          <button
            type="submit"
            disabled={submittingComment}
            className="btn-primary text-sm disabled:opacity-50"
          >
            {submittingComment ? "提交中..." : "发表留言"}
          </button>
        </form>

        <div className="space-y-4">
          {comments.length > 0 ? (
            comments.map((comment) => (
              <div
                key={comment.id}
                className="pb-4 border-b border-paper-dark/30 last:border-0 last:pb-0"
              >
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-8 h-8 rounded-full bg-brown-100 flex items-center justify-center text-brown-700 text-sm font-medium">
                    {comment.author_name.charAt(0)}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-ink">
                      {comment.author_name}
                    </p>
                    <p className="text-xs text-ink-light/60">
                      {new Date(comment.created_at).toLocaleString("zh-CN")}
                    </p>
                  </div>
                </div>
                <p className="text-sm text-ink-light pl-10 leading-relaxed">
                  {comment.content}
                </p>
              </div>
            ))
          ) : (
            <p className="text-center text-ink-light/60 py-8">
              暂无留言，来抢沙发吧～
            </p>
          )}
        </div>
      </section>
    </div>
  );
}
