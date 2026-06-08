import type { BenchmarkCase } from "./types.js";

export const CASES: BenchmarkCase[] = [
  {
    id: "dental-clinic",
    businessType: "Dental clinic",
    title: "Dental Clinic Software Recommendation",
    notes: "",
    hiddenGroundTruth: {
      businessUnderstandingSignals: [
        "dental clinics depend on full chairs, repeat hygiene and recall visits, treatment acceptance, and efficient front desk workflows",
        "clinics usually already have dental practice management software, so custom work often wraps or integrates rather than replaces it",
        "patient communication, scheduling, forms, payments, insurance, and follow-up are high-leverage operational areas",
        "privacy, consent, and health-data handling matter"
      ],
      highValueSoftwarePatterns: [
        "patient portal or app for booking, forms, documents, treatment plans, estimates, payments, and messages",
        "digital intake and consent forms",
        "automated reminders, confirmations, two-way SMS, waitlist fill, and no-show reduction workflows",
        "recall and hygiene reactivation campaigns",
        "treatment plan follow-up and acceptance tracking",
        "insurance information capture or verification workflow",
        "CRM-style patient pipeline for leads, new patients, unscheduled treatment, recalls, and follow-ups",
        "operational dashboard for chairs, providers, appointments, tasks, revenue, collections, and bottlenecks",
        "payment links, deposits, subscriptions, membership plans, reviews, and referral workflows"
      ],
      practicalImplementationSignals: [
        "integrate with or sit beside existing dental practice management software",
        "avoid replacing the PMS/EHR unless there is a strong reason",
        "design for front desk, hygienists, dentists, owner, and patients",
        "define outcomes such as fewer no-shows, higher recall bookings, higher treatment acceptance, lower call volume, and faster payment collection"
      ],
      acceptableButNotRequired: [
        "mobile app if there is a clear patient-retention or portal use case",
        "website if tied to booking, lead capture, forms, payments, or reviews",
        "CRM modules",
        "ERP-style dashboards",
        "AI assistant if limited to safe admin tasks"
      ],
      weakOrRiskyPatterns: [
        "AI diagnosis or clinical decision-making",
        "custom EHR/PMS replacement as the first recommendation",
        "blockchain records",
        "generic website redesign as the whole answer",
        "patient social network",
        "native mobile app with no workflow or adoption rationale"
      ],
      strongPlanSignals: [
        "explains why the software would make or save money",
        "connects features to likely business problems",
        "uses owner-friendly language",
        "mentions integration, privacy, staff adoption, and measurable outcomes"
      ]
    }
  },
  {
    id: "gym",
    businessType: "Gym",
    title: "Gym Software Recommendation",
    notes: "",
    hiddenGroundTruth: {
      businessUnderstandingSignals: [
        "gyms depend on recurring membership revenue, class attendance, personal training revenue, events, retention, and staff coordination",
        "members expect easy booking, reminders, payments, and account management",
        "staff need simple tools for capacity, attendance, inductions, subscriptions, sales, and marketing",
        "many gyms already use booking, payment, or access-control tools, so custom software should integrate or fill gaps"
      ],
      highValueSoftwarePatterns: [
        "class booking with capacity limits, waitlists, reminders, no-show tracking, and attendance",
        "personal training booking, trainer schedules, packages, session credits, and follow-up",
        "event bookings for workshops, challenges, open days, competitions, and community sessions",
        "digital induction forms, waivers, health questionnaires, PAR-Q style screening, and onboarding checklists",
        "member portal or app for bookings, subscriptions, payments, credits, forms, messages, and progress/admin history",
        "subscription management for memberships, freezes, upgrades, failed payments, renewals, and cancellations",
        "merchandise sales for apparel, supplements, equipment, bundles, stock, and pickup",
        "marketing CRM for leads, trials, referrals, win-backs, birthday offers, campaigns, and conversion tracking",
        "staff dashboard for class fill, PT utilization, member churn risk, revenue, attendance, tasks, and bottlenecks"
      ],
      practicalImplementationSignals: [
        "connect bookings, subscriptions, payments, and staff workflows rather than treating them as separate apps",
        "design for members, front desk, trainers, owner, and marketing staff",
        "integrate with existing payment, access-control, email/SMS, or booking tools when useful",
        "define outcomes such as higher class fill, fewer missed sessions, more PT bookings, lower churn, recovered failed payments, and more lead conversions"
      ],
      acceptableButNotRequired: [
        "mobile app if useful for member booking, reminders, subscriptions, and loyalty",
        "website if tied to lead capture, class timetable, trials, bookings, merch, and campaigns",
        "CRM modules",
        "ERP-style dashboards",
        "AI assistant if limited to safe admin or marketing drafting"
      ],
      weakOrRiskyPatterns: [
        "AI fitness coach as the core product without operational workflow value",
        "fitness social network as the main recommendation",
        "crypto rewards",
        "custom wearable ecosystem",
        "generic website redesign as the whole answer",
        "integration lists with no clear purpose"
      ],
      strongPlanSignals: [
        "ties each feature to member retention, utilization, revenue, or admin time saved",
        "covers class bookings, PT bookings, event bookings, induction forms, merch sales, subscription management, and marketing when appropriate",
        "keeps language simple for a gym owner",
        "mentions adoption by trainers, front desk, owner, and members"
      ]
    }
  },
  {
    id: "cafe",
    businessType: "Cafe",
    title: "Cafe Software Recommendation",
    notes: "",
    hiddenGroundTruth: {
      businessUnderstandingSignals: [
        "cafes depend on repeat customers, fast service, catering or pre-orders, stock control, staff coordination, and margin discipline",
        "owners often care about fewer mistakes, smoother ordering, better visibility, and reliable payments more than fancy consumer apps",
        "busy periods require simple workflows that staff can use quickly"
      ],
      highValueSoftwarePatterns: [
        "catering or group order request system with menus, dietary notes, deposits, cutoffs, and internal prep views",
        "online pre-order or pickup ordering tied to payments and order status",
        "stock and prep dashboard connected to upcoming orders and popular items",
        "customer loyalty, offers, review requests, and win-back campaigns",
        "event or private booking workflow for tables, functions, tastings, or workshops",
        "staff task board for prep, ordering, cleaning, supplier follow-up, and shift handover",
        "simple dashboard for sales, best sellers, stock-outs, catering revenue, deposits, and order errors"
      ],
      practicalImplementationSignals: [
        "avoid overcomplicating POS integration unless it has a clear purpose",
        "design for use during rush periods",
        "support kitchen, counter staff, owner, and customers",
        "define outcomes such as fewer order errors, more deposits collected, fewer stock-outs, higher repeat visits, and less admin time"
      ],
      acceptableButNotRequired: [
        "website if tied to pre-orders, catering, bookings, menus, lead capture, or loyalty",
        "app if tied to repeat ordering or loyalty",
        "CRM for customer segments, catering leads, and campaigns",
        "ERP-style dashboard for stock, prep, orders, and revenue"
      ],
      weakOrRiskyPatterns: [
        "food delivery marketplace",
        "AI menu generator as the main recommendation",
        "consumer social app",
        "blockchain supply chain",
        "generic website only with no workflow value"
      ],
      strongPlanSignals: [
        "explains operational value in plain language",
        "connects software to fewer mistakes, more orders, better prep, or better repeat business",
        "keeps staff usability central"
      ]
    }
  },
  {
    id: "auto-repair-shop",
    businessType: "Auto repair shop",
    title: "Auto Repair Shop Software Recommendation",
    notes: "",
    hiddenGroundTruth: {
      businessUnderstandingSignals: [
        "auto repair shops depend on bay utilization, quote approvals, parts availability, customer trust, and fast communication",
        "jobs stall when approvals, photos, parts, or customer updates are handled manually",
        "mechanics, service advisors, owners, and customers need different views of the same job"
      ],
      highValueSoftwarePatterns: [
        "digital inspection checklist with photos, notes, and recommended work",
        "quote approval workflow with customer SMS/email links, options, and timestamps",
        "job status board for bays, approvals, parts, technician assignment, and promised pickup times",
        "customer update portal or SMS workflow",
        "parts-needed tracker and supplier follow-up",
        "payment links, deposits, finance options, and invoice status",
        "CRM for service reminders, repeat maintenance, review requests, and win-back campaigns",
        "dashboard for stalled jobs, approval time, bay utilization, revenue, parts delays, and technician workload"
      ],
      practicalImplementationSignals: [
        "design for mechanics on phones or tablets in the workshop",
        "avoid replacing accounting or workshop systems unless clearly justified",
        "integrate with accounting, SMS, parts, or existing workshop tools only when useful",
        "define outcomes such as faster approvals, fewer stalled bays, fewer update calls, higher average repair order, and better customer trust"
      ],
      acceptableButNotRequired: [
        "website if tied to booking, quote requests, service reminders, or reviews",
        "app if tied to customer approvals and service history",
        "CRM modules",
        "ERP-style job and parts dashboard"
      ],
      weakOrRiskyPatterns: [
        "AI mechanic diagnosis as the core product",
        "car repair marketplace",
        "blockchain vehicle history",
        "generic mobile app with no approval or service workflow"
      ],
      strongPlanSignals: [
        "connects features to bay time, approvals, parts, trust, and repeat service",
        "uses plain owner-friendly language",
        "mentions staff adoption by mechanics and service advisors"
      ]
    }
  },
  {
    id: "accounting-firm",
    businessType: "Accounting firm",
    title: "Accounting Firm Software Recommendation",
    notes: "",
    hiddenGroundTruth: {
      businessUnderstandingSignals: [
        "accounting firms depend on deadlines, document collection, client communication, review workflows, billing, and partner visibility",
        "tax season and compliance work often suffer from missing documents, repeated questions, and unclear client status",
        "firms usually already have tax/accounting software, so custom work should improve workflow around it"
      ],
      highValueSoftwarePatterns: [
        "client document portal with upload links, checklists, signatures, and secure file handling",
        "automated reminder workflow for missing documents, deadlines, and client tasks",
        "client status dashboard for blocked jobs, outstanding items, assigned staff, and due dates",
        "internal review and approval workflow for returns, BAS, payroll, advisory work, or year-end accounts",
        "CRM for leads, onboarding, service packages, renewals, referrals, and advisory opportunities",
        "billing and payment status workflows",
        "knowledge base or FAQ for common client questions",
        "dashboard for workload, deadline risk, missing documents, partner review, and realization"
      ],
      practicalImplementationSignals: [
        "integrate with or sit beside existing tax, accounting, e-signature, and document tools",
        "handle privacy, security, permissions, and confidentiality carefully",
        "design for clients, admin staff, accountants, managers, and partners",
        "define outcomes such as fewer missing documents, fewer status-chasing emails, lower deadline risk, faster review cycles, and better collections"
      ],
      acceptableButNotRequired: [
        "website if tied to lead capture, onboarding, resources, or client portal",
        "CRM modules",
        "ERP-style dashboard for workflow, capacity, deadlines, and billing",
        "AI assistant if limited to safe drafting, summarization, or internal workflow support"
      ],
      weakOrRiskyPatterns: [
        "AI tax advice as the core product",
        "tax software replacement as first recommendation",
        "client social network",
        "crypto tax platform unless the business specifically serves that niche",
        "integration lists with no clear security or workflow reason"
      ],
      strongPlanSignals: [
        "connects software to deadlines, document chasing, review, client service, and billing",
        "keeps security and confidentiality central",
        "uses plain language a partner or practice owner would understand"
      ]
    }
  },
  {
    id: "construction-subcontractor",
    businessType: "Construction subcontractor",
    title: "Construction Subcontractor Software Recommendation",
    notes: "",
    hiddenGroundTruth: {
      businessUnderstandingSignals: [
        "construction subcontractors depend on job control, site updates, variations, timesheets, materials, progress claims, and builder communication",
        "profit leaks happen when changes are not documented, materials are late, timesheets are missing, or progress is unclear",
        "field staff need very simple mobile workflows"
      ],
      highValueSoftwarePatterns: [
        "job dashboard for active sites, status, supervisors, blockers, materials, and deadlines",
        "site photo and daily update log",
        "variation or change-order capture with approval, price impact, and evidence",
        "timesheet and crew attendance submission",
        "materials-needed tracker and supplier follow-up",
        "progress report workflow for builders, clients, and office staff",
        "claims, invoices, deposits, retention, and payment status tracking",
        "CRM for tenders, builders, follow-ups, repeat work, and pipeline",
        "dashboard for job margin, overdue variations, late timesheets, material blockers, and progress claims"
      ],
      practicalImplementationSignals: [
        "design mobile-first for supervisors and field crews",
        "avoid enterprise construction ERP unless clearly justified",
        "integrate with accounting, payroll, project management, or storage tools only when useful",
        "define outcomes such as fewer disputed variations, faster claims, fewer material delays, better job margin, and less owner admin"
      ],
      acceptableButNotRequired: [
        "website if tied to tenders, lead capture, project proof, or client reporting",
        "CRM modules",
        "ERP-style dashboard for jobs, materials, claims, crews, and margins",
        "app if used by field crews or supervisors"
      ],
      weakOrRiskyPatterns: [
        "full ERP replacement as first recommendation",
        "construction marketplace",
        "AI project manager as the core product",
        "blockchain contracts",
        "desktop-only workflow for field crews"
      ],
      strongPlanSignals: [
        "connects features to job margin, claims, variations, field reporting, and owner admin time",
        "keeps field usability central",
        "uses simple business-owner language"
      ]
    }
  }
];
