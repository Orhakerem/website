import type { Locale } from '@/i18n/config';
import { BEACH45, CONTACT_EMAIL } from '@/lib/beach45';
import { HOSTING_PROVIDER, LEGAL_ENTITY } from '@/lib/company';

/*
 * Legal notice shown at the top of /terms, /privacy and /cancellation:
 * the Or Hakerem concierge belongs to and is managed by M.E.D Global Holdings Ltd,
 * the company that also operates the 45Beach brand.
 */

const TEXT: Record<
  Locale,
  {
    heading: string;
    intro: string;
    publisherLabel: string;
    publisher: string;
    ownerLabel: string;
    legalForm: string;
    registration: string;
    officeLabel: string;
    managerLabel: string;
    manager: string;
    websiteLabel: string;
    directorLabel: string;
    director: string;
    emailLabel: string;
    hostLabel: string;
  }
> = {
  en: {
    heading: 'Legal notice',
    intro: `The Or Hakerem concierge, the website orhakerem.com and all services offered under the Or Hakerem brand are owned and managed by ${LEGAL_ENTITY.name}, which also operates the 45Beach brand. In these terms, “Or Hakerem”, “we”, “us” and “the company” mean ${LEGAL_ENTITY.name}; any stay, service or event booked directly with Or Hakerem is contracted with ${LEGAL_ENTITY.name}.`,
    publisherLabel: 'Website',
    publisher: 'Or Hakerem — orhakerem.com',
    ownerLabel: 'Owner and manager',
    legalForm: 'Private company limited by shares, incorporated in Israel (Ltd)',
    registration: `Israeli Registrar of Companies, company no. ${LEGAL_ENTITY.registrationNumber}, incorporated on ${LEGAL_ENTITY.incorporated.en}`,
    officeLabel: 'Registered office',
    managerLabel: 'Operated under the brand',
    manager: '45Beach — 45 HaYarkon Street, Tel Aviv-Yafo, Israel',
    websiteLabel: 'Website:',
    directorLabel: 'Publication director',
    director: `The legal representative of ${LEGAL_ENTITY.name}`,
    emailLabel: 'Email',
    hostLabel: 'Hosting',
  },
  fr: {
    heading: 'Mentions légales',
    intro: `La conciergerie Or Hakerem, le site orhakerem.com et l’ensemble des services proposés sous la marque Or Hakerem appartiennent à et sont gérés par la société ${LEGAL_ENTITY.name}, qui exploite également la marque 45Beach. Dans les présentes, « Or Hakerem », « nous », « notre » et « l’entreprise » désignent ${LEGAL_ENTITY.name} ; tout séjour, service ou événement réservé directement auprès d’Or Hakerem est conclu avec ${LEGAL_ENTITY.name}.`,
    publisherLabel: 'Site',
    publisher: 'Or Hakerem — orhakerem.com',
    ownerLabel: 'Propriétaire et gestionnaire',
    legalForm: 'Société privée à responsabilité limitée de droit israélien (Ltd / בע״מ)',
    registration: `Registre des sociétés d’Israël (רשם החברות), n° ${LEGAL_ENTITY.registrationNumber}, depuis le ${LEGAL_ENTITY.incorporated.fr}`,
    officeLabel: 'Siège social',
    managerLabel: 'Exploitation sous la marque',
    manager: '45Beach — 45 rue HaYarkon, Tel Aviv-Yafo, Israël',
    websiteLabel: 'Site web :',
    directorLabel: 'Directeur de la publication',
    director: `Le représentant légal de ${LEGAL_ENTITY.name}`,
    emailLabel: 'E-mail',
    hostLabel: 'Hébergement',
  },
  he: {
    heading: 'מידע משפטי',
    intro: `שירותי הקונסיירז׳ של אור הכרם, האתר orhakerem.com וכל השירותים המוצעים תחת המותג אור הכרם שייכים לחברת ${LEGAL_ENTITY.nameHe} ומנוהלים על ידה, והיא מפעילה גם את המותג 45Beach. במסמכים אלה, ״אור הכרם״, ״אנחנו״ ו״החברה״ מתייחסים ל-${LEGAL_ENTITY.nameHe}; כל שהייה, שירות או אירוע שהוזמנו ישירות מול אור הכרם מתקשרים עם ${LEGAL_ENTITY.nameHe}.`,
    publisherLabel: 'אתר',
    publisher: 'אור הכרם — orhakerem.com',
    ownerLabel: 'בעלים ומנהלת',
    legalForm: 'חברה פרטית ישראלית מוגבלת במניות',
    registration: `רשם החברות, ח.פ. ${LEGAL_ENTITY.registrationNumber}, תאריך התאגדות ${LEGAL_ENTITY.incorporated.he}`,
    officeLabel: 'משרד רשום',
    managerLabel: 'מופעל תחת המותג',
    manager: '45Beach — רחוב הירקון 45, תל אביב-יפו, ישראל',
    websiteLabel: 'אתר אינטרנט:',
    directorLabel: 'אחראי על הפרסום',
    director: `הנציג המוסמך של ${LEGAL_ENTITY.nameHe}`,
    emailLabel: 'דוא״ל',
    hostLabel: 'אחסון',
  },
};

const linkClass =
  'font-semibold text-primary underline underline-offset-4 transition-colors hover:text-primary-light';

export default function ManagementNotice({ locale }: { locale: Locale }) {
  const t = TEXT[locale];

  return (
    <section id="legal-notice" className="mb-10" data-animate="fade-up">
      <h2 className="font-head text-3xl font-bold text-black">{t.heading}</h2>
      <div className="mt-3 h-px w-full bg-gradient-to-r from-secondary to-transparent"></div>

      <div className="mt-8 rounded-2xl border border-primary/10 bg-white p-6 md:p-8">
        <p className="text-black/80 leading-relaxed">{t.intro}</p>

        <dl className="mt-6 grid gap-4 rounded-2xl border border-secondary/20 bg-cream p-6 text-black/80 leading-relaxed sm:grid-cols-[auto_1fr] sm:gap-x-8">
          <dt className="font-semibold text-black">{t.publisherLabel}</dt>
          <dd>{t.publisher}</dd>

          <dt className="font-semibold text-black">{t.ownerLabel}</dt>
          <dd>
            <strong className="text-black">{locale === 'he' ? LEGAL_ENTITY.nameHe : LEGAL_ENTITY.name}</strong>
            {locale === 'he' ? ` (${LEGAL_ENTITY.name})` : ` (${LEGAL_ENTITY.nameHeIsolated})`}
            <br />
            {t.legalForm}
            <br />
            {t.registration}
          </dd>

          <dt className="font-semibold text-black">{t.officeLabel}</dt>
          <dd>{LEGAL_ENTITY.address[locale]}</dd>

          <dt className="font-semibold text-black">{t.managerLabel}</dt>
          <dd>
            {t.manager}
            <br />
            {t.websiteLabel}{' '}
            <a href={BEACH45.site} target="_blank" rel="noopener" className={linkClass}>
              {BEACH45.siteDisplay}
            </a>
          </dd>

          <dt className="font-semibold text-black">{t.directorLabel}</dt>
          <dd>{t.director}</dd>

          <dt className="font-semibold text-black">{t.emailLabel}</dt>
          <dd>
            <a href={`mailto:${CONTACT_EMAIL}`} className={linkClass}>
              {CONTACT_EMAIL}
            </a>
          </dd>

          <dt className="font-semibold text-black">{t.hostLabel}</dt>
          <dd>{HOSTING_PROVIDER}</dd>
        </dl>
      </div>
    </section>
  );
}
