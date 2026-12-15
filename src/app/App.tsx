import referenceMenuMobile from "../imports/image-1.png";
import referenceHeroDesktop from "../imports/image-2.png";

const desktopLinks = ["UAE", "LEBANON", "EGYPT", "STORY", "FEEDBACK", "RESERVATIONS", "CAREERS", "GET IN TOUCH", "AL BEIRUTI FRANCHISE"];

function DesktopExactTheme() {
  return (
    <main className="min-h-screen bg-black text-white">
      <section className="relative h-screen min-h-[720px] overflow-hidden bg-black">
        <img
          src={referenceHeroDesktop}
          alt="Al Beiruti dark hero reference"
          className="absolute inset-0 h-full w-full object-cover opacity-100"
        />
        <div className="absolute inset-0 bg-black/0" />

        <nav className="absolute bottom-0 left-0 right-0 z-10 border-t border-white/15 bg-black">
          <div className="mx-auto flex h-[44px] max-w-[1120px] items-center justify-center gap-8 px-6 text-[12px] font-black uppercase tracking-[-0.02em] text-white">
            {desktopLinks.map((link) => (
              <a key={link} href="#" className="whitespace-nowrap leading-none text-white hover:text-white/70">
                {link}
              </a>
            ))}
          </div>
        </nav>
      </section>
    </main>
  );
}

function MobileExactTheme() {
  return (
    <main className="min-h-screen bg-black text-white" dir="rtl">
      <div className="mx-auto min-h-screen w-full max-w-[390px] bg-black">
        <img
          src={referenceMenuMobile}
          alt="Al Beiruti mobile menu reference"
          className="block h-auto w-full select-none"
          draggable={false}
        />
      </div>
    </main>
  );
}

export default function App() {
  return (
    <>
      <div className="hidden md:block">
        <DesktopExactTheme />
      </div>
      <div className="block md:hidden">
        <MobileExactTheme />
      </div>
    </>
  );
}
