import { BrowserRouter, Routes, Route } from "react-router";
import { Layout } from "./components/Layout";
import { TypingTestPage } from "./pages/TypingTestPage";
import { ResultsPage } from "./pages/ResultsPage";
import { HistoryPage } from "./pages/HistoryPage";
import { SettingsPage } from "./pages/SettingsPage";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<TypingTestPage />} />
          <Route path="history" element={<HistoryPage />} />
          <Route path="results/:id" element={<ResultsPage />} />
          <Route path="settings" element={<SettingsPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
