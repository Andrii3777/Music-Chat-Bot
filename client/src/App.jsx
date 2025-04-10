import {
  BrowserRouter as Router,
  Route,
  Routes,
  Navigate,
} from "react-router-dom";
import PrivateRoute from "./components/PrivateRoute";
import AuthPage from "./pages/AuthPage";
import HomePage from "./pages/HomePage";
import ProtectedPage from "./pages/ProtectedPage";

const App = () => {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Navigate to="/home" />} />
        <Route path="/home" element={<HomePage />} />
        <Route path="/auth" element={<AuthPage />} />

        <Route element={<PrivateRoute />}>
          <Route path="/protected" element={<ProtectedPage />} />{" "}
        </Route>
      </Routes>
    </Router>
  );
};

export default App;
