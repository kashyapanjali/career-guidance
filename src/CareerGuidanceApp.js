import React, { useEffect, useState, useRef } from "react";
import {
	Brain,
	Briefcase,
	BookOpen,
	TrendingUp,
	User,
	Award,
	Target,
	ArrowRight,
	ChevronRight,
	Sparkles,
	Map,
	Upload,
	FileText,
	ClipboardList,
	CheckCircle,
	AlertCircle,
	X,

	Sun,
	Moon,
	MessageCircle,
	Send,
	BarChart3,
	Users,
	GraduationCap,
	Zap,
} from "lucide-react";

import RoadmapViewer from "./RoadmapViewer";
import "./CareerGuidanceApp.css";

const API_BASE = process.env.REACT_APP_API_URL || "http://127.0.0.1:5000";

const CareerGuidanceApp = () => {
	const [currentStep, setCurrentStep] = useState("home");
	const [formData, setFormData] = useState({
		name: "",
		cgpa: "",
		skills: [],
	});
	const [formResults, setFormResults] = useState(null);
	const [resumeResults, setResumeResults] = useState(null);
	const [resumeExtractedData, setResumeExtractedData] = useState(null);
	const [errorMessage, setErrorMessage] = useState("");
	const [isCalculating, setIsCalculating] = useState(false);
	const [isUploadingResume, setIsUploadingResume] = useState(false);
	const [showRoadmap, setShowRoadmap] = useState(false);
	const [activeResultTab, setActiveResultTab] = useState("resume");
	const [resumeFile, setResumeFile] = useState(null);
	const [dragActive, setDragActive] = useState(false);
	const [darkMode, setDarkMode] = useState(() => {
		try { return localStorage.getItem("cg:darkMode") === "true"; } catch { return false; }
	});
	const [chatOpen, setChatOpen] = useState(false);

	useEffect(() => {
		document.documentElement.setAttribute("data-theme", darkMode ? "dark" : "light");
		try { localStorage.setItem("cg:darkMode", darkMode); } catch { }
	}, [darkMode]);

	const skillsList = [
		"Python",
		"Java",
		"JavaScript",
		"React",
		"Machine Learning",
		"Data Analysis",
		"IoT",
		"Cloud Computing",
		"UI/UX Design",
		"Digital Marketing",
	];

	const handleSkillToggle = (skill) => {
		setFormData((prev) => ({
			...prev,
			skills:
				prev.skills.includes(skill) ?
					prev.skills.filter((s) => s !== skill)
					: [...prev.skills, skill],
		}));
	};

	// Local scoring utilities (fallback only)
	const CAREER_PROFILES = [
		{
			id: "data_scientist",
			path: "Data Scientist",
			coreSkills: ["Python", "Machine Learning", "Data Analysis"],
			interests: ["Data Science", "Artificial Intelligence", "Research"],
			courses: [
				{
					title: "Machine Learning Specialization",
					platform: "Coursera",
					instructor: "Andrew Ng",
				},
				{
					title: "Deep Learning A-Z",
					platform: "Udemy",
					instructor: "Kirill Eremenko",
				},
				{
					title: "Python for Data Science",
					platform: "DataCamp",
					instructor: "Various",
				},
			],
			companies: [
				"Google AI",
				"Microsoft Research",
				"Amazon ML",
				"TCS Innovation Labs",
				"Infosys",
			],
			roadmap: [
				"Learn TensorFlow & PyTorch",
				"Complete 3-5 Kaggle Projects",
				"Apply for ML Internships",
				"Build Portfolio Projects",
				"Apply for Data Scientist Roles",
			],
		},
		{
			id: "software_engineer",
			path: "Software Engineer",
			coreSkills: ["Java", "JavaScript", "React"],
			interests: ["Web Development", "Mobile Apps", "Entrepreneurship"],
			courses: [
				{
					title: "CS50: Introduction to Computer Science",
					platform: "edX",
					instructor: "David J. Malan",
				},
				{
					title: "System Design Primer",
					platform: "GitHub",
					instructor: "Community",
				},
				{
					title: "React - The Complete Guide",
					platform: "Udemy",
					instructor: "Maximilian Schwarzmüller",
				},
			],
			companies: ["Google", "Microsoft", "Amazon", "Infosys", "TCS"],
			roadmap: [
				"Master DSA",
				"Build full-stack projects",
				"Contribute to open-source",
				"Learn system design",
				"Apply for SDE roles",
			],
		},
		{
			id: "cybersecurity_analyst",
			path: "Cybersecurity Analyst",
			coreSkills: ["Python", "Networking"],
			interests: ["Cybersecurity", "Research"],
			courses: [
				{
					title: "Cybersecurity Specialization",
					platform: "Coursera",
					instructor: "University of Maryland",
				},
				{
					title: "Practical Ethical Hacking",
					platform: "Udemy",
					instructor: "Heath Adams",
				},
				{ title: "Network Security", platform: "edX", instructor: "Various" },
			],
			companies: ["CrowdStrike", "Palo Alto Networks", "Cisco", "Wipro", "HCL"],
			roadmap: [
				"Learn networking basics",
				"Study OWASP Top 10",
				"Practice on TryHackMe",
				"Get Security+ certified",
				"Apply to SOC roles",
			],
		},
		{
			id: "uiux_designer",
			path: "UI/UX Designer",
			coreSkills: ["UI/UX Design", "JavaScript"],
			interests: ["Entrepreneurship", "Web Development"],
			courses: [
				{
					title: "Google UX Design Professional Certificate",
					platform: "Coursera",
					instructor: "Google",
				},
				{
					title: "User Experience Design Fundamentals",
					platform: "Udemy",
					instructor: "Joe Natoli",
				},
				{ title: "Design Systems", platform: "Figma", instructor: "Community" },
			],
			companies: ["Adobe", "Figma", "Canva", "Zoho", "Freshworks"],
			roadmap: [
				"Learn design principles",
				"Master Figma",
				"Build a design portfolio",
				"Conduct 5+ user studies",
				"Apply for UX roles",
			],
		},
		{
			id: "cloud_engineer",
			path: "Cloud Engineer",
			coreSkills: ["Cloud Computing", "Python"],
			interests: ["Web Development", "Entrepreneurship"],
			courses: [
				{
					title: "AWS Certified Cloud Practitioner",
					platform: "Coursera",
					instructor: "AWS",
				},
				{
					title: "Google Cloud Fundamentals",
					platform: "Coursera",
					instructor: "Google Cloud",
				},
				{
					title: "Azure Fundamentals AZ-900",
					platform: "Microsoft Learn",
					instructor: "Microsoft",
				},
			],
			companies: [
				"AWS",
				"Google Cloud",
				"Microsoft Azure",
				"Accenture",
				"Cognizant",
			],
			roadmap: [
				"Learn cloud basics",
				"Get an entry cert (AWS/GCP/Azure)",
				"Deploy 3 cloud projects",
				"Learn IaC (Terraform)",
				"Apply for cloud roles",
			],
		},
	];

	const normalizeCgpa = (cgpa) => {
		const value = parseFloat(cgpa);
		if (Number.isNaN(value)) return 0;
		return value <= 10 ? value / 10 : Math.min(value / 100, 1);
	};

	const calculateMatch = (profile, skills, interests, cgpaNorm) => {
		const skillsSet = new Set(skills);
		const interestsSet = new Set(interests);
		const skillHits = profile.coreSkills.filter((s) => skillsSet.has(s)).length;
		const interestHits = profile.interests.filter((i) =>
			interestsSet.has(i),
		).length;
		const skillScore =
			(skillHits / Math.max(profile.coreSkills.length, 1)) * 0.5;
		const interestScore =
			(interestHits / Math.max(profile.interests.length, 1)) * 0.3;
		const cgpaScore = cgpaNorm * 0.2;
		return Math.round((skillScore + interestScore + cgpaScore) * 100);
	};

	const SKILL_TO_INTERESTS_LOCAL = {
		Python: ["Data Science", "Artificial Intelligence", "Web Development"],
		Java: ["Web Development", "Mobile Apps", "Entrepreneurship"],
		JavaScript: ["Web Development", "Mobile Apps"],
		React: ["Web Development", "Mobile Apps"],
		"Machine Learning": ["Artificial Intelligence", "Data Science", "Research"],
		"Data Analysis": ["Data Science", "Business", "Research"],
		IoT: ["Research", "Entrepreneurship"],
		"Cloud Computing": ["Web Development", "Entrepreneurship"],
		"UI/UX Design": ["Web Development", "Entrepreneurship"],
		"Digital Marketing": ["Business", "Entrepreneurship"],
	};

	const deriveInterests = (skills) => {
		const derived = [];
		skills.forEach((skill) => {
			(SKILL_TO_INTERESTS_LOCAL[skill] || []).forEach((i) => {
				if (!derived.includes(i)) derived.push(i);
			});
		});
		return derived;
	};

	const generateRecommendationsLocal = (data) => {
		const cgpaNorm = normalizeCgpa(data.cgpa);
		const interests = deriveInterests(data.skills);
		const scored = CAREER_PROFILES.map((p) => ({
			profile: p,
			match: calculateMatch(p, data.skills, interests, cgpaNorm),
		})).sort((a, b) => b.match - a.match);

		const primary = scored[0];
		const alternatives = scored.slice(1, 3);

		return {
			primary: { path: primary.profile.path, match: primary.match },
			alternatives: alternatives.map((a) => ({
				path: a.profile.path,
				match: a.match,
			})),
			courses: primary.profile.courses,
			companies: primary.profile.companies,
			roadmap: primary.profile.roadmap,
			suggestedInterests: interests,
		};
	};

	const validateForm = () => {
		if (!formData.name.trim()) return "Please enter your name.";
		if (!String(formData.cgpa).trim())
			return "Please enter your CGPA or percentage.";
		if (formData.skills.length === 0)
			return "Please select at least one skill.";
		return "";
	};

	const parseApiResults = (data) => {
		const companiesList =
			Array.isArray(data.info?.companies) ?
				data.info.companies.map((c) =>
					typeof c === "string" ? c : c.name || c.company || "Unknown",
				)
				: [];

		return {
			primary: {
				path: data.career || "Career",
				match: Number(data.match_percentage) || 0,
			},
			alternatives:
				Array.isArray(data.alternatives) ?
					data.alternatives
						.slice(0, 2)
						.map((a) => ({ path: a.career, match: a.match_percentage }))
					: [],
			courses: Array.isArray(data.info?.courses) ? data.info.courses : [],
			companies: companiesList,
			roadmap: Array.isArray(data.info?.roadmap) ? data.info.roadmap : [],
			suggestedInterests:
				Array.isArray(data.suggested_interests) ?
					data.suggested_interests
					: [],
		};
	};

	const handleSubmit = async (e) => {
		e.preventDefault();
		const validation = validateForm();
		if (validation) {
			setErrorMessage(validation);
			return;
		}
		setErrorMessage("");
		setIsCalculating(true);

		try {
			const res = await fetch(`${API_BASE}/predict`, {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					name: formData.name,
					cgpa: formData.cgpa,
					skills: formData.skills,
				}),
			});

			const data = await res.json();

			if (!res.ok || data.error) {
				const local = generateRecommendationsLocal(formData);
				setFormResults(local);
				setActiveResultTab("form");
				setCurrentStep("results");
				setIsCalculating(false);
				return;
			}

			const finalResults = parseApiResults(data);
			setFormResults(finalResults);
			setActiveResultTab("form");
			setCurrentStep("results");
			setIsCalculating(false);
			try {
				localStorage.setItem("cg:lastFormData", JSON.stringify(formData));
				localStorage.setItem("cg:lastFormResults", JSON.stringify(finalResults));
			} catch { }
		} catch {
			const local = generateRecommendationsLocal(formData);
			setFormResults(local);
			setActiveResultTab("form");
			setCurrentStep("results");
			setIsCalculating(false);
			try {
				localStorage.setItem("cg:lastFormData", JSON.stringify(formData));
				localStorage.setItem("cg:lastFormResults", JSON.stringify(local));
			} catch { }
		}
	};

	const handleResumeUpload = async () => {
		if (!resumeFile) {
			setErrorMessage("Please select a resume file.");
			return;
		}
		setErrorMessage("");
		setIsUploadingResume(true);

		try {
			const formDataObj = new FormData();
			formDataObj.append("resume", resumeFile);

			const res = await fetch(`${API_BASE}/analyze-resume`, {
				method: "POST",
				body: formDataObj,
			});

			const data = await res.json();

			if (!res.ok || data.error) {
				setErrorMessage(data.error || "Failed to analyze resume.");
				setIsUploadingResume(false);
				return;
			}

			const finalResults = parseApiResults(data);
			setResumeResults(finalResults);
			setResumeExtractedData(data.extracted_data || null);
			setActiveResultTab("resume");
			setCurrentStep("results");
			setIsUploadingResume(false);
			try {
				localStorage.setItem("cg:lastResumeResults", JSON.stringify(finalResults));
				localStorage.setItem("cg:lastResumeExtracted", JSON.stringify(data.extracted_data || null));
			} catch { }
		} catch (err) {
			setErrorMessage("Failed to connect to server. Please ensure the backend is running.");
			setIsUploadingResume(false);
		}
	};

	const getActiveResults = () => {
		if (activeResultTab === "resume" && resumeResults) return resumeResults;
		if (activeResultTab === "form" && formResults) return formResults;
		return resumeResults || formResults;
	};

	useEffect(() => {
		try {
			const savedForm = localStorage.getItem("cg:lastFormData");
			const savedFormResults = localStorage.getItem("cg:lastFormResults");
			const savedResumeResults = localStorage.getItem("cg:lastResumeResults");
			const savedResumeExtracted = localStorage.getItem("cg:lastResumeExtracted");
			if (savedForm) setFormData(JSON.parse(savedForm));
			if (savedFormResults) setFormResults(JSON.parse(savedFormResults));
			if (savedResumeResults) setResumeResults(JSON.parse(savedResumeResults));
			if (savedResumeExtracted) setResumeExtractedData(JSON.parse(savedResumeExtracted));
		} catch { }
	}, []);

	const handleRestart = () => {
		setCurrentStep("home");
		setFormData({ name: "", cgpa: "", skills: [] });
		setFormResults(null);
		setResumeResults(null);
		setResumeExtractedData(null);
		setResumeFile(null);
		setErrorMessage("");
		setShowRoadmap(false);
		try {
			localStorage.removeItem("cg:lastFormData");
			localStorage.removeItem("cg:lastFormResults");
			localStorage.removeItem("cg:lastResumeResults");
			localStorage.removeItem("cg:lastResumeExtracted");
		} catch { }
	};

	return (
		<div className='app'>
			{/* Dark Mode Toggle */}
			<button className='dark-mode-toggle' onClick={() => setDarkMode(!darkMode)} title={darkMode ? "Light Mode" : "Dark Mode"}>
				{darkMode ? <Sun size={20} /> : <Moon size={20} />}
			</button>

			<div className='app-content'>
				{currentStep === "home" && (
					<HomePage
						onStartForm={() => setCurrentStep("form")}
						onStartResume={() => {
							setResumeFile(null);
							setErrorMessage("");
							setCurrentStep("resume-upload");
						}}
					/>
				)}
				{currentStep === "form" && (
					<FormPage
						formData={formData}
						setFormData={setFormData}
						skillsList={skillsList}
						onToggleSkill={handleSkillToggle}
						onSubmit={handleSubmit}
						errorMessage={errorMessage}
						isCalculating={isCalculating}
					/>
				)}
				{currentStep === "resume-upload" && (
					<ResumeUploadPage
						resumeFile={resumeFile}
						setResumeFile={setResumeFile}
						dragActive={dragActive}
						setDragActive={setDragActive}
						onUpload={handleResumeUpload}
						isUploading={isUploadingResume}
						errorMessage={errorMessage}
						onBack={() => setCurrentStep("home")}
					/>
				)}
				{currentStep === "results" && (formResults || resumeResults) && (
					<>
						<ResultsPage
							formResults={formResults}
							resumeResults={resumeResults}
							resumeExtractedData={resumeExtractedData}
							activeTab={activeResultTab}
							setActiveTab={setActiveResultTab}
							results={getActiveResults()}
							onRestart={handleRestart}
							onViewRoadmap={() => setShowRoadmap(true)}
							onAnalyzeOtherWay={() => {
								if (!formResults) setCurrentStep("form");
								else if (!resumeResults) {
									setResumeFile(null);
									setErrorMessage("");
									setCurrentStep("resume-upload");
								}
							}}
							userSkills={formData.skills}
						/>
						{showRoadmap && (
							<RoadmapViewer
								careerName={getActiveResults().primary.path}
								onClose={() => setShowRoadmap(false)}
							/>
						)}
					</>
				)}
			</div>

			{/* AI Chatbot */}
			<ChatBot isOpen={chatOpen} onToggle={() => setChatOpen(!chatOpen)} />
		</div>
	);
};

export default CareerGuidanceApp;

/* ─── HOME PAGE ─── */
const HomePage = ({ onStartForm, onStartResume }) => (
	<div className='home-container'>
		<div className='hero-section'>
			<div className='hero-content'>
				<div className='sparkle-icon'>
					<Sparkles size={48} />
				</div>
				<h1 className='hero-title'>AI-Powered Career Guidance</h1>
				<p className='hero-subtitle'>
					Discover your perfect career path with personalized, data-driven
					recommendations
				</p>
				<div className='hero-buttons'>
					<button
						className='cta-button'
						onClick={onStartForm}
						id='start-form-btn'>
						<ClipboardList size={20} />
						Fill the Form <ArrowRight size={20} />
					</button>
					<button
						className='cta-button cta-button-alt'
						onClick={onStartResume}
						id='start-resume-btn'>
						<Upload size={20} />
						Upload Resume <ArrowRight size={20} />
					</button>
				</div>
			</div>
		</div>

		<div className='features-grid'>
			<div className='feature-card'>
				<div className='feature-icon'>
					<Brain size={32} />
				</div>
				<h3>AI-Powered Analysis</h3>
				<p>
					Advanced machine learning algorithms analyze your profile for accurate
					recommendations
				</p>
			</div>
			<div className='feature-card'>
				<div className='feature-icon'>
					<Target size={32} />
				</div>
				<h3>Personalized Paths</h3>
				<p>
					Get career suggestions tailored to your unique skills and academic
					profile
				</p>
			</div>
			<div className='feature-card'>
				<div className='feature-icon'>
					<BookOpen size={32} />
				</div>
				<h3>Learning Roadmap</h3>
				<p>
					Receive curated course recommendations and step-by-step learning paths
				</p>
			</div>
			<div className='feature-card'>
				<div className='feature-icon'>
					<FileText size={32} />
				</div>
				<h3>Resume Analysis</h3>
				<p>Upload your resume and let AI extract skills and recommend careers automatically</p>
			</div>
		</div>

		{/* Animated Stats */}
		<div className='stats-section'>
			<StatCounter icon={<BarChart3 size={24} />} end={9} suffix="+" label="Career Paths" />
			<StatCounter icon={<Zap size={24} />} end={50} suffix="+" label="Skills Tracked" />
			<StatCounter icon={<Users size={24} />} end={1000} suffix="+" label="Users Guided" />
			<StatCounter icon={<GraduationCap size={24} />} end={100} suffix="+" label="Courses Listed" />
		</div>
	</div>
);
/* ─── FORM PAGE ─── */
const FormPage = ({
	formData,
	setFormData,
	skillsList,
	onToggleSkill,
	onSubmit,
	errorMessage,
	isCalculating,
}) => (
	<div className='form-container'>
		<div className='form-header'>
			<h2>Tell Us About Yourself</h2>
			<p>Help us understand your profile to provide the best recommendations</p>
		</div>

		<form
			className='career-form'
			onSubmit={onSubmit}>
			<div className='form-section'>
				<label className='form-label'>
					<User size={20} />
					Full Name
				</label>
				<input
					type='text'
					className='form-input'
					value={formData.name}
					onChange={(e) => setFormData({ ...formData, name: e.target.value })}
					placeholder='Enter your full name'
					required
				/>
			</div>

			<div className='form-section'>
				<label className='form-label'>
					<Award size={20} />
					CGPA / Percentage
				</label>
				<input
					type='number'
					step='0.01'
					className='form-input'
					value={formData.cgpa}
					onChange={(e) => setFormData({ ...formData, cgpa: e.target.value })}
					placeholder='Enter your CGPA (out of 10) or percentage'
					required
				/>
			</div>

			<div className='form-section'>
				<label className='form-label'>
					<Briefcase size={20} />
					Select Your Skills
				</label>
				<div className='tag-grid'>
					{skillsList.map((skill) => (
						<button
							key={skill}
							type='button'
							className={`tag-button ${formData.skills.includes(skill) ? "active" : ""}`}
							onClick={() => onToggleSkill(skill)}>
							{skill}
						</button>
					))}
				</div>
			</div>

			{errorMessage && <div className='form-error'>{errorMessage}</div>}

			<button
				type='submit'
				className='submit-button'
				disabled={isCalculating}>
				{isCalculating ? "Analyzing..." : "Get My Career Recommendations"}{" "}
				<ChevronRight size={20} />
			</button>
		</form>
	</div>
);

/* ─── RESUME UPLOAD PAGE ─── */
const ResumeUploadPage = ({
	resumeFile,
	setResumeFile,
	dragActive,
	setDragActive,
	onUpload,
	isUploading,
	errorMessage,
	onBack,
}) => {
	const fileInputRef = useRef(null);

	const handleDrag = (e) => {
		e.preventDefault();
		e.stopPropagation();
		if (e.type === "dragenter" || e.type === "dragover") {
			setDragActive(true);
		} else if (e.type === "dragleave") {
			setDragActive(false);
		}
	};

	const handleDrop = (e) => {
		e.preventDefault();
		e.stopPropagation();
		setDragActive(false);
		if (e.dataTransfer.files && e.dataTransfer.files[0]) {
			const file = e.dataTransfer.files[0];
			const ext = file.name.toLowerCase().split('.').pop();
			if (['pdf', 'docx', 'txt'].includes(ext)) {
				setResumeFile(file);
			}
		}
	};

	const handleFileChange = (e) => {
		if (e.target.files && e.target.files[0]) {
			setResumeFile(e.target.files[0]);
		}
	};

	const formatFileSize = (bytes) => {
		if (bytes < 1024) return bytes + " B";
		if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
		return (bytes / (1024 * 1024)).toFixed(1) + " MB";
	};

	return (
		<div className='form-container resume-upload-container'>
			<div className='form-header'>
				<h2>Upload Your Resume</h2>
				<p>We'll analyze your resume to extract skills and recommend the best career paths</p>
			</div>

			<div className='resume-upload-content'>
				<div
					className={`drop-zone ${dragActive ? "drag-active" : ""} ${resumeFile ? "has-file" : ""}`}
					onDragEnter={handleDrag}
					onDragOver={handleDrag}
					onDragLeave={handleDrag}
					onDrop={handleDrop}
					onClick={() => fileInputRef.current?.click()}
					id='resume-drop-zone'>
					<input
						ref={fileInputRef}
						type='file'
						accept='.pdf,.docx,.txt'
						onChange={handleFileChange}
						style={{ display: "none" }}
						id='resume-file-input'
					/>

					{!resumeFile ? (
						<>
							<div className='drop-zone-icon'>
								<Upload size={40} />
							</div>
							<p className='drop-zone-title'>
								Drag & drop your resume here
							</p>
							<p className='drop-zone-subtitle'>
								or click to browse files
							</p>
							<div className='drop-zone-formats'>
								<span className='format-badge'>PDF</span>
								<span className='format-badge'>DOCX</span>
								<span className='format-badge'>TXT</span>
							</div>
						</>
					) : (
						<div className='file-preview'>
							<div className='file-preview-icon'>
								<FileText size={36} />
								<CheckCircle size={18} className='file-check' />
							</div>
							<div className='file-preview-info'>
								<p className='file-name'>{resumeFile.name}</p>
								<p className='file-size'>{formatFileSize(resumeFile.size)}</p>
							</div>
							<button
								className='file-remove'
								onClick={(e) => {
									e.stopPropagation();
									setResumeFile(null);
								}}>
								<X size={18} />
							</button>
						</div>
					)}
				</div>

				{errorMessage && (
					<div className='form-error resume-error'>
						<AlertCircle size={18} />
						{errorMessage}
					</div>
				)}

				<div className='resume-actions'>
					<button
						className='submit-button'
						onClick={onUpload}
						disabled={!resumeFile || isUploading}
						id='analyze-resume-btn'>
						{isUploading ? (
							<>
								<span className='spinner'></span> Analyzing Resume...
							</>
						) : (
							<>
								<Brain size={20} /> Analyze My Resume <ChevronRight size={20} />
							</>
						)}
					</button>
					<button
						className='back-link'
						onClick={onBack}>
						← Back to Home
					</button>
				</div>
			</div>
		</div>
	);
};

/* ─── RESULTS PAGE ─── */
const ResultsPage = ({ formResults, resumeResults, resumeExtractedData, activeTab, setActiveTab, results, onRestart, onViewRoadmap, onAnalyzeOtherWay, userSkills }) => {
	const hasBoth = formResults && resumeResults;
	const hasOnlyResume = resumeResults && !formResults;
	const hasOnlyForm = formResults && !resumeResults;


	const CAREER_SKILLS = {
		"Data Scientist": ["Python", "Machine Learning", "Data Analysis", "Statistics", "SQL", "TensorFlow"],
		"Software Engineer": ["Java", "JavaScript", "React", "Data Structures", "System Design", "Git"],
		"Cybersecurity Analyst": ["Python", "Networking", "Linux", "SIEM", "Risk Assessment", "Ethical Hacking"],
		"UI/UX Designer": ["UI/UX Design", "Figma", "JavaScript", "User Research", "Prototyping", "CSS"],
		"Cloud Engineer": ["Cloud Computing", "Python", "Docker", "Kubernetes", "AWS", "Terraform"],
		"Web Developer": ["HTML", "CSS", "JavaScript", "React", "Node.js", "MongoDB"],
		"ML Engineer": ["Python", "TensorFlow", "Deep Learning", "Docker", "MLOps", "Data Analysis"],
		"Data Analyst": ["Python", "SQL", "Excel", "Tableau", "Statistics", "Power BI"],
	};
	const requiredSkills = CAREER_SKILLS[results.primary.path] || [];
	const mySkills = activeTab === "resume" && resumeExtractedData?.skills_found ? resumeExtractedData.skills_found : (userSkills || []);

	return (
		<div className='results-container'>
			{hasBoth && (
				<div className='results-tab-bar'>
					<button className={`result-tab ${activeTab === "resume" ? "active" : ""}`} onClick={() => setActiveTab("resume")}><FileText size={18} /> Resume Analysis</button>
					<button className={`result-tab ${activeTab === "form" ? "active" : ""}`} onClick={() => setActiveTab("form")}><ClipboardList size={18} /> Form Analysis</button>
				</div>
			)}
			<div className='results-header'>
				<div className='success-badge'><Sparkles size={24} /></div>
				<h2>Your Personalized Career Path</h2>
				<div className='source-badge-row'>
					<span className={`source-badge ${activeTab === "resume" ? "source-resume" : "source-form"}`}>
						{activeTab === "resume" ? <><FileText size={14} /> Analyzed from Resume</> : <><ClipboardList size={14} /> Analyzed from Form</>}
					</span>
				</div>
			</div>

			{activeTab === "resume" && resumeExtractedData && (
				<div className='extracted-info'>
					<h4><CheckCircle size={20} /> Skills Detected from Resume</h4>
					<div className='extracted-skills'>
						{resumeExtractedData.skills_found?.map((s, i) => <span key={i} className='extracted-skill-tag'>{s}</span>)}
					</div>
					{resumeExtractedData.cgpa_detected && <p className='extracted-meta'><Award size={16} /> CGPA Detected: <strong>{resumeExtractedData.cgpa_detected}</strong></p>}
				</div>
			)}

			<div className='primary-result'>
				<div className='result-badge'>Best Match</div>
				<h3>{results.primary.path}</h3>
				<div className='match-bar'><div className='match-fill' style={{ width: `${results.primary.match}%` }}></div></div>
				<p className='match-percentage'>{results.primary.match}% Match</p>
			</div>

			{requiredSkills.length > 0 && (
				<div className='recommendations-section'>
					<h4><BarChart3 size={24} /> Skills Gap Analysis</h4>
					<p className='gap-subtitle'>Your skills vs. what's needed for {results.primary.path}</p>
					<div className='skills-gap-chart'>
						{requiredSkills.map((skill, idx) => {
							const has = mySkills.some(s => s.toLowerCase() === skill.toLowerCase());
							return (
								<div key={idx} className='gap-bar-row'>
									<span className='gap-skill-name'>{skill}</span>
									<div className='gap-bar-track'>
										<div className={`gap-bar-fill ${has ? "has" : "missing"}`} style={{ width: has ? "100%" : "20%", animationDelay: `${idx * 0.1}s` }}></div>
									</div>
									<span className={`gap-status ${has ? "has" : "missing"}`}>{has ? "✓" : "✗"}</span>
								</div>
							);
						})}
					</div>
				</div>
			)}

			<div className='alternatives-section'>
				<h4>Alternative Career Paths</h4>
				<div className='alternatives-grid'>
					{results.alternatives.map((alt, idx) => (
						<div key={idx} className='alternative-card'><h5>{alt.path}</h5>
							<div className='alt-match-bar'><div className='alt-match-fill' style={{ width: `${alt.match}%` }}></div></div>
							<span>{alt.match}% Match</span>
						</div>
					))}
				</div>
			</div>

			{results.suggestedInterests?.length > 0 && (
				<div className='recommendations-section'>
					<h4><Target size={24} /> Suggested Interest Areas</h4>
					<div className='companies-grid'>{results.suggestedInterests.map((i, idx) => <div key={idx} className='company-badge'>{i}</div>)}</div>
				</div>
			)}

			<div className='recommendations-section'>
				<h4><BookOpen size={24} /> Recommended Courses</h4>
				<div className='courses-list'>
					{results.courses.map((c, idx) => (
						<div key={idx} className='course-card'><div className='course-number'>{idx + 1}</div>
							<div className='course-info'><h5>{c.title}</h5><p>{c.platform} • {c.instructor}</p></div>
						</div>
					))}
				</div>
			</div>

			<div className='recommendations-section'>
				<h4><Briefcase size={24} /> Top Companies Hiring</h4>
				<div className='companies-grid'>{results.companies.map((c, idx) => <div key={idx} className='company-badge'>{c}</div>)}</div>
			</div>

			<div className='roadmap-section'>
				<h4><TrendingUp size={24} /> Your Learning Roadmap</h4>
				<div className='roadmap-steps'>
					{results.roadmap.map((step, idx) => (
						<div key={idx} className='roadmap-item'><div className='step-number'>{idx + 1}</div><p>{step}</p></div>
					))}
				</div>
			</div>

			<div className='results-actions'>
				<button className='view-roadmap-button' onClick={onViewRoadmap}><Map size={22} /> View Detailed Career Roadmap</button>

				{(hasOnlyResume || hasOnlyForm) && (
					<button className='analyze-other-button' onClick={onAnalyzeOtherWay}>
						{hasOnlyResume ? <><ClipboardList size={20} /> Also Analyze via Form</> : <><Upload size={20} /> Also Analyze via Resume</>}
					</button>
				)}
				<button className='restart-button' onClick={onRestart}>Start New Analysis</button>
			</div>
		</div>
	);
};

/* ─── ANIMATED STAT COUNTER ─── */
const StatCounter = ({ icon, end, suffix = "", label }) => {
	const [count, setCount] = useState(0);
	const ref = useRef(null);
	const counted = useRef(false);
	useEffect(() => {
		const el = ref.current;
		const observer = new IntersectionObserver(([entry]) => {
			if (entry.isIntersecting && !counted.current) {
				counted.current = true;
				const dur = 1800, start = performance.now();
				const tick = (now) => {
					const p = Math.min((now - start) / dur, 1);
					setCount(Math.floor((1 - Math.pow(1 - p, 3)) * end));
					if (p < 1) requestAnimationFrame(tick);
				};
				requestAnimationFrame(tick);
			}
		}, { threshold: 0.3 });
		if (el) observer.observe(el);
		return () => observer.disconnect();
	}, [end]);
	return (
		<div className='stat-card' ref={ref}>
			<div className='stat-icon'>{icon}</div>
			<div className='stat-number'>{count}{suffix}</div>
			<div className='stat-label'>{label}</div>
		</div>
	);
};

/* ─── AI CHATBOT (Gemini-Powered) ─── */

const ChatBot = ({ isOpen, onToggle }) => {
	const [msgs, setMsgs] = useState([{ from: "bot", text: "👋 Hi! I'm your AI Career Counselor powered by Gemini. Ask me about careers, skills, salaries, interviews, or resume tips!" }]);
	const [input, setInput] = useState("");
	const [isTyping, setIsTyping] = useState(false);
	const endRef = useRef(null);
	useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [msgs, isTyping]);

	const send = async () => {
		const q = input.trim();
		if (!q || isTyping) return;
		const userMsg = { from: "user", text: q };
		setMsgs(p => [...p, userMsg]);
		setInput("");
		setIsTyping(true);
		try {
			const res = await fetch(`${API_BASE}/chat`, {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					message: q,
					history: [...msgs, userMsg].slice(-10),
				}),
			});
			const data = await res.json();
			if (res.ok && data.reply) {
				setMsgs(p => [...p, { from: "bot", text: data.reply }]);
			} else {
				setMsgs(p => [...p, { from: "bot", text: "😔 Sorry, I couldn't process that. Try asking about careers, skills, or salaries!" }]);
			}
		} catch {
			setMsgs(p => [...p, { from: "bot", text: "⚠️ Unable to connect to chat service. Please ensure the backend server is running." }]);
		}
		setIsTyping(false);
	};

	return (
		<>
			<button className='chat-fab' onClick={onToggle} title="AI Career Chat">
				{isOpen ? <X size={24} /> : <MessageCircle size={24} />}
			</button>
			{isOpen && (
				<div className='chat-panel'>
					<div className='chat-header'><Brain size={20} /> <span>AI Career Assistant</span><span className='chat-badge'>Gemini</span></div>
					<div className='chat-messages'>
						{msgs.map((m, i) => <div key={i} className={`chat-msg ${m.from}`}>{m.text}</div>)}
						{isTyping && <div className='chat-msg bot typing-indicator'><span></span><span></span><span></span></div>}
						<div ref={endRef} />
					</div>
					<div className='chat-input-row'>
						<input className='chat-input' value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => e.key === "Enter" && !isTyping && send()} placeholder='Ask about careers...' disabled={isTyping} />
						<button className='chat-send' onClick={send} disabled={isTyping}><Send size={18} /></button>
					</div>
				</div>
			)}
		</>
	);
};