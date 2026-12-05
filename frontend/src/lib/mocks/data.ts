import type {
  CommunityPost,
  EmotionalResource,
  IncidentRecord,
  Opportunity,
  PostReportAdminView,
  SupportOrganization,
} from "@/types/domain";

// Strictly fictional demonstration data matching backend API DTOs.
// Automatically used only as fallback when the Go backend is offline.

export const mockSupportOrganizations: SupportOrganization[] = [
  {
    id: "11111111-1111-1111-1111-111111111101",
    name: "Addis Safe Harbor Center (Demo)",
    name_am: "አዲስ የደህንነት መጠለያ ማዕከል (ማሳያ)",
    category: "shelter",
    description:
      "Fictional temporary safe accommodation, emergency intake, and case referrals for women and children.",
    description_am:
      "ለሴቶች እና ለህፃናት ጊዜያዊ ደህንነቱ የተጠበቀ መጠለያ እና የድንገተኛ ድጋፍ (ማሳያ)።",
    phone: "+251-11-000-0101",
    email: "demo-shelter@herconnect.example",
    website: "https://herconnect.example/demo-shelter",
    address: "Bole Sub-City, Woreda 03 (Demo Address)",
    city: "Addis Ababa",
    region: "Addis Ababa",
    latitude: 9.0054,
    longitude: 38.7636,
    languages: ["en", "am"],
    is_24_7: true,
    verification_status: "verified",
    last_verified_at: "2026-11-25T09:00:00Z",
    created_at: "2026-11-01T00:00:00Z",
    updated_at: "2026-11-25T09:00:00Z",
  },
  {
    id: "11111111-1111-1111-1111-111111111102",
    name: "Enat Legal Advocacy Clinic (Demo)",
    name_am: "እናት የህግ ድጋፍ ክሊኒክ (ማሳያ)",
    category: "legal_aid",
    description:
      "Fictional free legal consultation, protection order guidance, and court accompaniment.",
    description_am: "ነፃ የህግ ምክር እና የጥበቃ ትዕዛዝ ድጋፍ (ማሳያ)።",
    phone: "+251-11-000-0102",
    email: "demo-legal@herconnect.example",
    website: "https://herconnect.example/demo-legal",
    address: "Kirkos Sub-City, Meskel Square Area (Demo)",
    city: "Addis Ababa",
    region: "Addis Ababa",
    latitude: 9.0108,
    longitude: 38.7613,
    languages: ["en", "am", "om"],
    is_24_7: false,
    verification_status: "verified",
    last_verified_at: "2026-11-17T09:00:00Z",
    created_at: "2026-11-01T00:00:00Z",
    updated_at: "2026-11-17T09:00:00Z",
  },
  {
    id: "11111111-1111-1111-1111-111111111103",
    name: "Hawassa Women Wellness & Counseling (Demo)",
    name_am: "ሀዋሳ የሴቶች የስነ-ልቦና ምክር ማዕከል (ማሳያ)",
    category: "counseling",
    description: "Fictional trauma-informed counseling and peer support sessions.",
    description_am: "የስነ-ልቦና ምክር እና የድጋፍ አገልግሎት (ማሳያ)።",
    phone: "+251-46-000-0201",
    email: "demo-hawassa@herconnect.example",
    address: "Tabor Sub-City, Main Road (Demo)",
    city: "Hawassa",
    region: "Sidama",
    latitude: 7.0504,
    longitude: 38.4955,
    languages: ["en", "am"],
    is_24_7: false,
    verification_status: "unverified",
    last_verified_at: null,
    created_at: "2026-11-05T00:00:00Z",
    updated_at: "2026-11-05T00:00:00Z",
  },
  {
    id: "11111111-1111-1111-1111-111111111104",
    name: "Bahir Dar Community Medical & Crisis Unit (Demo)",
    name_am: "ባህር ዳር የህክምና እና የድንገተኛ ድጋፍ ክፍል (ማሳያ)",
    category: "medical",
    description:
      "Fictional confidential clinical care and medical documentation assistance.",
    description_am: "የህክምና እንክብካቤ እና የማስረጃ ሰነድ ድጋፍ (ማሳያ)።",
    phone: "+251-58-000-0301",
    email: "demo-bahirdar@herconnect.example",
    address: "Belay Zeleke Sub-City (Demo)",
    city: "Bahir Dar",
    region: "Amhara",
    latitude: 11.5742,
    longitude: 37.3614,
    languages: ["en", "am"],
    is_24_7: true,
    verification_status: "pending_review",
    last_verified_at: null,
    created_at: "2026-11-10T00:00:00Z",
    updated_at: "2026-11-10T00:00:00Z",
  },
];

export const mockEmotionalResources: EmotionalResource[] = [
  {
    id: "22222222-2222-2222-2222-222222222201",
    title: "5-4-3-2-1 Grounding Exercise",
    title_am: "5-4-3-2-1 የመረጋጋት ልምምድ",
    summary:
      "A brief sensory check-in to help steady your breathing during overwhelming moments.",
    summary_am: "በጭንቀት ጊዜ ትንፋሽዎን እና አእምሮዎን ለማረጋጋት የሚረዳ ቀላል ልምምድ።",
    content:
      "Notice 5 things you can see, 4 things you can touch, 3 things you can hear, 2 things you can smell, and 1 thing you can taste. Breathe out slowly.",
    content_am:
      "የሚያዩዋቸውን 5 ነገሮች፣ የሚነኩዋቸውን 4 ነገሮች፣ የሚሰሙዋቸውን 3 ድምፆች፣ የሚያሸቱዋቸውን 2 ነገሮች እና 1 ጣዕም ያስተውሉ።",
    resource_type: "grounding",
    is_published: true,
    created_at: "2026-11-01T00:00:00Z",
    updated_at: "2026-11-01T00:00:00Z",
  },
  {
    id: "22222222-2222-2222-2222-222222222202",
    title: "Digital Safety Quick Checklist",
    title_am: "የዲጂታል ደህንነት ፈጣን ማረጋገጫ",
    summary:
      "Practical steps for managing device privacy, passwords, and browser history.",
    summary_am: "የስልክ እና የይለፍ ቃል ደህንነትን ለመጠበቅ የሚረዱ ተግባራዊ እርምጃዎች።",
    content:
      "Use a device passcode unknown to others, check shared cloud accounts, and use the Quick Exit button whenever you need to leave the page quickly.",
    content_am:
      "ሌሎች የማያውቁት የስክሪን መቆለፊያ ይጠቀሙ፣ የተጋሩ መለያዎችን ይፈትሹ፣ እና አስፈላጊ ሲሆን የፈጣን መውጫ ቁልፍን ይጠቀሙ።",
    resource_type: "safety_planning",
    is_published: true,
    created_at: "2026-11-02T00:00:00Z",
    updated_at: "2026-11-02T00:00:00Z",
  },
];

export const mockCommunityPosts: CommunityPost[] = [
  {
    id: "33333333-3333-3333-3333-333333333301",
    author_alias: "Selam-Hope",
    title: "Small steps count — you are not alone",
    content:
      "Fictional demo post: Taking time to write things down privately helped me organize my thoughts before speaking with a legal advisor.",
    category: "encouragement",
    moderation_status: "visible",
    report_count: 0,
    created_at: "2026-12-01T10:00:00Z",
    updated_at: "2026-12-01T10:00:00Z",
  },
  {
    id: "33333333-3333-3333-3333-333333333302",
    author_alias: "Abeba-Light",
    title: "Anyone applied for the women’s tech training?",
    content:
      "Fictional demo post: I saw the digital scholarship listing in Opportunities and wanted to share encouragement with anyone applying this week.",
    category: "resources",
    moderation_status: "visible",
    report_count: 0,
    created_at: "2026-12-03T15:30:00Z",
    updated_at: "2026-12-03T15:30:00Z",
  },
];

export const mockOpportunities: Opportunity[] = [
  {
    id: "44444444-4444-4444-4444-444444444401",
    title: "Women in Digital Tech Scholarship (Demo)",
    title_am: "የሴቶች የዲጂታል ቴክኖሎጂ ስኮላርሺፕ (ማሳያ)",
    organization_name: "Abyssinia Future Foundation (Demo)",
    opportunity_type: "scholarship",
    description:
      "Fictional 12-week web development and UI/UX bootcamp with stipend support.",
    description_am: "የ12 ሳምንት የዌብ ዲቬሎፕመንት ስልጠና እና የትራንስፖርት ድጋፍ (ማሳያ)።",
    eligibility: "Women aged 18–35 residing in Ethiopia.",
    eligibility_am: "በኢትዮጵያ የሚኖሩ እድሜያቸው ከ18–35 የሆኑ ሴቶች።",
    location: "Addis Ababa / Hybrid",
    is_remote: true,
    application_url: "https://herconnect.example/opportunities/tech-scholarship",
    deadline: "2027-01-20T23:59:00Z",
    is_active: true,
    created_at: "2026-11-15T00:00:00Z",
    updated_at: "2026-11-15T00:00:00Z",
  },
  {
    id: "44444444-4444-4444-4444-444444444402",
    title: "Micro-Enterprise Starter Grant (Demo)",
    title_am: "የአነስተኛ ንግድ ማስጀመሪያ ድጋፍ (ማሳያ)",
    organization_name: "Enat Economic Empowerment Network (Demo)",
    opportunity_type: "grant",
    description:
      "Fictional seed grant and business mentorship for women-led micro-businesses.",
    description_am: "በሴቶች ለሚመሩ አነስተኛ ንግዶች የመነሻ ካፒታል እና የምክር ድጋፍ (ማሳያ)።",
    eligibility: "Women entrepreneurs with a basic business plan.",
    eligibility_am: "መሰረታዊ የንግድ እቅድ ያላቸው ሴት ስራ ፈጣሪዎች።",
    location: "Adama & Regional",
    is_remote: false,
    application_url: "https://herconnect.example/opportunities/micro-grant",
    deadline: "2027-01-05T23:59:00Z",
    is_active: true,
    created_at: "2026-11-18T00:00:00Z",
    updated_at: "2026-11-18T00:00:00Z",
  },
  {
    id: "44444444-4444-4444-4444-444444444403",
    title: "Junior Customer Support Specialist (Remote - Demo)",
    title_am: "የርቀት የደንበኞች አገልግሎት ባለሙያ (ማሳያ)",
    organization_name: "Selam Digital Services (Demo)",
    opportunity_type: "job",
    description:
      "Fictional part-time remote customer care role with flexible hours and training.",
    description_am: "በተለዋዋጭ ሰዓት የሚሰራ የርቀት የደንበኞች አገልግሎት ስራ (ማሳያ)።",
    eligibility: "Fluent in Amharic and English; reliable internet.",
    eligibility_am: "አማርኛ እና እንግሊዝኛ አቀላጥፎ መናገር የሚችል።",
    location: "Remote (Ethiopia)",
    is_remote: true,
    application_url: "https://herconnect.example/opportunities/customer-support",
    deadline: "2026-12-28T23:59:00Z",
    is_active: true,
    created_at: "2026-11-20T00:00:00Z",
    updated_at: "2026-11-20T00:00:00Z",
  },
];

export const mockDemoIncidents: IncidentRecord[] = [];

export const mockAdminReports: PostReportAdminView[] = [
  {
    id: "55555555-5555-5555-5555-555555555501",
    post_id: "33333333-3333-3333-3333-333333333399",
    post_title: "Sample flagged post (Demo)",
    post_content: "Fictional example post containing a personal phone number.",
    post_moderation_status: "flagged",
    reason: "identifying_info",
    details: "Contains personal contact details that should be hidden for safety.",
    status: "pending",
    created_at: "2026-12-04T08:00:00Z",
  },
];
