import Link from 'next/link';
import Icon from '../../components/ui/AppIcon';
import Footer from '../../components/Footer';

const sections = [
  {
    id: 'safety',
    icon: 'ShieldCheckIcon',
    title: 'Safety features',
    body: [
      'Every listing records whether the compound has a fence, CCTV and a guard, plus the gate curfew time. Those three flags and the curfew are what students ask about first, so they sit on the card rather than in a PDF.',
      'A listing is only marked verified after someone has physically visited it. If something is wrong, the report button on the listing reaches the super admin.',
    ],
  },
  {
    id: 'pricing',
    icon: 'BanknotesIcon',
    title: 'Pricing',
    body: [
      'Students pay nothing. There are no broker fees and no booking fees — you contact the hostel directly on the phone or WhatsApp number on the listing.',
      'Owners are on a four-month trial while the platform is being proven in Mukono. Premium placement, which moves a listing above unboosted ones, is switched on manually by the super admin during the pilot. No card details are collected yet.',
    ],
  },
  {
    id: 'owners',
    icon: 'BuildingOffice2Icon',
    title: 'List your hostel',
    body: [
      'Listings are created by the super admin after a visit, so the first step is getting in touch. You get a hostel admin account scoped to your own listing: you can edit prices, room status, photos and house rules, and see interest requests.',
      'A hostel admin account cannot touch anyone else\'s listing, and cannot create or delete hostels.',
    ],
  },
  {
    id: 'contact',
    icon: 'EnvelopeIcon',
    title: 'Contact',
    body: [
      'For corrections, removal requests or to list a hostel, use the report button on the listing, or email nyakahumacyrusp@gmail.com.',
      'Mukono Hostel Grid is a student project serving Uganda Christian University and the surrounding Mukono district.',
    ],
  },
  {
    id: 'privacy',
    icon: 'LockClosedIcon',
    title: 'Privacy',
    body: [
      'The only personal data collected is what you type into an interest or report form: a name, a phone or WhatsApp number, and any message. It is shown to the admin of that hostel and nobody else.',
      'There are no analytics scripts, no advertising trackers and no third-party cookies. Admin sessions use a signed, httpOnly cookie that expires after eight hours.',
    ],
  },
  {
    id: 'terms',
    icon: 'DocumentTextIcon',
    title: 'Terms',
    body: [
      'Listings are posted in good faith and verified by a visit, but prices and availability change. Confirm details with the hostel before paying anything.',
      'This is a pilot, so features and data may reset. Nothing here is a tenancy agreement — the contract is between you and the hostel.',
    ],
  },
];

export default function InfoPage() {
  return (
    <main className="min-h-screen bg-cream">
      <header className="sticky top-0 z-40 bg-navy px-4 sm:px-6 py-4">
        <div className="max-w-3xl mx-auto flex items-center justify-between">
          <Link href="/home" className="text-white font-display font-light text-base">
            Mukono Hostel Grid
          </Link>
          <Link href="/home#listings" className="text-white/70 hover:text-white text-xs uppercase tracking-[0.24em]">
            Back to listings
          </Link>
        </div>
      </header>

      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-14">
        <h1 className="font-display font-light text-navy text-3xl sm:text-4xl">How this works</h1>
        <p className="mt-3 text-graphite">
          What the listings mean, what it costs, and what happens to the details you type in.
        </p>

        <nav className="mt-8 flex flex-wrap gap-2">
          {sections.map((section) => (
            <a
              key={section.id}
              href={`#${section.id}`}
              className="rounded-full border border-navy/15 bg-white px-4 py-2 text-xs font-bold uppercase tracking-wider text-navy hover:bg-cream"
            >
              {section.title}
            </a>
          ))}
        </nav>

        <div className="mt-10 space-y-10">
          {sections.map((section) => (
            <section key={section.id} id={section.id} className="scroll-mt-24 rounded-3xl border border-navy/10 bg-white p-6">
              <h2 className="flex items-center gap-2 font-display font-light text-navy text-2xl">
                <Icon name={section.icon as any} size={20} className="text-ochre" />
                {section.title}
              </h2>
              {section.body.map((paragraph) => (
                <p key={paragraph.slice(0, 24)} className="mt-3 text-sm leading-relaxed text-graphite">
                  {paragraph}
                </p>
              ))}
            </section>
          ))}
        </div>

        <Link
          href="/home#listings"
          className="mt-12 inline-flex rounded-3xl bg-navy px-6 py-3 text-xs font-bold uppercase tracking-[0.24em] text-white hover:bg-navy-mid"
        >
          Browse hostels
        </Link>
      </div>

      <Footer />
    </main>
  );
}
