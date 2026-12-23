const mongoose = require('mongoose');
const dotenv = require('dotenv');

dotenv.config();

const User = require('../models/User');
const CandidateProfile = require('../models/CandidateProfile');
const Job = require('../models/Job');

const seedDatabase = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // Clear existing data
    await User.deleteMany({});
    await CandidateProfile.deleteMany({});
    await Job.deleteMany({});
    console.log('🗑️  Cleared existing data');

    // ─── Create Users ─────────────────────
    const recruiter = await User.create({
      name: 'Demo Recruiter',
      email: 'recruiter@demo.com',
      password: 'password123',
      role: 'recruiter'
    });

    const candidate1 = await User.create({
      name: 'Arjun Sharma',
      email: 'arjun@demo.com',
      password: 'password123',
      role: 'candidate'
    });

    const candidate2 = await User.create({
      name: 'Priya Patel',
      email: 'priya@demo.com',
      password: 'password123',
      role: 'candidate'
    });

    const candidate3 = await User.create({
      name: 'Rahul Verma',
      email: 'rahul@demo.com',
      password: 'password123',
      role: 'candidate'
    });

    console.log('✅ Created 4 users');

    // ─── Create Candidate Profiles ────────
    await CandidateProfile.create([
      {
        userId: candidate1._id,
        phone: '9876543210',
        location: 'Bangalore',
        summary: 'Full stack developer with 3 years of experience in React and Node.js',
        skills: ['JavaScript', 'React', 'Node.js', 'MongoDB', 'HTML', 'CSS', 'TypeScript', 'Git'],
        education: [
          { degree: 'MCA', institution: 'Bangalore University', year: '2022', grade: '8.5 CGPA' }
        ],
        experience: [
          { title: 'Full Stack Developer', company: 'TechStart Inc', years: 3, description: 'Built web apps using MERN stack' }
        ],
        totalExperienceYears: 3,
        highestEducation: 'Masters'
      },
      {
        userId: candidate2._id,
        phone: '9123456789',
        location: 'Hyderabad',
        summary: 'Data scientist and ML engineer with expertise in NLP and deep learning',
        skills: ['Python', 'Machine Learning', 'TensorFlow', 'scikit-learn', 'NLP', 'Pandas', 'NumPy', 'Deep Learning', 'PyTorch'],
        education: [
          { degree: 'MTech', institution: 'IIT Hyderabad', year: '2021', grade: '9.0 CGPA' }
        ],
        experience: [
          { title: 'ML Engineer', company: 'DataMinds AI', years: 4, description: 'Developed NLP pipelines and recommendation systems' }
        ],
        totalExperienceYears: 4,
        highestEducation: 'Masters'
      },
      {
        userId: candidate3._id,
        phone: '9988776655',
        location: 'Mumbai',
        summary: 'Recent graduate with strong Python and data analysis skills',
        skills: ['Python', 'Pandas', 'NumPy', 'Statistics', 'SQL', 'Matplotlib', 'Jupyter'],
        education: [
          { degree: 'BCA', institution: 'Mumbai University', year: '2024', grade: '7.8 CGPA' }
        ],
        experience: [],
        totalExperienceYears: 0,
        highestEducation: 'Bachelors'
      }
    ]);

    console.log('✅ Created 3 candidate profiles');

    // ─── Create Sample Jobs ───────────────
    const jobs = await Job.insertMany([
      {
        recruiterId: recruiter._id,
        title: 'Full Stack Developer',
        company: 'TechCorp Solutions',
        description: 'We are looking for a skilled full stack developer with experience in React, Node.js, and MongoDB. You will be responsible for building and maintaining web applications, working with REST APIs, and collaborating with the design team.',
        requiredSkills: ['JavaScript', 'React', 'Node.js', 'MongoDB', 'HTML', 'CSS'],
        preferredSkills: ['TypeScript', 'Docker', 'AWS', 'GraphQL'],
        experienceMin: 2, experienceMax: 5,
        education: 'Bachelors', location: 'Bangalore',
        employmentType: 'full-time', isActive: true
      },
      {
        recruiterId: recruiter._id,
        title: 'Machine Learning Engineer',
        company: 'DataMinds AI',
        description: 'Seeking a machine learning engineer to develop and deploy ML models. Experience with Python, TensorFlow, scikit-learn, and NLP is required. You will work on building recommendation systems and text analysis pipelines.',
        requiredSkills: ['Python', 'Machine Learning', 'TensorFlow', 'scikit-learn', 'NLP'],
        preferredSkills: ['PyTorch', 'Deep Learning', 'AWS', 'Docker', 'MLOps'],
        experienceMin: 3, experienceMax: 7,
        education: 'Masters', location: 'Hyderabad',
        employmentType: 'full-time', isActive: true
      },
      {
        recruiterId: recruiter._id,
        title: 'Python Backend Developer',
        company: 'CloudServe Technologies',
        description: 'Looking for a Python developer to build backend services using FastAPI and Django. Experience with REST APIs, PostgreSQL, and cloud deployment is essential.',
        requiredSkills: ['Python', 'FastAPI', 'Django', 'PostgreSQL', 'REST API'],
        preferredSkills: ['Docker', 'AWS', 'Redis', 'Celery'],
        experienceMin: 1, experienceMax: 4,
        education: 'Bachelors', location: 'Remote',
        employmentType: 'full-time', isActive: true
      },
      {
        recruiterId: recruiter._id,
        title: 'Data Science Intern',
        company: 'AnalyticsPro',
        description: 'Internship opportunity for data science students. Work with Python, Pandas, NumPy, and basic machine learning. Great learning opportunity with mentorship from senior data scientists.',
        requiredSkills: ['Python', 'Pandas', 'NumPy', 'Statistics'],
        preferredSkills: ['Machine Learning', 'Matplotlib', 'SQL', 'Jupyter'],
        experienceMin: 0, experienceMax: 1,
        education: 'Bachelors', location: 'Mumbai',
        employmentType: 'internship', isActive: true
      },
      {
        recruiterId: recruiter._id,
        title: 'DevOps Engineer',
        company: 'InfraScale Systems',
        description: 'We need a DevOps engineer experienced with CI/CD pipelines, Docker, Kubernetes, and cloud infrastructure. You will automate deployment processes and manage cloud resources on AWS.',
        requiredSkills: ['Docker', 'Kubernetes', 'AWS', 'CI/CD', 'Linux', 'Terraform'],
        preferredSkills: ['Jenkins', 'Ansible', 'Monitoring', 'Python'],
        experienceMin: 3, experienceMax: 8,
        education: 'Bachelors', location: 'Pune',
        employmentType: 'full-time', isActive: true
      }
    ]);

    console.log(`✅ Created ${jobs.length} sample jobs`);

    console.log('\n═══════════════════════════════════════');
    console.log('🎉 DATABASE SEEDED SUCCESSFULLY!');
    console.log('═══════════════════════════════════════');
    console.log('\n📋 Test Accounts:');
    console.log('   Recruiter:  recruiter@demo.com / password123');
    console.log('   Candidate:  arjun@demo.com / password123');
    console.log('   Candidate:  priya@demo.com / password123');
    console.log('   Candidate:  rahul@demo.com / password123');
    console.log('═══════════════════════════════════════\n');

    process.exit(0);
  } catch (error) {
    console.error('❌ Seed Error:', error.message);
    process.exit(1);
  }
};

seedDatabase();