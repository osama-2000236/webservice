import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AppShell } from "./components/AppShell";
import { SessionProvider } from "./lib/session";
import { Login } from "./screens/Login";
import { AppDashboard } from "./screens/AppDashboard";
import { Submit } from "./screens/Submit";
import { Track } from "./screens/Track";
import { Certificate } from "./screens/Certificate";
import { StaffDashboard } from "./screens/StaffDashboard";
import { Manage } from "./screens/Manage";
import { Details } from "./screens/Details";
import { RegistrarReview } from "./screens/RegistrarReview";
import { SurveyorTasks } from "./screens/SurveyorTasks";
import { SurveyorExecute } from "./screens/SurveyorExecute";
import { MapScreen } from "./screens/MapScreen";
import { Analytics } from "./screens/Analytics";

export function App() {
  return (
    <SessionProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Login />} />
          <Route element={<AppShell />}>
            <Route path="/portal" element={<AppDashboard />} />
            <Route path="/portal/submit" element={<Submit />} />
            <Route path="/portal/track" element={<Track />} />
            <Route path="/portal/certificate" element={<Certificate />} />
            <Route path="/portal/certificate/:id" element={<Certificate />} />
            <Route path="/staff" element={<StaffDashboard />} />
            <Route path="/staff/applications" element={<Manage />} />
            <Route path="/staff/applications/:id" element={<Details />} />
            <Route path="/staff/review" element={<RegistrarReview />} />
            <Route path="/staff/review/:id" element={<RegistrarReview />} />
            <Route path="/survey" element={<SurveyorTasks />} />
            <Route path="/survey/:id" element={<SurveyorExecute />} />
            <Route path="/map" element={<MapScreen />} />
            <Route path="/analytics" element={<Analytics />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </SessionProvider>
  );
}
