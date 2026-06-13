import { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { adminApi } from "../../utils/api.js";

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

  useEffect(() => {
    loadExhibition();
    loadAllStories();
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
        limit: 100,
        status: "exhibited",
      });
      setAllStories(res.data.stories);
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
      alert("保存成功");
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
      loadExhibition();
      setShowAddModal(false);
    } catch (err) {
      alert(err.response?.data?.error || "添加失败");
    }
  };

  const handleRemoveStory = async (storyId) => {
    try {
      await adminApi.removeStoryFromExhibition(id, storyId);
      loadExhibition();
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
    } catch (err) {
      console.error("排序失败", err);
      loadExhibition();
    }
  };

  const handleDragStart = (index) => {
    setDraggedIndex(index);
  };

  const handleDragOver = (e, index) => {
    e.preventDefault();
    if (draggedIndex === null || draggedIndex === index) return;
    handleReorder(draggedIndex, index);
    setDraggedIndex(index);
  };

  const handleDragEnd = () => {
    setDraggedIndex(null);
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
            <h2 className="text-lg font-semibold text-gray-800">展区故事</h2>
            <button
              onClick={() => setShowAddModal(true)}
              className="text-sm text-sage-600 hover:text-sage-800"
            >
              + 添加故事
            </button>
          </div>

          <p className="text-xs text-gray-400 mb-3">拖拽故事可调整排序</p>

          {stories.length > 0 ? (
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {stories.map((story, index) => (
                <div
                  key={story.id}
                  draggable
                  onDragStart={() => handleDragStart(index)}
                  onDragOver={(e) => handleDragOver(e, index)}
                  onDragEnd={handleDragEnd}
                  className={`flex items-center gap-3 p-3 bg-gray-50 rounded cursor-move border-2 transition-colors ${
                    draggedIndex === index
                      ? "border-sage-400 bg-sage-50"
                      : "border-transparent"
                  }`}
                >
                  <span className="text-gray-400 text-sm w-6">{index + 1}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-800 truncate">
                      {story.title}
                    </p>
                    <p className="text-xs text-gray-500">
                      {story.storyteller_name} · {story.origin_province}
                    </p>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded-full text-xs ${
                      story.status === "exhibited"
                        ? "bg-green-100 text-green-700"
                        : "bg-gray-100 text-gray-600"
                    }`}
                  >
                    {story.status === "exhibited" ? "已入展" : "草稿"}
                  </span>
                  <button
                    onClick={() => handleRemoveStory(story.id)}
                    className="text-red-400 hover:text-red-600"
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
              ))}
            </div>
          ) : (
            <p className="text-center text-gray-400 py-12">
              暂无故事，点击右上角添加
            </p>
          )}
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
