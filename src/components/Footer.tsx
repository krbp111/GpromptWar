import React from 'react';
import { Sparkles, Layers, Navigation, Trophy, Cpu } from 'lucide-react';
import { VeyorakLogo } from './VeyorakLogo';
import { t } from '../i18n/translations';

interface FooterProps {
  lang: string;
}

export const Footer: React.FC<FooterProps> = ({ lang }) => {
  const projects = [
    {
      name: 'VEYORAK AI',
      desc: 'Global AI Business, Mall & Commerce Ecosystem',
      attribution: 'Founder & Creator: Krishna',
      team: 'AIK Team',
      icon: <Sparkles className="w-4 h-4 text-[#FF5B62]" />,
    },
    {
      name: 'AKIVO',
      desc: 'Next-Gen Innovation Venture',
      attribution: 'Founder & Creator: Krishna',
      team: 'AIK Team',
      icon: <Cpu className="w-4 h-4 text-[#42DCC5]" />,
    },
    {
      name: 'RouteX',
      desc: 'Indoor & Outdoor Smart Navigation Platform',
      attribution: 'Founder: Krishna · Co-Founder: Abhitodhan',
      team: 'Developed by AIK Team',
      icon: <Navigation className="w-4 h-4 text-[#42BDEB]" />,
    },
    {
      name: 'Sort Arena',
      desc: 'Interactive Algorithm & Competitive Arena',
      attribution: 'Founder: Krishna · Co-Founder: Abhitodhan',
      team: 'Developed by AIK Team',
      icon: <Trophy className="w-4 h-4 text-[#A66BFA]" />,
    },
  ];

  return (
    <footer className="mt-14 border-t border-[var(--border-subtle)] bg-[var(--bg-card)]/70 backdrop-blur">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-10 space-y-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <VeyorakLogo size="md" />
            <p className="mt-2 text-xs text-[var(--text-muted)] max-w-md">
              {t(lang, 'tagline')} · Aurora Light & Midnight Aurora Architecture · Prototype Environment
              with clearly labelled sample data & simulated integrations.
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs px-3.5 py-2 rounded-xl aurora-ai-pill font-semibold text-[var(--text-primary)]">
            <Layers className="w-4 h-4 text-[#42BDEB]" />
            <span>8 Integrated Portals · 9 Active Languages · OpenStreetMap & PhonePe Ready</span>
          </div>
        </div>

        {/* AIK Team Ecosystem Projects Showcase */}
        <div>
          <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] mb-3">
            AIK Team Ecosystem Projects
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {projects.map((proj) => (
              <div key={proj.name} className="aurora-surface rounded-2xl p-4 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-sm text-[var(--text-primary)]">{proj.name}</span>
                  {proj.icon}
                </div>
                <p className="text-xs text-[var(--text-secondary)]">{proj.desc}</p>
                <p className="text-[11px] font-semibold text-[#42BDEB] pt-1">{proj.attribution}</p>
                <p className="text-[10px] text-[var(--text-muted)]">{proj.team}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="pt-4 border-t border-[var(--border-subtle)] flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[var(--text-muted)]">
          <span className="font-semibold text-[var(--text-primary)]">
            {t(lang, 'designedBy')}.
          </span>
          <span>Founder & Creator: Krishna · AIK Team Portfolio Ecosystem</span>
        </div>
      </div>
    </footer>
  );
};
