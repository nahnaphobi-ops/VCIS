import { Link } from 'react-router-dom'
import { school, whatsappEnquireUrl } from '../lib/school'
import { IconFacebook, IconPhone, IconPin } from './icons'

const usefulLinks = [
  { to: '/about', label: 'About' },
  { to: '/programmes', label: 'Programmes' },
  { to: '/admissions', label: 'Admissions' },
  { to: '/gallery', label: 'Gallery' },
  { to: '/contact', label: 'Contact' },
  { to: '/admin', label: 'Admin portal' },
]

const services = [
  { to: '/programmes/early-years', label: 'Early Years' },
  { to: '/programmes/primary', label: 'Primary' },
  { to: '/programmes/junior-high', label: 'Junior High' },
]

export function Footer() {
  const year = new Date().getFullYear()

  return (
    <footer className="text-white">
      <div className="bg-[var(--cream)]">
        <div className="mx-auto max-w-6xl px-4 sm:px-5 md:px-8">
          <div className="relative z-10 translate-y-8 rounded-[12px] bg-white px-5 py-5 text-[var(--navy)] shadow-[var(--shadow)] sm:px-8">
            <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-center">
              <div>
                <p className="text-lg font-extrabold">Stay in the loop</p>
                <p className="mt-1 text-sm text-[var(--muted)]">
                  Follow school updates, celebrations, and admissions news.
                </p>
              </div>
              <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
                <a
                  href={school.facebookUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-navy"
                >
                  <IconFacebook className="h-4 w-4" />
                  Facebook
                </a>
                <a
                  href={whatsappEnquireUrl(`Hello ${school.shortName}, I would like to receive school updates.`)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-primary"
                >
                  WhatsApp updates
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-[var(--navy)] pt-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-5 md:px-8">
          {/* Phones: brand on top, the three link columns side by side. md: two columns. lg: four in a row. */}
          <div className="grid grid-cols-[.9fr_1fr_1.7fr] gap-x-3 gap-y-10 pb-10 md:grid-cols-2 md:gap-10 lg:grid-cols-4">
            <div className="col-span-3 md:col-span-1">
              <Link to="/" className="flex items-center gap-3 text-white no-underline">
                <span className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-[12px] border border-white/20 bg-white p-1 shadow-sm">
                  <img src="/crest.png" alt="Victoria Crest International School crest" className="h-full w-full object-contain" />
                </span>
                <span>
                  <span className="block font-extrabold">{school.shortName}</span>
                  <span className="block text-[10px] font-semibold tracking-[0.16em] text-[var(--orange-bright)] uppercase">
                    {school.motto}
                  </span>
                </span>
              </Link>
              <p className="mt-4 text-sm leading-relaxed text-white/70">
                Raising young people of character in {school.location} since {school.established}.
              </p>
              <div className="mt-5">
                <p className="text-xs font-extrabold tracking-[0.16em] text-white/55 uppercase">
                  Accreditations
                </p>
                <ul className="mt-3 flex flex-wrap items-center gap-3">
                  {school.accreditations.map((body) => (
                    <li key={body.id}>
                      <img
                        src={body.src}
                        alt={`${body.name} (${body.shortName})`}
                        className="h-12 w-auto max-w-[9rem] rounded-md bg-white object-contain p-1"
                        loading="lazy"
                        decoding="async"
                      />
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="lg:pl-8">
              <h3 className="text-[11px] font-extrabold tracking-[0.08em] uppercase sm:text-sm sm:tracking-[0.16em]">Useful links</h3>
              <ul className="mt-4 space-y-2 text-xs text-white/75 [overflow-wrap:anywhere] sm:text-sm">
                {usefulLinks.map((link) => (
                  <li key={link.label}>
                    <Link to={link.to} className="hover:text-[var(--orange-bright)]">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="text-[11px] font-extrabold tracking-[0.08em] uppercase sm:text-sm sm:tracking-[0.16em]">Our programmes</h3>
              <ul className="mt-4 space-y-2 text-xs text-white/75 [overflow-wrap:anywhere] sm:text-sm">
                {services.map((link) => (
                  <li key={link.label}>
                    <Link to={link.to} className="hover:text-[var(--orange-bright)]">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="text-[11px] font-extrabold tracking-[0.08em] uppercase sm:text-sm sm:tracking-[0.16em]">Contact info</h3>
              <ul className="mt-4 space-y-3 text-[11px] text-white/75 [overflow-wrap:anywhere] sm:text-sm">
                <li className="flex items-start gap-2">
                  <IconPhone className="mt-0.5 h-4 w-4 text-[var(--orange)]" />
                  <span>
                    <a href={`tel:${school.phoneTel}`} className="text-white hover:text-[var(--orange-bright)]">
                      {school.phoneDisplay}
                    </a>
                    <span className="text-white/40"> / </span>
                    <a
                      href={`tel:${school.phoneSecondaryTel}`}
                      className="text-white/70 hover:text-[var(--orange-bright)]"
                    >
                      {school.phoneSecondaryDisplay}
                    </a>
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <IconPin className="mt-0.5 h-4 w-4 text-[var(--teal)]" />
                  {school.location}
                </li>
                <li>
                  <a href={`mailto:${school.emailInfo}`} className="text-white hover:text-[var(--orange-bright)]">
                    {school.emailInfo}
                  </a>
                </li>
                <li>
                  <a
                    href={`mailto:${school.emailAdmissions}`}
                    className="text-white hover:text-[var(--orange-bright)]"
                  >
                    {school.emailAdmissions}
                  </a>
                </li>
                <li>{school.website}</li>
              </ul>
            </div>
          </div>

          <div className="flex flex-col gap-3 border-t border-white/10 py-5 text-xs text-white/50 sm:flex-row sm:items-center sm:justify-between">
            <p>
              © {year} {school.name}. All rights reserved.
            </p>
            <a
              href={school.facebookUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 hover:text-white"
            >
              <IconFacebook className="h-3.5 w-3.5" />
              Facebook
            </a>
          </div>
        </div>
      </div>
    </footer>
  )
}
