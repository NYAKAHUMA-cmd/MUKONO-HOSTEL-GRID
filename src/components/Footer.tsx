import Image from 'next/image';
import Icon from './ui/AppIcon';
import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="border-t border-navy/8 bg-cream-dark py-14">
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex flex-col md:flex-row items-start justify-between gap-10">
          <div className="flex flex-col gap-4 max-w-xs">
            <div className="flex items-center gap-3">
              <Image
                src="/assets/images/mukono_hostel_grid_logo-1785679278774.png"
                alt="Mukono Hostel Grid logo"
                width={36}
                height={36}
                className="object-contain"
                style={{ width: 36, height: 36 }}
              />
              <div>
                <div className="font-display font-light text-navy text-base leading-tight">Mukono Hostel Grid</div>
                <div className="text-ochre text-2xs uppercase tracking-widest2 font-medium mt-0.5">Find it. Trust it. Get there.</div>
              </div>
            </div>
            <p className="text-graphite text-sm leading-relaxed">
              Verified student hostels near Uganda Christian University, Mukono district. Real listings, real safety info, real GPS directions.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-10">
            <div>
              <div className="text-navy font-bold text-xs uppercase tracking-widest mb-4">For Students</div>
              <nav className="flex flex-col gap-2.5">
                {[
                  { label: 'Browse Hostels', href: '/home' },
                  { label: 'How it works', href: '#how-it-works' },
                  { label: 'Safety features', href: '/info#safety' },
                ].map((link) => (
                  <Link key={link.label} href={link.href} className="text-graphite hover:text-navy text-sm font-medium transition-colors duration-200">
                    {link.label}
                  </Link>
                ))}
              </nav>
            </div>
            <div>
              <div className="text-navy font-bold text-xs uppercase tracking-widest mb-4">For Hostel Owners</div>
              <nav className="flex flex-col gap-2.5">
                {[
                  { label: 'Admin Login', href: '/admin/login' },
                  { label: 'List your hostel', href: '/info#owners' },
                  { label: 'Pricing', href: '/info#pricing' },
                ].map((link) => (
                  <Link key={link.label} href={link.href} className="text-graphite hover:text-navy text-sm font-medium transition-colors duration-200">
                    {link.label}
                  </Link>
                ))}
              </nav>
            </div>
          </div>

          <div className="flex flex-col gap-3">
            <div className="text-navy font-bold text-xs uppercase tracking-widest mb-1">Trust & Safety</div>
            {[
              { icon: 'ShieldCheckIcon', text: 'Visited & Verified listings' },
              { icon: 'MapPinIcon', text: 'Exact GPS directions' },
              { icon: 'UserGroupIcon', text: 'No broker fees' },
            ].map((b) => (
              <div key={b.text} className="flex items-center gap-2">
                <Icon name={b.icon as any} size={14} className="text-teal" />
                <span className="text-graphite text-sm">{b.text}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-navy/8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <span className="text-graphite-faint text-xs">© {new Date().getFullYear()} Mukono Hostel Grid. Serving UCU students, Mukono district. Locations © OpenStreetMap contributors; photos CC BY-SA 4.0.</span>
          <div className="flex items-center gap-4">
            <Link href="/info#privacy" className="text-graphite-faint hover:text-graphite text-xs transition-colors">Privacy</Link>
            <Link href="/info#terms" className="text-graphite-faint hover:text-graphite text-xs transition-colors">Terms</Link>
            <Link href="/info#contact" className="text-graphite-faint hover:text-graphite text-xs transition-colors">Contact</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}