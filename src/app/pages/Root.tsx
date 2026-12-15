import { Outlet } from 'react-router';
import { RestaurantProvider } from '../context/RestaurantContext';
import { SiteHeader } from '../components/SiteHeader';
import { SiteFooter } from '../components/SiteFooter';

export function Root() {
  return (
    <RestaurantProvider>
      <div className="min-h-screen bg-[#0a0a0a] text-white">
        <SiteHeader />
        <main>
          <Outlet />
        </main>
        <SiteFooter />
      </div>
    </RestaurantProvider>
  );
}
