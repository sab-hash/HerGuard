import type { Locale } from "@/types/domain";

export interface Dictionary {
  appName: string;
  tagline: string;
  quickExit: string;
  prototypeNotice: string;
  anonymityDisclaimer: string;
  demoModeBanner: string;
  nav: {
    home: string;
    support: string;
    documentation: string;
    community: string;
    opportunities: string;
    dashboard: string;
    settings: string;
    admin: string;
    login: string;
    signOut: string;
  };
  home: {
    badge: string;
    heroTitle: string;
    heroSubtitle: string;
    ctaSupport: string;
    ctaOpportunities: string;
    ctaDocs: string;
    safetyTitle: string;
    safetyBody: string;
  };
  support: {
    title: string;
    subtitle: string;
    searchPlaceholder: string;
    allCategories: string;
    allCities: string;
    verifiedOnly: string;
    verifiedBadge: string;
    unverifiedBadge: string;
    pendingBadge: string;
    lastVerified: string;
    notVerifiedYet: string;
    unverifiedWarning: string;
    open247: string;
  };
  documentation: {
    title: string;
    subtitle: string;
    privacyBanner: string;
    newRecord: string;
    exportJson: string;
    exportText: string;
    signInRequired: string;
    emptyState: string;
  };
  community: {
    title: string;
    subtitle: string;
    emotionalHeading: string;
    postsHeading: string;
    newPostBtn: string;
    reportBtn: string;
    pseudonymNotice: string;
  };
  opportunities: {
    title: string;
    subtitle: string;
    allTypes: string;
    remoteOnly: string;
    applyNow: string;
    deadline: string;
  };
  auth: {
    signInTitle: string;
    registerTitle: string;
    email: string;
    password: string;
    signInBtn: string;
    registerBtn: string;
    switchToRegister: string;
    switchToLogin: string;
    supabaseMissing: string;
  };
  settings: {
    title: string;
    aliasLabel: string;
    languageLabel: string;
    roleLabel: string;
    saveBtn: string;
    savedMsg: string;
  };
  admin: {
    title: string;
    subtitle: string;
    forbiddenNotice: string;
    verifyTab: string;
    reportsTab: string;
    opportunitiesTab: string;
  };
}

export const dictionaries: Record<Locale, Dictionary> = {
  en: {
    appName: "HerConnect",
    tagline: "Support. Safety. Opportunities.",
    quickExit: "Quick Exit",
    prototypeNotice:
      "Hackathon Prototype Notice: HerConnect is not an audited production survivor service and does not guarantee anonymity or absolute confidentiality. Use fictional data for demos.",
    anonymityDisclaimer:
      "Note: Community posts use display pseudonyms, but HerConnect does not guarantee complete anonymity or absolute confidentiality.",
    demoModeBanner:
      "Showing fictional demonstration data while the backend API or database is disconnected.",
    nav: {
      home: "Home",
      support: "Support Services",
      documentation: "Safe Documentation",
      community: "Community",
      opportunities: "Opportunities",
      dashboard: "Dashboard",
      settings: "Settings",
      admin: "Admin",
      login: "Sign In",
      signOut: "Sign Out",
    },
    home: {
      badge: "BRUH-ENAT Women’s Tech Hackathon 2026",
      heroTitle: "HerConnect — Support. Safety. Opportunities.",
      heroSubtitle:
        "A multilingual (English & Amharic), privacy-conscious platform connecting women in Ethiopia with support services, private personal documentation tools, emotional coping resources, and financial opportunities.",
      ctaSupport: "Find Support Services",
      ctaOpportunities: "Browse Opportunities",
      ctaDocs: "Open Safe Documentation",
      safetyTitle: "Safety & Privacy Boundaries",
      safetyBody:
        "Incident documentation is scoped strictly to your account on the backend. This prototype uses fictional data for demonstrations and should not replace emergency hotlines or professional care.",
    },
    support: {
      title: "Support Services Map & Directory",
      subtitle:
        "Filter support providers across Ethiopia by category, city, language, and verification status.",
      searchPlaceholder: "Search organizations, services, or cities...",
      allCategories: "All categories",
      allCities: "All cities",
      verifiedOnly: "Verified organizations only",
      verifiedBadge: "Verified",
      unverifiedBadge: "Unverified Listing",
      pendingBadge: "Pending Review",
      lastVerified: "Last verified",
      notVerifiedYet: "Not yet verified",
      unverifiedWarning:
        "This listing has not been verified by HerConnect moderators. Confirm contact details independently before visiting.",
      open247: "Open 24/7",
    },
    documentation: {
      title: "Safe Documentation",
      subtitle:
        "Keep a private chronological record of events, attach supporting files, and export personal summaries.",
      privacyBanner:
        "Owner-Only Access: Incident records and attachments are restricted strictly to your account. Admins and moderators cannot view them. HerConnect does not guarantee absolute confidentiality.",
      newRecord: "Add Incident Record",
      exportJson: "Export JSON",
      exportText: "Export Text Summary",
      signInRequired: "Please sign in to create or view your private documentation.",
      emptyState: "No incident records yet. Use the form above to record your first entry.",
    },
    community: {
      title: "Community & Emotional Resources",
      subtitle:
        "Ground yourself with practical coping tools and connect through moderated, pseudonymous community posts.",
      emotionalHeading: "Emotional Support & Grounding Resources",
      postsHeading: "Community Space",
      newPostBtn: "Share Post",
      reportBtn: "Report",
      pseudonymNotice:
        "Posts show your display pseudonym instead of your email, though absolute anonymity is not guaranteed.",
    },
    opportunities: {
      title: "Financial & Career Opportunities",
      subtitle:
        "Explore jobs, scholarships, training programs, grants, and entrepreneurship support.",
      allTypes: "All opportunity types",
      remoteOnly: "Remote / Hybrid only",
      applyNow: "View & Apply",
      deadline: "Deadline",
    },
    auth: {
      signInTitle: "Sign In to HerConnect",
      registerTitle: "Create Your Account",
      email: "Email address",
      password: "Password",
      signInBtn: "Sign In",
      registerBtn: "Create Account",
      switchToRegister: "Need an account? Register",
      switchToLogin: "Already have an account? Sign in",
      supabaseMissing:
        "Supabase Auth environment variables are not configured yet. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in frontend/.env.local to enable live authentication.",
    },
    settings: {
      title: "Profile & Settings",
      aliasLabel: "Community Display Pseudonym",
      languageLabel: "Preferred Language",
      roleLabel: "Account Role",
      saveBtn: "Save Preferences",
      savedMsg: "Preferences saved.",
    },
    admin: {
      title: "Admin & Moderation Dashboard",
      subtitle:
        "Verify support listings, review reported community posts, and curate opportunities. Private incident records are never accessible here.",
      forbiddenNotice:
        "Access restricted: Admin or Moderator role required on the backend.",
      verifyTab: "Organization Verification",
      reportsTab: "Reported Posts",
      opportunitiesTab: "Publish Opportunity",
    },
  },
  am: {
    appName: "HerConnect",
    tagline: "ድጋፍ። ደህንነት። እድሎች።",
    quickExit: "ፈጣን መውጫ",
    prototypeNotice:
      "የሃካቶን ፕሮቶታይፕ ማሳሰቢያ፡ HerConnect ሙሉ በሙሉ የተመረመረ የድጋፍ አገልግሎት አይደለም፤ ፍጹም ስም-አልባነትን ወይም ሚስጥራዊነትን አያረጋግጥም። ለሙከራ የውሸት መረጃ ይጠቀሙ።",
    anonymityDisclaimer:
      "ማሳሰቢያ፡ የማህበረሰብ ጽሑፎች የመገለጫ ቅጽል ስም ይጠቀማሉ፤ ነገር ግን ፍጹም ስም-አልባነት አይረጋገጥም።",
    demoModeBanner:
      "የባክኤንድ ኤፒአይ ወይም ዳታቤዝ ስላልተገናኘ የሙከራ (የውሸት) መረጃ እየታየ ነው።",
    nav: {
      home: "መነሻ",
      support: "የድጋፍ አገልግሎቶች",
      documentation: "ደህንነቱ የተጠበቀ መዝገብ",
      community: "ማህበረሰብ",
      opportunities: "እድሎች",
      dashboard: "ዳሽቦርድ",
      settings: "ቅንብሮች",
      admin: "አስተዳደር",
      login: "ይግቡ",
      signOut: "ውጣ",
    },
    home: {
      badge: "BRUH-ENAT የሴቶች ቴክ ሃካቶን 2026",
      heroTitle: "HerConnect — ድጋፍ። ደህንነት። እድሎች።",
      heroSubtitle:
        "በኢትዮጵያ ውስጥ ያሉ ሴቶችን ከድጋፍ አገልግሎቶች፣ ከግል ደህንነቱ የተጠበቀ መዝገብ፣ ከስነ-ልቦና ድጋፍ እና ከፋይናንስ/ስራ እድሎች ጋር የሚያገናኝ ባለብዙ ቋንቋ መድረክ።",
      ctaSupport: "የድጋፍ አገልግሎቶችን ያግኙ",
      ctaOpportunities: "እድሎችን ይመልከቱ",
      ctaDocs: "ደህንነቱ የተጠበቀ መዝገብ ክፈት",
      safetyTitle: "የደህንነት እና የግላዊነት ገደቦች",
      safetyBody:
        "የክስተት መዝገቦች በባክኤንድ ላይ ለባለቤቱ ብቻ የተገደቡ ናቸው። ይህ ፕሮቶታይፕ ለሙከራ የውሸት መረጃ ይጠቀማል።",
    },
    support: {
      title: "የድጋፍ አገልግሎቶች ካርታ እና ማውጫ",
      subtitle: "ድርጅቶችን በምድብ፣ በከተማ፣ በቋንቋ እና በማረጋገጫ ሁኔታ ይፈልጉ።",
      searchPlaceholder: "ድርጅቶችን ወይም ከተማዎችን ይፈልጉ...",
      allCategories: "ሁሉም ምድቦች",
      allCities: "ሁሉም ከተሞች",
      verifiedOnly: "የተረጋገጡ ድርጅቶች ብቻ",
      verifiedBadge: "የተረጋገጠ",
      unverifiedBadge: "ያልተረጋገጠ",
      pendingBadge: "በግምገማ ላይ",
      lastVerified: "መጨረሻ የተረጋገጠው",
      notVerifiedYet: "ገና አልተረጋገጠም",
      unverifiedWarning:
        "ይህ መረጃ በHerConnect አስተዳዳሪዎች አልተረጋገጠም። ከመሄድዎ በፊት ስልክ/አድራሻውን ያረጋግጡ።",
      open247: "24/7 ክፍት",
    },
    documentation: {
      title: "ደህንነቱ የተጠበቀ መዝገብ",
      subtitle: "የግል ክስተቶችን በጊዜ ቅደም ተከተል ይመዝግቡ፣ ሰነዶችን ያያይዙ እና ማጠቃለያ ያውርዱ።",
      privacyBanner:
        "ለባለቤቱ ብቻ፡ የክስተት መዝገቦች ለእርስዎ ብቻ የተገደቡ ናቸው። አስተዳዳሪዎች እንኳን ማየት አይችሉም።",
      newRecord: "አዲስ መዝገብ ጨምር",
      exportJson: "JSON አውርድ",
      exportText: "የጽሑፍ ማጠቃለያ አውርድ",
      signInRequired: "የግል መዝገቦችዎን ለማየት ወይም ለመጨመር እባክዎ ይግቡ።",
      emptyState: "እስካሁን የተመዘገበ ክስተት የለም።",
    },
    community: {
      title: "ማህበረሰብ እና የስነ-ልቦና ድጋፍ",
      subtitle: "የመረጋጋት ልምምዶችን ያግኙ እና በቅጽል ስም በሚለጠፉ ውይይቶች ይሳተፉ።",
      emotionalHeading: "የስነ-ልቦና እና የመረጋጋት መርጃዎች",
      postsHeading: "የማህበረሰብ መድረክ",
      newPostBtn: "ጽሑፍ አጋራ",
      reportBtn: "ሪፖርት አድርግ",
      pseudonymNotice:
        "ጽሑፎች ከኢሜይልዎ ይልቅ የመገለጫ ቅጽል ስምዎን ያሳያሉ፤ ሆኖም ፍጹም ስም-አልባነት አይረጋገጥም።",
    },
    opportunities: {
      title: "የፋይናንስ እና የስራ እድሎች",
      subtitle: "ስራዎችን፣ ስኮላርሺፖችን፣ ስልጠናዎችን፣ ድጋፎችን እና የንግድ እድሎችን ያግኙ።",
      allTypes: "ሁሉም የእድል አይነቶች",
      remoteOnly: "የርቀት / ድብልቅ ስራዎች ብቻ",
      applyNow: "ይመልከቱ እና ያመልክቱ",
      deadline: "የማመልከቻ ገደብ",
    },
    auth: {
      signInTitle: "ወደ HerConnect ይግቡ",
      registerTitle: "አዲስ መለያ ይፍጠሩ",
      email: "ኢሜይል",
      password: "የይለፍ ቃል",
      signInBtn: "ግባ",
      registerBtn: "መለያ ፍጠር",
      switchToRegister: "መለያ የለዎትም? ይመዝገቡ",
      switchToLogin: "መለያ አለዎት? ይግቡ",
      supabaseMissing:
        "የSupabase Auth ቅንብሮች ገና አልተሞሉም። በfrontend/.env.local ውስጥ ያስገቡ።",
    },
    settings: {
      title: "መገለጫ እና ቅንብሮች",
      aliasLabel: "የማህበረሰብ ቅጽል ስም",
      languageLabel: "ተመራጭ ቋንቋ",
      roleLabel: "የመለያ ሚና",
      saveBtn: "ቅንብሮችን አስቀምጥ",
      savedMsg: "ቅንብሮች ተቀምጠዋል።",
    },
    admin: {
      title: "የአስተዳደር እና የሞደሬሽን ዳሽቦርድ",
      subtitle: "ድርጅቶችን ያረጋግጡ፣ ሪፖርቶችን ይገምግሙ እና እድሎችን ያትሙ።",
      forbiddenNotice: "መዳረሻ የተገደበ፡ የአስተዳዳሪ ወይም የሞደሬተር ሚና ያስፈልጋል።",
      verifyTab: "የድርጅት ማረጋገጫ",
      reportsTab: "ሪፖርት የተደረጉ ጽሑፎች",
      opportunitiesTab: "እድል አትም",
    },
  },
};
