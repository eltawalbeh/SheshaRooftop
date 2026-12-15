import { Outlet } from 'react-router';
import { RestaurantProvider } from '../context/RestaurantContext';
import { SiteHeader } from '../components/SiteHeader';
import { SiteFooter } from '../components/SiteFooter';

export function Root() {
  return (
    <RestaurantProvider>
      <div className="min-h-screen bg-[#F7F0E6] text-[#241B14]">
        <SiteHeader />
        <main>
          <Outlet />
        </main>
        <SiteFooter />
      </div>
    </RestaurantProvider>
  );
}
