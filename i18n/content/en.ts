/**
 * Inner-page copy (server-only, never shipped to the browser).
 * Headings are arrays of lines → words; *asterisks* mark the accent word.
 * Service copy is general and should be reviewed by the firm before launch.
 */
const en = {
  common: {
    home: "Home",
    breadcrumb: "Breadcrumb",
    book: "Book an Appointment",
    call: "Call us",
    whatsapp: "Chat on WhatsApp",
    allServices: "All services",
    cta: {
      eyebrow: "Speak to a consultant",
      title: [["Your", "matter,"], ["*guided*"]],
      text: "Private appointments at our Abu Dhabi office, by video or by phone. Every enquiry is treated in strict confidence.",
    },
  },

  firm: {
    meta: {
      title: "The Firm",
      description:
        "Since 2004, Al Murshed Legal Consultancy has provided trusted legal guidance and strategic counsel across the UAE. Our story, values, chairman's message and lawyers.",
    },
    eyebrow: "The Firm",
    title: [["A", "trusted"], ["*guide*", "since", "2004"]],
    intro:
      "Strategic legal solutions built on experience, integrity and commitment, from our office in the heart of Abu Dhabi.",
    story: {
      eyebrow: "Our Story",
      lead: "Deeply Rooted in the UAE. Grounded in Legal Excellence.",
      paragraphs: [
        "Al Murshed Legal Consultancy was founded in Abu Dhabi in 2004. Since then we have grown into a trusted partner for businesses, families and individuals across the UAE.",
        "Our legal consultants and advocates work side by side with legal translators, court clerks and PR officers, so every matter is handled by one integrated team, from first advice to final outcome.",
        "Today our services span three areas: legal advisory, mediation and representation; corporate and commercial matters; and notary public and accredited attestation services, always with integrity, professionalism and purpose.",
      ],
    },
    values: {
      eyebrow: "Our Values",
      title: [["What", "we", "*stand*", "for"]],
      items: [
        { title: "Integrity", text: "Honest advice and clear communication, even when the answer is not the one you hoped for." },
        { title: "Respect", text: "For our clients, for the courts and for each other. Every matter is handled with discretion." },
        { title: "Commitment", text: "We stay with our clients from the first consultation to the final outcome, and beyond." },
      ],
    },
  },

  services: {
    meta: {
      title: "Services",
      description:
        "Legal services in Abu Dhabi across three areas: legal advisory, mediation and representation; corporate and commercial matters; and notary public and accredited attestation services.",
    },
    eyebrow: "Our Expertise",
    title: [["Legal", "*expertise*"], ["across", "the", "UAE"]],
    intro:
      "Over two decades of legal expertise, delivering tailored solutions to businesses, families and individuals across the UAE.",
    count: "services",
    indexLabel: "Service index",
  },

  service: {
    group: "Service",
    overview: "Overview",
    scope: "How we help",
    approach: { title: "Our approach", steps: [
      { title: "Consultation", text: "We listen, review your documents and understand what matters most to you." },
      { title: "Assessment", text: "A candid view of your position, the risks and every realistic option." },
      { title: "Strategy", text: "A clear plan with next steps and timelines, agreed with you." },
      { title: "Action", text: "We act on your behalf and keep you informed at every stage." },
    ] },
    aside: {
      title: "Discuss your matter with a legal consultant",
      text: "Speak to a consultant about this service at our office, by phone or by video call.",
      book: "Book an Appointment",
    },
    assess: { title: "Not sure this is the right service?", cta: "Know your case" },
    related: "Related services",
    // One entry per service slug (see practice.groups in the dictionary).
    items: {
      // Legal Advisory, Mediation and Representation
      "court-representation": {
        summary: "Legal representation before UAE courts in Abu Dhabi: civil, commercial, criminal, labour and personal status cases, at first instance, on appeal and in cassation.",
        overview: [
          "We represent individuals and companies before the UAE courts, preparing each case carefully and presenting it clearly, from the first hearing to the final judgment.",
          "Our lawyers appear in civil, commercial, criminal, labour and personal status cases, and follow each matter through appeal, cassation and enforcement where needed.",
        ],
        scope: [
          "Civil, commercial and real estate cases",
          "Criminal cases, from investigation to trial and appeal",
          "Labour and personal status cases",
          "Appeals, cassation and enforcement of judgments",
        ],
      },
      arbitration: {
        summary: "Legal representation before arbitration courts and tribunals in Abu Dhabi, from drafting arbitration clauses to enforcing awards before UAE courts.",
        overview: [
          "We advise on institutional and ad hoc arbitration, and support clients through arbitral proceedings and the court applications connected to them.",
          "From the first notice of dispute to the recognition and enforcement of the award, we combine procedural precision with sound commercial judgement.",
        ],
        scope: [
          "Drafting arbitration agreements and clauses",
          "Representation in institutional and ad hoc arbitration",
          "Interim and conservatory measures",
          "Annulment, recognition and enforcement of arbitral awards",
        ],
      },
      "committees-authorities": {
        summary: "Legal representation in Abu Dhabi before rental, labour and other judicial committees, and before government departments and regulators.",
        overview: [
          "Many matters are decided outside the courtroom, by specialised committees and government authorities. We prepare submissions and represent clients before them.",
          "We follow each file through the committee's procedures and deadlines, and advise on any grievance or court action that follows.",
        ],
        scope: [
          "Rental dispute committees",
          "Labour complaints and settlement procedures",
          "Judicial, conciliation and settlement committees",
          "Government departments and regulatory authorities",
        ],
      },
      international: {
        summary: "Cross-border counsel on governing law, jurisdiction and the recognition of foreign judgments in the UAE.",
        overview: [
          "We help you establish which law applies and which court has jurisdiction, and follow the recognition and enforcement of foreign judgments as each case requires.",
          "We advise on cross-border contracts and disputes, and on recognising and enforcing foreign judgments and awards in the UAE.",
        ],
        scope: [
          "Governing law and jurisdiction advice",
          "Cross-border contracts and disputes",
          "Recognition and enforcement of foreign judgments",
          "Coordination with lawyers in other countries",
        ],
      },
      "legal-advice": {
        summary: "Legal advice in Abu Dhabi for individuals, families and companies: written opinions, contract review, and guidance on personal status, employment, insurance and compliance.",
        overview: [
          "Good advice early can prevent a dispute later. We listen to your situation, review your documents and explain your options under UAE law in clear terms.",
          "We advise individuals, families and companies at our office, by phone or by video call, and put our advice in writing when you need it.",
        ],
        scope: [
          "Legal opinions and memoranda",
          "Personal status: marriage, divorce, custody and inheritance",
          "Employment contracts, incentives and end-of-service rights",
          "Insurance, compliance and anti-money-laundering obligations",
        ],
      },
      "dispute-resolution": {
        summary: "Management and settlement of legal disputes in Abu Dhabi: amicable settlement, litigation before UAE courts at every level, and enforcement of judgments.",
        overview: [
          "We help individuals and companies settle civil, commercial, financial, real estate and administrative disputes, and represent them before the courts according to the type of dispute.",
          "We start with a candid assessment of risks and options, seek an amicable settlement where it serves you, and take the dispute to court when it does not.",
        ],
        scope: [
          "Amicable settlement before litigation",
          "Civil, commercial and real estate litigation",
          "Debt recovery and enforcement of judgments",
          "Appeals and cassation",
        ],
      },
      mediation: {
        summary: "Negotiation and mediation in the UAE for confidential, amicable settlement of disputes outside court.",
        overview: [
          "Mediation helps the parties explore agreed solutions to their dispute, and can save time and cost depending on the case.",
          "We represent parties in negotiation and mediation, and draft settlement agreements that are clear and enforceable.",
        ],
        scope: [
          "Mediation in commercial and family disputes",
          "Negotiation before litigation",
          "Drafting settlement agreements",
          "Representation before conciliation and settlement bodies",
        ],
      },

      // Corporate and Commercial Matters
      "company-formation": {
        summary: "Company formation and business licensing in Abu Dhabi: mainland and free zone set-up, trade licences, and memoranda of association.",
        overview: [
          "Setting up a business in the UAE means choosing the right legal form and jurisdiction, and meeting each licensing authority's requirements. We guide founders and investors through every step.",
          "We prepare and review memoranda and articles of association, handle licence applications, amendments and renewals, and help foreign companies open branches in the UAE.",
        ],
        scope: [
          "Choosing the legal form and jurisdiction",
          "Mainland and free zone company formation",
          "Trade licence applications, amendments and renewals",
          "Branches and representative offices of foreign companies",
        ],
      },
      commercial: {
        summary: "Commercial and company law counsel in Abu Dhabi: contracts, commercial agencies, distribution and everyday business advice.",
        overview: [
          "We draft, review and negotiate commercial contracts so that obligations are clear and the risk of dispute is reduced.",
          "When a commercial relationship breaks down, we act quickly to protect your position through negotiation, settlement or the courts.",
        ],
        scope: [
          "Drafting, reviewing and negotiating commercial contracts",
          "Commercial agency and distribution agreements",
          "Company law advice for owners and managers",
          "Commercial disputes and debt recovery",
        ],
      },
      "capital-markets": {
        summary: "Capital markets counsel in the UAE for offerings, listings, disclosure and securities regulation.",
        overview: [
          "We advise issuers, investors and intermediaries on offering and listing securities and on meeting market requirements.",
          "We help prepare offering documents, manage ongoing disclosure and respond to regulatory enquiries with confidence.",
        ],
        scope: [
          "Public and private offerings of shares and bonds",
          "Listings on financial markets",
          "Disclosure and corporate governance",
          "Securities investigations and disputes",
        ],
      },
      construction: {
        summary: "Construction and infrastructure counsel for employers, contractors and consultants across the project lifecycle in the UAE.",
        overview: [
          "We support employers, contractors, subcontractors and consultants legally, from tendering the project to handing it over.",
          "When claims arise, we prepare and defend them with a clear grasp of both the contract and the technical facts.",
        ],
        scope: [
          "Tender documents and construction contract drafting",
          "Subcontracts, consultancy and joint venture agreements",
          "Delay, variation and payment claims",
          "Construction disputes in court and arbitration",
        ],
      },
      "intellectual-property": {
        summary: "Intellectual property and trademark lawyers in the UAE for trademark registration, copyright, patents and enforcement.",
        overview: [
          "We help you register trademarks and patents, protect your copyright, and deal with any infringement of your rights.",
          "When rights are infringed, we act swiftly through administrative complaints, customs measures and the courts.",
        ],
        scope: [
          "Trademark searches and registration filings",
          "Copyright and patent protection",
          "IP licensing and technology transfer",
          "Infringement and counterfeiting actions",
        ],
      },
      "banking-finance": {
        summary: "Banking and finance counsel in Abu Dhabi for lenders, borrowers and financial institutions on transactions, compliance and disputes.",
        overview: [
          "We advise banks, finance companies and borrowers on financing terms, security, and debt restructuring and recovery.",
          "We also guide institutions through regulatory requirements and represent clients in banking disputes before UAE courts.",
        ],
        scope: [
          "Corporate and project lending, term sheets and security documents",
          "Islamic finance structures",
          "Licensing and regulatory compliance",
          "Debt restructuring, recovery and banking disputes",
        ],
      },
      "corporate-ma": {
        summary: "Corporate and M&A counsel in Abu Dhabi for restructuring, mergers, acquisitions and joint ventures.",
        overview: [
          "We advise on forming and restructuring companies and on merger and acquisition transactions, under the rules that apply to each one.",
          "We lead due diligence, structure transactions and negotiate deal documents so our clients can close with confidence.",
        ],
        scope: [
          "Restructuring and changes in ownership",
          "Mergers, acquisitions and joint ventures",
          "Due diligence and transaction documents",
          "Governance and shareholder agreements",
        ],
      },
      "family-business": {
        summary: "Family business counsel in the UAE on governance, succession, trusts & foundations and waqf.",
        overview: [
          "We help families organise the ownership and management of their company, and plan its transfer between generations.",
          "We design governance frameworks, succession plans, family charters and waqf structures that reflect each family's values.",
        ],
        scope: [
          "Family business governance and family charters",
          "Succession and inheritance planning",
          "Trusts & foundations",
          "Waqf structuring and administration",
        ],
      },

      // Notary Public and Accredited Attestation Services: one page; its list comes from practice.groups.
      notary: {
        summary: "Notary public and accredited attestation services in Abu Dhabi: company agreements, general assembly minutes, resolutions, powers of attorney, contracts, signatures and declarations.",
        overview: [
          "We prepare and review the documents companies and individuals need, and follow their notarisation through step by step.",
          "Our team also arranges legal translation where needed, so your documents are ready for use before UAE authorities.",
        ],
        scope: [],
      },
    } as Record<string, { summary: string; overview: string[]; scope: string[] }>,
  },

  join: {
    meta: {
      title: "Join Us",
      description:
        "Careers, internships, graduate training and academic partnerships at Al Murshed Legal Consultancy in Abu Dhabi.",
    },
    eyebrow: "Join Us",
    title: [["Grow", "with"], ["*Al Murshed*"]],
    intro: "Whether you are taking your first steps in law or bring years of experience, there is a place for you at Al Murshed.",
    why: {
      eyebrow: "Why join us",
      title: [["Where", "careers"], ["*take*", "shape"]],
      items: [
        { title: "Mentorship", text: "Every new joiner learns alongside a senior lawyer who guides their development." },
        { title: "Real matters", text: "Research, drafting and court work on live files, not just observation." },
        { title: "Growth", text: "Workshops in legal writing, negotiation and advocacy, and room to grow with us." },
      ],
    },
    apply: {
      title: "Ready to apply?",
      text: "Send your CV and a short cover letter, telling us which programme interests you. Our HR team reviews every application.",
      cta: "Email your application",
      note: "Your email app will open to send your application. If it does not, copy the address and send it from your email.",
      copy: "Copy email address",
      copied: "Copied",
    },
  },

  news: {
    meta: {
      title: "News Room",
      description: "Legal news, business updates and analysis of UAE law from the team at Al Murshed Legal Consultancy.",
    },
    eyebrow: "News Room",
    title: [["Insight", "and"], ["*analysis*"]],
    intro: "We champion the pursuit of knowledge as fervently as we advocate for our clients.",
    filtersLabel: "Filter by category",
    filters: [
      { id: "all", label: "All" },
      { id: "legal", label: "Legal News" },
      { id: "business", label: "Business News" },
      { id: "articles", label: "Articles" },
      { id: "publications", label: "Publications" },
    ],
    // Category for each article in dictionary.insights.items, in order.
    types: ["legal", "legal", "articles"],
    empty: "Nothing here yet. New updates are on their way.",
    soon: "Full article coming soon",
    follow: { title: "Stay informed", text: "Follow Al Murshed for the latest legal updates.", cta: "Follow on LinkedIn" },
  },

  contact: {
    meta: {
      title: "Contact",
      description:
        "Contact Al Murshed Legal Consultancy in Abu Dhabi. Call, email, WhatsApp or visit our office in the Al Waqf Building on Hamdan Street, opposite Maha Arjaan.",
    },
    eyebrow: "Contact",
    title: [["Let's", "*talk*"]],
    intro: "Call, write or visit us. A consultant will respond within one business day.",
    cards: { call: "Call us", email: "Email us", visit: "Visit us", whatsapp: "WhatsApp", careers: "Careers" },
    hours: {
      title: "Office hours",
      // PLACEHOLDER: confirm with the client (must match SITE.appointmentHours).
      rows: [
        { days: "Monday – Thursday", time: "9:00 – 17:00" },
        { days: "Friday", time: "9:00 – 12:00" },
        { days: "Saturday – Sunday", time: "Closed" },
      ],
      note: "Abu Dhabi time (GST)",
    },
    map: { title: "Find us", cta: "Open in Google Maps" },
  },
};

export default en;
export type PageContent = typeof en;
