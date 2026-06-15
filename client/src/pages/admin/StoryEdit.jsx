import { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { adminApi } from "../../utils/api.js";
import MediaUploader from "../../components/MediaUploader.jsx";

const STATUS_OPTIONS = [
  { value: "draft", label: "草稿" },
  { value: "pending", label: "待审核" },
  { value: "exhibited", label: "已入展" },
  { value: "removed", label: "已下架" },
];

const STATUS_TRANSITIONS = {
  draft: ["pending"],
  pending: ["draft", "exhibited"],
  exhibited: ["removed"],
  removed: ["exhibited"],
};

function getAllowedStatuses(currentStatus) {
  if (!currentStatus) return [];
  const allowed = STATUS_TRANSITIONS[currentStatus] || [];
  return [currentStatus, ...allowed];
}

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
  "安徽",
  "广西",
  "云南",
  "贵州",
  "陕西",
  "甘肃",
  "其他",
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
  "其他",
];

const GENERATIONS = [
  { label: "1940年代及以前", value: "1940" },
  { label: "1950年代", value: "1950" },
  { label: "1960年代", value: "1960" },
  { label: "1970年代", value: "1970" },
  { label: "1980年代", value: "1980" },
  { label: "1990年代", value: "1990" },
  { label: "2000年代及以后", value: "2000" },
];

export default function AdminStoryEdit() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [story, setStory] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [exhibitions, setExhibitions] = useState([]);
  const [storyExhibitions, setStoryExhibitions] = useState([]);
  const [showExhibitionModal, setShowExhibitionModal] = useState(false);
  const [media, setMedia] = useState([]);
  const [selectedMediaIds, setSelectedMediaIds] = useState([]);
  const [mediaLoading, setMediaLoading] = useState(false);
  const [previewItem, setPreviewItem] = useState(null);

  useEffect(() => {
    loadStory();
    loadExhibitions();
    loadMedia();
  }, [id]);

  const loadStory = async () => {
    setLoading(true);
    try {
      const res = await adminApi.getStory(id);
      setStory(res.data);
      setStoryExhibitions(res.data.exhibitions || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const loadMedia = async () => {
    try {
      const res = await adminApi.getStoryMedia(id);
      const list = res.data.media || [];
      setMedia(list);
      setSelectedMediaIds(list.filter((m) => m.is_selected).map((m) => m.id));
    } catch (err) {
      console.error(err);
    }
  };

  const loadExhibitions = async () => {
    try {
      const res = await adminApi.getExhibitions();
      setExhibitions(res.data.exhibitions);
    } catch (err) {
      console.error(err);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setStory((prev) => ({ ...prev, [name]: value }));
  };

  const handleSave = async () => {
    if (!story) return;
    setSaving(true);
    try {
      await adminApi.updateStory(id, {
        title: story.title,
        storyteller_name: story.storyteller_name,
        storyteller_age: story.storyteller_age,
        origin_province: story.origin_province,
        origin_city: story.origin_city,
        village_location: story.village_location,
        village_name: story.village_name,
        theme: story.theme,
        story_year: story.story_year ? Number(story.story_year) : null,
        content: story.content,
        research_notes: story.research_notes,
        status: story.status,
      });

      await adminApi.batchSelectMedia(id, selectedMediaIds);
      alert("保存成功");
      loadMedia();
    } catch (err) {
      alert(err.response?.data?.error || "保存失败");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm("确定要删除这篇故事吗？此操作不可恢复。")) return;
    try {
      await adminApi.deleteStory(id);
      navigate("/admin/stories");
    } catch (err) {
      alert("删除失败");
    }
  };

  const handleAddToExhibition = async (exhibitionId) => {
    try {
      await adminApi.addStoryToExhibition(exhibitionId, { story_id: id });
      loadStory();
      setShowExhibitionModal(false);
    } catch (err) {
      alert(err.response?.data?.error || "添加失败");
    }
  };

  const handleRemoveFromExhibition = async (exhibitionId) => {
    try {
      await adminApi.removeStoryFromExhibition(exhibitionId, id);
      loadStory();
    } catch (err) {
      alert("移除失败");
    }
  };

  const handleDeleteMedia = async (mediaId) => {
    try {
      await adminApi.deleteMedia(mediaId);
      setMedia((prev) => prev.filter((m) => m.id !== mediaId));
      setSelectedMediaIds((prev) => prev.filter((x) => x !== mediaId));
    } catch (err) {
      alert(err.response?.data?.error || "删除失败");
    }
  };

  const uploadMediaFn = (files, onProgress) =>
    adminApi.uploadStoryMedia(id, files, onProgress);

  if (loading) {
    return (
      <div className="animate-pulse space-y-4">
        <div className="h-8 bg-gray-200 rounded w-1/3" />
        <div className="bg-white rounded-lg p-6 space-y-4">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="h-10 bg-gray-200 rounded" />
          ))}
          <div className="h-40 bg-gray-200 rounded" />
        </div>
      </div>
    );
  }

  if (!story) {
    return (
      <div className="text-center py-12 text-gray-500">
        稿件不存在
        <Link
          to="/admin/stories"
          className="text-sage-600 hover:underline ml-2"
        >
          返回列表
        </Link>
      </div>
    );
  }

  const typeStats = {
    image: media.filter((m) => m.type === "image").length,
    audio: media.filter((m) => m.type === "audio").length,
    video: media.filter((m) => m.type === "video").length,
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <Link
            to="/admin/stories"
            className="text-gray-500 hover:text-gray-700"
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
                d="M15 19l-7-7 7-7"
              />
            </svg>
          </Link>
          <h1 className="text-2xl font-serif font-bold text-sage-800">
            编辑稿件
          </h1>
        </div>
        <div className="flex gap-2">
          <button
            onClick={handleDelete}
            className="px-4 py-2 text-sm text-red-600 border border-red-200 rounded-md hover:bg-red-50"
          >
            删除
          </button>
          <button
            onClick={handleSave}
            disabled={saving}
            className="px-6 py-2 text-sm bg-sage-600 text-white rounded-md hover:bg-sage-700 disabled:opacity-50"
          >
            {saving ? "保存中..." : "保存"}
          </button>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-lg font-semibold text-gray-800 mb-4 pb-2 border-b">
              基本信息
            </h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  投稿编号
                </label>
                <p className="text-gray-600 bg-gray-50 px-3 py-2 rounded-md font-mono">
                  {story.submission_number}
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  标题 *
                </label>
                <input
                  type="text"
                  name="title"
                  value={story.title || ""}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:border-sage-500 focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    讲述人姓名 *
                  </label>
                  <input
                    type="text"
                    name="storyteller_name"
                    value={story.storyteller_name || ""}
                    onChange={handleChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:border-sage-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    讲述人年龄
                  </label>
                  <input
                    type="number"
                    name="storyteller_age"
                    value={story.storyteller_age || ""}
                    onChange={handleChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:border-sage-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    故事年代
                  </label>
                  <select
                    name="story_year"
                    value={story.story_year || ""}
                    onChange={handleChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:border-sage-500 focus:outline-none"
                  >
                    <option value="">未设置</option>
                    {GENERATIONS.map((g) => (
                      <option key={g.value} value={g.value}>
                        {g.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    原籍省份
                  </label>
                  <select
                    name="origin_province"
                    value={story.origin_province || ""}
                    onChange={handleChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:border-sage-500 focus:outline-none"
                  >
                    {PROVINCES.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    原籍县市
                  </label>
                  <input
                    type="text"
                    name="origin_city"
                    value={story.origin_city || ""}
                    onChange={handleChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:border-sage-500 focus:outline-none"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    眷村所在地
                  </label>
                  <input
                    type="text"
                    name="village_location"
                    value={story.village_location || ""}
                    onChange={handleChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:border-sage-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    眷村名称
                  </label>
                  <input
                    type="text"
                    name="village_name"
                    value={story.village_name || ""}
                    onChange={handleChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:border-sage-500 focus:outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  故事主题
                </label>
                <select
                  name="theme"
                  value={story.theme || ""}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:border-sage-500 focus:outline-none"
                >
                  {THEMES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  故事正文
                </label>
                <textarea
                  name="content"
                  value={story.content || ""}
                  onChange={handleChange}
                  rows="12"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:border-sage-500 focus:outline-none resize-none"
                />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center justify-between mb-4 pb-2 border-b">
              <h2 className="text-lg font-semibold text-gray-800">素材管理</h2>
              <div className="flex gap-4 text-sm">
                <span className="text-brown-700">图片 {typeStats.image}</span>
                <span className="text-sage-700">音频 {typeStats.audio}</span>
                <span className="text-terracotta-700">
                  视频 {typeStats.video}
                </span>
                <span className="text-gray-600 font-medium">
                  入展 {selectedMediaIds.length}/{media.length}
                </span>
              </div>
            </div>
            <p className="text-sm text-gray-500 mb-4">
              勾选素材即可将其选入展览展示。所有上传的素材均保留，未勾选的素材仅后台可见。
            </p>
            <MediaUploader
              media={media}
              onMediaChange={(list) => {
                setMedia(list);
              }}
              uploadFn={uploadMediaFn}
              showSelection
              selected={selectedMediaIds}
              onSelectionChange={setSelectedMediaIds}
            />
            {media.length > 0 && (
              <div className="mt-4 grid grid-cols-2 gap-3">
                <div className="p-3 bg-sage-50 rounded border border-sage-200">
                  <p className="text-xs text-sage-700 mb-1">已选入展素材</p>
                  <p className="text-lg font-bold text-sage-800">
                    {selectedMediaIds.length}
                  </p>
                </div>
                <div className="p-3 bg-gray-50 rounded border border-gray-200">
                  <p className="text-xs text-gray-600 mb-1">总素材数</p>
                  <p className="text-lg font-bold text-gray-800">
                    {media.length}
                  </p>
                </div>
              </div>
            )}
          </div>

          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-lg font-semibold text-gray-800 mb-4 pb-2 border-b">
              背景考据
            </h2>
            <p className="text-sm text-gray-500 mb-3">
              编辑补充的背景资料、考据注释等
            </p>
            <textarea
              name="research_notes"
              value={story.research_notes || ""}
              onChange={handleChange}
              rows="4"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:border-sage-500 focus:outline-none resize-none"
              placeholder="补充相关背景信息..."
            />
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-lg font-semibold text-gray-800 mb-4 pb-2 border-b">
              状态管理
            </h2>
            <p className="text-xs text-gray-500 mb-3">
              状态流转规则：草稿 → 待审核 → 已入展 →
              已下架（待审核可退回草稿，已下架可重新入展）
            </p>
            <div className="space-y-2">
              {STATUS_OPTIONS.map((opt) => {
                const allowed = getAllowedStatuses(story.status);
                const isDisabled = !allowed.includes(opt.value);
                const isCurrent = story.status === opt.value;
                return (
                  <label
                    key={opt.value}
                    className={`flex items-center p-3 rounded-md border-2 transition-colors ${
                      isCurrent
                        ? "border-sage-500 bg-sage-50"
                        : isDisabled
                          ? "border-gray-100 bg-gray-50 opacity-50 cursor-not-allowed"
                          : "border-gray-200 hover:border-gray-300 cursor-pointer"
                    }`}
                  >
                    <input
                      type="radio"
                      name="status"
                      value={opt.value}
                      checked={isCurrent}
                      onChange={handleChange}
                      disabled={isDisabled}
                      className="sr-only"
                    />
                    <span
                      className={`w-4 h-4 rounded-full border-2 mr-3 flex items-center justify-center ${
                        isCurrent
                          ? "border-sage-600"
                          : isDisabled
                            ? "border-gray-200"
                            : "border-gray-300"
                      }`}
                    >
                      {isCurrent && (
                        <span className="w-2 h-2 rounded-full bg-sage-600" />
                      )}
                    </span>
                    <div className="flex-1">
                      <span
                        className={`text-sm font-medium ${
                          isDisabled ? "text-gray-400" : "text-gray-700"
                        }`}
                      >
                        {opt.label}
                        {isCurrent && (
                          <span className="ml-2 text-xs text-sage-600">
                            （当前）
                          </span>
                        )}
                        {isDisabled && !isCurrent && (
                          <span className="ml-2 text-xs text-gray-400">
                            不可达
                          </span>
                        )}
                      </span>
                    </div>
                  </label>
                );
              })}
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center justify-between mb-4 pb-2 border-b">
              <h2 className="text-lg font-semibold text-gray-800">收录展区</h2>
              <button
                onClick={() => setShowExhibitionModal(true)}
                className="text-sm text-sage-600 hover:text-sage-800"
              >
                + 添加
              </button>
            </div>
            {storyExhibitions.length > 0 ? (
              <div className="space-y-2">
                {storyExhibitions.map((ex) => (
                  <div
                    key={ex.id}
                    className="flex items-center justify-between p-2 bg-gray-50 rounded"
                  >
                    <span className="text-sm text-gray-700">{ex.name}</span>
                    <button
                      onClick={() => handleRemoveFromExhibition(ex.id)}
                      className="text-xs text-red-500 hover:text-red-700"
                    >
                      移除
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-gray-400 text-center py-4">
                尚未加入任何展区
              </p>
            )}
          </div>

          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-lg font-semibold text-gray-800 mb-4 pb-2 border-b">
              数据统计
            </h2>
            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">浏览量</span>
                <span className="font-medium text-gray-800">
                  {story.views || 0}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">点赞数</span>
                <span className="font-medium text-gray-800">
                  {story.likes || 0}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">投稿时间</span>
                <span className="text-gray-600">
                  {story.created_at
                    ? new Date(story.created_at).toLocaleDateString("zh-CN")
                    : "-"}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">发布时间</span>
                <span className="text-gray-600">
                  {story.published_at
                    ? new Date(story.published_at).toLocaleDateString("zh-CN")
                    : "-"}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {showExhibitionModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-md w-full p-6 max-h-96 overflow-y-auto">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">
              添加到展区
            </h3>
            <div className="space-y-2">
              {exhibitions.filter(
                (e) => !storyExhibitions.find((se) => se.id === e.id),
              ).length > 0 ? (
                exhibitions
                  .filter((e) => !storyExhibitions.find((se) => se.id === e.id))
                  .map((ex) => (
                    <button
                      key={ex.id}
                      onClick={() => handleAddToExhibition(ex.id)}
                      className="w-full text-left p-3 border border-gray-200 rounded-md hover:border-sage-400 hover:bg-sage-50 transition-colors"
                    >
                      <p className="font-medium text-gray-800 text-sm">
                        {ex.name}
                      </p>
                      <p className="text-xs text-gray-500">
                        {ex.story_count} 篇故事
                      </p>
                    </button>
                  ))
              ) : (
                <p className="text-center text-gray-400 py-4">暂无可用展区</p>
              )}
            </div>
            <button
              onClick={() => setShowExhibitionModal(false)}
              className="w-full mt-4 py-2 text-sm text-gray-600 hover:text-gray-800"
            >
              取消
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
