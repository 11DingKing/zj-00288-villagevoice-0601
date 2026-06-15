import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { publicApi } from "../utils/api.js";
import MediaUploader from "../components/MediaUploader.jsx";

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
const VILLAGE_LOCATIONS = [
  "台北",
  "新北",
  "桃园",
  "新竹",
  "苗栗",
  "台中",
  "彰化",
  "南投",
  "云林",
  "嘉义",
  "台南",
  "高雄",
  "屏东",
  "宜兰",
  "花莲",
  "台东",
  "澎湖",
  "金门",
  "马祖",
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

export default function Submit() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    title: "",
    storyteller_name: "",
    storyteller_age: "",
    origin_province: "江西",
    origin_city: "",
    village_location: "高雄",
    village_name: "",
    theme: "故乡记忆",
    story_year: "",
    content: "",
    submitter_name: "",
    submitter_contact: "",
  });
  const [media, setMedia] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState({});

  const validate = () => {
    const newErrors = {};
    if (!formData.title.trim()) newErrors.title = "请输入故事标题";
    if (!formData.storyteller_name.trim())
      newErrors.storyteller_name = "请输入讲述人姓名";
    if (!formData.origin_province) newErrors.origin_province = "请选择原籍省份";
    if (!formData.village_location)
      newErrors.village_location = "请选择眷村所在地";
    if (!formData.content.trim()) newErrors.content = "请输入故事内容";
    if (formData.content.trim().length < 50)
      newErrors.content = "故事内容至少50字";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    try {
      const data = {
        ...formData,
        storyteller_age: formData.storyteller_age
          ? parseInt(formData.storyteller_age)
          : null,
        story_year: formData.story_year ? parseInt(formData.story_year) : null,
        media_ids: media.map((m) => m.id),
      };
      const res = await publicApi.submitStory(data);
      navigate("/submit/success", { state: { submission: res.data } });
    } catch (err) {
      alert(err.response?.data?.error || "投稿失败，请稍后重试");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <div className="text-center mb-10">
        <h1 className="page-title">我要投稿</h1>
        <p className="text-ink-light mt-2">
          分享您或您身边的眷村故事，让记忆不被遗忘
        </p>
      </div>

      <div className="paper-card p-6 md:p-8">
        <form onSubmit={handleSubmit} className="space-y-8">
          <div>
            <h2 className="text-lg font-serif font-semibold text-brown-800 mb-4 pb-2 border-b border-paper-dark/30">
              故事信息
            </h2>

            <div className="grid md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <label className="form-label">
                  故事标题 <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  className={`form-input ${errors.title ? "border-red-400" : ""}`}
                  placeholder="给您的故事起个标题"
                />
                {errors.title && (
                  <p className="text-red-500 text-sm mt-1">{errors.title}</p>
                )}
              </div>

              <div>
                <label className="form-label">
                  讲述人姓名 <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="storyteller_name"
                  value={formData.storyteller_name}
                  onChange={handleChange}
                  className={`form-input ${errors.storyteller_name ? "border-red-400" : ""}`}
                  placeholder="请输入讲述人姓名"
                />
                {errors.storyteller_name && (
                  <p className="text-red-500 text-sm mt-1">
                    {errors.storyteller_name}
                  </p>
                )}
              </div>

              <div>
                <label className="form-label">讲述人年龄</label>
                <input
                  type="number"
                  name="storyteller_age"
                  value={formData.storyteller_age}
                  onChange={handleChange}
                  className="form-input"
                  placeholder="选填"
                />
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-4 mt-4">
              <div>
                <label className="form-label">
                  原籍省份 <span className="text-red-500">*</span>
                </label>
                <select
                  name="origin_province"
                  value={formData.origin_province}
                  onChange={handleChange}
                  className="form-input"
                >
                  {PROVINCES.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="form-label">原籍县市</label>
                <input
                  type="text"
                  name="origin_city"
                  value={formData.origin_city}
                  onChange={handleChange}
                  className="form-input"
                  placeholder="如：南昌、赣州"
                />
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-4 mt-4">
              <div>
                <label className="form-label">
                  眷村所在地 <span className="text-red-500">*</span>
                </label>
                <select
                  name="village_location"
                  value={formData.village_location}
                  onChange={handleChange}
                  className="form-input"
                >
                  {VILLAGE_LOCATIONS.map((v) => (
                    <option key={v} value={v}>
                      {v}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="form-label">眷村名称</label>
                <input
                  type="text"
                  name="village_name"
                  value={formData.village_name}
                  onChange={handleChange}
                  className="form-input"
                  placeholder="如：黄埔新村、妇联一村"
                />
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-4 mt-4">
              <div>
                <label className="form-label">故事发生年代</label>
                <select
                  name="story_year"
                  value={formData.story_year}
                  onChange={handleChange}
                  className="form-input"
                >
                  <option value="">请选择年代（选填）</option>
                  {GENERATIONS.map((g) => (
                    <option key={g.value} value={g.value}>
                      {g.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="form-label">故事主题</label>
                <select
                  name="theme"
                  value={formData.theme}
                  onChange={handleChange}
                  className="form-input"
                >
                  {THEMES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="mt-4">
              <label className="block text-sm font-medium text-ink-light mb-2">
                故事主题标签
              </label>
              <div className="flex flex-wrap gap-2">
                {THEMES.map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() =>
                      setFormData((prev) => ({ ...prev, theme: t }))
                    }
                    className={`px-4 py-2 text-sm rounded-full transition-colors ${
                      formData.theme === t
                        ? "bg-sage-600 text-white"
                        : "bg-paper-dark/50 text-ink-light hover:bg-paper-dark"
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-4">
              <label className="form-label">
                故事内容 <span className="text-red-500">*</span>
              </label>
              <textarea
                name="content"
                value={formData.content}
                onChange={handleChange}
                className={`form-input h-64 resize-none ${errors.content ? "border-red-400" : ""}`}
                placeholder="请详细讲述您的故事..."
              />
              <div className="flex justify-between text-xs text-ink-light/60 mt-1">
                <span>{errors.content ? errors.content : "至少50字"}</span>
                <span>{formData.content.length} 字</span>
              </div>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-4 pb-2 border-b border-paper-dark/30">
              <h2 className="text-lg font-serif font-semibold text-brown-800">
                素材上传
              </h2>
              <span className="text-sm text-ink-light/70">
                支持上传老照片、讲述录音、视频素材（单文件最大200MB）
              </span>
            </div>
            <p className="text-sm text-ink-light/70 mb-4">
              上传与故事相关的珍贵素材，让您的讲述更加生动。所有素材会经过编辑审核后与故事一并展出。
            </p>
            <MediaUploader media={media} onMediaChange={setMedia} />
            {media.length > 0 && (
              <div className="mt-3 text-sm text-sage-700">
                ✓ 已上传 {media.length} 个素材
              </div>
            )}
          </div>

          <div>
            <h2 className="text-lg font-serif font-semibold text-brown-800 mb-4 pb-2 border-b border-paper-dark/30">
              投稿人信息
            </h2>
            <p className="text-sm text-ink-light/70 mb-4">
              选填。我们会对您的个人信息严格保密，仅用于稿件审核时联系您。
            </p>

            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="form-label">投稿人姓名</label>
                <input
                  type="text"
                  name="submitter_name"
                  value={formData.submitter_name}
                  onChange={handleChange}
                  className="form-input"
                  placeholder="选填"
                />
              </div>

              <div>
                <label className="form-label">联系方式</label>
                <input
                  type="text"
                  name="submitter_contact"
                  value={formData.submitter_contact}
                  onChange={handleChange}
                  className="form-input"
                  placeholder="邮箱或电话，选填"
                />
              </div>
            </div>
          </div>

          <div className="pt-4">
            <button
              type="submit"
              disabled={submitting}
              className="btn-primary w-full py-3 text-base disabled:opacity-50"
            >
              {submitting ? "提交中..." : "提交投稿"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
