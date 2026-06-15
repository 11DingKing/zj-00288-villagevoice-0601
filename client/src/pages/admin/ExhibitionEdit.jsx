import { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { adminApi } from "../../utils/api.js";

const ORG_MODES = [
  { value: "list", label: "普通列表", desc: "按策展人排序展示" },
  { value: "timeline", label: "年代时间轴", desc: "按故事发生年代组织" },
  { value: "map", label: "原籍地图", desc: "按原籍省份组织" },
];

export default function AdminExhibitionEdit() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [exhibition, setExhibition] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [stories, setStories] = useState([]);
  const [allStories, setAllStories] = useState([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [searchStories, setSearchStories] = useState("");
  const [draggedIndex, setDraggedIndex] = useState(null);
  const [storiesMeta, setStoriesMeta] = useState([]);
  const [editingMetaId, setEditingMetaId] = useState(null);

  useEffect(() => {
    loadExhibition();
    loadAllStories();
    loadStoriesMeta();
  }, [id]);

  const loadExhibition = async () => {
    setLoading(true);
    try {
      const res = await adminApi.getExhibition(id);
      setExhibition(res.data);
      setStories(res.data.stories || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const loadAllStories = async () => {
    try {
      const res = await adminApi.getStories({
        limit: 200,
        status: "exhibited",
      });
      setAllStories(res.data.stories);
    } catch (err) {
      console.error(err);
    }
  };

  const loadStoriesMeta = async () => {
    try {
      const res = await adminApi.getStoriesMeta(id);
      setStoriesMeta(res.data.stories || []);
    } catch (err) {
      console.error(err);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setExhibition((prev) => ({ ...prev, [name]: value }));
  };

  const handleSave = async () => {
    if (!exhibition) return;
    setSaving(true);
    try {
      await adminApi.updateExhibition(id, {
        name: exhibition.name,
        slug: exhibition.slug,
        description: exhibition.description,
        intro_text: exhibition.intro_text,
        cover_color: exhibition.cover_color,
        sort_order: exhibition.sort_order,
        is_active: exhibition.is_active,
      });
      await adminApi.setExhibitionOrganization(
        id,
        exhibition.organization_mode || "list",
      );
      alert("保存成功");
      loadExhibition();
    } catch (err) {
      alert(err.response?.data?.error || "保存失败");
    } finally {
      setSaving(false);
    }
  };

  const handleAddStory = async (storyId) => {
    try {
      await adminApi.addStoryToExhibition(id, {
        story_id: storyId,
        sort_order: stories.length,
      });
      await loadExhibition();
      await loadStoriesMeta();
      setShowAddModal(false);
    } catch (err) {
      alert(err.response?.data?.error || "添加失败");
    }
  };

  const handleRemoveStory = async (storyId) => {
    try {
      await adminApi.removeStoryFromExhibition(id, storyId);
      await loadExhibition();
      await loadStoriesMeta();
    } catch (err) {
      alert("移除失败");
    }
  };

  const handleReorder = async (fromIndex, toIndex) => {
    const newStories = [...stories];
    const [removed] = newStories.splice(fromIndex, 1);
    newStories.splice(toIndex, 0, removed);
    setStories(newStories);

    const order = newStories.map((s) => s.id);
    try {
      await adminApi.reorderStories(id, order);
      loadStoriesMeta();
    } catch (err) {
      console.error("排序失败", err);
      loadExhibition();
    }
  };

  const handleDragStart = (index) => setDraggedIndex(index);
  const handleDragOver = (e, index) => {
    e.preventDefault();
    if (draggedIndex === null || draggedIndex === index) return;
    handleReorder(draggedIndex, index);
    setDraggedIndex(index);
  };
  const handleDragEnd = () => setDraggedIndex(null);

  const handleOrgModeChange = (mode) => {
    setExhibition((prev) => ({ ...prev, organization_mode: mode }));
  };

  const handleMetaChange = async (storyId, field, value) => {
    setStoriesMeta((prev) =>
      prev.map((m) => (m.story_id === storyId ? { ...m, [field]: value } : m)),
    );
  };

  const handleSaveMeta = async (storyId) => {
    try {
      const meta = storiesMeta.find((m) => m.story_id === storyId);
      if (!meta) return;
      await adminApi.updateStoryMeta(id, storyId, {
        timeline_year: meta.timeline_year ? Number(meta.timeline_year) : null,
        map_lat: meta.map_lat ? Number(meta.map_lat) : null,
        map_lng: meta.map_lng ? Number(meta.map_lng) : null,
        sort_order: meta.sort_order,
      });
      setEditingMetaId(null);
      alert("已保存");
    } catch (err) {
      alert(err.response?.data?.error || "保存失败");
    }
  };

  const filteredStories = allStories.filter((s) => {
    if (stories.find((st) => st.id === s.id)) return false;
    if (!searchStories.trim()) return true;
    return (
      s.title.includes(searchStories) ||
      s.storyteller_name.includes(searchStories)
    );
  });

  if (loading) {
    return (
      <div className="animate-pulse space-y-4">
        <div className="h-8 bg-gray-200 rounded w-1/3" />
        <div className="bg-white rounded-lg p-6 space-y-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-10 bg-gray-200 rounded" />
          ))}
        </div>
      </div>
    );
  }

  if (!exhibition) {
    return (
      <div className="text-center py-12 text-gray-500">
        展区不存在
        <Link
          to="/admin/exhibitions"
          className="text-sage-600 hover:underline ml-2"
        >
          返回列表
        </Link>
      </div>
    );
  }

  const currentMode = exhibition.organization_mode || "list";

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <Link
            to="/admin/exhibitions"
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
            编辑展区
          </h1>
        </div>
        <button
          onClick={handleSave}
          disabled={saving}
          className="px-6 py-2 text-sm bg-sage-600 text-white rounded-md hover:bg-sage-700 disabled:opacity-50"
        >
          {saving ? "保存中..." : "保存"}
        </button>
      </div>

      <div className="space-y-6">
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-4 pb-2 border-b">
            展陈组织方式
          </h2>
          <p className="text-sm text-gray-500 mb-4">
            选择本展区故事的展陈组织方式，不同的方式会在公众端呈现不同的浏览体验。
          </p>
          <div className="grid md:grid-cols-3 gap-4">
            {ORG_MODES.map((mode) => (
              <label
                key={mode.value}
                className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${
                  currentMode === mode.value
                    ? "border-sage-500 bg-sage-50"
                    : "border-gray-200 hover:border-gray-300"
                }`}
              >
                <input
                  type="radio"
                  name="organization_mode"
                  value={mode.value}
                  checked={currentMode === mode.value}
                  onChange={() => handleOrgModeChange(mode.value)}
                  className="sr-only"
                />
                <div className="flex items-start gap-3">
                  <span
                    className={`w-5 h-5 rounded-full border-2 flex-shrink-0 flex items-center justify-center mt-0.5 ${
                      currentMode === mode.value
                        ? "border-sage-600"
                        : "border-gray-300"
                    }`}
                  >
                    {currentMode === mode.value && (
                      <span className="w-2.5 h-2.5 rounded-full bg-sage-600" />
                    )}
                  </span>
                  <div>
                    <p className="font-medium text-gray-800">{mode.label}</p>
                    <p className="text-xs text-gray-500 mt-1">{mode.desc}</p>
                  </div>
                </div>
              </label>
            ))}
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-lg font-semibold text-gray-800 mb-4 pb-2 border-b">
              基本信息
            </h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  展区名称
                </label>
                <input
                  type="text"
                  name="name"
                  value={exhibition.name || ""}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:border-sage-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  展区标识 (slug)
                </label>
                <input
                  type="text"
                  name="slug"
                  value={exhibition.slug || ""}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:border-sage-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  展区描述
                </label>
                <textarea
                  name="description"
                  value={exhibition.description || ""}
                  onChange={handleChange}
                  rows="2"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:border-sage-500 focus:outline-none resize-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  展区导语
                </label>
                <textarea
                  name="intro_text"
                  value={exhibition.intro_text || ""}
                  onChange={handleChange}
                  rows="5"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:border-sage-500 focus:outline-none resize-none"
                />
              </div>
              <div className="flex gap-4">
                <div className="flex-1">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    封面颜色
                  </label>
                  <input
                    type="color"
                    name="cover_color"
                    value={exhibition.cover_color || "#8B5A2B"}
                    onChange={handleChange}
                    className="w-full h-10 rounded border border-gray-300 cursor-pointer"
                  />
                </div>
                <div className="flex-1">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    排序
                  </label>
                  <input
                    type="number"
                    name="sort_order"
                    value={exhibition.sort_order || 0}
                    onChange={handleChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:border-sage-500 focus:outline-none"
                  />
                </div>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="is_active"
                  checked={!!exhibition.is_active}
                  onChange={(e) =>
                    setExhibition((prev) => ({
                      ...prev,
                      is_active: e.target.checked ? 1 : 0,
                    }))
                  }
                  className="w-4 h-4"
                />
                <label htmlFor="is_active" className="text-sm text-gray-700">
                  启用（对公众可见）
                </label>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center justify-between mb-4 pb-2 border-b">
              <div>
                <h2 className="text-lg font-semibold text-gray-800">
                  展区故事
                </h2>
                <p className="text-xs text-gray-500 mt-1">
                  {currentMode === "timeline"
                    ? "时间轴模式：可设置每个故事的年代"
                    : currentMode === "map"
                      ? "地图模式：可按原籍省份分组"
                      : "列表模式：拖拽可调整排序"}
                </p>
              </div>
              <button
                onClick={() => setShowAddModal(true)}
                className="text-sm text-sage-600 hover:text-sage-800"
              >
                + 添加故事
              </button>
            </div>

            {stories.length > 0 ? (
              <div className="space-y-2 max-h-[500px] overflow-y-auto pr-1">
                {stories.map((story, index) => {
                  const meta = storiesMeta.find((m) => m.story_id === story.id);
                  const isEditing = editingMetaId === story.id;
                  return (
                    <div
                      key={story.id}
                      className={`p-3 bg-gray-50 rounded border-2 transition-colors ${
                        draggedIndex === index
                          ? "border-sage-400 bg-sage-50"
                          : "border-transparent"
                      }`}
                    >
                      <div
                        draggable={currentMode !== "timeline"}
                        onDragStart={() => handleDragStart(index)}
                        onDragOver={(e) => handleDragOver(e, index)}
                        onDragEnd={handleDragEnd}
                        className="flex items-start gap-3"
                      >
                        {currentMode !== "timeline" && (
                          <span className="text-gray-400 text-sm w-6 cursor-move pt-0.5">
                            {index + 1}
                          </span>
                        )}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <p className="text-sm font-medium text-gray-800 truncate">
                                {story.title}
                              </p>
                              <p className="text-xs text-gray-500">
                                {story.storyteller_name} ·{" "}
                                {story.origin_province}
                              </p>
                            </div>
                            <div className="flex items-center gap-1 flex-shrink-0">
                              {currentMode === "timeline" && (
                                <button
                                  onClick={() =>
                                    setEditingMetaId(
                                      isEditing ? null : story.id,
                                    )
                                  }
                                  className="text-xs px-2 py-1 rounded bg-blue-100 text-blue-700 hover:bg-blue-200"
                                >
                                  {isEditing ? "收起" : "设年代"}
                                </button>
                              )}
                              <span
                                className={`px-2 py-0.5 rounded-full text-xs ${
                                  story.status === "exhibited"
                                    ? "bg-green-100 text-green-700"
                                    : "bg-gray-100 text-gray-600"
                                }`}
                              >
                                {story.status === "exhibited"
                                  ? "已入展"
                                  : "草稿"}
                              </span>
                              <button
                                onClick={() => handleRemoveStory(story.id)}
                                className="text-red-400 hover:text-red-600 p-1"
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
                                    d="M6 18L18 6M6 6l12 12"
                                  />
                                </svg>
                              </button>
                            </div>
                          </div>

                          {currentMode === "timeline" && (
                            <div className="mt-2 flex items-center gap-2 flex-wrap">
                              {isEditing ? (
                                <>
                                  <input
                                    type="number"
                                    placeholder="年代，如1950"
                                    value={meta?.timeline_year || ""}
                                    onChange={(e) =>
                                      handleMetaChange(
                                        story.id,
                                        "timeline_year",
                                        e.target.value,
                                      )
                                    }
                                    className="w-28 px-2 py-1 text-xs border border-gray-300 rounded"
                                  />
                                  <span className="text-xs text-gray-400">
                                    或直接选：
                                  </span>
                                  {[
                                    "1940",
                                    "1950",
                                    "1960",
                                    "1970",
                                    "1980",
                                    "1990",
                                    "2000",
                                  ].map((y) => (
                                    <button
                                      key={y}
                                      onClick={() =>
                                        handleMetaChange(
                                          story.id,
                                          "timeline_year",
                                          y,
                                        )
                                      }
                                      className={`text-xs px-2 py-0.5 rounded ${
                                        String(meta?.timeline_year) === y
                                          ? "bg-sage-600 text-white"
                                          : "bg-gray-200 text-gray-600"
                                      }`}
                                    >
                                      {y}s
                                    </button>
                                  ))}
                                  <button
                                    onClick={() => handleSaveMeta(story.id)}
                                    className="text-xs px-2 py-1 rounded bg-sage-600 text-white hover:bg-sage-700"
                                  >
                                    保存
                                  </button>
                                </>
                              ) : (
                                <>
                                  <span className="text-xs text-gray-500">
                                    时间轴年代：
                                  </span>
                                  <span className="text-xs px-2 py-0.5 rounded bg-brown-100 text-brown-800">
                                    {meta?.timeline_year
                                      ? `${meta.timeline_year}年代`
                                      : "未设置"}
                                  </span>
                                  {story.story_year && (
                                    <span className="text-xs text-gray-400">
                                      (故事自带：{story.story_year}s)
                                    </span>
                                  )}
                                </>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-center text-gray-400 py-12">
                暂无故事，点击右上角添加
              </p>
            )}

            {currentMode === "timeline" &&
              storiesMeta.filter((m) => m.timeline_year).length > 0 && (
                <div className="mt-4 pt-4 border-t border-gray-100">
                  <p className="text-xs font-medium text-gray-600 mb-2">
                    年代分布预览：
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {Object.entries(
                      storiesMeta
                        .filter((m) => m.timeline_year)
                        .reduce((acc, m) => {
                          const y = m.timeline_year;
                          acc[y] = (acc[y] || 0) + 1;
                          return acc;
                        }, {}),
                    )
                      .sort((a, b) => Number(a[0]) - Number(b[0]))
                      .map(([year, count]) => (
                        <span
                          key={year}
                          className="text-xs px-2 py-1 rounded-full bg-paper-dark/30 text-ink"
                        >
                          {year}年代 · {count}篇
                        </span>
                      ))}
                  </div>
                </div>
              )}

            {currentMode === "map" && (
              <div className="mt-4 pt-4 border-t border-gray-100">
                <p className="text-xs font-medium text-gray-600 mb-2">
                  原籍省份分布：
                </p>
                <div className="flex flex-wrap gap-2">
                  {Object.entries(
                    stories.reduce((acc, s) => {
                      const p = s.origin_province || "其他";
                      acc[p] = (acc[p] || 0) + 1;
                      return acc;
                    }, {}),
                  )
                    .sort((a, b) => b[1] - a[1])
                    .map(([prov, count]) => (
                      <span
                        key={prov}
                        className="text-xs px-2 py-1 rounded-full bg-sage-100 text-sage-700"
                      >
                        {prov} · {count}篇
                      </span>
                    ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-lg w-full p-6 max-h-[80vh] flex flex-col">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">
              添加故事到展区
            </h3>
            <input
              type="text"
              value={searchStories}
              onChange={(e) => setSearchStories(e.target.value)}
              placeholder="搜索故事标题..."
              className="w-full px-3 py-2 border border-gray-300 rounded-md mb-4 focus:border-sage-500 focus:outline-none"
            />
            <div className="flex-1 overflow-y-auto space-y-2">
              {filteredStories.length > 0 ? (
                filteredStories.map((story) => (
                  <button
                    key={story.id}
                    onClick={() => handleAddStory(story.id)}
                    className="w-full text-left p-3 border border-gray-200 rounded-md hover:border-sage-400 hover:bg-sage-50 transition-colors"
                  >
                    <p className="font-medium text-gray-800 text-sm">
                      {story.title}
                    </p>
                    <p className="text-xs text-gray-500">
                      {story.storyteller_name} · {story.origin_province}
                      {story.story_year ? ` · ${story.story_year}年代` : ""}
                    </p>
                  </button>
                ))
              ) : (
                <p className="text-center text-gray-400 py-8">
                  没有可添加的故事
                </p>
              )}
            </div>
            <button
              onClick={() => setShowAddModal(false)}
              className="w-full mt-4 py-2 text-sm text-gray-600 hover:text-gray-800"
            >
              关闭
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
