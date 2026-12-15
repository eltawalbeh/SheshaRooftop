import { useEffect } from 'react';
import { RouterProvider } from 'react-router';
import { router } from './routes';
import { loadTheme, applyTheme } from './utils/theme';

export default function App() {
  useEffect(() => {
    applyTheme(loadTheme());
  }, []);
  return <RouterProvider router={router} />;
}
