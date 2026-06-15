import { useState, useEffect } from "react";
import { useParams, Link, useSearchParams } from "react-router-dom";
import { publicApi } from "../utils/api.js";

function formatFileSize(bytes) {
  if (!bytes) return "";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + " " + sizes[i];
}

export default function StoryDetail() {
  const { id } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const fromSlug = searchParams.get("from");
  const [story, setStory] = useState(null);
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [liked, setLiked] = useState(false);
  const [commentForm, setCommentForm] = useState({
    author_name: "",
    content: "",
  });
  const [submittingComment, setSubmittingComment] = useState(false);
  const [sequence, setSequence] = useState([]);
  const [seqIndex, setSeqIndex] = useState(-1);
  const [previewImage, setPreviewImage] = useState(null);

  useEffect(() => {
    const load = async () => {
      try {
        const storyRes = await publicApi.getStory(id);
        setStory(storyRes.data);

        const commentsRes = await publicApi.getComments(id);
        setComments(commentsRes.data.comments);

        if (fromSlug) {
          const seqRes = await publicApi.getExhibitionStorySequence(fromSlug);
          const list = seqRes.data.sequence || [];
          setSequence(list);
          const idx = list.findIndex((s) => String(s.id) === String(id));
          setSeqIndex(idx);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id, fromSlug]);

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

  const media = story?.media || [];
  const images = media.filter((m) => m.type === "image");
  const audios = media.filter((m) => m.type === "audio");
  const videos = media.filter((m) => m.type === "video");

  const prevStory = seqIndex > 0 ? sequence[seqIndex - 1] : null;
  const nextStory =
    seqIndex >= 0 && seqIndex < sequence.length - 1
      ? sequence[seqIndex + 1]
      : null;

  const buildLink = (s) =>
    fromSlug ? `/story/${s.id}?from=${fromSlug}` : `/story/${s.id}`;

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
    <div className="max-w-4xl mx-auto px-4 py-10">
      {fromSlug && (prevStory || nextStory) && (
        <div className="mb-6 flex items-center justify-between gap-4 p-4 bg-paper-dark/20 rounded-xl">
          <div className="flex-1">
            {prevStory ? (
              <Link
                to={buildLink(prevStory)}
                className="flex items-center gap-2 text-brown-700 hover:text-brown-900 group"
              >
                <svg
                  className="w-5 h-5 group-hover:-translate-x-1 transition-transform"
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
                <div className="min-w-0">
                  <p className="text-xs text-ink-light/70">上一篇</p>
                  <p className="text-sm font-medium truncate">
                    {prevStory.title}
                  </p>
                </div>
              </Link>
            ) : (
              <div />
            )}
          </div>
          <div className="text-center flex-shrink-0 px-4">
            <Link
              to={`/exhibitions/${fromSlug}`}
              className="text-xs text-sage-600 hover:text-sage-800 hover:underline"
            >
              返回展区导览
            </Link>
            {seqIndex >= 0 && (
              <p className="text-xs text-ink-light/60 mt-1">
                第 {seqIndex + 1} / {sequence.length} 篇
              </p>
            )}
          </div>
          <div className="flex-1 text-right">
            {nextStory ? (
              <Link
                to={buildLink(nextStory)}
                className="flex items-center gap-2 justify-end text-brown-700 hover:text-brown-900 group"
              >
                <div className="min-w-0">
                  <p className="text-xs text-ink-light/70">下一篇</p>
                  <p className="text-sm font-medium truncate">
                    {nextStory.title}
                  </p>
                </div>
                <svg
                  className="w-5 h-5 group-hover:translate-x-1 transition-transform"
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
            ) : (
              <div />
            )}
          </div>
        </div>
      )}

      {!fromSlug && (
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
      )}

      <article className="paper-card p-6 md:p-10 mb-8">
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
          {story.story_year && (
            <span className="tag bg-blue-100 text-blue-700">
              {story.story_year}年代
            </span>
          )}
        </div>

        <h1 className="text-2xl md:text-4xl font-serif font-bold text-brown-800 mb-4 leading-tight">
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

        {audios.length > 0 && (
          <div className="mb-8">
            <h3 className="text-sm font-serif font-semibold text-sage-700 mb-3 flex items-center gap-2">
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
                  d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3"
                />
              </svg>
              讲述录音（{audios.length}）
            </h3>
            <div className="space-y-3">
              {audios.map((m) => (
                <div
                  key={m.id}
                  className="p-4 bg-sage-50 border border-sage-200 rounded-xl"
                >
                  <p className="text-sm text-sage-800 font-medium mb-2 truncate">
                    {m.original_name || m.filename}
                    {m.description && (
                      <span className="text-xs text-sage-600 ml-2 font-normal">
                        — {m.description}
                      </span>
                    )}
                  </p>
                  <audio
                    controls
                    src={`http://localhost:3002${m.url}`}
                    className="w-full"
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {videos.length > 0 && (
          <div className="mb-8">
            <h3 className="text-sm font-serif font-semibold text-terracotta-700 mb-3 flex items-center gap-2">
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
                  d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"
                />
              </svg>
              视频素材（{videos.length}）
            </h3>
            <div className="space-y-4">
              {videos.map((m) => (
                <div
                  key={m.id}
                  className="overflow-hidden rounded-xl border border-terracotta-200 bg-terracotta-50"
                >
                  <video
                    controls
                    src={`http://localhost:3002${m.url}`}
                    className="w-full"
                  />
                  {(m.original_name || m.description) && (
                    <p className="text-sm text-terracotta-800 p-3">
                      {m.original_name}
                      {m.description && (
                        <span className="text-xs text-terracotta-600 ml-2">
                          — {m.description}
                        </span>
                      )}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="prose prose-brown max-w-none mb-8">
          <div className="text-ink leading-loose whitespace-pre-line text-base first-letter:text-5xl first-letter:font-serif first-letter:font-bold first-letter:text-brown-700 first-letter:float-left first-letter:mr-2 first-letter:leading-none">
            {story.content}
          </div>
        </div>

        {images.length > 0 && (
          <div className="mb-8">
            <h3 className="text-sm font-serif font-semibold text-brown-700 mb-4 flex items-center gap-2">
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
                  d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                />
              </svg>
              老照片（{images.length}）
            </h3>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {images.map((m) => (
                <figure
                  key={m.id}
                  onClick={() =>
                    setPreviewImage(`http://localhost:3002${m.url}`)
                  }
                  className="group cursor-pointer overflow-hidden rounded-lg border-2 border-paper-dark/20 hover:border-brown-400 transition-all bg-white shadow-sm hover:shadow-md"
                >
                  <div className="aspect-[4/3] overflow-hidden bg-paper-dark/10">
                    <img
                      src={`http://localhost:3002${m.url}`}
                      alt={m.original_name || ""}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                  {(m.original_name || m.description) && (
                    <figcaption className="p-2 text-xs text-ink-light border-t border-paper-dark/20">
                      <p className="truncate">{m.original_name}</p>
                      {m.description && (
                        <p className="text-brown-700 mt-1 line-clamp-2">
                          {m.description}
                        </p>
                      )}
                      {m.size && (
                        <p className="text-[10px] text-ink-light/60 mt-1">
                          {formatFileSize(m.size)}
                        </p>
                      )}
                    </figcaption>
                  )}
                </figure>
              ))}
            </div>
          </div>
        )}

        {story.research_notes && (
          <div className="mt-6 p-5 bg-sage-50 border-l-4 border-sage-500 rounded-r-lg">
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
            <p className="text-sage-700 text-sm leading-relaxed whitespace-pre-line">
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

      {fromSlug && (prevStory || nextStory) && (
        <div className="mb-8 grid grid-cols-2 gap-4">
          {prevStory ? (
            <Link
              to={buildLink(prevStory)}
              className="p-4 bg-paper-dark/20 rounded-xl hover:bg-paper-dark/40 transition-colors group"
            >
              <p className="text-xs text-ink-light/70 mb-1 flex items-center gap-1">
                <svg
                  className="w-3 h-3 group-hover:-translate-x-1 transition-transform"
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
                上一篇 · 第 {seqIndex} 篇
              </p>
              <p className="text-sm font-medium text-brown-800 line-clamp-2">
                {prevStory.title}
              </p>
              <p className="text-xs text-ink-light/60 mt-1">
                {prevStory.storyteller_name}
              </p>
            </Link>
          ) : (
            <div />
          )}
          {nextStory ? (
            <Link
              to={buildLink(nextStory)}
              className="p-4 bg-paper-dark/20 rounded-xl hover:bg-paper-dark/40 transition-colors group text-right"
            >
              <p className="text-xs text-ink-light/70 mb-1 flex items-center gap-1 justify-end">
                下一篇 · 第 {seqIndex + 2} 篇
                <svg
                  className="w-3 h-3 group-hover:translate-x-1 transition-transform"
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
              </p>
              <p className="text-sm font-medium text-brown-800 line-clamp-2">
                {nextStory.title}
              </p>
              <p className="text-xs text-ink-light/60 mt-1">
                {nextStory.storyteller_name}
              </p>
            </Link>
          ) : (
            <div />
          )}
        </div>
      )}

      <section className="paper-card p-6 md:p-8">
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

      {previewImage && (
        <div
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
          onClick={() => setPreviewImage(null)}
        >
          <button
            className="absolute top-4 right-4 text-white/80 hover:text-white p-2"
            onClick={() => setPreviewImage(null)}
          >
            <svg
              className="w-8 h-8"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
          <img
            src={previewImage}
            alt=""
            className="max-w-full max-h-full object-contain rounded-lg shadow-2xl"
          />
        </div>
      )}
    </div>
  );
}
