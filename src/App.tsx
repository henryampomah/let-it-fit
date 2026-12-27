import { Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { RequireAuth } from './components/Common';
import Home from './pages/Home';
import Challenges from './pages/Challenges';
import ChallengeDetail from './pages/ChallengeDetail';
import Submit from './pages/Submit';
import Confirmation from './pages/Confirmation';
import MyEntries, { EntryDetail } from './pages/MyEntries';
import Profile from './pages/Profile';
import { Join, SignIn } from './pages/Auth';
import Rankings from './pages/Rankings';
import Community from './pages/Community';
import Demo from './pages/Demo';
import NotFound from './pages/NotFound';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="challenges" element={<Challenges />} />
        <Route path="challenges/:id" element={<ChallengeDetail />} />
        <Route path="challenges/:id/submit" element={<RequireAuth><Submit /></RequireAuth>} />
        <Route path="challenges/:id/submitted" element={<RequireAuth><Confirmation /></RequireAuth>} />
        <Route path="me/submissions" element={<RequireAuth><MyEntries /></RequireAuth>} />
        <Route path="me/submissions/:id" element={<RequireAuth><EntryDetail /></RequireAuth>} />
        <Route path="profile" element={<RequireAuth><Profile /></RequireAuth>} />
        <Route path="sign-in" element={<SignIn />} />
        <Route path="join" element={<Join />} />
        <Route path="sign-up" element={<Join />} />
        <Route path="rankings" element={<Rankings />} />
        <Route path="community" element={<Community />} />
        <Route path="demo" element={<Demo />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
