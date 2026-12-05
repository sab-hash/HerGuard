-- HerConnect Fictional Demonstration Seed Data
-- IMPORTANT: All organizations, contacts, opportunities, and resources below are fictional
-- placeholders for hackathon development and testing only.

INSERT INTO support_organizations (
    name, name_am, category, description, description_am,
    phone, email, website, address, city, region,
    latitude, longitude, languages, is_24_7, verification_status, last_verified_at
) VALUES
(
    'Addis Safe Harbor Center (Demo)',
    'አዲስ የደህንነት መጠለያ ማዕከል (ማሳያ)',
    'shelter',
    'Fictional temporary safe accommodation, emergency intake, and case referrals for women and children.',
    'ለሴቶች እና ለህፃናት ጊዜያዊ ደህንነቱ የተጠበቀ መጠለያ እና የድንገተኛ ድጋፍ (ማሳያ)።',
    '+251-11-000-0101',
    'demo-shelter@herconnect.example',
    'https://herconnect.example/demo-shelter',
    'Bole Sub-City, Woreda 03 (Demo Address)',
    'Addis Ababa',
    'Addis Ababa',
    9.0054,
    38.7636,
    ARRAY['en', 'am'],
    TRUE,
    'verified',
    NOW() - INTERVAL '10 days'
),
(
    'Enat Legal Advocacy Clinic (Demo)',
    'እናት የህግ ድጋፍ ክሊኒክ (ማሳያ)',
    'legal_aid',
    'Fictional free legal consultation, protection order guidance, and court accompaniment.',
    'ነፃ የህግ ምክር እና የጥበቃ ትዕዛዝ ድጋፍ (ማሳያ)።',
    '+251-11-000-0102',
    'demo-legal@herconnect.example',
    'https://herconnect.example/demo-legal',
    'Kirkos Sub-City, Meskel Square Area (Demo)',
    'Addis Ababa',
    'Addis Ababa',
    9.0108,
    38.7613,
    ARRAY['en', 'am', 'om'],
    FALSE,
    'verified',
    NOW() - INTERVAL '18 days'
),
(
    'Hawassa Women Wellness & Counseling (Demo)',
    'ሀዋሳ የሴቶች የስነ-ልቦና ምክር ማዕከል (ማሳያ)',
    'counseling',
    'Fictional trauma-informed counseling and peer support sessions.',
    'የስነ-ልቦና ምክር እና የድጋፍ አገልግሎት (ማሳያ)።',
    '+251-46-000-0201',
    'demo-hawassa@herconnect.example',
    NULL,
    'Tabor Sub-City, Main Road (Demo)',
    'Hawassa',
    'Sidama',
    7.0504,
    38.4955,
    ARRAY['en', 'am'],
    FALSE,
    'unverified',
    NULL
),
(
    'Bahir Dar Community Medical & Crisis Unit (Demo)',
    'ባህር ዳር የህክምና እና የድንገተኛ ድጋፍ ክፍል (ማሳያ)',
    'medical',
    'Fictional confidential clinical care and medical documentation assistance.',
    'የህክምና እንክብካቤ እና የማስረጃ ሰነድ ድጋፍ (ማሳያ)።',
    '+251-58-000-0301',
    'demo-bahirdar@herconnect.example',
    NULL,
    'Belay Zeleke Sub-City (Demo)',
    'Bahir Dar',
    'Amhara',
    11.5742,
    37.3614,
    ARRAY['en', 'am'],
    TRUE,
    'pending_review',
    NULL
);

INSERT INTO emotional_resources (
    title, title_am, summary, summary_am, content, content_am, resource_type, is_published
) VALUES
(
    '5-4-3-2-1 Grounding Exercise',
    '5-4-3-2-1 የመረጋጋት ልምምድ',
    'A brief sensory check-in to help steady your breathing during overwhelming moments.',
    'በጭንቀት ጊዜ ትንፋሽዎን እና አእምሮዎን ለማረጋጋት የሚረዳ ቀላል ልምምድ።',
    'Notice 5 things you can see, 4 things you can touch, 3 things you can hear, 2 things you can smell, and 1 thing you can taste. Move slowly and breathe out longer than you breathe in.',
    'የሚያዩዋቸውን 5 ነገሮች፣ የሚነኩዋቸውን 4 ነገሮች፣ የሚሰሙዋቸውን 3 ድምፆች፣ የሚያሸቱዋቸውን 2 ነገሮች እና 1 ጣዕም ያስተውሉ። ቀስ ብለው ይተንፍሱ።',
    'grounding',
    TRUE
),
(
    'Digital Safety Quick Checklist',
    'የዲጂታል ደህንነት ፈጣን ማረጋገጫ',
    'Practical steps for managing device privacy, passwords, and browser history.',
    'የስልክ እና የይለፍ ቃል ደህንነትን ለመጠበቅ የሚረዱ ተግባራዊ እርምጃዎች።',
    'Use a screen lock unknown to others, review shared cloud/photo accounts, clear browser history when needed, and use the Quick Exit button if someone approaches your screen.',
    'ሌሎች የማያውቁት የስክሪን መቆለፊያ ይጠቀሙ፣ የተጋሩ መለያዎችን ይፈትሹ፣ እና አስፈላጊ ሲሆን የፈጣን መውጫ ቁልፍን ይጠቀሙ።',
    'safety_planning',
    TRUE
);

INSERT INTO opportunities (
    title, title_am, organization_name, opportunity_type,
    description, description_am, eligibility, eligibility_am,
    location, is_remote, application_url, deadline, is_active
) VALUES
(
    'Women in Digital Tech Scholarship (Demo)',
    'የሴቶች የዲጂታል ቴክኖሎጂ ስኮላርሺፕ (ማሳያ)',
    'Abyssinia Future Foundation (Demo)',
    'scholarship',
    'Fictional 12-week web development and UI/UX bootcamp with stipend support.',
    'የ12 ሳምንት የዌብ ዲቬሎፕመንት ስልጠና እና የትራንስፖርት ድጋፍ (ማሳያ)።',
    'Women aged 18-35 residing in Ethiopia.',
    'በኢትዮጵያ የሚኖሩ እድሜያቸው ከ18-35 የሆኑ ሴቶች።',
    'Addis Ababa / Hybrid',
    TRUE,
    'https://herconnect.example/opportunities/tech-scholarship',
    NOW() + INTERVAL '45 days',
    TRUE
),
(
    'Micro-Enterprise Starter Grant (Demo)',
    'የአነስተኛ ንግድ ማስጀመሪያ ድጋፍ (ማሳያ)',
    'Enat Economic Empowerment Network (Demo)',
    'grant',
    'Fictional seed grant and business mentorship for women-led micro-businesses.',
    'በሴቶች ለሚመሩ አነስተኛ ንግዶች የመነሻ ካፒታል እና የምክር ድጋፍ (ማሳያ)።',
    'Women entrepreneurs with a basic business plan.',
    'መሰረታዊ የንግድ እቅድ ያላቸው ሴት ስራ ፈጣሪዎች።',
    'Adama & Regional',
    FALSE,
    'https://herconnect.example/opportunities/micro-grant',
    NOW() + INTERVAL '30 days',
    TRUE
),
(
    'Junior Customer Support Specialist (Remote - Demo)',
    'የርቀት የደንበኞች አገልግሎት ባለሙያ (ማሳያ)',
    'Selam Digital Services (Demo)',
    'job',
    'Fictional part-time remote customer care role with flexible hours and training.',
    'በተለዋዋጭ ሰዓት የሚሰራ የርቀት የደንበኞች አገልግሎት ስራ (ማሳያ)።',
    'Fluent in Amharic and English; reliable internet.',
    'አማርኛ እና እንግሊዝኛ አቀላጥፎ መናገር የሚችል።',
    'Remote (Ethiopia)',
    TRUE,
    'https://herconnect.example/opportunities/customer-support',
    NOW() + INTERVAL '20 days',
    TRUE
);
