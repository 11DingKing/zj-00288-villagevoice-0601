import { useLocation, Link } from "react-router-dom";

export default function SubmitSuccess() {
  const location = useLocation();
  const submission = location.state?.submission;

  return (
    <div className="max-w-xl mx-auto px-4 py-20 text-center">
      <div className="paper-card p-10">
        <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-sage-100 flex items-center justify-center">
          <svg
            className="w-10 h-10 text-sage-600"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M5 13l4 4L19 7"
            />
          </svg>
        </div>

        <h1 className="text-2xl font-serif font-semibold text-brown-800 mb-4">
          投稿成功！
        </h1>

        <p className="text-ink-light mb-6">
          感谢您的分享！您的口述故事已成功提交，我们会尽快审核。
        </p>

        {submission && (
          <div className="bg-paper-dark/30 rounded-lg p-5 mb-6">
            <p className="text-sm text-ink-light mb-2">您的投稿编号是</p>
            <p className="text-2xl font-serif font-bold text-brown-700 tracking-wider">
              {submission.submission_number}
            </p>
            <p className="text-xs text-ink-light/60 mt-2">
              请妥善保管此编号，可用于查询审核状态
            </p>
          </div>
        )}

        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link to="/browse" className="btn-primary">
            浏览其他故事
          </Link>
          <Link to="/" className="btn-outline">
            返回首页
          </Link>
        </div>
      </div>

      <div className="mt-8 text-sm text-ink-light/60">
        <p>温馨提示：</p>
        <ul className="text-left mt-2 space-y-1 list-disc list-inside">
          <li>稿件审核通常需要 3-5 个工作日</li>
          <li>通过审核的故事将被编入主题展区</li>
          <li>您可以通过投稿编号在"浏览故事"页查询状态</li>
        </ul>
      </div>
    </div>
  );
}
