import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div className="max-w-xl mx-auto px-4 py-20 text-center">
      <h1 className="text-6xl font-serif font-bold text-brown-700 mb-4">404</h1>
      <p className="text-xl text-ink-light mb-8">页面走丢了</p>
      <Link to="/" className="btn-primary">
        返回首页
      </Link>
    </div>
  );
}
