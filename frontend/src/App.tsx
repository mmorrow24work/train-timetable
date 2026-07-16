import { Route, Routes } from "react-router-dom";
import { Home } from "./pages/Home";
import { Display } from "./pages/Display";
import { WallSetup } from "./pages/WallSetup";
import { WallView } from "./pages/WallView";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/display/:mode" element={<Display />} />
      <Route path="/wall" element={<WallSetup />} />
      <Route path="/wall/view" element={<WallView />} />
    </Routes>
  );
}
