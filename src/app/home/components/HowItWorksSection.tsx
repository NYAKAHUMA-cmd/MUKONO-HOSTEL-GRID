"use client";

import React, { useEffect, useRef, useState } from 'react';
import Icon from '../../../components/ui/AppIcon';

const steps = [
  {
    number: '01',
    icon: 'MagnifyingGlassIcon',
    title: 'Browse verified listings',
    desc: 'Filter by price, room type, and distance from UCU. Every hostel has been physically visited by our team.',
  },
  {
    number: '02',
    icon: 'ShieldCheckIcon',
    title: 'Check safety & details',
    desc: 'See real photos, safety features (CCTV, guards, fencing), house rules, and exact pricing — no surprises.',
  },
  {
    number: '03',
    icon: 'MapPinIcon',
    title: 'Get GPS directions',
    desc: 'Tap "Get Directions" for live turn-by-turn navigation from your current location to the hostel\'s exact pin.',
  },
  {
    number: '04',
    icon: 'ChatBubbleLeftEllipsisIcon',
    title: 'Express interest',
    desc: 'No account needed. Express interest and the hostel admin will contact you directly to confirm your room.',
  },
];

const HowItWorksSection: React.FC = () => {
  const sectionRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setVisible(true); },
      { threshold: 0.1 }
    );
    if (sectionRef.current) observer.observe(sectionRef.current);
    return () => observer.disconnect();
  }, []);

  return (
    <section id="how-it-works" ref={sectionRef} className="py-24 bg-navy relative overflow-hidden">
      {/* Background texture */}
      <div className="absolute inset-0 noise-overlay pointer-events-none opacity-30" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
        <div className={`text-center mb-16 transition-all duration-700 ${visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'}`}>
          <span className="text-ochre text-2xs uppercase tracking-widest2 font-bold mb-3 block">
            Simple process
          </span>
          <h2 className="font-display font-light text-white leading-tight" style={{ fontSize: 'clamp(1.8rem, 3.5vw, 2.8rem)' }}>
            From search to{' '}
            <span className="italic text-ochre">move-in day.</span>
          </h2>
          <p className="text-white/55 text-sm mt-3 max-w-md mx-auto">
            No account. No broker. No getting lost. Just find your room and go.
          </p>
        </div>

        {/* Steps — asymmetric bento layout */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {steps.map((step, i) => (
            <div
              key={step.number}
              className={`relative bg-white/5 border border-white/8 rounded-3xl p-6 transition-all duration-700 hover:bg-white/8 ${visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}
              style={{ transitionDelay: `${i * 120 + 200}ms` }}
            >
              {/* Step number */}
              <div className="text-white/10 font-display font-light absolute top-4 right-5" style={{ fontSize: '3.5rem', lineHeight: 1 }}>
                {step.number}
              </div>

              {/* Icon */}
              <div className="w-11 h-11 rounded-2xl bg-ochre/15 border border-ochre/20 flex items-center justify-center mb-5">
                <Icon name={step.icon as any} size={20} className="text-ochre" />
              </div>

              <h3 className="text-white font-bold text-base mb-2 leading-snug">{step.title}</h3>
              <p className="text-white/50 text-sm leading-relaxed">{step.desc}</p>
            </div>
          ))}
        </div>

        {/* Trust note */}
        <div className={`mt-14 flex flex-col sm:flex-row items-center justify-center gap-6 transition-all duration-700 ${visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`} style={{ transitionDelay: '700ms' }}>
          {[
            { icon: 'UserGroupIcon', text: 'No student account required' },
            { icon: 'LockClosedIcon', text: 'No payment to browse' },
            { icon: 'PhoneIcon', text: 'Direct contact with hostel owner' },
          ].map((b) => (
            <div key={b.text} className="flex items-center gap-2">
              <Icon name={b.icon as any} size={14} className="text-teal" />
              <span className="text-white/50 text-xs font-medium">{b.text}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default HowItWorksSection;
