import { createBrowserRouter } from 'react-router';
import { lazy, Suspense, createElement } from 'react';
import { Root } from './pages/Root';
import { Home } from './pages/Home';
import { Menu } from './pages/Menu';
import { About } from './pages/About';
import { Contact } from './pages/Contact';
import { NotFound } from './pages/NotFound';

const Admin = lazy(() => import('./pages/admin/Admin').then((m) => ({ default: m.Admin })));

function AdminWithSuspense() {
  return createElement(Suspense, { fallback: null }, createElement(Admin));
}

export const router = createBrowserRouter([
  {
    path: '/',
    Component: Root,
    children: [
      { index: true, Component: Home },
      { path: 'menu', Component: Menu },
      { path: 'about', Component: About },
      { path: 'contact', Component: Contact },
      { path: '*', Component: NotFound },
    ],
  },
  { path: '/admin', Component: AdminWithSuspense },
]);
