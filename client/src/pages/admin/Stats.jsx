import { useState, useEffect } from "react";
import { adminApi } from "../../utils/api.js";

export default function AdminStats() {
  const [provinceData, setProvinceData] = useState([]);
  const [themeData, setThemeData] = useState([]);
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [provinceRes, themeRes, dashboardRes] = await Promise.all([
          adminApi.getStatsByProvince(),
          adminApi.getStatsByTheme(),
          adminApi.getDashboard(),
        ]);
        setProvinceData(provinceRes.data.data);
        setThemeData(themeRes.data.data);
        setOverview(dashboardRes.data.summary);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const maxProvince =
    provinceData.length > 0
      ? Math.max(...provinceData.map((d) => d.total_count))
      : 1;
  const maxTheme =
    themeData.length > 0 ? Math.max(...themeData.map((d) => d.total_count)) : 1;

  const totalExhibited = provinceData.reduce(
    (sum, d) => sum + (d.exhibited_count || 0),
    0,
  );
  const totalCount = provinceData.reduce(
    (sum, d) => sum + (d.total_count || 0),
    0,
  );
  const totalViews = provinceData.reduce(
    (sum, d) => sum + (d.total_views || 0),
    0,
  );
  const avgViewsPerProvince =
    provinceData.length > 0 ? Math.round(totalViews / provinceData.length) : 0;
  const themeTotalViews = themeData.reduce(
    (sum, d) => sum + (d.total_views || 0),
    0,
  );
  const avgViewsPerTheme =
    themeData.length > 0 ? Math.round(themeTotalViews / themeData.length) : 0;
  const overallRate =
    totalCount > 0 ? Math.round((totalExhibited / totalCount) * 100) : 0;

  return (
    <div>
      <h1 className="text-2xl font-serif font-bold text-sage-800 mb-6">
        数据统计
      </h1>

      {loading ? (
        <div className="animate-pulse space-y-6">
          <div className="grid grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-24 bg-white rounded-lg" />
            ))}
          </div>
          <div className="h-64 bg-white rounded-lg" />
          <div className="h-64 bg-white rounded-lg" />
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            <div className="bg-white rounded-lg shadow-sm p-5">
              <p className="text-gray-500 text-sm mb-1">总投稿数</p>
              <p className="text-3xl font-bold text-gray-800">
                {overview?.total_submissions || 0}
              </p>
            </div>
            <div className="bg-white rounded-lg shadow-sm p-5">
              <p className="text-gray-500 text-sm mb-1">已入展</p>
              <p className="text-3xl font-bold text-green-600">
                {overview?.total_stories || 0}
              </p>
            </div>
            <div className="bg-white rounded-lg shadow-sm p-5">
              <p className="text-gray-500 text-sm mb-1">主题展区</p>
              <p className="text-3xl font-bold text-purple-600">
                {overview?.total_exhibitions || 0}
              </p>
            </div>
            <div className="bg-white rounded-lg shadow-sm p-5">
              <p className="text-gray-500 text-sm mb-1">总浏览量</p>
              <p className="text-3xl font-bold text-blue-600">
                {(overview?.total_views || 0).toLocaleString()}
              </p>
            </div>
          </div>

          <div className="grid lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h2 className="text-lg font-semibold text-gray-800 mb-6">
                按原籍省份统计
              </h2>
              <div className="space-y-4">
                {provinceData.length > 0 ? (
                  provinceData.map((item, idx) => {
                    const width =
                      maxProvince > 0
                        ? (item.total_count / maxProvince) * 100
                        : 0;
                    return (
                      <div key={idx}>
                        <div className="flex justify-between text-sm mb-1.5">
                          <span className="text-gray-700 font-medium">
                            {item.province}
                          </span>
                          <span className="text-gray-500">
                            {item.total_count} 篇 · {item.exhibited_count} 入展
                            · {item.exhibition_rate}%
                          </span>
                        </div>
                        <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-sage-400 to-sage-600 rounded-full"
                            style={{ width: width + "%" }}
                          />
                        </div>
                        <div className="flex justify-between text-xs text-gray-400 mt-1">
                          <span>
                            浏览 {(item.total_views || 0).toLocaleString()} 次
                          </span>
                          <span>入展率 {item.exhibition_rate}%</span>
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <p className="text-center text-gray-400 py-8">暂无数据</p>
                )}
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-sm p-6">
              <h2 className="text-lg font-semibold text-gray-800 mb-6">
                按主题统计
              </h2>
              <div className="space-y-4">
                {themeData.length > 0 ? (
                  themeData.map((item, idx) => {
                    const width =
                      maxTheme > 0 ? (item.total_count / maxTheme) * 100 : 0;
                    return (
                      <div key={idx}>
                        <div className="flex justify-between text-sm mb-1.5">
                          <span className="text-gray-700 font-medium">
                            {item.theme}
                          </span>
                          <span className="text-gray-500">
                            {item.total_count} 篇 · {item.exhibited_count} 入展
                            · {item.exhibition_rate}%
                          </span>
                        </div>
                        <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-brown-400 to-brown-600 rounded-full"
                            style={{ width: width + "%" }}
                          />
                        </div>
                        <div className="flex justify-between text-xs text-gray-400 mt-1">
                          <span>
                            浏览 {(item.total_views || 0).toLocaleString()} 次
                          </span>
                          <span>入展率 {item.exhibition_rate}%</span>
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <p className="text-center text-gray-400 py-8">暂无数据</p>
                )}
              </div>
            </div>
          </div>

          <div className="mt-6 bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">
              统计概览
            </h2>
            <p className="text-sm text-gray-600 mb-4">
              入展率 = 已入展故事数 / 总投稿数 × 100%
            </p>
            <div className="grid md:grid-cols-3 gap-4">
              <div className="p-4 bg-green-50 rounded-lg text-center">
                <p className="text-2xl font-bold text-green-600">
                  {overallRate}%
                </p>
                <p className="text-sm text-green-700">总体入展率</p>
              </div>
              <div className="p-4 bg-blue-50 rounded-lg text-center">
                <p className="text-2xl font-bold text-blue-600">
                  {avgViewsPerProvince.toLocaleString()}
                </p>
                <p className="text-sm text-blue-700">平均浏览量/省份</p>
              </div>
              <div className="p-4 bg-purple-50 rounded-lg text-center">
                <p className="text-2xl font-bold text-purple-600">
                  {avgViewsPerTheme.toLocaleString()}
                </p>
                <p className="text-sm text-purple-700">平均浏览量/主题</p>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
