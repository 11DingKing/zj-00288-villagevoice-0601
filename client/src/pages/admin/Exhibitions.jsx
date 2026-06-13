import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { adminApi } from "../../utils/api.js";

export default function AdminExhibitions() {
  const [exhibitions, setExhibitions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [newExhibition, setNewExhibition] = useState({
    name: "",
    slug: "",
    description: "",
    intro_text: "",
    cover_color: "#8B5A2B",
    sort_order: 0,
  });

  useEffect(() => {
    loadExhibitions();
  }, []);

  const loadExhibitions = async () => {
    setLoading(true);
    try {
      const res = await adminApi.getExhibitions();
      setExhibitions(res.data.exhibitions);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!newExhibition.name.trim() || !newExhibition.slug.trim()) {
      alert("请填写展区名称和标识");
      return;
    }
    try {
      await adminApi.createExhibition(newExhibition);
      setShowModal(false);
      setNewExhibition({
        name: "",
        slug: "",
        description: "",
        intro_text: "",
        cover_color: "#8B5A2B",
        sort_order: 0,
      });
      loadExhibitions();
    } catch (err) {
      alert(err.response?.data?.error || "创建失败");
    }
  };

  const handleDelete = async (id, name) => {
    if (!confirm(`确定要删除展区"${name}"吗？展区内的故事不会被删除。`)) return;
    try {
      await adminApi.deleteExhibition(id);
      loadExhibitions();
    } catch (err) {
      alert("删除失败");
    }
  };

  const handleToggleActive = async (exhibition) => {
    try {
      await adminApi.updateExhibition(exhibition.id, {
        ...exhibition,
        is_active: exhibition.is_active ? 0 : 1,
      });
      loadExhibitions();
    } catch (err) {
      console.error(err);
    }
  };

  const generateSlug = () => {
    const slug = newExhibition.name
      .toLowerCase()
      .replace(/\s+/g, "-")
      .replace(/[^\w\u4e00-\u9fa5-]/g, "");
    setNewExhibition((prev) => ({ ...prev, slug }));
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-serif font-bold text-sage-800">
          展区管理
        </h1>
        <button
          onClick={() => setShowModal(true)}
          className="px-4 py-2 text-sm bg-sage-600 text-white rounded-md hover:bg-sage-700"
        >
          + 新建展区
        </button>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {loading ? (
          [1, 2, 3].map((i) => (
            <div
              key={i}
              className="bg-white rounded-lg shadow-sm h-40 animate-pulse"
            />
          ))
        ) : exhibitions.length > 0 ? (
          exhibitions.map((exhibition) => (
            <div
              key={exhibition.id}
              className="bg-white rounded-lg shadow-sm overflow-hidden"
            >
              <div
                className="h-20 flex items-center justify-center relative"
                style={{ backgroundColor: exhibition.cover_color }}
              >
                <div className="text-white text-center">
                  <h3 className="font-serif font-semibold">
                    {exhibition.name}
                  </h3>
                  <p className="text-xs text-white/70">
                    {exhibition.story_count} 篇故事
                  </p>
                </div>
                {!exhibition.is_active && (
                  <div className="absolute top-2 right-2 px-2 py-0.5 bg-black/50 text-white text-xs rounded">
                    已下架
                  </div>
                )}
              </div>
              <div className="p-4">
                <p className="text-sm text-gray-600 line-clamp-2 mb-3 min-h-[2.5rem]">
                  {exhibition.description || "暂无描述"}
                </p>
                <div className="flex items-center gap-2">
                  <Link
                    to={`/admin/exhibitions/${exhibition.id}`}
                    className="flex-1 text-center py-1.5 text-sm bg-sage-50 text-sage-700 rounded hover:bg-sage-100"
                  >
                    编辑
                  </Link>
                  <button
                    onClick={() => handleToggleActive(exhibition)}
                    className={`flex-1 text-center py-1.5 text-sm rounded ${
                      exhibition.is_active
                        ? "bg-yellow-50 text-yellow-700 hover:bg-yellow-100"
                        : "bg-green-50 text-green-700 hover:bg-green-100"
                    }`}
                  >
                    {exhibition.is_active ? "下架" : "上架"}
                  </button>
                  <button
                    onClick={() => handleDelete(exhibition.id, exhibition.name)}
                    className="flex-1 text-center py-1.5 text-sm bg-red-50 text-red-600 rounded hover:bg-red-100"
                  >
                    删除
                  </button>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="col-span-full text-center py-12 text-gray-400 bg-white rounded-lg">
            暂无展区，点击右上角创建
          </div>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-md w-full p-6 max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">
              新建展区
            </h3>
            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  展区名称 *
                </label>
                <input
                  type="text"
                  value={newExhibition.name}
                  onChange={(e) =>
                    setNewExhibition((prev) => ({
                      ...prev,
                      name: e.target.value,
                    }))
                  }
                  onBlur={generateSlug}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:border-sage-500 focus:outline-none"
                  placeholder="如：故乡记忆"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  展区标识 (slug) *
                </label>
                <input
                  type="text"
                  value={newExhibition.slug}
                  onChange={(e) =>
                    setNewExhibition((prev) => ({
                      ...prev,
                      slug: e.target.value,
                    }))
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:border-sage-500 focus:outline-none"
                  placeholder="如：hometown-memory"
                />
                <p className="text-xs text-gray-400 mt-1">
                  用于URL，英文/数字/短横线
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  展区描述
                </label>
                <textarea
                  value={newExhibition.description}
                  onChange={(e) =>
                    setNewExhibition((prev) => ({
                      ...prev,
                      description: e.target.value,
                    }))
                  }
                  rows="2"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:border-sage-500 focus:outline-none resize-none"
                  placeholder="一句话介绍展区"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  展区导语
                </label>
                <textarea
                  value={newExhibition.intro_text}
                  onChange={(e) =>
                    setNewExhibition((prev) => ({
                      ...prev,
                      intro_text: e.target.value,
                    }))
                  }
                  rows="3"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:border-sage-500 focus:outline-none resize-none"
                  placeholder="展区长篇介绍文字"
                />
              </div>
              <div className="flex gap-4">
                <div className="flex-1">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    封面颜色
                  </label>
                  <input
                    type="color"
                    value={newExhibition.cover_color}
                    onChange={(e) =>
                      setNewExhibition((prev) => ({
                        ...prev,
                        cover_color: e.target.value,
                      }))
                    }
                    className="w-full h-10 rounded border border-gray-300 cursor-pointer"
                  />
                </div>
                <div className="flex-1">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    排序
                  </label>
                  <input
                    type="number"
                    value={newExhibition.sort_order}
                    onChange={(e) =>
                      setNewExhibition((prev) => ({
                        ...prev,
                        sort_order: parseInt(e.target.value) || 0,
                      }))
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:border-sage-500 focus:outline-none"
                  />
                </div>
              </div>
              <div className="flex gap-2 pt-4">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 py-2 text-gray-600 border border-gray-300 rounded-md hover:bg-gray-50"
                >
                  取消
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 bg-sage-600 text-white rounded-md hover:bg-sage-700"
                >
                  创建
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
