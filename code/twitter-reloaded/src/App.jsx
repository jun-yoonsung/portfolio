// src/App.jsx
import { useEffect, useState } from "react";
import Layout from "./components/layout";
import Home from "./routes/home";
import Profile from "./routes/profile";
import CreateAccount from "./routes/create-account";
import Login from "./routes/login";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import styled, { createGlobalStyle, ThemeProvider } from "styled-components";
import reset from "styled-reset";
import LoadingScreen from "./components/loading-screen";
import { auth } from "./firebase";
import { onAuthStateChanged } from "firebase/auth";
import themes from "./themes";

const GlobalStyles = createGlobalStyle`
  ${reset};
  * {
    box-sizing: border-box;
  }
  body {
    background-color: ${({ theme }) => theme.background};
    color: ${({ theme }) => theme.text};
    font-family: system-ui;
    transition: background-color 0.2s ease, color 0.2s ease;
  }
`;

const Wrapper = styled.div`
  height: 100vh;
  display: flex;
  justify-content: center;
`;

function App() {
  const [isLoading, setIsLoading] = useState(true);
  const [isDarkMode, setIsDarkMode] = useState(() => {
    return localStorage.getItem("theme") === "light" ? false : true;
  });
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  const toggleTheme = () => {
    setIsDarkMode((prev) => {
      const next = !prev;
      localStorage.setItem("theme", next ? "dark" : "light");
      return next;
    });
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setIsLoggedIn(!!user);
      setIsLoading(false);
    });
    return () => unsubscribe();
  }, []);

  if (isLoading) {
    return (
      <ThemeProvider theme={isDarkMode ? themes.dark : themes.light}>
        <GlobalStyles />
        <Wrapper>
          <LoadingScreen />
        </Wrapper>
      </ThemeProvider>
    );
  }

  return (
    <ThemeProvider theme={isDarkMode ? themes.dark : themes.light}>
      <GlobalStyles />
      <Wrapper>
        <Router>
          <Routes>
            <Route
              path="/"
              element={
                isLoggedIn ? (
                  <Layout toggleTheme={toggleTheme} isDark={isDarkMode} />
                ) : (
                  <Navigate to="/login" replace />
                )
              }
            >
              <Route index element={<Home />} />
              <Route path="profile" element={<Profile />} />
            </Route>
            <Route
              path="/login"
              element={!isLoggedIn ? <Login /> : <Navigate to="/" replace />}
            />
            <Route
              path="/create-account"
              element={
                !isLoggedIn ? <CreateAccount /> : <Navigate to="/" replace />
              }
            />
          </Routes>
        </Router>
      </Wrapper>
    </ThemeProvider>
  );
}

export default App;
