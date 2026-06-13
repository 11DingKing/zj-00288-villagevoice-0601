import { Routes, Route } from "react-router-dom";
import Layout from "./components/Layout.jsx";
import AdminLayout from "./components/AdminLayout.jsx";
import Home from "./pages/Home.jsx";
import Exhibitions from "./pages/Exhibitions.jsx";
import ExhibitionDetail from "./pages/ExhibitionDetail.jsx";
import Browse from "./pages/Browse.jsx";
import StoryDetail from "./pages/StoryDetail.jsx";
import Submit from "./pages/Submit.jsx";
import SubmitSuccess from "./pages/SubmitSuccess.jsx";
import QueryResult from "./pages/QueryResult.jsx";
import AdminLogin from "./pages/admin/Login.jsx";
import AdminDashboard from "./pages/admin/Dashboard.jsx";
import AdminStories from "./pages/admin/Stories.jsx";
import AdminStoryEdit from "./pages/admin/StoryEdit.jsx";
import AdminExhibitions from "./pages/admin/Exhibitions.jsx";
import AdminExhibitionEdit from "./pages/admin/ExhibitionEdit.jsx";
import AdminStats from "./pages/admin/Stats.jsx";
import AdminComments from "./pages/admin/Comments.jsx";
import NotFound from "./pages/NotFound.jsx";

function App() {
  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="exhibitions" element={<Exhibitions />} />
        <Route path="exhibitions/:slug" element={<ExhibitionDetail />} />
        <Route path="browse" element={<Browse />} />
        <Route path="story/:id" element={<StoryDetail />} />
        <Route path="submit" element={<Submit />} />
        <Route path="submit/success" element={<SubmitSuccess />} />
        <Route path="query" element={<QueryResult />} />
        <Route path="*" element={<NotFound />} />
      </Route>

      <Route path="/admin/login" element={<AdminLogin />} />
      <Route path="/admin" element={<AdminLayout />}>
        <Route index element={<AdminDashboard />} />
        <Route path="stories" element={<AdminStories />} />
        <Route path="stories/:id" element={<AdminStoryEdit />} />
        <Route path="exhibitions" element={<AdminExhibitions />} />
        <Route path="exhibitions/:id" element={<AdminExhibitionEdit />} />
        <Route path="stats" element={<AdminStats />} />
        <Route path="comments" element={<AdminComments />} />
      </Route>
    </Routes>
  );
}

export default App;
