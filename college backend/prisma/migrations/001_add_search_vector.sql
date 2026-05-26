// prisma/seed.ts
// Seed database with realistic Indian college data.
// Run: npx ts-node prisma/seed.ts

import { PrismaClient, CollegeType, OwnershipType, DegreeType } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

// ── Helpers ───────────────────────────────────────────────────────────────────

function slugify(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .trim();
}

function rand(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function randFloat(min: number, max: number, decimals = 1): number {
  return parseFloat((Math.random() * (max - min) + min).toFixed(decimals));
}

// ── Static Data ───────────────────────────────────────────────────────────────

const STATES = [
  'Maharashtra', 'Delhi', 'Karnataka', 'Tamil Nadu', 'Telangana',
  'Gujarat', 'Rajasthan', 'Uttar Pradesh', 'West Bengal', 'Madhya Pradesh',
  'Punjab', 'Haryana', 'Bihar', 'Odisha', 'Assam', 'Kerala',
  'Andhra Pradesh', 'Himachal Pradesh', 'Jharkhand', 'Uttarakhand',
];

const STATE_CITIES: Record<string, string[]> = {
  'Maharashtra':     ['Mumbai', 'Pune', 'Nagpur', 'Nashik', 'Aurangabad'],
  'Delhi':           ['New Delhi', 'Dwarka', 'Rohini'],
  'Karnataka':       ['Bengaluru', 'Mysuru', 'Mangaluru', 'Hubli'],
  'Tamil Nadu':      ['Chennai', 'Coimbatore', 'Madurai', 'Trichy'],
  'Telangana':       ['Hyderabad', 'Warangal', 'Karimnagar'],
  'Gujarat':         ['Ahmedabad', 'Surat', 'Vadodara', 'Rajkot'],
  'Rajasthan':       ['Jaipur', 'Jodhpur', 'Udaipur', 'Kota'],
  'Uttar Pradesh':   ['Lucknow', 'Kanpur', 'Varanasi', 'Agra', 'Allahabad'],
  'West Bengal':     ['Kolkata', 'Durgapur', 'Howrah'],
  'Madhya Pradesh':  ['Bhopal', 'Indore', 'Jabalpur', 'Gwalior'],
  'Punjab':          ['Chandigarh', 'Ludhiana', 'Amritsar', 'Patiala'],
  'Haryana':         ['Gurugram', 'Faridabad', 'Rohtak', 'Hisar'],
  'Bihar':           ['Patna', 'Gaya', 'Muzaffarpur'],
  'Odisha':          ['Bhubaneswar', 'Cuttack', 'Rourkela'],
  'Assam':           ['Guwahati', 'Dibrugarh', 'Silchar'],
  'Kerala':          ['Thiruvananthapuram', 'Kochi', 'Kozhikode', 'Thrissur'],
  'Andhra Pradesh':  ['Visakhapatnam', 'Vijayawada', 'Guntur'],
  'Himachal Pradesh':['Shimla', 'Dharamsala', 'Mandi'],
  'Jharkhand':       ['Ranchi', 'Dhanbad', 'Jamshedpur'],
  'Uttarakhand':     ['Dehradun', 'Haridwar', 'Roorkee'],
};

const EXAMS_BY_TYPE: Record<CollegeType, string[]> = {
  ENGINEERING:       ['JEE Main', 'JEE Advanced', 'BITSAT', 'VITEEE', 'SRMJEEE', 'MET', 'KCET'],
  MEDICAL:           ['NEET UG', 'NEET PG', 'AIIMS MBBS', 'JIPMER'],
  MANAGEMENT:        ['CAT', 'MAT', 'XAT', 'GMAT', 'CMAT', 'SNAP'],
  LAW:               ['CLAT', 'AILET', 'LSAT India', 'SLAT'],
  ARTS:              ['CUET', 'DU JAT', 'BHU UET'],
  SCIENCE:           ['CUET', 'IISER Aptitude Test', 'JAM'],
  COMMERCE:          ['CUET', 'DU JAT', 'SET'],
  DESIGN:            ['NIFT Entrance', 'NID DAT', 'UCEED'],
  HOTEL_MANAGEMENT:  ['NCHMCT JEE', 'IIHM eCHAT'],
};

const DEGREES_BY_TYPE: Record<CollegeType, DegreeType[]> = {
  ENGINEERING:      ['B_TECH', 'M_TECH', 'MCA'],
  MEDICAL:          ['MBBS', 'BDS', 'MD'],
  MANAGEMENT:       ['MBA', 'BCA'],
  LAW:              ['LLB', 'BA'],
  ARTS:             ['BA', 'MA'],
  SCIENCE:          ['B_SC', 'M_SC'],
  COMMERCE:         ['B_COM', 'MBA'],
  DESIGN:           ['BA', 'MA'],
  HOTEL_MANAGEMENT: ['BA'],
};

const COURSES_BY_TYPE: Record<CollegeType, string[]> = {
  ENGINEERING:      ['Computer Science Engineering', 'Electrical Engineering', 'Mechanical Engineering', 'Civil Engineering', 'Electronics & Communication', 'Information Technology', 'Chemical Engineering', 'Aerospace Engineering'],
  MEDICAL:          ['MBBS', 'BDS', 'MD (General Medicine)', 'MD (Surgery)', 'MD (Paediatrics)'],
  MANAGEMENT:       ['MBA (Finance)', 'MBA (Marketing)', 'MBA (Operations)', 'MBA (HR)', 'MBA (Business Analytics)', 'BCA'],
  LAW:              ['BA LLB (Hons)', 'BBA LLB (Hons)', 'LLM', 'LLB'],
  ARTS:             ['BA (English)', 'BA (History)', 'BA (Political Science)', 'MA (English)', 'MA (Sociology)'],
  SCIENCE:          ['BSc (Physics)', 'BSc (Chemistry)', 'BSc (Mathematics)', 'MSc (Data Science)', 'MSc (Biotechnology)'],
  COMMERCE:         ['BCom (Hons)', 'BCom (Accounting)', 'MCom', 'MBA (Finance)'],
  DESIGN:           ['B.Des (Fashion)', 'B.Des (Industrial)', 'B.Des (Communication)', 'M.Des'],
  HOTEL_MANAGEMENT: ['BHM', 'BSc (Hospitality)', 'Diploma in Hotel Management'],
};

const RECRUITERS = [
  'Google', 'Microsoft', 'Amazon', 'Meta', 'Apple', 'TCS', 'Infosys', 'Wipro',
  'Accenture', 'Deloitte', 'McKinsey', 'Goldman Sachs', 'JP Morgan', 'Flipkart',
  'Zomato', 'Swiggy', 'Paytm', 'BYJU\'S', 'Ola', 'Uber', 'Salesforce', 'Adobe',
  'Cognizant', 'HCL', 'Tech Mahindra', 'L&T', 'HDFC Bank', 'ICICI Bank',
];

// ── IIT / NIT templates ───────────────────────────────────────────────────────

const ELITE_COLLEGES = [
  { name: 'Indian Institute of Technology Bombay',   city: 'Mumbai',         state: 'Maharashtra',    nirfRank: 3,  minFee: 220000, maxFee: 250000 },
  { name: 'Indian Institute of Technology Delhi',    city: 'New Delhi',      state: 'Delhi',          nirfRank: 2,  minFee: 220000, maxFee: 250000 },
  { name: 'Indian Institute of Technology Madras',   city: 'Chennai',        state: 'Tamil Nadu',     nirfRank: 1,  minFee: 215000, maxFee: 245000 },
  { name: 'Indian Institute of Technology Kanpur',   city: 'Kanpur',         state: 'Uttar Pradesh',  nirfRank: 4,  minFee: 220000, maxFee: 250000 },
  { name: 'Indian Institute of Technology Kharagpur',city: 'Kharagpur',      state: 'West Bengal',    nirfRank: 5,  minFee: 230000, maxFee: 260000 },
  { name: 'Indian Institute of Technology Roorkee',  city: 'Roorkee',        state: 'Uttarakhand',    nirfRank: 6,  minFee: 220000, maxFee: 250000 },
  { name: 'Indian Institute of Technology Guwahati', city: 'Guwahati',       state: 'Assam',          nirfRank: 7,  minFee: 220000, maxFee: 250000 },
  { name: 'Indian Institute of Technology Hyderabad',city: 'Hyderabad',      state: 'Telangana',      nirfRank: 8,  minFee: 230000, maxFee: 260000 },
  { name: 'BITS Pilani',                             city: 'Pilani',         state: 'Rajasthan',      nirfRank: 26, minFee: 400000, maxFee: 500000 },
  { name: 'BITS Goa',                                city: 'Vasco da Gama',  state: 'Goa',            nirfRank: 40, minFee: 420000, maxFee: 520000 },
  { name: 'Delhi Technological University',          city: 'New Delhi',      state: 'Delhi',          nirfRank: 36, minFee: 150000, maxFee: 200000 },
  { name: 'NIT Trichy',                              city: 'Trichy',         state: 'Tamil Nadu',     nirfRank: 10, minFee: 135000, maxFee: 160000 },
  { name: 'NIT Warangal',                            city: 'Warangal',       state: 'Telangana',      nirfRank: 14, minFee: 135000, maxFee: 160000 },
  { name: 'NIT Surathkal',                           city: 'Mangaluru',      state: 'Karnataka',      nirfRank: 15, minFee: 135000, maxFee: 160000 },
  { name: 'NIT Calicut',                             city: 'Kozhikode',      state: 'Kerala',         nirfRank: 18, minFee: 130000, maxFee: 155000 },
  { name: 'Jadavpur University',                     city: 'Kolkata',        state: 'West Bengal',    nirfRank: 12, minFee: 30000,  maxFee: 60000  },
  { name: 'VIT University',                          city: 'Vellore',        state: 'Tamil Nadu',     nirfRank: 11, minFee: 185000, maxFee: 220000 },
  { name: 'IIIT Hyderabad',                          city: 'Hyderabad',      state: 'Telangana',      nirfRank: 30, minFee: 250000, maxFee: 300000 },
  { name: 'SRM Institute of Science and Technology', city: 'Chennai',        state: 'Tamil Nadu',     nirfRank: 35, minFee: 200000, maxFee: 280000 },
  { name: 'Manipal Institute of Technology',         city: 'Manipal',        state: 'Karnataka',      nirfRank: 48, minFee: 220000, maxFee: 290000 },
];

const MEDICAL_COLLEGES = [
  { name: 'All India Institute of Medical Sciences Delhi',  city: 'New Delhi',  state: 'Delhi',       nirfRank: 1, minFee: 5000,   maxFee: 10000  },
  { name: 'Christian Medical College Vellore',              city: 'Vellore',    state: 'Tamil Nadu',  nirfRank: 2, minFee: 50000,  maxFee: 100000 },
  { name: 'Armed Forces Medical College',                   city: 'Pune',       state: 'Maharashtra', nirfRank: 5, minFee: 20000,  maxFee: 50000  },
  { name: 'Kasturba Medical College Manipal',               city: 'Manipal',    state: 'Karnataka',   nirfRank: 6, minFee: 900000, maxFee: 1200000},
  { name: 'JIPMER',                                         city: 'Puducherry', state: 'Puducherry',  nirfRank: 4, minFee: 5000,   maxFee: 15000  },
];

const MANAGEMENT_COLLEGES = [
  { name: 'Indian Institute of Management Ahmedabad', city: 'Ahmedabad',  state: 'Gujarat',          nirfRank: 1, minFee: 2200000, maxFee: 2400000 },
  { name: 'Indian Institute of Management Bangalore', city: 'Bengaluru',  state: 'Karnataka',        nirfRank: 2, minFee: 2300000, maxFee: 2500000 },
  { name: 'Indian Institute of Management Calcutta',  city: 'Kolkata',    state: 'West Bengal',      nirfRank: 3, minFee: 2100000, maxFee: 2300000 },
  { name: 'XLRI Jamshedpur',                          city: 'Jamshedpur', state: 'Jharkhand',        nirfRank: 8, minFee: 1800000, maxFee: 2000000 },
  { name: 'Faculty of Management Studies Delhi',      city: 'New Delhi',  state: 'Delhi',            nirfRank: 6, minFee: 200000,  maxFee: 250000  },
  { name: 'SP Jain Institute of Management',          city: 'Mumbai',     state: 'Maharashtra',      nirfRank: 7, minFee: 1700000, maxFee: 1900000 },
  { name: 'MDI Gurgaon',                              city: 'Gurugram',   state: 'Haryana',          nirfRank: 9, minFee: 1900000, maxFee: 2100000 },
];

// ── College generator ─────────────────────────────────────────────────────────

async function createCollege(data: {
  name: string;
  city: string;
  state: string;
  collegeType: CollegeType;
  ownership: OwnershipType;
  nirfRank?: number;
  minFee: number;
  maxFee: number;
  overallRating?: number;
  approvedBy?: string[];
}) {
  const slug = slugify(data.name);
  const rating = data.overallRating ?? randFloat(3.0, 4.9);

  const college = await prisma.college.upsert({
    where:  { slug },
    update: {},
    create: {
      slug,
      name:          data.name,
      shortName:     data.name.split(' ').filter(w => w.length > 3).slice(0, 2).join(' '),
      city:          data.city,
      state:         data.state,
      collegeType:   data.collegeType,
      ownership:     data.ownership,
      nirfRank:      data.nirfRank,
      overallRating: rating,
      ratingCount:   rand(50, 1000),
      minFee:        data.minFee,
      maxFee:        data.maxFee,
      approvedBy:    data.approvedBy ?? ['UGC', 'AICTE'],
      establishedYear: rand(1950, 2010),
      description:  `${data.name} is one of India's premier institutions located in ${data.city}, ${data.state}. Known for academic excellence and strong industry connections.`,
    },
  });

  return college;
}

async function seedCourses(collegeId: string, collegeType: CollegeType, minFee: number) {
  const courseNames = COURSES_BY_TYPE[collegeType];
  const exams       = EXAMS_BY_TYPE[collegeType];
  const degrees     = DEGREES_BY_TYPE[collegeType];

  const numCourses = rand(3, Math.min(8, courseNames.length));

  for (let i = 0; i < numCourses; i++) {
    const degree = pick(degrees);
    const isPostgrad = ['M_TECH', 'MBA', 'MD', 'M_SC', 'MA', 'MCA'].includes(degree);
    const annualFee = Math.round(minFee * randFloat(0.8, 1.2));
    const minRank = rand(1, 5000);
    const maxRank = minRank + rand(500, 10000);

    await prisma.course.upsert({
      where: { id: `${collegeId}-course-${i}` },
      update: {},
      create: {
        id:           `${collegeId}-course-${i}`,
        collegeId,
        name:         courseNames[i],
        degree,
        duration:     isPostgrad ? 2 : 4,
        annualFee,
        totalSeats:   rand(30, 200),
        examAccepted: exams.slice(0, rand(1, Math.min(3, exams.length))),
        minRank,
        maxRank,
      },
    });
  }
}

async function seedPlacements(collegeId: string, avgPackageBase: number) {
  const currentYear = 2024;
  for (let y = currentYear - 4; y <= currentYear; y++) {
    const growth = 1 + (y - (currentYear - 4)) * 0.03;
    const avg    = Math.round(avgPackageBase * growth);

    await prisma.placement.upsert({
      where: { id: `${collegeId}-placement-${y}` },
      update: {},
      create: {
        id:             `${collegeId}-placement-${y}`,
        collegeId,
        year:           y,
        avgPackage:     avg,
        highestPackage: avg * rand(3, 8),
        placementRate:  randFloat(0.75, 0.99, 2),
        topRecruiters:  RECRUITERS.sort(() => Math.random() - 0.5).slice(0, rand(5, 10)),
      },
    });
  }
}

async function seedReviews(collegeId: string, userId: string, n: number) {
  const PROS_OPTS  = ['Great faculty', 'Strong placements', 'Good infrastructure', 'Active campus life', 'Industry connections'];
  const CONS_OPTS  = ['High fees', 'Strict attendance', 'Limited hostels', 'Far from city', 'Competitive environment'];
  const TITLES     = ['Great experience overall', 'Mixed feelings', 'Excellent college', 'Worth every rupee', 'Good but could be better'];
  const BODIES     = [
    'The college has excellent faculty and infrastructure. Placements are strong with top companies visiting every year.',
    'I had a great learning experience here. The professors are knowledgeable and supportive.',
    'Good college overall. The campus life is vibrant with many cultural and technical events.',
    'Placements are the highlight. Almost all students get placed within the first few weeks of placement season.',
    'The curriculum is industry-relevant and updated regularly. Internship support is excellent.',
  ];

  for (let i = 0; i < n; i++) {
    const rating = rand(3, 5);
    await prisma.review.upsert({
      where: { id: `${collegeId}-review-${i}` },
      update: {},
      create: {
        id:        `${collegeId}-review-${i}`,
        collegeId,
        userId,
        rating,
        title:     pick(TITLES),
        body:      pick(BODIES),
        pros:      pick(PROS_OPTS),
        cons:      pick(CONS_OPTS),
        batch:     rand(2018, 2024),
        helpful:   rand(0, 50),
      },
    });
  }
}

// ── Main seed ─────────────────────────────────────────────────────────────────

async function main() {
  console.log('🌱 Starting seed...');

  // Seed a demo user for reviews
  const passwordHash = await bcrypt.hash('demo123456', 12);
  const demoUser = await prisma.user.upsert({
    where:  { email: 'demo@collegedisc.in' },
    update: {},
    create: {
      email:    'demo@collegedisc.in',
      name:     'Demo User',
      password: passwordHash,
    },
  });
  console.log('✅ Demo user created');

  // 1. Seed elite engineering colleges
  for (const c of ELITE_COLLEGES) {
    const college = await createCollege({
      ...c,
      collegeType:   'ENGINEERING',
      ownership:     c.minFee < 100000 ? 'GOVERNMENT' : 'PRIVATE',
      overallRating: c.nirfRank <= 10 ? randFloat(4.3, 4.9) : randFloat(3.8, 4.5),
      approvedBy:    ['UGC', 'AICTE', 'NBA'],
    });
    await seedCourses(college.id, 'ENGINEERING', c.minFee);
    await seedPlacements(college.id, c.nirfRank <= 10 ? rand(1200000, 1800000) : rand(600000, 1200000));
    await seedReviews(college.id, demoUser.id, rand(15, 40));
    process.stdout.write('.');
  }
  console.log('\n✅ Elite engineering colleges seeded');

  // 2. Medical colleges
  for (const c of MEDICAL_COLLEGES) {
    const college = await createCollege({
      ...c,
      collegeType: 'MEDICAL',
      ownership:   c.minFee < 100000 ? 'GOVERNMENT' : 'PRIVATE',
      approvedBy:  ['MCI', 'UGC'],
    });
    await seedCourses(college.id, 'MEDICAL', c.minFee);
    await seedPlacements(college.id, rand(800000, 1500000));
    await seedReviews(college.id, demoUser.id, rand(10, 30));
    process.stdout.write('.');
  }
  console.log('\n✅ Medical colleges seeded');

  // 3. Management colleges
  for (const c of MANAGEMENT_COLLEGES) {
    const college = await createCollege({
      ...c,
      collegeType: 'MANAGEMENT',
      ownership:   c.minFee < 500000 ? 'GOVERNMENT' : c.ownership ?? 'PRIVATE',
      approvedBy:  ['UGC', 'AICTE', 'AACSB'],
    });
    await seedCourses(college.id, 'MANAGEMENT', c.minFee);
    await seedPlacements(college.id, c.nirfRank <= 3 ? rand(2000000, 3500000) : rand(1200000, 2000000));
    await seedReviews(college.id, demoUser.id, rand(10, 30));
    process.stdout.write('.');
  }
  console.log('\n✅ Management colleges seeded');

  // 4. Generate bulk private/state colleges across India
  const types: CollegeType[] = ['ENGINEERING', 'MEDICAL', 'MANAGEMENT', 'LAW', 'ARTS', 'SCIENCE', 'COMMERCE', 'DESIGN'];
  let nirfCounter = 200;

  for (const state of STATES) {
    const cities = STATE_CITIES[state] ?? [state];
    const numColleges = rand(15, 30);

    for (let i = 0; i < numColleges; i++) {
      const type      = pick(types);
      const city      = pick(cities);
      const ownership: OwnershipType = pick(['GOVERNMENT', 'PRIVATE', 'PRIVATE', 'DEEMED_UNIVERSITY']);
      const minFee    = ownership === 'GOVERNMENT' ? rand(20000, 80000) : rand(80000, 400000);
      const maxFee    = minFee + rand(20000, 100000);
      const name      = `${pick(['Institute', 'College', 'University', 'School'])} of ${pick(['Technology', 'Science', 'Engineering', 'Management', 'Arts', 'Commerce'])} ${city}`;

      try {
        const college = await createCollege({
          name: `${city} ${type.charAt(0) + type.slice(1).toLowerCase().replace('_', ' ')} College ${i + 1}`,
          city,
          state,
          collegeType: type,
          ownership,
          nirfRank:    rand(1, 3) === 1 ? nirfCounter++ : undefined,
          minFee,
          maxFee,
          approvedBy:  ['UGC', 'AICTE'],
        });
        await seedCourses(college.id, type, minFee);
        await seedPlacements(college.id, rand(300000, 800000));
        await seedReviews(college.id, demoUser.id, rand(5, 20));
      } catch {
        // Skip duplicates silently
      }
      process.stdout.write('.');
    }
  }

  console.log('\n✅ Bulk colleges seeded');

  // 5. Seed sample Q&A
  const questions = [
    { title: 'What is the placement rate at IIT Bombay?', body: 'I am considering applying to IIT Bombay for CSE. Can someone share the latest placement statistics and which companies visit?', tags: ['placements', 'iit-bombay', 'cse'] },
    { title: 'JEE Main vs JEE Advanced — which should I focus on?', body: 'I am in 11th grade and trying to decide how to split my preparation time between JEE Main and JEE Advanced. What is the best strategy?', tags: ['jee-main', 'jee-advanced', 'preparation'] },
    { title: 'Is BITS Pilani better than NITs?', body: 'For CSE, how does BITS Pilani compare to top NITs like NIT Trichy or NIT Warangal in terms of placements and curriculum?', tags: ['bits-pilani', 'nit', 'comparison'] },
    { title: 'Best colleges for MBA in India 2024?', body: 'Looking for recommendations for MBA colleges outside the IIMs. Interested in Finance specialization with good ROI.', tags: ['mba', 'finance', 'placements'] },
    { title: 'NEET UG preparation strategy for AIIMS Delhi?', body: 'Aiming for AIIMS Delhi MBBS. What study materials and coaching do toppers recommend?', tags: ['neet', 'aiims', 'mbbs', 'preparation'] },
  ];

  for (let i = 0; i < questions.length; i++) {
    const q = await prisma.question.upsert({
      where:  { id: `seed-question-${i}` },
      update: {},
      create: {
        id:     `seed-question-${i}`,
        userId: demoUser.id,
        title:  questions[i].title,
        body:   questions[i].body,
        tags:   questions[i].tags,
        views:  rand(50, 500),
      },
    });

    // Add 2 answers per question
    for (let j = 0; j < 2; j++) {
      await prisma.answer.upsert({
        where:  { id: `seed-answer-${i}-${j}` },
        update: {},
        create: {
          id:         `seed-answer-${i}-${j}`,
          questionId: q.id,
          userId:     demoUser.id,
          body:       `Based on my experience, ${questions[i].title.toLowerCase()} — the answer depends on your specific goals and preparation level. I would recommend researching thoroughly and speaking to current students or alumni of the institutions you're considering.`,
          upvotes:    rand(0, 30),
          isAccepted: j === 0,
        },
      });
    }
  }
  console.log('✅ Q&A seeded');

  const total = await prisma.college.count();
  console.log(`\n🎉 Seed complete! ${total} colleges in database.`);
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });