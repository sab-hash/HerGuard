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
    getStarted: string;
    signOut: string;
  };
  home: {
    badge: string;
    heroTitleLine1: string;
    heroTitleLine2: string;
    heroSubtitle: string;
    ctaSupport: string;
    ctaExplore: string;
    ctaOpportunities: string;
    ctaDocs: string;
    trustNoAccount: string;
    trustBilingual: string;
    startTitle: string;
    startSubtitle: string;
    pathwaySupportDesc: string;
    pathwayDocsTitle: string;
    pathwayDocsDesc: string;
    pathwayEmotionalTitle: string;
    pathwayEmotionalDesc: string;
    pathwayOpportunitiesTitle: string;
    pathwayOpportunitiesDesc: string;
    featuredTitle: string;
    featuredSubtitle: string;
    filterAll: string;
    filterMedicalShelter: string;
    filterLegal: string;
    filterCounseling: string;
    howTitle: string;
    howSubtitle: string;
    step1Label: string;
    step1Title: string;
    step1Body: string;
    step2Label: string;
    step2Title: string;
    step2Body: string;
    step3Label: string;
    step3Title: string;
    step3Body: string;
    opportunitiesTitle: string;
    opportunitiesSubtitle: string;
    viewAllOpportunities: string;
    learnMore: string;
    safetyTitle: string;
    safetyBody: string;
  };
  footer: {
    description: string;
    orgHeading: string;
    safetyHeading: string;
    copyright: string;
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
      support: "Find Support",
      documentation: "Safe Documentation",
      community: "Community",
      opportunities: "Opportunities",
      dashboard: "Dashboard",
      settings: "Settings",
      admin: "Admin",
      login: "Login",
      getStarted: "Get Started",
      signOut: "Sign Out",
    },
    home: {
      badge: "SAFE & CONFIDENTIAL IN ETHIOPIA",
      heroTitleLine1: "You deserve support.",
      heroTitleLine2: "You deserve to be heard.",
      heroSubtitle:
        "Find trusted support services, access helpful resources and discover opportunities to move forward.",
      ctaSupport: "Find Support",
      ctaExplore: "Explore Resources",
      ctaOpportunities: "Browse Opportunities",
      ctaDocs: "Open Safe Documentation",
      trustNoAccount: "No account required to browse",
      trustBilingual: "Available in English & አማርኛ",
      startTitle: "Where would you like to start?",
      startSubtitle:
        "Choose the pathway that fits your needs today. Everything you explore here stays private.",
      pathwaySupportDesc:
        "Locate verified medical clinics, legal aid offices, and safe shelters across Ethiopia.",
      pathwayDocsTitle: "Document an Incident",
      pathwayDocsDesc:
        "Privately record dates, details, and notes in a secure personal log at your own pace.",
      pathwayEmotionalTitle: "Emotional Support",
      pathwayEmotionalDesc:
        "Access trauma-informed guides, grounding exercises, and compassionate connections.",
      pathwayOpportunitiesTitle: "Financial Opportunities",
      pathwayOpportunitiesDesc:
        "Discover scholarships, job placements, vocational training, and small business grants.",
      featuredTitle: "Featured Verified Support",
      featuredSubtitle:
        "Representative directory of verified support centers offering confidential care across Ethiopia.",
      filterAll: "All Services",
      filterMedicalShelter: "Medical & Shelter",
      filterLegal: "Legal Aid",
      filterCounseling: "Counseling",
      howTitle: "How HerConnect Works",
      howSubtitle:
        "Simple, unhurried steps designed so you remain in complete control of your choices.",
      step1Label: "Step One",
      step1Title: "Find the support you need.",
      step1Body:
        "Browse verified clinics, legal centers, and emotional support guides by city or service type without sharing personal details.",
      step2Label: "Step Two",
      step2Title: "Explore your available options.",
      step2Body:
        "Review clear service hours, languages spoken, and private documentation tools alongside financial and training programs.",
      step3Label: "Step Three",
      step3Title: "Take your next step at your own pace.",
      step3Body:
        "Reach out to a trusted organization when you feel ready, or save private notes and opportunities for later.",
      opportunitiesTitle: "Opportunities to Move Forward",
      opportunitiesSubtitle:
        "Curated scholarships, job openings, business development grants, and skills training for women across Ethiopia.",
      viewAllOpportunities: "View all opportunities",
      learnMore: "Learn more",
      safetyTitle: "Safety & Privacy Boundaries",
      safetyBody:
        "Incident documentation is scoped strictly to your account on the backend. This prototype uses fictional data for demonstrations and should not replace emergency hotlines or professional care.",
    },
    footer: {
      description:
        "A safe, confidential platform connecting women and girls in Ethiopia with verified support organizations, private documentation, and pathways to independence.",
      orgHeading: "Organization",
      safetyHeading: "Safety & Resources",
      copyright:
        "© 2026 HerConnect Ethiopia. Designed with privacy and accessibility first.",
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
      support: "ድጋፍ ያግኙ",
      documentation: "ደህንነቱ የተጠበቀ መዝገብ",
      community: "ማህበረሰብ",
      opportunities: "እድሎች",
      dashboard: "ዳሽቦርድ",
      settings: "ቅንብሮች",
      admin: "አስተዳደር",
      login: "ይግቡ",
      getStarted: "ይጀምሩ",
      signOut: "ውጣ",
    },
    home: {
      badge: "ደህንነቱ የተጠበቀ እና ሚስጥራዊ በኢትዮጵያ",
      heroTitleLine1: "ድጋፍ ይገባዎታል።",
      heroTitleLine2: "መደመጥ ይገባዎታል።",
      heroSubtitle:
        "የታመኑ የድጋፍ አገልግሎቶችን ያግኙ፣ ጠቃሚ መርጃዎችን ይመልከቱ እና ወደፊት ለመራመድ እድሎችን ያግኙ።",
      ctaSupport: "ድጋፍ ያግኙ",
      ctaExplore: "መርጃዎችን ይመልከቱ",
      ctaOpportunities: "እድሎችን ይመልከቱ",
      ctaDocs: "ደህንነቱ የተጠበቀ መዝገብ ክፈት",
      trustNoAccount: "ለመመልከት መለያ አያስፈልግም",
      trustBilingual: "በእንግሊዝኛ እና በአማርኛ ይገኛል",
      startTitle: "ከየት መጀመር ይፈልጋሉ?",
      startSubtitle:
        "ዛሬ ከፍላጎትዎ ጋር የሚስማማውን መንገድ ይምረጡ። እዚህ የሚያዩት ሁሉ በሚስጥር ይያዛል።",
      pathwaySupportDesc:
        "በኢትዮጵያ ውስጥ የተረጋገጡ የህክምና ክሊኒኮችን፣ የህግ ድጋፍ ቢሮዎችን እና ደህንነቱ የተጠበቀ መጠለያዎችን ያግኙ።",
      pathwayDocsTitle: "ክስተትን ይመዝግቡ",
      pathwayDocsDesc:
        "ቀኖችን፣ ዝርዝሮችን እና ማስታወሻዎችን በራስዎ ፍጥነት በግል ደህንነቱ የተጠበቀ መዝገብ ውስጥ ያስቀምጡ።",
      pathwayEmotionalTitle: "የስነ-ልቦና ድጋፍ",
      pathwayEmotionalDesc:
        "የመረጋጋት ልምምዶችን፣ የስነ-ልቦና መመሪያዎችን እና ደጋፊ የማህበረሰብ ግንኙነቶችን ያግኙ።",
      pathwayOpportunitiesTitle: "የፋይናንስ እድሎች",
      pathwayOpportunitiesDesc:
        "ስኮላርሺፖችን፣ የስራ እድሎችን፣ የሙያ ስልጠናዎችን እና የአነስተኛ ንግድ ድጋፎችን ያግኙ።",
      featuredTitle: "ተመራጭ የተረጋገጡ የድጋፍ ማዕከላት",
      featuredSubtitle:
        "በመላው ኢትዮጵያ ሚስጥራዊ እንክብካቤ የሚሰጡ የተረጋገጡ የድጋፍ ማዕከላት ማውጫ።",
      filterAll: "ሁሉም አገልግሎቶች",
      filterMedicalShelter: "ህክምና እና መጠለያ",
      filterLegal: "የህግ ድጋፍ",
      filterCounseling: "የስነ-ልቦና ምክር",
      howTitle: "HerConnect እንዴት ይሰራል",
      howSubtitle: "በምርጫዎችዎ ላይ ሙሉ ቁጥጥር እንዲኖርዎት የተዘጋጁ ቀላል ደረጃዎች።",
      step1Label: "ደረጃ አንድ",
      step1Title: "የሚፈልጉትን ድጋፍ ያግኙ።",
      step1Body:
        "የግል መረጃ ሳያጋሩ የተረጋገጡ ክሊኒኮችን፣ የህግ ማዕከላትን እና የስነ-ልቦና መመሪያዎችን በከተማ ወይም በአገልግሎት ይፈልጉ።",
      step2Label: "ደረጃ ሁለት",
      step2Title: "ያሉትን አማራጮች ይመርምሩ።",
      step2Body:
        "የአገልግሎት ሰዓቶችን፣ የሚነገሩ ቋንቋዎችን እና የግል መዝገብ መሳሪያዎችን ከፋይናንስ እና ስልጠና ፕሮግራሞች ጋር ይመልከቱ።",
      step3Label: "ደረጃ ሶስት",
      step3Title: "በራስዎ ፍጥነት ቀጣዩን እርምጃ ይውሰዱ።",
      step3Body:
        "ዝግጁ ሲሆኑ የታመነ ድርጅትን ያግኙ፣ ወይም የግል ማስታወሻዎችን እና እድሎችን ለበኋላ ያስቀምጡ።",
      opportunitiesTitle: "ወደፊት ለመራመድ እድሎች",
      opportunitiesSubtitle:
        "በመላው ኢትዮጵያ ለሴቶች የተመረጡ ስኮላርሺፖች፣ የስራ እድሎች፣ የንግድ ድጋፎች እና የክህሎት ስልጠናዎች።",
      viewAllOpportunities: "ሁሉንም እድሎች ይመልከቱ",
      learnMore: "ተጨማሪ ይወቁ",
      safetyTitle: "የደህንነት እና የግላዊነት ገደቦች",
      safetyBody:
        "የክስተት መዝገቦች በባክኤንድ ላይ ለባለቤቱ ብቻ የተገደቡ ናቸው። ይህ ፕሮቶታይፕ ለሙከራ የውሸት መረጃ ይጠቀማል።",
    },
    footer: {
      description:
        "በኢትዮጵያ ውስጥ ያሉ ሴቶችን እና ልጃገረዶችን ከተረጋገጡ የድጋፍ ድርጅቶች፣ ከግል መዝገብ እና ከኢኮኖሚያዊ ነፃነት መንገዶች ጋር የሚያገናኝ ደህንነቱ የተጠበቀ መድረክ።",
      orgHeading: "ድርጅት",
      safetyHeading: "ደህንነት እና መርጃዎች",
      copyright: "© 2026 HerConnect Ethiopia። ግላዊነትን እና ተደራሽነትን ቅድሚያ ሰጥቶ የተዘጋጀ።",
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
