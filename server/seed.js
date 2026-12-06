const bcrypt = require('bcrypt');
const mongoose = require('mongoose');
const env = require('./config/env');
const User = require('./models/User');
const CandidateProfile = require('./models/CandidateProfile');
const Company = require('./models/Company');
const Job = require('./models/Job');
const Application = require('./models/Application');
const Notification = require('./models/Notification');

function daysFromNow(days) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d;
}

async function seedDatabase() {
  await Promise.all([
    Notification.deleteMany({}),
    Application.deleteMany({}),
    Job.deleteMany({}),
    Company.deleteMany({}),
    CandidateProfile.deleteMany({}),
    User.deleteMany({}),
  ]);

  const [adminHash, employerHash, candidateHash] = await Promise.all([
    bcrypt.hash('Admin@123', 10),
    bcrypt.hash('Employer@123', 10),
    bcrypt.hash('Candidate@123', 10),
  ]);

  const [adminUser, employer1, employer2, candidate1, candidate2] = await User.create([
    {
      name: 'Portal Administrator',
      email: 'admin@portal.com',
      passwordHash: adminHash,
      role: 'admin',
      isActive: true,
    },
    {
      name: 'Sarah Jenkins',
      email: 'recruiter@techcorp.com',
      passwordHash: employerHash,
      role: 'employer',
      isActive: true,
    },
    {
      name: 'Daniel Brooks',
      email: 'talent@cloudnova.io',
      passwordHash: employerHash,
      role: 'employer',
      isActive: true,
    },
    {
      name: 'Aarav Sharma',
      email: 'student@college.edu',
      passwordHash: candidateHash,
      role: 'candidate',
      isActive: true,
    },
    {
      name: 'Maya Patel',
      email: 'maya.patel@college.edu',
      passwordHash: candidateHash,
      role: 'candidate',
      isActive: true,
    },
  ]);

  await CandidateProfile.create([
    {
      userId: candidate1._id,
      headline: 'Final-Year Computer Science Undergraduate | Full-Stack MERN & TypeScript',
      education: [
        {
          institution: 'National Institute of Technology',
          degree: 'B.Tech',
          fieldOfStudy: 'Computer Science and Engineering',
          startYear: 2023,
          endYear: 2027,
          grade: '8.9 CGPA',
        },
      ],
      skills: ['JavaScript', 'React', 'Node.js', 'Express', 'MongoDB', 'Tailwind CSS', 'Git'],
      experience: [
        {
          title: 'Web Development Intern',
          company: 'Campus Innovation Lab',
          startDate: new Date('2025-05-15'),
          endDate: new Date('2025-08-15'),
          current: false,
          description:
            'Built REST APIs with Express and MongoDB and implemented interactive React dashboards for student project tracking.',
        },
      ],
      resumeUrl: 'https://example.com/resumes/aarav-sharma-resume.pdf',
      links: {
        github: 'https://github.com/aarav-sharma-dev',
        linkedin: 'https://linkedin.com/in/aarav-sharma-dev',
        portfolio: 'https://aaravsharma.dev',
      },
    },
    {
      userId: candidate2._id,
      headline: 'Data Science & Backend Engineering Student | Python, SQL, Node.js',
      education: [
        {
          institution: 'State University of Engineering',
          degree: 'B.S.',
          fieldOfStudy: 'Data Science',
          startYear: 2023,
          endYear: 2027,
          grade: '3.8 GPA',
        },
      ],
      skills: ['Python', 'SQL', 'Node.js', 'React', 'Docker', 'PostgreSQL'],
      experience: [
        {
          title: 'Undergraduate Teaching Assistant',
          company: 'Department of Computer Science',
          startDate: new Date('2025-09-01'),
          current: true,
          description: 'Leading weekly lab sessions for Data Structures and Algorithms.',
        },
      ],
      resumeUrl: 'https://example.com/resumes/maya-patel-resume.pdf',
      links: {
        github: 'https://github.com/maya-patel',
        linkedin: 'https://linkedin.com/in/maya-patel',
        portfolio: '',
      },
    },
  ]);

  const [techCorp, cloudNova] = await Company.create([
    {
      ownerId: employer1._id,
      name: 'TechCorp Labs',
      description:
        'TechCorp Labs builds cloud-native developer productivity tools, real-time analytics platforms, and scalable enterprise software.',
      website: 'https://techcorplabs.example.com',
      logoUrl: '',
      location: 'Bengaluru, India',
      verificationStatus: 'verified',
    },
    {
      ownerId: employer2._id,
      name: 'CloudNova Systems',
      description:
        'CloudNova Systems specializes in distributed infrastructure, observability pipelines, and edge compute automation for modern engineering teams.',
      website: 'https://cloudnova.example.com',
      logoUrl: '',
      location: 'Austin, TX',
      verificationStatus: 'pending',
    },
  ]);

  const jobs = await Job.create([
    {
      companyId: techCorp._id,
      postedBy: employer1._id,
      title: 'Frontend Engineering Intern (React)',
      description:
        'Join our Core UI team to design accessible, high-performance interfaces using React, Tailwind CSS, and modern web standards. You will pair with senior engineers on shipping production features.',
      type: 'Internship',
      workMode: 'Hybrid',
      location: 'Bengaluru, India',
      compensation: '$1,200 / month',
      skills: ['React', 'JavaScript', 'Tailwind CSS', 'HTML', 'CSS'],
      eligibility: 'Pursuing B.Tech / B.E. / B.S. in CS or related discipline (2026/2027 graduates).',
      deadline: daysFromNow(30),
      status: 'open',
    },
    {
      companyId: techCorp._id,
      postedBy: employer1._id,
      title: 'Backend Node.js Developer',
      description:
        'Architect and maintain high-throughput REST APIs and microservices using Node.js, Express, and MongoDB. Focus on clean schema design, security, and observability.',
      type: 'Full-Time',
      workMode: 'Remote',
      location: 'Remote (India)',
      compensation: '$28,000 - $36,000 / year',
      skills: ['Node.js', 'Express', 'MongoDB', 'JWT', 'REST APIs'],
      eligibility: '0-2 years of backend development experience.',
      deadline: daysFromNow(45),
      status: 'open',
    },
    {
      companyId: techCorp._id,
      postedBy: employer1._id,
      title: 'Full-Stack Software Engineer Intern',
      description:
        'Work across the MERN stack to build internal workflow tools and customer-facing analytics widgets. Ideal for students eager to own end-to-end features.',
      type: 'Internship',
      workMode: 'On-site',
      location: 'Bengaluru, India',
      compensation: '$1,400 / month',
      skills: ['React', 'Node.js', 'MongoDB', 'Express', 'Git'],
      eligibility: 'Final-year students with strong portfolio projects.',
      deadline: daysFromNow(25),
      status: 'open',
    },
    {
      companyId: techCorp._id,
      postedBy: employer1._id,
      title: 'QA & Test Automation Engineer (Part-Time)',
      description:
        'Design automated API and UI regression suites, triage edge-case bugs, and collaborate with product engineering to maintain release quality.',
      type: 'Part-Time',
      workMode: 'Remote',
      location: 'Remote',
      compensation: '$22 / hour',
      skills: ['JavaScript', 'Playwright', 'REST APIs', 'Git'],
      eligibility: 'Students or part-time engineers available 20 hours/week.',
      deadline: daysFromNow(20),
      status: 'open',
    },
    {
      companyId: techCorp._id,
      postedBy: employer1._id,
      title: 'Product Design & UI Systems Intern',
      description:
        'Collaborate with engineering and product leads to refine our design tokens, component library documentation, and responsive prototypes.',
      type: 'Internship',
      workMode: 'Hybrid',
      location: 'Hyderabad, India',
      compensation: '$1,000 / month',
      skills: ['Figma', 'Tailwind CSS', 'UI/UX', 'Accessibility'],
      eligibility: 'Design or CS students with a UI portfolio.',
      deadline: daysFromNow(35),
      status: 'open',
    },
    {
      companyId: cloudNova._id,
      postedBy: employer2._id,
      title: 'Cloud Infrastructure Intern',
      description:
        'Assist our SRE team with container orchestration, CI/CD automation, and telemetry dashboards for multi-region services.',
      type: 'Internship',
      workMode: 'Remote',
      location: 'Remote (US)',
      compensation: '$28 / hour',
      skills: ['Docker', 'Linux', 'Python', 'Git'],
      eligibility: 'Students interested in cloud systems and DevOps.',
      deadline: daysFromNow(40),
      status: 'open',
    },
    {
      companyId: cloudNova._id,
      postedBy: employer2._id,
      title: 'Junior Full-Stack Engineer',
      description:
        'Build customer onboarding portals, role-based dashboards, and billing integrations in React and Node.js.',
      type: 'Full-Time',
      workMode: 'Hybrid',
      location: 'Austin, TX',
      compensation: '$85,000 - $105,000 / year',
      skills: ['React', 'Node.js', 'TypeScript', 'PostgreSQL'],
      eligibility: 'Bachelor degree in CS or equivalent practical experience.',
      deadline: daysFromNow(50),
      status: 'open',
    },
    {
      companyId: cloudNova._id,
      postedBy: employer2._id,
      title: 'Data Pipeline Developer',
      description:
        'Build reliable ETL jobs and streaming ingestion connectors using Python and SQL for real-time metrics.',
      type: 'Full-Time',
      workMode: 'On-site',
      location: 'Austin, TX',
      compensation: '$90,000 - $115,000 / year',
      skills: ['Python', 'SQL', 'Docker', 'PostgreSQL'],
      eligibility: '1+ years of experience with relational databases and Python.',
      deadline: daysFromNow(28),
      status: 'open',
    },
    {
      companyId: techCorp._id,
      postedBy: employer1._id,
      title: 'Developer Advocacy Associate (Part-Time)',
      description:
        'Create technical tutorials, sample starter repositories, and community guides for developers adopting our APIs.',
      type: 'Part-Time',
      workMode: 'Remote',
      location: 'Remote',
      compensation: '$25 / hour',
      skills: ['JavaScript', 'Node.js', 'Technical Writing', 'Git'],
      eligibility: 'Strong written communication and working web dev knowledge.',
      deadline: daysFromNow(18),
      status: 'open',
    },
    {
      companyId: techCorp._id,
      postedBy: employer1._id,
      title: 'Security Engineering Intern',
      description:
        'Support application security reviews, dependency auditing, and authentication hardening across web services.',
      type: 'Internship',
      workMode: 'Hybrid',
      location: 'Bengaluru, India',
      compensation: '$1,500 / month',
      skills: ['Node.js', 'OWASP', 'JWT', 'Linux'],
      eligibility: 'CS students familiar with web security fundamentals.',
      deadline: daysFromNow(32),
      status: 'open',
    },
    {
      companyId: techCorp._id,
      postedBy: employer1._id,
      title: 'Winter Campus Engineering Cohort (Closed Example)',
      description:
        'Completed seasonal cohort for introductory software engineering mentorship and production code reviews.',
      type: 'Internship',
      workMode: 'On-site',
      location: 'Bengaluru, India',
      compensation: '$1,000 / month',
      skills: ['JavaScript', 'React', 'Git'],
      eligibility: '2025/2026 cohort.',
      deadline: daysFromNow(-5),
      status: 'closed',
    },
  ]);

  const [app1, app2, app3] = await Application.create([
    {
      jobId: jobs[0]._id,
      candidateId: candidate1._id,
      resumeSnapshot: 'https://example.com/resumes/aarav-sharma-resume.pdf',
      coverLetter:
        'I have built multiple React and Tailwind CSS applications during my web development internship and would love to contribute to TechCorp Labs.',
      status: 'Shortlisted',
      recruiterNotes: 'Strong React portfolio and clean GitHub repositories.',
      appliedAt: daysFromNow(-4),
    },
    {
      jobId: jobs[2]._id,
      candidateId: candidate1._id,
      resumeSnapshot: 'https://example.com/resumes/aarav-sharma-resume.pdf',
      coverLetter:
        'Excited to apply my MERN stack experience to internal developer workflow tools at TechCorp Labs.',
      status: 'Interview',
      recruiterNotes: 'Scheduled technical interview for next week.',
      appliedAt: daysFromNow(-6),
    },
    {
      jobId: jobs[1]._id,
      candidateId: candidate2._id,
      resumeSnapshot: 'https://example.com/resumes/maya-patel-resume.pdf',
      coverLetter:
        'I enjoy building reliable APIs in Node.js and working with data-intensive backend architectures.',
      status: 'Applied',
      recruiterNotes: '',
      appliedAt: daysFromNow(-2),
    },
  ]);

  await Notification.create([
    {
      userId: candidate1._id,
      message: `Your application for "${jobs[0].title}" was updated to Shortlisted.`,
      type: 'application_status',
      relatedId: app1._id,
      readAt: null,
    },
    {
      userId: candidate1._id,
      message: `Your application for "${jobs[2].title}" was updated to Interview.`,
      type: 'application_status',
      relatedId: app2._id,
      readAt: null,
    },
    {
      userId: employer1._id,
      message: `${candidate2.name} applied for "${jobs[1].title}".`,
      type: 'new_application',
      relatedId: jobs[1]._id,
      readAt: null,
    },
    {
      userId: adminUser._id,
      message: `Company "${cloudNova.name}" is awaiting verification review.`,
      type: 'company_verification',
      relatedId: cloudNova._id,
      readAt: null,
    },
  ]);

  return {
    users: 5,
    companies: 2,
    jobs: jobs.length,
    applications: 3,
    notifications: 4,
  };
}

if (require.main === module) {
  (async () => {
    try {
      env.validateEnv();
      await mongoose.connect(env.mongoUri);
      const summary = await seedDatabase();
      console.log('Database seeded successfully:', summary);
      console.log('Demo credentials:');
      console.log('  Admin:     admin@portal.com / Admin@123');
      console.log('  Employer:  recruiter@techcorp.com / Employer@123');
      console.log('  Candidate: student@college.edu / Candidate@123');
      await mongoose.disconnect();
      process.exit(0);
    } catch (err) {
      console.error('Seed failed:', err.message);
      await mongoose.disconnect().catch(() => {});
      process.exit(1);
    }
  })();
}

module.exports = { seedDatabase };
