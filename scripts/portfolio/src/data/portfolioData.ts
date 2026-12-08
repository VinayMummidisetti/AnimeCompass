export interface NavItem {
  id: string;
  label: string;
}

export interface AboutInfoItem {
  label: string;
  value: string;
  icon: 'mapPin' | 'university' | 'graduationCap' | 'brain' | 'mail';
  accent: 'blue' | 'rose' | 'emerald' | 'purple' | 'cyan';
  href?: string;
}

export interface DomainPillar {
  title: string;
  description: string;
  technologies: string[];
  icon: 'barChart' | 'dashboard' | 'brain' | 'atom';
  accent: 'blue' | 'purple' | 'cyan' | 'emerald';
}

export interface SkillCategory {
  title: string;
  icon: 'code' | 'brain' | 'activity' | 'trendingUp' | 'cloud' | 'settings';
  accent: 'blue' | 'purple' | 'cyan' | 'emerald' | 'orange' | 'pink';
  skills: string[];
  exploringSkills?: string[];
}

export interface ExperienceItem {
  role: string;
  company: string;
  duration: string;
  highlights: string[];
  tags: string[];
}

export interface EducationItem {
  degree: string;
  specialization: string;
  institute: string;
  year: string;
  cpi: string;
}

export interface Certification {
  title: string;
  issuer: string;
  date: string;
  description: string;
  logo: 'datamites' | 'cisco' | 'ibm' | 'iisc' | 'edx';
  accent: 'blue' | 'emerald' | 'purple' | 'orange' | 'cyan';
  credentialUrl?: string;
  highlighted?: boolean;
}

export interface AchievementItem {
  title: string;
  organization: string;
  date: string;
  type: 'Responsibility' | 'Achievement';
}

export interface ProjectItem {
  id: string;
  title: string;
  category: string;
  duration: string;
  metrics: string;
  description: string;
  tags: string[];
  image: string;
  icon: 'barChart' | 'code';
  githubUrl?: string;
  demoUrl?: string;
}

export interface ResumeHighlight {
  text: string;
  icon: 'briefcase' | 'award' | 'checkCircle' | 'fileText' | 'check';
  accent: 'blue' | 'purple' | 'emerald' | 'cyan' | 'orange';
}

export interface ContactChannel {
  title: string;
  subtitle: string;
  href: string;
  icon: 'github' | 'linkedin' | 'whatsapp' | 'phone' | 'mail';
  accent: 'slate' | 'blue' | 'emerald' | 'zinc' | 'pink';
}

export const PROFILE = {
  brand: 'Mummidisetti Vinay',
  firstName: 'Mummidisetti',
  lastName: 'Vinay',
  fullName: 'Mummidisetti Vinay',
  role: 'Data Scientist | AI & Machine Learning',
  footerRole: 'Data Scientist | AI & Machine Learning',
  quote: '"The bridge between data and discovery"',
  email: 'vinaymummidisetti249@gmail.com',
  phone: '+91-9502570531',
  location: 'India, Vizianagaram',
  university: 'ANITS (AU)',
  degree: 'B.Tech in Electronics & Communication (ECE)',
  specialization: 'AI, Machine Learning & Data Analytics',
  experience: 'Data Analyst Intern @ Cognifyz',
  copyrightYear: '2026',
  copyrightName: 'Mummidisetti Vinay',
};

export const NAV_ITEMS: NavItem[] = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'skills', label: 'Skills' },
  { id: 'projects', label: 'Projects' },
  { id: 'certifications', label: 'Certifications' },
  { id: 'resume', label: 'Resume' },
  { id: 'contact', label: 'Contact' },
];

export const ABOUT_JOURNEY = [
  'I am a Data Science and AI/ML enthusiast who recently completed my B.Tech in Electronics & Communication Engineering from Anil Neerukonda Institute of Technology and Sciences (ANITS), Andhra University, in 2026, with an 8.50 CGPA.',
  'My expertise lies in data analytics and machine learning concepts, with hands-on experience in Exploratory Data Analysis (EDA), Data Preprocessing, Data Visualization, and Statistical Analysis. My technical interests also extend to Machine Learning Fundamentals and Generative AI, where I enjoy exploring how data and intelligent technologies can solve real-world problems.',
];

export const ABOUT_MISSION =
  'I am passionate about continuously learning, strengthening my analytical abilities, and applying my technical knowledge to real-world challenges. I look forward to contributing to data-driven teams, collaborating on meaningful projects, and creating impactful solutions in the evolving fields of Data Science, Machine Learning, and Artificial Intelligence.';

export const ABOUT_INFO_CARDS: AboutInfoItem[] = [
  {
    label: 'Location',
    value: 'India, Vizianagaram',
    icon: 'mapPin',
    accent: 'blue',
  },
  {
    label: 'ANITS (AU)',
    value: 'B.Tech ECE',
    icon: 'university',
    accent: 'rose',
  },
  {
    label: 'Internship',
    value: 'Data Science Intern @ Rubixe',
    icon: 'brain',
    accent: 'purple',
  },
  {
    label: 'Focus Areas',
    value: 'Data Analytics, Data Science, BI & AI/ML',
    icon: 'graduationCap',
    accent: 'emerald',
  },
  {
    label: 'Email',
    value: 'vinaymummidisetti249@gmail.com',
    icon: 'mail',
    accent: 'cyan',
    href: 'mailto:vinaymummidisetti249@gmail.com',
  },
];

export const DOMAIN_PILLARS: DomainPillar[] = [
  {
    title: 'Data Analytics & EDA',
    description:
      'Exploratory analysis, data cleaning, preprocessing, statistical analysis, and identifying meaningful patterns from complex datasets.',
    technologies: ['Python', 'Pandas', 'NumPy', 'Matplotlib', 'Seaborn'],
    icon: 'barChart',
    accent: 'blue',
  },
  {
    title: 'Business Intelligence & Visualization',
    description:
      'Building interactive dashboards, KPI reporting, data storytelling, and transforming business data into actionable insights.',
    technologies: ['Power BI', 'DAX', 'Power Query', 'MS Excel', 'SQL', 'Tableau'],
    icon: 'dashboard',
    accent: 'purple',
  },
  {
    title: 'Machine Learning & Generative AI',
    description:
      'Understanding machine learning fundamentals, model development and evaluation, and exploring Generative AI applications and AI-assisted workflows.',
    technologies: ['ML Fundamentals', 'Model Evaluation', 'Generative AI', 'AI Workflows'],
    icon: 'brain',
    accent: 'cyan',
  },
  {
    title: 'Scientific Computing & Simulation',
    description:
      'Semiconductor device simulation, parameter optimization, performance analysis, and scientific data visualization.',
    technologies: ['SCAPS-1D', 'OriginPro', 'MS Excel', 'Data Analysis'],
    icon: 'atom',
    accent: 'emerald',
  },
];

export const SKILL_CATEGORIES: SkillCategory[] = [
  {
    title: 'Programming Languages',
    icon: 'code',
    accent: 'blue',
    skills: ['Python', 'MySQL', 'C', 'Verilog', 'Java (Beginner)'],
  },
  {
    title: 'Data Analytics & BI Tools',
    icon: 'trendingUp',
    accent: 'purple',
    skills: ['Power BI', 'Microsoft Excel', 'Power Query', 'DAX', 'Tableau', 'Jupyter Notebook'],
  },
  {
    title: 'Core Libraries & Concepts',
    icon: 'brain',
    accent: 'cyan',
    skills: [
      'Pandas',
      'NumPy',
      'Matplotlib',
      'Seaborn',
      'EDA',
      'Data Preprocessing',
      'Statistical Analysis',
    ],
  },
  {
    title: 'AI & Machine Learning',
    icon: 'activity',
    accent: 'emerald',
    skills: ['Machine Learning Fundamentals', 'Generative AI', 'AI-Assisted Data Analysis'],
  },
  {
    title: 'Simulation & Engineering Tools',
    icon: 'cloud',
    accent: 'orange',
    skills: ['SCAPS-1D', 'OriginPro', 'MATLAB'],
  },
  {
    title: 'Web Technologies',
    icon: 'settings',
    accent: 'pink',
    skills: ['Front-End Web Development'],
    exploringSkills: ['Front-End Web Development'],
  },
];

export const WORK_EXPERIENCE: ExperienceItem[] = [
  {
    role: 'Data Analyst Intern',
    company: 'Cognifyz Technologies',
    duration: 'May – June 2025',
    highlights: [
      'Responsible for data cleaning, transformation, and data visualization using Python (Pandas, NumPy, Matplotlib) and applied Exploratory Data Analytics (EDA) to uncover trends and patterns in structured and unstructured datasets, while leveraging AI-assisted tools to design interactive dashboards.',
      'Collaborated on a Python-based Data Analytics project, applying EDA techniques to develop data-driven solutions that enhanced workflow efficiency and supported real-time business decision-making.',
      'Designed and delivered comprehensive analytical reports and high-impact data visualizations, enabling performance evaluation, business insight generation, and data-driven decision-making across workflows.',
    ],
    tags: ['Python', 'Pandas', 'NumPy', 'Matplotlib', 'EDA', 'Interactive Dashboards'],
  },
];

export const EDUCATION_LIST: EducationItem[] = [
  {
    degree: 'B.Tech',
    specialization: 'Electronics & Communication (ECE)',
    institute: 'ANITS (AU)',
    year: '2026',
    cpi: '8.50',
  },
  {
    degree: 'HSC BIEAP',
    specialization: 'Physics, Chemistry, & Mathematics',
    institute: 'Narayana College',
    year: '2022',
    cpi: '9.38',
  },
  {
    degree: 'SSC BSEAP',
    specialization: 'Secondary School Certificate',
    institute: 'Ravindra Bharathi',
    year: '2020',
    cpi: '10.0',
  },
];

export const CERTIFICATIONS: Certification[] = [
  {
    title: 'Data Science & AI',
    issuer: 'Datamites Global Training Institute',
    date: 'Certified',
    description:
      'Comprehensive training in Data Science, Python analytics, statistical modeling, and AI/ML workflows.',
    logo: 'datamites',
    accent: 'blue',
    highlighted: true,
  },
  {
    title: 'Data Analytics Essentials',
    issuer: 'Cisco Networking Academy',
    date: '05 Jan 2026',
    description:
      'Foundational mastery in data analytics lifecycle, SQL querying, data storytelling, and BI visualization.',
    logo: 'cisco',
    accent: 'emerald',
    credentialUrl: '/certificates/cisco-data-analytics.pdf',
  },
  {
    title: 'Front End Development',
    issuer: 'IBM SkillsBuild',
    date: 'Aug 2025',
    description:
      'Project-based credential with CSRBOX covering responsive web interfaces, modern HTML/CSS, and front-end fundamentals.',
    logo: 'ibm',
    accent: 'purple',
    credentialUrl: '/certificates/ibm-frontend-dev.pdf',
  },
  {
    title: 'Semiconductor Technology',
    issuer: 'IISc CeNSE',
    date: 'June 2025',
    description:
      'Certificate of Distinction (75%+) at CeNSE Summer School on Semiconductor Technology, IISc Bengaluru.',
    logo: 'iisc',
    accent: 'orange',
    credentialUrl: '/certificates/iisc-cense-semiconductor.pdf',
  },
  {
    title: 'IOT1x: Introduction to the Internet of Things',
    issuer: 'edX',
    date: 'Verified',
    description:
      'Verified credential covering IoT architectures, embedded sensing, connectivity protocols, and real-world applications.',
    logo: 'edx',
    accent: 'cyan',
    credentialUrl:
      'https://courses.edx.org/certificates/4812de6221a742d78cc6629beca6401a?_gl=1*3mletu*_gcl_au*OTg1MTMwMjk3LjE3NDU2NDA2NTc.*_ga*OTQ1MjExMzAxLjE3MTk2Njk5NzI.*_ga_D3KS4KMDT0*MTc0NTY0MDY1Ny4yLjEuMTc0NTY0MTE5Ny4zMS4wLjA',
  },
];

export const ACHIEVEMENTS: AchievementItem[] = [
  {
    title: 'Top 3 Position among 30+ Teams — Hardware Expo',
    organization: 'ACES (ANITS Communication Engineering Society)',
    date: '1st Mar 2024',
    type: 'Achievement',
  },
  {
    title: 'Meritorious Performance — Tech Fest',
    organization: 'IETE-GVP College',
    date: '24th Feb 2024',
    type: 'Achievement',
  },
  {
    title: 'Active Student Coordinator — Training & Placement Department',
    organization: 'ANITS ECE',
    date: 'Leadership',
    type: 'Responsibility',
  },
  {
    title: 'Student Member — IEEE & IEEE Electron Devices Society (EDS)',
    organization: 'Member ID: 100746219',
    date: 'Membership',
    type: 'Responsibility',
  },
  {
    title: 'Student Coordinator — Engineers Day Innovation Fair',
    organization: 'ANITS',
    date: 'Event Lead',
    type: 'Responsibility',
  },
];

export const FEATURED_PROJECTS: ProjectItem[] = [
  {
    id: 'restaurant-performance-metrics',
    title: 'Statistical Analysis of Restaurant Performance Metrics',
    category: 'Data Analytics & Business Intelligence',
    duration: 'June 2025',
    metrics: '9,000+ Restaurant Records • Interactive Power BI Dashboard',
    description:
      'Processed and analyzed 9,000+ restaurant records using Python (Pandas, NumPy), performed EDA, and developed an interactive Power BI dashboard using Power Query, DAX, KPIs, and dynamic slicers.',
    tags: ['Python', 'NumPy', 'MySQL', 'Power BI', 'Excel'],
    image: '/assets/restaurant-analytics.jpg',
    icon: 'barChart',
    githubUrl: 'https://github.com/VinayMummidisetti',
  },
  {
    id: 'perovskite-solar-modelling',
    title: 'Germanium-Based Perovskite Solar Cell Modelling & Analysis',
    category: 'Scientific Modelling & Data Analysis',
    duration: 'Aug 2025 – Feb 2026',
    metrics: '24+ Cell Structures • 60+ Plots • 31% Efficiency Gain',
    description:
      'Modelled 24+ lead-free perovskite solar cell structures using SCAPS-1D, analyzed photovoltaic parameters, and generated 60+ visualizations in OriginPro, supporting a reported 31% improvement in efficiency.',
    tags: ['SCAPS-1D', 'Microsoft Excel', 'OriginPro', 'Technical Reporting'],
    image: '/assets/perovskite-solar.jpg',
    icon: 'code',
    githubUrl: 'https://github.com/VinayMummidisetti/LaScSe3-Perovskite-SolarCell_Analysis-SCAPS1D',
  },
];

export const CATALOGUE_PROJECTS: ProjectItem[] = [...FEATURED_PROJECTS];

export const RESUME_HIGHLIGHTS: ResumeHighlight[] = [
  {
    text: 'Data Analyst Intern at Cognifyz Technologies (May–June 2025)',
    icon: 'briefcase',
    accent: 'blue',
  },
  {
    text: 'Processed 9,000+ restaurant records & built Power BI DAX dashboards',
    icon: 'checkCircle',
    accent: 'emerald',
  },
  {
    text: 'Simulated 24+ perovskite solar cell structures (+31% efficiency gain)',
    icon: 'award',
    accent: 'purple',
  },
  {
    text: 'B.Tech ECE at ANITS (AU) with 8.50 CPI & 10.0 SSC CPI',
    icon: 'fileText',
    accent: 'cyan',
  },
  {
    text: 'Top 3 among 30+ teams at Hardware Expo (ACES, ANITS)',
    icon: 'check',
    accent: 'orange',
  },
];

export const CONTACT_SCRIPT_URL =
  import.meta.env.VITE_CONTACT_SCRIPT_URL ||
  'https://script.google.com/macros/s/AKfycbwNjIve55ZpM00vW4hCtOr3myrB5vQHjYzKx04BIOK_Sv0w9G5McRi_-YOH7TzmVFf8/exec';

export const CONTACT_CHANNELS: ContactChannel[] = [
  {
    title: 'Email',
    subtitle: 'vinaymummidisetti249@gmail.com',
    href: 'mailto:vinaymummidisetti249@gmail.com',
    icon: 'mail',
    accent: 'pink',
  },
  {
    title: 'LinkedIn',
    subtitle: 'Vinay Mummidisetti — Connect professionally',
    href: 'https://www.linkedin.com/in/vinay-mummidisetti/',
    icon: 'linkedin',
    accent: 'blue',
  },
  {
    title: 'Phone',
    subtitle: '+91-9502570531',
    href: 'tel:+919502570531',
    icon: 'phone',
    accent: 'zinc',
  },
  {
    title: 'WhatsApp',
    subtitle: 'Quick chat and discussions',
    href: 'https://wa.me/919502570531',
    icon: 'whatsapp',
    accent: 'emerald',
  },
  {
    title: 'GitHub',
    subtitle: 'View my code & analytics repositories',
    href: 'https://github.com/VinayMummidisetti',
    icon: 'github',
    accent: 'slate',
  },
];
