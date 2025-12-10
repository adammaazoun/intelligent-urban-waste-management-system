import { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import AdminPage from './pages/AdminPage';
import EmployeePage from './pages/EmployeePage';
import LoginPage from './pages/LoginPage';
import SignUpPage from './pages/SignUpPage';

function App() {
  const [user, setUser] = useState<any>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Check if user is already logged in (from localStorage)
  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      try {
        const parsedUser = JSON.parse(storedUser);
        setUser(parsedUser);
        setIsAuthenticated(true);
      } catch (e) {
        console.error("Failed to parse user from local storage", e);
        localStorage.removeItem('user');
      }
    }
    setIsLoading(false);
  }, []);

  const handleLogin = (loggedInUser: any) => {
    setUser(loggedInUser);
    setIsAuthenticated(true);
  };

  if (isLoading) {
    return <div className="flex h-screen w-full items-center justify-center">Loading...</div>;
  }

  return (
    <BrowserRouter>
      <Routes>
        {/* Public routes */}
        <Route
          path="/login"
          element={
              <LoginWrapper onLogin={handleLogin} />
          }
        />
        <Route
          path="/signup"
          element={
            <SignUpWrapper />
          }
        />

        {/* Protected routes */}
        {/* <Route
          path="/admin"
          element={
            <AdminPage />
          }
        />
        <Route
          path="/employee"
          element={
            <EmployeePage />
          }
        /> */}
        <Route
          path="/admin"
          element={
            isAuthenticated && user?.role === 'ADMIN' ? (
              <AdminPage />
            ) : (
              <Navigate to="/login" />
            )
          }
        />
        <Route
          path="/employee"
          element={
            isAuthenticated && user?.role === 'EMPLOYEE' ? (
              <EmployeePage />
            ) : (
              <Navigate to="/login" />
            )
          }
        />

        {/* Default redirect */}
        <Route path="/" element={<Navigate to="/login" />} />
      </Routes>
    </BrowserRouter>
  );
}

// Wrapper for Login page
function LoginWrapper({ onLogin }: { onLogin: (user: any) => void }) {
  const navigate = useNavigate();

  const handleLoginSuccess = (user: any) => {
    onLogin(user);
    // Redirect based on role
    if (user.role === 'ADMIN') {
      navigate('/admin');
    } else if (user.role === 'EMPLOYEE') {
      navigate('/employee');
    }
  };

  const handleSwitchToSignUp = () => {
    navigate('/signup');
  };

  return (
    <LoginPage
      onLogin={handleLoginSuccess}
      onSwitchToSignUp={handleSwitchToSignUp}
    />
  );
}

// Wrapper for SignUp page
function SignUpWrapper() {
  const navigate = useNavigate();

  const handleSwitchToLogin = () => {
    navigate('/login');
  };

  return (
    <SignUpPage onSwitchToLogin={handleSwitchToLogin} />
  );
}
// TODOs
// - make api call gloabl (for delete, get ...) (maybe we will delete the apiClient file or we will make it return response only then we will see if we need .data or .ok depending on the method...)
// - refresh the page after deleton automatically or update the state to remove the deleted item
// - delete the consoles
// - clean the code (especially in the sidebardata and app files) (icons, styles...)
// - make the current lat and lng global vars so we can make them the center of the map when opening location picker (see the todo in DraggableMarker file)
// - style the dropdown of select type in add item
// - fix the states of trucks, bins and depot make them all uppercase or lowercase or capitalize and make sure that there are max 4 states for each
// - add toolip for sidebar icons (optional nd last task to do)


export default App;