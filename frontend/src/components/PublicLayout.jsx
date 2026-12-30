import { Outlet } from 'react-router-dom';
import NavBar from './NavBar';
import Footer from './Footer';
import NextPage from './NextPage';
import { usePageMeta } from '../hooks/usePageMeta';
import { useTheme } from '../hooks/useTheme';

/**
 * Chrome for the public site. The admin routes deliberately sit outside this
 * so they don't inherit the church NavBar and Footer.
 */
const PublicLayout = () => {
  const [theme, toggleTheme] = useTheme();
  usePageMeta();

  return (
    <div className="App">
      <NavBar theme={theme} onToggleTheme={toggleTheme} />
      <main className="main-content">
        <Outlet />
        <NextPage />
      </main>
      <Footer />
    </div>
  );
};

export default PublicLayout;
