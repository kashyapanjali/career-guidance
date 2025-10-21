import React, { useEffect, useState } from 'react';
import { Brain, Briefcase, BookOpen, TrendingUp, User, Award, Target, ArrowRight, ChevronRight, Sparkles } from 'lucide-react';
import './CareerGuidanceApp.css';

const API_BASE = process.env.REACT_APP_API_URL || 'http://127.0.0.1:5000';

const CareerGuidanceApp = () => {
  const [currentStep, setCurrentStep] = useState('home');
  const [formData, setFormData] = useState({
    name: '',
    cgpa: '',
    skills: [],
    interests: [],
    personality: ''
  });
  const [results, setResults] = useState(null);
  const [errorMessage, setErrorMessage] = useState('');
  const [isCalculating, setIsCalculating] = useState(false);

  const skillsList = ['Python', 'Java', 'JavaScript', 'React', 'Machine Learning', 'Data Analysis', 'IoT', 'Cloud Computing', 'UI/UX Design', 'Digital Marketing'];
  const interestsList = ['Artificial Intelligence', 'Web Development', 'Mobile Apps', 'Data Science', 'Cybersecurity', 'Entrepreneurship', 'Research', 'Business'];

  const handleSkillToggle = (skill) => {
    setFormData(prev => ({
      ...prev,
      skills: prev.skills.includes(skill) 
        ? prev.skills.filter(s => s !== skill)
        : [...prev.skills, skill]
    }));
  };

  const handleInterestToggle = (interest) => {
    setFormData(prev => ({
      ...prev,
      interests: prev.interests.includes(interest)
        ? prev.interests.filter(i => i !== interest)
        : [...prev.interests, interest]
    }));
  };

  // Local scoring utilities (fallback only)
  const CAREER_PROFILES = [
    {
      id: 'data_scientist',
      path: 'Data Scientist',
      coreSkills: ['Python', 'Machine Learning', 'Data Analysis'],
      interests: ['Data Science', 'Artificial Intelligence', 'Research'],
      courses: [
        { title: 'Machine Learning Specialization', platform: 'Coursera', instructor: 'Andrew Ng' },
        { title: 'Deep Learning A-Z', platform: 'Udemy', instructor: 'Kirill Eremenko' },
        { title: 'Python for Data Science', platform: 'DataCamp', instructor: 'Various' }
      ],
      companies: ['Google AI', 'Microsoft Research', 'Amazon ML', 'TCS Innovation Labs', 'Infosys'],
      roadmap: ['Learn TensorFlow & PyTorch', 'Complete 3-5 Kaggle Projects', 'Apply for ML Internships', 'Build Portfolio Projects', 'Apply for Data Scientist Roles']
    },
    {
      id: 'software_engineer',
      path: 'Software Engineer',
      coreSkills: ['Java', 'JavaScript', 'React'],
      interests: ['Web Development', 'Mobile Apps', 'Entrepreneurship'],
      courses: [
        { title: 'CS50: Introduction to Computer Science', platform: 'edX', instructor: 'David J. Malan' },
        { title: 'System Design Primer', platform: 'GitHub', instructor: 'Community' },
        { title: 'React - The Complete Guide', platform: 'Udemy', instructor: 'Maximilian Schwarzmüller' }
      ],
      companies: ['Google', 'Microsoft', 'Amazon', 'Infosys', 'TCS'],
      roadmap: ['Master DSA', 'Build full-stack projects', 'Contribute to open-source', 'Learn system design', 'Apply for SDE roles']
    },
    {
      id: 'cybersecurity_analyst',
      path: 'Cybersecurity Analyst',
      coreSkills: ['Python', 'Networking'],
      interests: ['Cybersecurity', 'Research'],
      courses: [
        { title: 'Cybersecurity Specialization', platform: 'Coursera', instructor: 'University of Maryland' },
        { title: 'Practical Ethical Hacking', platform: 'Udemy', instructor: 'Heath Adams' },
        { title: 'Network Security', platform: 'edX', instructor: 'Various' }
      ],
      companies: ['CrowdStrike', 'Palo Alto Networks', 'Cisco', 'Wipro', 'HCL'],
      roadmap: ['Learn networking basics', 'Study OWASP Top 10', 'Practice on TryHackMe', 'Get Security+ certified', 'Apply to SOC roles']
    },
    {
      id: 'uiux_designer',
      path: 'UI/UX Designer',
      coreSkills: ['UI/UX Design', 'JavaScript'],
      interests: ['Entrepreneurship', 'Web Development'],
      courses: [
        { title: 'Google UX Design Professional Certificate', platform: 'Coursera', instructor: 'Google' },
        { title: 'User Experience Design Fundamentals', platform: 'Udemy', instructor: 'Joe Natoli' },
        { title: 'Design Systems', platform: 'Figma', instructor: 'Community' }
      ],
      companies: ['Adobe', 'Figma', 'Canva', 'Zoho', 'Freshworks'],
      roadmap: ['Learn design principles', 'Master Figma', 'Build a design portfolio', 'Conduct 5+ user studies', 'Apply for UX roles']
    },
    {
      id: 'cloud_engineer',
      path: 'Cloud Engineer',
      coreSkills: ['Cloud Computing', 'Python'],
      interests: ['Web Development', 'Entrepreneurship'],
      courses: [
        { title: 'AWS Certified Cloud Practitioner', platform: 'Coursera', instructor: 'AWS' },
        { title: 'Google Cloud Fundamentals', platform: 'Coursera', instructor: 'Google Cloud' },
        { title: 'Azure Fundamentals AZ-900', platform: 'Microsoft Learn', instructor: 'Microsoft' }
      ],
      companies: ['AWS', 'Google Cloud', 'Microsoft Azure', 'Accenture', 'Cognizant'],
      roadmap: ['Learn cloud basics', 'Get an entry cert (AWS/GCP/Azure)', 'Deploy 3 cloud projects', 'Learn IaC (Terraform)', 'Apply for cloud roles']
    }
  ];

  const normalizeCgpa = (cgpa) => {
    const value = parseFloat(cgpa);
    if (Number.isNaN(value)) return 0;
    return value <= 10 ? value / 10 : Math.min(value / 100, 1);
  };

  const calculateMatch = (profile, skills, interests, cgpaNorm) => {
    const skillsSet = new Set(skills);
    const interestsSet = new Set(interests);
    const skillHits = profile.coreSkills.filter(s => skillsSet.has(s)).length;
    const interestHits = profile.interests.filter(i => interestsSet.has(i)).length;
    const skillScore = (skillHits / Math.max(profile.coreSkills.length, 1)) * 0.5;
    const interestScore = (interestHits / Math.max(profile.interests.length, 1)) * 0.3;
    const cgpaScore = cgpaNorm * 0.2;
    return Math.round((skillScore + interestScore + cgpaScore) * 100);
  };

  const generateRecommendationsLocal = (data) => {
    const cgpaNorm = normalizeCgpa(data.cgpa);
    const scored = CAREER_PROFILES.map(p => ({
      profile: p,
      match: calculateMatch(p, data.skills, data.interests, cgpaNorm)
    })).sort((a, b) => b.match - a.match);

    const primary = scored[0];
    const alternatives = scored.slice(1, 3);

    return {
      primary: { path: primary.profile.path, match: primary.match },
      alternatives: alternatives.map(a => ({ path: a.profile.path, match: a.match })),
      courses: primary.profile.courses,
      companies: primary.profile.companies,
      roadmap: primary.profile.roadmap
    };
  };

  const validateForm = () => {
    if (!formData.name.trim()) return 'Please enter your name.';
    if (!String(formData.cgpa).trim()) return 'Please enter your CGPA or percentage.';
    if (formData.skills.length === 0) return 'Please select at least one skill.';
    if (formData.interests.length === 0) return 'Please select at least one interest.';
    return '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validation = validateForm();
    if (validation) {
      setErrorMessage(validation);
      return;
    }
    setErrorMessage('');
    setIsCalculating(true);

    try {
      const res = await fetch(`${API_BASE}/predict`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.name,
          cgpa: formData.cgpa,
          skills: formData.skills,
          interests: formData.interests
        })
      });

      const data = await res.json();

      if (!res.ok || data.error) {
        const local = generateRecommendationsLocal(formData);
        setResults(local);
        setCurrentStep('results');
        setIsCalculating(false);
        try {
          localStorage.setItem('cg:lastFormData', JSON.stringify(formData));
          localStorage.setItem('cg:lastResults', JSON.stringify(local));
        } catch {}
        return;
      }

      const companiesList = Array.isArray(data.info?.companies)
        ? data.info.companies.map(c => (typeof c === 'string' ? c : (c.name || c.company || 'Unknown')))
        : [];

      const finalResults = {
        primary: { path: data.career || 'Career', match: Number(data.match_percentage) || 0 },
        alternatives: Array.isArray(data.alternatives)
          ? data.alternatives.slice(0, 2).map(a => ({ path: a.career, match: a.match_percentage }))
          : [],
        courses: Array.isArray(data.info?.courses) ? data.info.courses : [],
        companies: companiesList,
        roadmap: Array.isArray(data.info?.roadmap) ? data.info.roadmap : []
      };

      setResults(finalResults);
      setCurrentStep('results');
      setIsCalculating(false);
      try {
        localStorage.setItem('cg:lastFormData', JSON.stringify(formData));
        localStorage.setItem('cg:lastResults', JSON.stringify(finalResults));
      } catch {}
    } catch {
      const local = generateRecommendationsLocal(formData);
      setResults(local);
      setCurrentStep('results');
      setIsCalculating(false);
      try {
        localStorage.setItem('cg:lastFormData', JSON.stringify(formData));
        localStorage.setItem('cg:lastResults', JSON.stringify(local));
      } catch {}
    }
  };

  useEffect(() => {
    try {
      const savedForm = localStorage.getItem('cg:lastFormData');
      const savedResults = localStorage.getItem('cg:lastResults');
      if (savedForm) setFormData(JSON.parse(savedForm));
      if (savedResults) setResults(JSON.parse(savedResults));
    } catch {}
  }, []);

  return (
    <div className="app">
      <style>{`
        /* (style omitted for brevity - keep your original styles here) */
      `}</style>

      {currentStep === 'home' && (
        <HomePage onStart={() => setCurrentStep('form')} />
      )}
      {currentStep === 'form' && (
        <FormPage
          formData={formData}
          setFormData={setFormData}
          skillsList={skillsList}
          interestsList={interestsList}
          onToggleSkill={handleSkillToggle}
          onToggleInterest={handleInterestToggle}
          onSubmit={handleSubmit}
          errorMessage={errorMessage}
          isCalculating={isCalculating}
        />
      )}
      {currentStep === 'results' && results && (
        <ResultsPage
          results={results}
          onRestart={() => {
            setCurrentStep('home');
            setFormData({ name: '', cgpa: '', skills: [], interests: [], personality: '' });
            setResults(null);
            setErrorMessage('');
            try {
              localStorage.removeItem('cg:lastFormData');
              localStorage.removeItem('cg:lastResults');
            } catch {}
          }}
        />
      )}
    </div>
  );
};

export default CareerGuidanceApp;

/* -------------------------
   Top-level components (HomePage, FormPage, ResultsPage)
   ------------------------- */

const HomePage = ({ onStart }) => (
  <div className="home-container">
    <div className="hero-section">
      <div className="hero-content">
        <div className="sparkle-icon">
          <Sparkles size={48} />
        </div>
        <h1 className="hero-title">
          AI-Powered Career Guidance
        </h1>
        <p className="hero-subtitle">
          Discover your perfect career path with personalized, data-driven recommendations
        </p>
        <button className="cta-button" onClick={onStart}>
          Start Your Journey <ArrowRight size={20} />
        </button>
      </div>
    </div>

    <div className="features-grid">
      <div className="feature-card">
        <div className="feature-icon">
          <Brain size={32} />
        </div>
        <h3>AI-Powered Analysis</h3>
        <p>Advanced machine learning algorithms analyze your profile for accurate recommendations</p>
      </div>
      <div className="feature-card">
        <div className="feature-icon">
          <Target size={32} />
        </div>
        <h3>Personalized Paths</h3>
        <p>Get career suggestions tailored to your unique skills, interests, and goals</p>
      </div>
      <div className="feature-card">
        <div className="feature-icon">
          <BookOpen size={32} />
        </div>
        <h3>Learning Roadmap</h3>
        <p>Receive curated course recommendations and step-by-step learning paths</p>
      </div>
      <div className="feature-card">
        <div className="feature-icon">
          <TrendingUp size={32} />
        </div>
        <h3>Career Growth</h3>
        <p>Discover opportunities in top companies and emerging industries</p>
      </div>
    </div>
  </div>
);

const FormPage = ({ formData, setFormData, skillsList, interestsList, onToggleSkill, onToggleInterest, onSubmit, errorMessage, isCalculating }) => (
  <div className="form-container">
    <div className="form-header">
      <h2>Tell Us About Yourself</h2>
      <p>Help us understand your profile to provide the best recommendations</p>
    </div>

    <form className="career-form" onSubmit={onSubmit}>
      <div className="form-section">
        <label className="form-label">
          <User size={20} />
          Full Name
        </label>
        <input
          type="text"
          className="form-input"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          placeholder="Enter your full name"
          required
        />
      </div>

      <div className="form-section">
        <label className="form-label">
          <Award size={20} />
          CGPA / Percentage
        </label>
        <input
          type="number"
          step="0.01"
          className="form-input"
          value={formData.cgpa}
          onChange={(e) => setFormData({ ...formData, cgpa: e.target.value })}
          placeholder="Enter your CGPA (out of 10) or percentage"
          required
        />
      </div>

      <div className="form-section">
        <label className="form-label">
          <Briefcase size={20} />
          Select Your Skills
        </label>
        <div className="tag-grid">
          {skillsList.map((skill) => (
            <button
              key={skill}
              type="button"
              className={`tag-button ${formData.skills.includes(skill) ? 'active' : ''}`}
              onClick={() => onToggleSkill(skill)}
            >
              {skill}
            </button>
          ))}
        </div>
      </div>

      <div className="form-section">
        <label className="form-label">
          <Target size={20} />
          Select Your Interests
        </label>
        <div className="tag-grid">
          {interestsList.map((interest) => (
            <button
              key={interest}
              type="button"
              className={`tag-button ${formData.interests.includes(interest) ? 'active' : ''}`}
              onClick={() => onToggleInterest(interest)}
            >
              {interest}
            </button>
          ))}
        </div>
      </div>

      {errorMessage && <p style={{ color: 'red', marginTop: 8 }}>{errorMessage}</p>}

      <button type="submit" className="submit-button" disabled={isCalculating} style={{ opacity: isCalculating ? 0.8 : 1 }}>
        {isCalculating ? 'Analyzing...' : 'Get My Career Recommendations'} <ChevronRight size={20} />
      </button>
    </form>
  </div>
);

const ResultsPage = ({ results, onRestart }) => (
  <div className="results-container">
    <div className="results-header">
      <div className="success-badge">
        <Sparkles size={24} />
      </div>
      <h2>Your Personalized Career Path</h2>
      <p>Based on your profile analysis</p>
    </div>

    <div className="primary-result">
      <div className="result-badge">Best Match</div>
      <h3>{results.primary.path}</h3>
      <div className="match-bar">
        <div className="match-fill" style={{ width: `${results.primary.match}%` }}></div>
      </div>
      <p className="match-percentage">{results.primary.match}% Match</p>
    </div>

    <div className="alternatives-section">
      <h4>Alternative Career Paths</h4>
      <div className="alternatives-grid">
        {results.alternatives.map((alt, idx) => (
          <div key={idx} className="alternative-card">
            <h5>{alt.path}</h5>
            <div className="alt-match-bar">
              <div className="alt-match-fill" style={{ width: `${alt.match}%` }}></div>
            </div>
            <span>{alt.match}% Match</span>
          </div>
        ))}
      </div>
    </div>

    <div className="recommendations-section">
      <h4>
        <BookOpen size={24} />
        Recommended Courses
      </h4>
      <div className="courses-list">
        {results.courses.map((course, idx) => (
          <div key={idx} className="course-card">
            <div className="course-number">{idx + 1}</div>
            <div className="course-info">
              <h5>{course.title}</h5>
              <p>{course.platform} • {course.instructor}</p>
            </div>
          </div>
        ))}
      </div>
    </div>

    <div className="recommendations-section">
      <h4>
        <Briefcase size={24} />
        Top Companies Hiring
      </h4>
      <div className="companies-grid">
        {results.companies.map((company, idx) => (
          <div key={idx} className="company-badge">
            {company}
          </div>
        ))}
      </div>
    </div>

    <div className="roadmap-section">
      <h4>
        <TrendingUp size={24} />
        Your Learning Roadmap
      </h4>
      <div className="roadmap-steps">
        {results.roadmap.map((step, idx) => (
          <div key={idx} className="roadmap-item">
            <div className="step-number">{idx + 1}</div>
            <p>{step}</p>
          </div>
        ))}
      </div>
    </div>

    <button className="restart-button" onClick={onRestart}>
      Start New Analysis
    </button>
  </div>
);