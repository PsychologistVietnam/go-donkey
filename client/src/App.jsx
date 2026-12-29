import { BrowserRouter, Navigate, Outlet, Route, Routes, useParams } from "react-router-dom";
import AdminLogin from "./pages/admin/AdminLogin";
import AdminAuthProvider from "./pages/admin/AdminAuthProvider";
import AdminLayout from "./pages/admin/AdminLayout";
import AdminPosts from "./pages/admin/AdminPosts";
import PostEditor from "./pages/admin/PostEditor";
import MainLayout from "./layouts/MainLayout";
import Blog from "./pages/blog/Blog";
import BlogArchive from "./pages/blog/BlogArchive";
import SinglePost from "./pages/blog/SinglePost";
import VideoArchive from "./pages/blog/VideoArchive";
import Contact from "./pages/contact/Contact";
import Donate from "./pages/donate/Donate";
import BankTransfer from "./pages/donate/BankTransfer";
import DonationComplete from "./pages/donate/DonationComplete";
import Donkey from "./pages/donkey/Donkey";
import TeamMemberProfile from "./pages/donkey/TeamMemberProfile";
import Hope from "./pages/hope/Hope";
import Home from "./pages/home/Home";
import Journey from "./pages/journey/Journey";
import Visits from "./pages/journey/Visits";
import SchoolVisit from "./pages/journey/SchoolVisit";
import VisitInvitation from "./pages/journey/VisitInvitation";
import NotFound from "./pages/not-found/NotFound";
import WalkWithUs from "./pages/walk/WalkWithUs";
import { getLocalizedPath, SUPPORTED_LANGUAGES } from "./routing/paths";

function LocalizedRoutes() {
  const { locale } = useParams();

  if (locale && !SUPPORTED_LANGUAGES.includes(locale)) {
    return <NotFound />;
  }

  return <Outlet />;
}

function LegacyDonkeyRedirect() {
  const { locale } = useParams();
  return <Navigate to={getLocalizedPath("who-are-we", locale)} replace />;
}

function LegacyVenueRedirect() {
  const { locale } = useParams();
  return <Navigate to={getLocalizedPath("visits/place-to-rest", locale)} replace />;
}

function App() {
  return (
    <BrowserRouter useTransitions={false}>
      <AdminAuthProvider>
      <Routes>
        <Route path="/admin" element={<Outlet />}>
          <Route path="login" element={<AdminLogin />} />
          <Route element={<AdminLayout />}>
            <Route index element={<Navigate to="posts" replace />} />
            <Route path="posts" element={<AdminPosts />} />
            <Route path="posts/new" element={<PostEditor />} />
            <Route path="posts/:id" element={<PostEditor />} />
            <Route path="*" element={<Navigate to="/admin/posts" replace />} />
          </Route>
        </Route>
        <Route element={<MainLayout />}>

          <Route path=":locale?" element={<LocalizedRoutes />}>
            <Route index element={<Home />} />
            <Route path="journey" element={<Journey />} />
            <Route path="visits" element={<Visits />} />
            <Route path="visits/school" element={<SchoolVisit />} />
            <Route path="visits/place-to-rest" element={<VisitInvitation type="venue" />} />
            <Route path="visits/venue" element={<LegacyVenueRedirect />} />
            <Route path="visits/project" element={<VisitInvitation type="project" />} />
            <Route path="visits/others" element={<VisitInvitation type="others" />} />
            <Route path="who-are-we" element={<Donkey />} />
            <Route path="who-are-we/:memberSlug" element={<TeamMemberProfile />} />
            <Route path="donkey" element={<LegacyDonkeyRedirect />} />
            <Route path="walk-with-us" element={<WalkWithUs />} />
            <Route path="blog" element={<Blog />} />
            <Route path="stories/blog" element={<BlogArchive />} />
            <Route path="stories/blog/:slug" element={<SinglePost />} />
            <Route path="stories/videos" element={<VideoArchive />} />
            <Route path="hope" element={<Hope />} />
            <Route path="donate" element={<Donate />} />
            <Route path="donate/bank-transfer" element={<BankTransfer />} />
            <Route path="donate/complete" element={<DonationComplete />} />
            <Route path="contact-us" element={<Contact />} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Route>
      </Routes>
      </AdminAuthProvider>
    </BrowserRouter>
  );
}

export default App;
