import { Link } from 'react-router';
import { useRestaurant } from '../context/RestaurantContext';

export function NotFound() {
  const { text } = useRestaurant();
  return (
    <div className="grid min-h-[60vh] place-items-center px-4 text-center">
      <div>
        <h1 className="text-6xl font-black">404</h1>
        <p className="mt-3 text-xl text-[#6F5844]">{text('الصفحة غير موجودة.', 'Page not found.')}</p>
        <Link to="/" className="mt-6 inline-block rounded-full bg-[#7B1F19] px-6 py-3 font-bold text-white">
          {text('العودة للرئيسية', 'Back home')}
        </Link>
      </div>
    </div>
  );
}
