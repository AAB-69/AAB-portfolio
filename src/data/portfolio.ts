export type WindowId =
  | 'experience'
  | 'projects'
  | 'skills'
  | 'education'
  | 'volunteer'
  | 'languages'
  | 'contact';

export interface ExperienceItem {
  role: string;
  company: string;
  locationAndDate: string;
  bullets: string[];
}

export interface ProjectItem {
  title: string;
  subtitle: string;
  bullets: string[];
  stack?: string;
}

export interface SkillGroup {
  category: string;
  items: string;
}

export interface EducationItem {
  degree: string;
  meta: string;
  bullets?: string[];
}

export interface ContactItem {
  label: string;
  value: string;
  href: string;
  external?: boolean;
  download?: string;
}

export interface DesktopWindowConfig {
  id: WindowId;
  title: string;
  iconKind: 'folder' | 'doc';
  defaultWidth: number;
  defaultHeight: number;
  terminalCmd: string;
  terminalOutput: string[];
}

export const PORTFOLIO_PROFILE = {
  name: 'Abdullah Ahmed Bhatti',
  shortName: 'Abdullah',
  path: 'C:\\Users\\Abdullah\\portfolio.exe',
  tagline: 'Computer Engineer · AI, Computer Vision, Web & Hardware Systems',
  aboutParagraphs: [
    "I'm Abdullah, a Computer Engineering graduate from Air University, based in Rawalpindi and Islamabad.",
    'I like knowing how a system works all the way down, from the logic gates to the software running on top of them, and my projects have gone in both directions: a processor in Verilog, a deepfake detector in PyTorch. I recently finished an internship at Nayatel working on web applications and deployment.',
  ],
  portraitSrc: './images/new_img.jpeg',
  cvHref: './Abdullah%20Bhatti%20-%20CV.pdf',
  cvDownloadName: 'Abdullah_Ahmed_Bhatti_CV.pdf',
  githubUrl: 'https://github.com/AAB-69',
  linkedinUrl: 'https://linkedin.com/in/abdullah-ahmed-bhatti',
};

export const EXPERIENCE_DATA: ExperienceItem[] = [
  {
    role: 'Cloud Intern',
    company: 'Nayatel',
    locationAndDate: 'Blue Area, Islamabad · Oct to Nov 2026',
    bullets: [
      'Built full-stack web applications using React and Django REST Framework with dashboards and API-integrated tables.',
      'Developed a NestJS REST API in TypeScript with database integration, input validation, and authorization-based route protection.',
      'Containerized and deployed applications using Docker and Kubernetes, with Nginx reverse proxying and Jenkins CI/CD automation on a Linux environment.',
    ],
  },
  {
    role: 'AI & Cybersecurity Intern',
    company: 'AgriStreams',
    locationAndDate: 'Cybersecurity Zone, NSTP, NUST Islamabad · Jun to Aug 2025',
    bullets: [
      'Worked in the Cybersecurity Department on network monitoring, security analysis, and vulnerability assessment.',
      'Performed analysis related to Advanced Malware Detection (AMD) and security incident identification.',
    ],
  },
];

export const PROJECTS_DATA: ProjectItem[] = [
  {
    title: 'Deepfake Detection in Multimedia Content Using Advanced Neural Models',
    subtitle: 'Final Year Project',
    bullets: [
      'Built a multi-model ensemble that detects deepfake videos with over 90% accuracy across diverse real-world datasets.',
      'Combined a temporal module (BiLSTM and Transformer Encoder) for motion inconsistencies with a spatial module (ViT-B/16) for frame-level visual artifacts.',
      'Used GPU parallelism to accelerate inference with low computational overhead.',
    ],
    stack: 'PyTorch, OpenCV, Transformers, Python',
  },
  {
    title: 'NLP Architecture Progression',
    subtitle: 'Sentiment Classification',
    bullets: [
      'Explored the evolution of NLP architectures from vanilla RNNs to LSTMs and Transformer-based models.',
      'Applied all three architectures to binary sentiment classification on the IMDb Movie Review dataset (positive/negative).',
      'Demonstrated performance improvements at each architectural stage, with Transformers achieving the highest accuracy.',
    ],
    stack: 'PyTorch, Python',
  },
  {
    title: 'Transmission Gate Full Adder',
    subtitle: 'VLSI Design',
    bullets: [
      'Designed and implemented a full adder using Transmission Gate (TG) logic.',
      'TG-based design reduces transistor count and power consumption compared to standard CMOS implementations.',
      'Verified logic correctness through simulation and analysis of propagation delay and power metrics.',
    ],
  },
  {
    title: '16-bit Processor Design',
    subtitle: 'Verilog (Xilinx Vivado)',
    bullets: [
      'Designed and implemented a fully parameterized 16-bit processor from scratch using Verilog HDL.',
      'Supported a custom instruction set architecture (ISA) with verified execution in Vivado simulation.',
    ],
  },
  {
    title: 'Carotid Artery Ultrasound Segmentation',
    subtitle: 'MATLAB',
    bullets: [
      'Built a MATLAB pipeline to segment the Common Carotid Artery in ultrasound images using median filtering, CLAHE contrast enhancement, and morphological operations.',
      'Achieved a ~0.84 Dice score in quantitative evaluation.',
    ],
  },
];

export const SKILLS_DATA: SkillGroup[] = [
  {
    category: 'Programming Languages',
    items: 'Python, C, C++, Assembly (MIPS), HTML, CSS, JavaScript, TypeScript',
  },
  {
    category: 'Machine Learning & AI',
    items:
      'PyTorch, TensorFlow, OpenCV, Transformers, Pandas, NumPy, Scikit-learn, Deep Learning, Computer Vision, Image Processing, Whisper (Speech Recognition), Google Colab',
  },
  {
    category: 'Web & Backend Development',
    items: 'React, Vite, Django, Django REST Framework, NestJS, REST APIs, TypeORM, Postman',
  },
  {
    category: 'DevOps & Cloud',
    items:
      'Git, GitHub, Jenkins (CI/CD), Docker, Docker Compose, Kubernetes, K3s, Nginx, Traefik, Linux (Ubuntu), VirtualBox, OpenStack concepts',
  },
  {
    category: 'Hardware & VLSI',
    items:
      'Verilog HDL (Xilinx Vivado), Cadence, Digital Logic Design, Transmission Gate Logic, VLSI Circuit Design, Microprocessors, Arduino, Proteus Simulation',
  },
  {
    category: 'Signal Processing & Robotics',
    items: 'Digital Signal Processing, Signals and Systems, Applied Robotics, MATLAB',
  },
  {
    category: 'Software Development',
    items: 'Object-Oriented Programming, Data Structures & Algorithms, Software Engineering Principles',
  },
  {
    category: 'Networking & Systems',
    items: 'Cisco Packet Tracer, Network Configuration and Troubleshooting',
  },
  {
    category: 'Databases',
    items: 'MS SQL Server, SQLite',
  },
];

export const EDUCATION_DATA: EducationItem[] = [
  {
    degree: 'B.Sc. Computer Engineering',
    meta: 'Air University, Islamabad · CGPA: 3.04 · 2022 to 2026',
    bullets: [
      'Graduated in June 2026',
      'Focus Areas: Machine Learning, Computer Vision, and Digital Hardware Design',
    ],
  },
  {
    degree: 'Intermediate in Computer Science (ICS)',
    meta: 'Punjab Group of Colleges, Islamabad · Completed 2022',
  },
  {
    degree: 'Matriculation',
    meta: 'Silver Oaks School, Islamabad · Completed 2019',
  },
];

export const VOLUNTEER_DATA: string[] = [
  'Volunteered at Pehli Kiran School for children from underprivileged backgrounds.',
  'Helped distribute meals at Rehmani Free Dastarkhawan, Rawalpindi.',
  'Participated in a community cleanup initiative at F-9 Park, Islamabad.',
];

export const LANGUAGES_DATA: string[] = ['English: Fluent', 'Urdu: Native'];

export const CONTACT_DATA: ContactItem[] = [
  {
    label: 'Email',
    value: 'abdullah.a.bhatti72@gmail.com',
    href: 'mailto:abdullah.a.bhatti72@gmail.com',
  },
  {
    label: 'Phone',
    value: '+92 336 8888935',
    href: 'tel:+923368888935',
  },
  {
    label: 'GitHub',
    value: 'github.com/AAB-69',
    href: 'https://github.com/AAB-69',
    external: true,
  },
  {
    label: 'LinkedIn',
    value: 'linkedin.com/in/abdullah-ahmed-bhatti',
    href: 'https://linkedin.com/in/abdullah-ahmed-bhatti',
    external: true,
  },
  {
    label: 'CV',
    value: 'Download CV (PDF)',
    href: './Abdullah%20Bhatti%20-%20CV.pdf',
    download: 'Abdullah_Ahmed_Bhatti_CV.pdf',
  },
];

export const WINDOW_CONFIGS: DesktopWindowConfig[] = [
  {
    id: 'experience',
    title: 'Experience',
    iconKind: 'folder',
    defaultWidth: 660,
    defaultHeight: 430,
    terminalCmd: 'ls -la ~/experience && cat ~/experience/summary.log',
    terminalOutput: [
      'drwxr-xr-x  2 abdullah  staff   64B  nayatel_cloud_intern/',
      'drwxr-xr-x  2 abdullah  staff   64B  agristreams_ai_cyber/',
      '[ok] Nayatel (Oct to Nov 2026): React, DRF, NestJS, Docker, K8s, Jenkins',
      '[ok] AgriStreams (Jun to Aug 2025): Network monitoring & malware analysis',
    ],
  },
  {
    id: 'projects',
    title: 'Projects',
    iconKind: 'folder',
    defaultWidth: 680,
    defaultHeight: 470,
    terminalCmd: 'cat ~/projects/manifest.txt',
    terminalOutput: [
      '01. Deepfake Detection Ensemble   [PyTorch / ViT-B/16 / BiLSTM] -> 90%+ acc',
      '02. NLP Architecture Progression  [RNN -> LSTM -> Transformer]',
      '03. Transmission Gate Full Adder  [VLSI / CMOS optimization]',
      '04. 16-bit Processor Design       [Verilog HDL / Xilinx Vivado]',
      '05. Carotid Artery Segmentation   [MATLAB / CLAHE] -> ~0.84 Dice',
    ],
  },
  {
    id: 'skills',
    title: 'Technical Skills',
    iconKind: 'folder',
    defaultWidth: 660,
    defaultHeight: 440,
    terminalCmd: 'env --list-toolchains ~/skills',
    terminalOutput: [
      'LANG     Python, C, C++, MIPS Assembly, TypeScript, JS',
      'AI/CV    PyTorch, TensorFlow, OpenCV, Transformers, Whisper',
      'WEB/OPS  React, Django REST, NestJS, Docker, Kubernetes, Jenkins',
      'HW/VLSI  Verilog (Vivado), Cadence, TG Logic, Arduino, MATLAB',
    ],
  },
  {
    id: 'education',
    title: 'Education',
    iconKind: 'folder',
    defaultWidth: 580,
    defaultHeight: 380,
    terminalCmd: 'cat ~/education/degrees.txt',
    terminalOutput: [
      'B.Sc. Computer Engineering, Air University, Islamabad (2022 to 2026)',
      'CGPA: 3.04 | Focus: ML, Computer Vision, Digital Hardware Design',
    ],
  },
  {
    id: 'volunteer',
    title: 'Volunteer',
    iconKind: 'folder',
    defaultWidth: 540,
    defaultHeight: 270,
    terminalCmd: 'cat ~/volunteer/log.txt',
    terminalOutput: [
      '* Pehli Kiran School: teaching & student support',
      '* Rehmani Free Dastarkhawan: meal distribution, Rawalpindi',
      '* F-9 Park Community Cleanup, Islamabad',
    ],
  },
  {
    id: 'languages',
    title: 'Languages',
    iconKind: 'folder',
    defaultWidth: 380,
    defaultHeight: 220,
    terminalCmd: 'locale -a',
    terminalOutput: ['en_US.UTF-8  (Fluent)', 'ur_PK.UTF-8  (Native)'],
  },
  {
    id: 'contact',
    title: 'Contact',
    iconKind: 'folder',
    defaultWidth: 540,
    defaultHeight: 330,
    terminalCmd: 'cat ~/contact.vcf',
    terminalOutput: [
      'EMAIL     abdullah.a.bhatti72@gmail.com',
      'GITHUB    github.com/AAB-69',
      'LINKEDIN  linkedin.com/in/abdullah-ahmed-bhatti',
    ],
  },
];
