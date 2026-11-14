/**
 * Homepage recognitions — copy reflects relationship type only (not institutional endorsement).
 * Replace logoSrc with official vector assets when available from issuing authorities.
 * certificateRef: internal note for document on file; set href when a public proof URL is approved.
 */

export type RecognitionItem = {
  id: string;
  name: string;
  /** Short label — avoid "certified by" unless legally verified */
  relationship: string;
  logoSrc: string;
  logoAlt: string;
  /** Official program or register website */
  websiteUrl?: string;
  certificateRef?: string;
  /** Official logo source to cite in admin/docs */
  logoSourceNote: string;
};

export const RECOGNITIONS_INTRO =
  "Building technology with a foundation of recognized startup credentials, institutional connections and business registrations.";

export const RECOGNITIONS_DISCLAIMER =
  "Logos identify programs and registrations applicable to Zentroverse Global Pvt. Ltd. Display does not imply investment, funding or formal partnership by these organizations.";

export const RECOGNITION_ITEMS: RecognitionItem[] = [
  {
    id: "startup-bihar",
    name: "Startup Bihar",
    relationship: "Registered with the Startup Bihar portal (Govt. of Bihar startup initiative)",
    logoSrc: "/images/recognitions/startup-bihar.png",
    logoAlt: "Startup Bihar — Government of Bihar startup initiative logo",
    websiteUrl: "https://startup.bihar.gov.in/",
    certificateRef: "Startup Bihar registration certificate (company records)",
    logoSourceNote: "Replace with official Startup Bihar brand asset from startup.bihar.gov.in when downloaded.",
  },
  {
    id: "startup-india",
    name: "Startup India",
    relationship: "DPIIT startup recognition under the Startup India initiative",
    logoSrc: "/images/recognitions/startup-india-dpiit.png",
    logoAlt: "Startup India — DPIIT startup recognition logo",
    websiteUrl: "https://www.startupindia.gov.in/",
    certificateRef: "DPIIT recognition / Startup India certificate (company records)",
    logoSourceNote: "Replace with official Startup India logo from startupindia.gov.in media kit.",
  },
  {
    id: "b-hub",
    name: "B-Hub",
    relationship: "Participation in Bihar's B-Hub startup ecosystem programs",
    logoSrc: "/images/recognitions/b-hub-bihar.png",
    logoAlt: "B-Hub — Bihar startup ecosystem logo",
    certificateRef: "B-Hub / incubator participation letter (verify scope on file)",
    logoSourceNote: "Use official B-Hub brand kit when supplied by program administrators.",
  },
  {
    id: "ic-iit-patna",
    name: "IC–IIT Patna",
    relationship: "Affiliation with IIT Patna Incubation Centre per supporting documentation",
    logoSrc: "/images/recognitions/ic-iit-patna.png",
    logoAlt: "Incubation Centre, IIT Patna logo",
    websiteUrl: "https://www.iitp.ac.in/",
    certificateRef: "IIT Patna Incubation Centre affiliation / incubation certificate (verify on file)",
    logoSourceNote: "Replace with official IC IIT Patna logo from the institution.",
  },
  {
    id: "msme-udyam",
    name: "MSME (Udyam)",
    relationship: "Udyam / MSME registration for Zentroverse Global Pvt. Ltd.",
    logoSrc: "/images/recognitions/msme-udyam.png",
    logoAlt: "MSME Udyam registration — Ministry of MSME India logo",
    websiteUrl: "https://udyamregistration.gov.in/",
    certificateRef: "Udyam registration certificate (company records)",
    logoSourceNote: "Replace with official MSME / Udyam emblem from udyamregistration.gov.in guidelines.",
  },
];