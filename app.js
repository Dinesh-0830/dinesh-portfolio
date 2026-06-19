/* ==========================================================================
   DINESH REDDY PORTFOLIO - MAIN JAVASCRIPT
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
    // Redefine localStorage locally to prevent crashes in sandboxed browser testing environments
    const localStorage = {
        getItem(key) {
            try {
                return window.localStorage.getItem(key);
            } catch (e) {
                return this[key] || null;
            }
        },
        setItem(key, value) {
            try {
                window.localStorage.setItem(key, value);
            } catch (e) {
                this[key] = value;
            }
        }
    };

    // Initialize Lucide Icons
    if (window.lucide) {
        lucide.createIcons();
    }

    // Start tracking load performance
    const pageLoadStartTime = performance.now();

    // 1. LOADING SCREEN
    const loadingScreen = document.getElementById('loading-screen');
    window.addEventListener('load', () => {
        setTimeout(() => {
            loadingScreen.style.opacity = '0';
            loadingScreen.style.visibility = 'hidden';
            
            // Record load time for analytics
            const loadTime = ((performance.now() - pageLoadStartTime) / 1000).toFixed(2);
            document.getElementById('load-time-val').textContent = `${loadTime}s`;
        }, 500);
    });

    // 2. STICKY NAVBAR & SCROLL PROGRESS
    const navbar = document.getElementById('navbar');
    const backToTop = document.getElementById('back-to-top');
    const scrollProgressBar = document.getElementById('scroll-progress-bar');
    
    window.addEventListener('scroll', () => {
        const scrollTop = window.scrollY;
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const scrollPercent = (scrollTop / docHeight) * 100;
        
        // Progress bar
        document.documentElement.style.setProperty('--scroll-progress', `${scrollPercent}%`);

        // Sticky nav class
        if (scrollTop > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }

        // Back to top button visibility
        if (scrollTop > 500) {
            backToTop.classList.add('show');
        } else {
            backToTop.classList.remove('show');
        }

        // Active Link on Scroll
        highlightNavLink();
    });

    // Mobile Menu Toggle
    const menuToggle = document.getElementById('menu-toggle');
    const navLinks = document.getElementById('nav-links');

    menuToggle.addEventListener('click', () => {
        menuToggle.classList.toggle('active');
        navLinks.classList.toggle('active');
    });

    // Close menu when link is clicked
    document.querySelectorAll('.nav-links a').forEach(link => {
        link.addEventListener('click', () => {
            menuToggle.classList.remove('active');
            navLinks.classList.remove('active');
        });
    });

    // Highlight Navigation link on scrolling
    const sections = document.querySelectorAll('section');
    const navItems = document.querySelectorAll('.nav-links a');

    function highlightNavLink() {
        let current = '';
        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.clientHeight;
            if (window.scrollY >= (sectionTop - 150)) {
                current = section.getAttribute('id');
            }
        });

        navItems.forEach(item => {
            item.classList.remove('active');
            if (item.getAttribute('href').slice(1) === current) {
                item.classList.add('active');
            }
        });
    }

    // 3. THEME TOGGLE (DARK/LIGHT)
    const themeToggleBtn = document.getElementById('theme-toggle');
    
    // Check initial preference
    const savedTheme = localStorage.getItem('theme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const isLightTheme = savedTheme === 'light' || (!savedTheme && !prefersDark);
    
    if (isLightTheme) {
        document.body.classList.add('light-theme');
    } else {
        document.body.classList.remove('light-theme');
    }
    
    function updateThemeIcon(isLight) {
        themeToggleBtn.innerHTML = isLight 
            ? '<i data-lucide="moon"></i>' 
            : '<i data-lucide="sun"></i>';
        if (window.lucide) {
            lucide.createIcons();
        }
    }
    
    updateThemeIcon(isLightTheme);
    
    themeToggleBtn.addEventListener('click', () => {
        document.body.classList.toggle('light-theme');
        const isLight = document.body.classList.contains('light-theme');
        localStorage.setItem('theme', isLight ? 'light' : 'dark');
        updateThemeIcon(isLight);
    });

    // 4. PARTICLE BACKGROUND CANVAS
    const canvas = document.getElementById('particles-canvas');
    const ctx = canvas.getContext('2d');
    
    let particlesArray = [];
    let particleCount = window.innerWidth < 768 ? 40 : 80;

    class Particle {
        constructor() {
            this.x = Math.random() * canvas.width;
            this.y = Math.random() * canvas.height;
            this.size = Math.random() * 2 + 1;
            this.speedX = Math.random() * 0.4 - 0.2;
            this.speedY = Math.random() * 0.4 - 0.2;
            this.color = getComputedStyle(document.documentElement).getPropertyValue('--accent-color').trim();
        }

        update() {
            this.x += this.speedX;
            this.y += this.speedY;

            // Boundary checks
            if (this.x > canvas.width || this.x < 0) this.speedX = -this.speedX;
            if (this.y > canvas.height || this.y < 0) this.speedY = -this.speedY;
        }

        draw() {
            ctx.fillStyle = this.color;
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    function initParticles() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
        particlesArray = [];
        for (let i = 0; i < particleCount; i++) {
            particlesArray.push(new Particle());
        }
    }

    function animateParticles() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        // Dynamic color updates if theme switches
        const currentAccent = getComputedStyle(document.documentElement).getPropertyValue('--accent-color').trim();
        
        for (let i = 0; i < particlesArray.length; i++) {
            particlesArray[i].color = currentAccent;
            particlesArray[i].update();
            particlesArray[i].draw();
        }
        
        connectParticles();
        requestAnimationFrame(animateParticles);
    }

    function connectParticles() {
        let maxDistance = 120;
        const currentAccentRGB = getComputedStyle(document.documentElement).getPropertyValue('--accent-color-rgb').trim() || '59, 130, 246';
        
        for (let a = 0; a < particlesArray.length; a++) {
            for (let b = a; b < particlesArray.length; b++) {
                let dx = particlesArray[a].x - particlesArray[b].x;
                let dy = particlesArray[a].y - particlesArray[b].y;
                let distance = Math.sqrt(dx * dx + dy * dy);

                if (distance < maxDistance) {
                    let opacity = 1 - (distance / maxDistance);
                    ctx.strokeStyle = `rgba(${currentAccentRGB}, ${opacity * 0.15})`;
                    ctx.lineWidth = 0.8;
                    ctx.beginPath();
                    ctx.moveTo(particlesArray[a].x, particlesArray[a].y);
                    ctx.lineTo(particlesArray[b].x, particlesArray[b].y);
                    ctx.stroke();
                }
            }
        }
    }

    initParticles();
    animateParticles();

    window.addEventListener('resize', () => {
        particleCount = window.innerWidth < 768 ? 40 : 80;
        initParticles();
    });

    // 5. HERO TYPEWRITER ANIMATION
    const typewriterElement = document.getElementById('typewriter-text');
    const phrases = [
        "Data Scientist",
        "Machine Learning Engineer",
        "AI Enthusiast",
        "Problem Solver",
        "Full Stack Developer"
    ];
    let phraseIndex = 0;
    let charIndex = 0;
    let isDeleting = false;
    let typingSpeed = 100;

    function typeEffect() {
        const currentPhrase = phrases[phraseIndex];
        
        if (isDeleting) {
            typewriterElement.textContent = currentPhrase.substring(0, charIndex - 1);
            charIndex--;
            typingSpeed = 50;
        } else {
            typewriterElement.textContent = currentPhrase.substring(0, charIndex + 1);
            charIndex++;
            typingSpeed = 120;
        }

        if (!isDeleting && charIndex === currentPhrase.length) {
            // Stay on full phrase for a bit
            typingSpeed = 2000;
            isDeleting = true;
        } else if (isDeleting && charIndex === 0) {
            isDeleting = false;
            phraseIndex = (phraseIndex + 1) % phrases.length;
            typingSpeed = 500;
        }

        setTimeout(typeEffect, typingSpeed);
    }
    
    // Start typing effect
    setTimeout(typeEffect, 1000);

    // 6. VISITOR ANALYTICS TRACKING
    // Track Page Views
    let pageViews = parseInt(localStorage.getItem('portfolio_views') || '0');
    pageViews++;
    localStorage.setItem('portfolio_views', pageViews.toString());
    document.getElementById('views-count-val').textContent = pageViews;

    // Track Session Duration
    let sessionSeconds = 0;
    setInterval(() => {
        sessionSeconds++;
        const mins = Math.floor(sessionSeconds / 60).toString().padStart(2, '0');
        const secs = (sessionSeconds % 60).toString().padStart(2, '0');
        document.getElementById('duration-val').textContent = `${mins}m ${secs}s`;
    }, 1000);

    // Geo-Location Simulation based on timezone
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
    let displayLocation = 'Global (Proxy)';
    
    const tzMap = {
        'Asia/Kolkata': 'Tirupati, IN',
        'Asia/Calcutta': 'Mumbai, IN',
        'America/New_York': 'New York, US',
        'America/Los_Angeles': 'California, US',
        'America/Chicago': 'Chicago, US',
        'Europe/London': 'London, UK',
        'Europe/Paris': 'Paris, FR',
        'Asia/Singapore': 'Singapore, SG',
        'Australia/Sydney': 'Sydney, AU',
        'Asia/Tokyo': 'Tokyo, JP'
    };

    if (tzMap[tz]) {
        displayLocation = tzMap[tz];
    } else {
        // Parse region if matching slash
        const parts = tz.split('/');
        if (parts.length > 1) {
            displayLocation = `${parts[1].replace('_', ' ')}, ${parts[0]}`;
        }
    }
    document.getElementById('geo-location-val').textContent = displayLocation;

    // Tracker counts
    let resumeDownloads = parseInt(localStorage.getItem('resume_downloads') || '0');
    let projectClicks = parseInt(localStorage.getItem('project_clicks') || '0');
    let formSubmissions = parseInt(localStorage.getItem('form_submissions') || '0');

    document.getElementById('downloads-val').textContent = resumeDownloads;
    document.getElementById('projects-clicked-val').textContent = projectClicks;
    document.getElementById('submissions-val').textContent = formSubmissions;

    // Update progress bars inside analytics dashboard based on actions
    function updateAnalyticsChart() {
        const totalInteractions = (resumeDownloads * 2) + projectClicks + (formSubmissions * 5) + 1; // weighting
        
        const resumeWidth = Math.min(100, Math.round(((resumeDownloads * 2) / totalInteractions) * 100) || 15);
        const projectsWidth = Math.min(100, Math.round((projectClicks / totalInteractions) * 100) || 20);
        const contactWidth = Math.min(100, Math.round(((formSubmissions * 5) / totalInteractions) * 100) || 10);

        document.getElementById('analytics-resume-bar').style.width = `${resumeWidth}%`;
        document.getElementById('analytics-projects-bar').style.width = `${projectsWidth}%`;
        document.getElementById('analytics-contact-bar').style.width = `${contactWidth}%`;

        document.getElementById('analytics-resume-percent').textContent = `${resumeDownloads} downloads`;
        document.getElementById('analytics-projects-percent').textContent = `${projectClicks} clicks`;
        document.getElementById('analytics-contact-percent').textContent = `${formSubmissions} sent`;
    }

    updateAnalyticsChart();

    // Bind Resume Tracking
    document.querySelectorAll('.resume-track').forEach(btn => {
        btn.addEventListener('click', (e) => {
            resumeDownloads++;
            localStorage.setItem('resume_downloads', resumeDownloads.toString());
            document.getElementById('downloads-val').textContent = resumeDownloads;
            updateAnalyticsChart();
            
            // Show toast tracking notification for fun
            showToast('Resume Download Triggered & Logged to Live Analytics Dashboard!');

            // If the element has a download attribute, handle download programmatically
            if (btn.hasAttribute('download')) {
                e.preventDefault();
                const url = btn.getAttribute('href');
                const filename = btn.getAttribute('download') || 'Dinesh_Reddy_Resume.png';
                
                fetch(url)
                    .then(response => response.blob())
                    .then(blob => {
                        const blobUrl = URL.createObjectURL(blob);
                        const link = document.createElement('a');
                        link.href = blobUrl;
                        link.download = filename;
                        document.body.appendChild(link);
                        link.click();
                        document.body.removeChild(link);
                        URL.revokeObjectURL(blobUrl);
                    })
                    .catch(() => {
                        // Fallback
                        window.open(url, '_blank');
                    });
            }
        });
    });

    // Bind Project Tracking
    document.querySelectorAll('.project-track').forEach(btn => {
        btn.addEventListener('click', () => {
            projectClicks++;
            localStorage.setItem('project_clicks', projectClicks.toString());
            document.getElementById('projects-clicked-val').textContent = projectClicks;
            updateAnalyticsChart();
        });
    });

    // 7. PROJECT FILTERING
    const filterButtons = document.querySelectorAll('.filter-btn');
    const projectCards = document.querySelectorAll('.project-card');

    filterButtons.forEach(button => {
        button.addEventListener('click', () => {
            // Remove active class
            filterButtons.forEach(btn => btn.classList.remove('active'));
            // Add active class to clicked
            button.classList.add('active');

            const filterValue = button.getAttribute('data-filter');

            projectCards.forEach(card => {
                const cardCategories = card.getAttribute('data-categories').split(' ');
                
                if (filterValue === 'all' || cardCategories.includes(filterValue)) {
                    card.classList.remove('hidden');
                    // Add subtle scaling animation
                    card.style.opacity = '0';
                    card.style.transform = 'scale(0.95)';
                    setTimeout(() => {
                        card.style.opacity = '1';
                        card.style.transform = 'scale(1)';
                        card.style.transition = 'all var(--transition-normal)';
                    }, 50);
                } else {
                    card.classList.add('hidden');
                }
            });
            
            // Track clicks in filter as project interaction
            projectClicks++;
            document.getElementById('projects-clicked-val').textContent = projectClicks;
            updateAnalyticsChart();
        });
    });

    // 8. INTERSECTION OBSERVERS FOR ANIMATIONS & FALLBACKS
    const skillsSection = document.getElementById('skills');
    const skillBars = document.querySelectorAll('.skill-progress-bar');
    
    let skillsTriggered = false;
    function triggerSkills() {
        if (skillsTriggered) return;
        skillsTriggered = true;
        skillBars.forEach(bar => {
            const percentage = bar.getAttribute('data-progress');
            if (percentage) {
                bar.style.width = percentage;
            }
        });
    }

    const achievementsSection = document.getElementById('achievements');
    const counterElements = document.querySelectorAll('.counter');
    
    let achievementsTriggered = false;
    function triggerAchievements() {
        if (achievementsTriggered) return;
        achievementsTriggered = true;
        counterElements.forEach(counter => {
            const target = parseInt(counter.getAttribute('data-target'));
            if (isNaN(target)) return;
            const duration = 2000; // 2 seconds
            const stepTime = Math.max(Math.floor(duration / target), 10);
            let current = 0;
            
            const suffix = (counter.id === 'tech-count') ? '+' : '';
            const timer = setInterval(() => {
                current += Math.ceil(target / (duration / stepTime));
                if (current >= target) {
                    counter.textContent = target + suffix;
                    clearInterval(timer);
                } else {
                    counter.textContent = current + suffix;
                }
            }, stepTime);
        });
    }

    const timelineContents = document.querySelectorAll('.timeline-content');
    let timelineTriggered = new Set();
    function triggerTimelineContent(content) {
        if (timelineTriggered.has(content)) return;
        timelineTriggered.add(content);
        content.style.opacity = '1';
        content.style.transform = 'translateY(0)';
    }

    // Initialize timeline initial state
    timelineContents.forEach(content => {
        content.style.opacity = '0';
        content.style.transform = 'translateY(20px)';
        content.style.transition = 'all var(--transition-normal) ease-out';
    });

    // Check if IntersectionObserver is supported
    if ('IntersectionObserver' in window) {
        // Skill progress bars loader
        const skillObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    triggerSkills();
                    skillObserver.unobserve(entry.target);
                }
            });
        }, { threshold: 0.05 });

        if (skillsSection) {
            skillObserver.observe(skillsSection);
        }

        // Achievements Counters Incrementor
        const countObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    triggerAchievements();
                    countObserver.unobserve(entry.target);
                }
            });
        }, { threshold: 0.05 });

        if (achievementsSection) {
            countObserver.observe(achievementsSection);
        }

        // Fade-in timeline contents
        const timelineObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    triggerTimelineContent(entry.target);
                    timelineObserver.unobserve(entry.target);
                }
            });
        }, { threshold: 0.05 });

        timelineContents.forEach(content => {
            timelineObserver.observe(content);
        });
    } else {
        // Fallback for environment without IntersectionObserver: trigger everything immediately
        triggerSkills();
        triggerAchievements();
        timelineContents.forEach(content => triggerTimelineContent(content));
    }

    // Global fail-safe timeout: trigger animations anyway after 3.5 seconds in case of viewport issues
    setTimeout(() => {
        triggerSkills();
        triggerAchievements();
        timelineContents.forEach(content => triggerTimelineContent(content));
    }, 3500);

    // 9. ASK DINESH AI CHATBOT ENGINE
    const chatBody = document.getElementById('ai-chat-body');
    const chatInput = document.getElementById('ai-chat-input');
    const chatSendBtn = document.getElementById('ai-send-btn');
    
    // Knowledge Base
    const aiKnowledge = {
        foodbridge: "Food Bridge is a food donation and surplus redistribution platform developed by Dinesh Reddy. The goal is to connect hotels, restaurants, and event organizers with local shelters and NGOs, ensuring that quality surplus food is distributed efficiently to communities in need instead of going to waste. The system integrates listings, geolocation matching, optimized routing, and donation metrics. Proximity metrics help volunteers transport the food before its expiration threshold.",
        skills: "Dinesh Reddy's Technical Competencies:<br>• <strong>Languages:</strong> Python (proficient, OOP), SQL (analytical querying, groupings, indexes), JavaScript (interactive DOM, logic), HTML5, CSS3.<br>• <strong>Data Science:</strong> Pandas (data manipulation), NumPy (numerical computing), Scikit-Learn (predictive modeling, validation loops), Matplotlib & Seaborn (visualization).<br>• <strong>Specializations:</strong> Machine Learning (Classification, Regression), Feature Engineering pipelines, Waveform Sensor Telemetry, Route Optimization.",
        projects: "Dinesh has built several notable data science and software projects, which you can explore in detail:<br>1. <strong>Food Bridge:</strong> A surplus food logistics and geofenced matching platform to prevent food waste.<br>2. <strong>House Price Prediction:</strong> An ML regression project predicting real estate valuations using Scikit-Learn.<br>3. <strong>Wellbore Geology Prediction:</strong> A classification model using telemetry waveforms to predict subsurface stratigraphic layers.<br>4. <strong>Titanic Machine Learning from Disaster:</strong> A Kaggle classification model predicting passenger survival rates.<br><br>Type the name of any project (e.g. <em>Explain Food Bridge</em>) to get more details!",
        kaggle: "Kaggle Profile: Explore Dinesh's notebooks, tabular modeling pipelines, and competition metrics directly on his Kaggle profile: <a href=\"https://www.kaggle.com/dineshreddy08\" target=\"_blank\" rel=\"noopener noreferrer\">https://www.kaggle.com/dineshreddy08</a>",
        about: "<strong>Dinesh Reddy</strong> is a passionate Data Scientist and AI & Machine Learning Engineer based in Tirupati, Andhra Pradesh, India. He specializes in designing machine learning architectures, building feature pipelines, and developing real-time software systems. He combines mathematical models with web engineering to solve real-world problems. His highlight projects include <em>Food Bridge</em>, a surplus food logistics system, and classification models for subsurface geological layers.",
        contact: "You can reach Dinesh directly through:<br>• <b>Email:</b> chillakurudineshreddy9@gmail.com<br>• <b>LinkedIn:</b> <a href=\"https://www.linkedin.com/in/dinesh-reddy-chillakuru-367954413\" target=\"_blank\" rel=\"noopener noreferrer\">linkedin.com/in/dinesh-reddy-chillakuru-367954413</a><br>• <b>GitHub:</b> <a href=\"https://github.com/Dinesh-0830\" target=\"_blank\" rel=\"noopener noreferrer\">github.com/Dinesh-0830</a>",
        location: "Dinesh is located in Tirupati, Andhra Pradesh, India.",
        certifications: "<strong>Dinesh Holds 4 Verified Certifications:</strong><br>1. <strong>ESE101: Embedded Systems Essentials with Arm: Getting Started</strong> (Arm Education, verified edX)<br>2. <strong>Python Course Internship</strong> (SkillDzire, practical structured developer internship)<br>3. <strong>AI0131EN: Introduction to Prompt Engineering</strong> (IBM, verified edX)<br>4. <strong>DavidsonX_D008: Excel for Beginners</strong> (Davidson College, verified edX)<br><br>All certificates can be viewed online via the links in the Certifications section of the portfolio!",
        resume: "You can view or download Dinesh Reddy's professional resume directly:<br>• <a href=\"https://i.postimg.cc/yN247cQk/resume.png\" target=\"_blank\" rel=\"noopener noreferrer\">View Resume (Opens in New Tab)</a><br>• <a href=\"https://i.postimg.cc/yN247cQk/resume.png\" download=\"Dinesh_Reddy_Resume.png\" target=\"_blank\" rel=\"noopener noreferrer\">Download Resume (Saves Image Directly)</a><br><br>His CV details his CSE-Data Science background, highlights the Food Bridge project, and enumerates his data science skill sets.",
        education: "Dinesh Reddy is studying at <strong>Sri Venkateswara College of Engineering and Technology</strong> (affiliated with JNTUA, Anantapur) pursuing a Bachelor of Technology (B.Tech) in Computer Science and Engineering (CSE) with a specialization in <strong>Data Science</strong>. His coursework integrates statistical analysis, database systems, machine learning pipelines, and software design standards.",
        houseprice: "<strong>House Price Prediction Project:</strong><br>This is a machine learning regression model designed to predict property valuations. Dinesh processed housing datasets using Scikit-Learn, applying scaling and imputation to raw features. He engineered advanced features (assessing area ratios, amenity scores, and neighborhood clusters) and optimized regression algorithms (such as Ridge, Random Forests, and Gradient Boosting) to achieve minimal root mean squared error (RMSE) on valuation splits.",
        wellbore: "<strong>Wellbore Geology Prediction:</strong><br>This project is a classification machine learning system that identifies subsurface stratigraphic layers during active drilling operations. Sensors capture high-frequency wave telemetry (vibration, penetration rate, torque, pressure). Dinesh applied waveform transformation (statistical aggregates, frequency extraction via Fourier Transforms) to compute features like Mechanical Specific Energy (MSE), mapping these signals to precise rock classifications to optimize exploration drilling processes.",
        titanic: "<strong>Titanic - Machine Learning from Disaster:</strong><br>A supervised binary classification model built to predict passenger survival on the Titanic. Dinesh utilized Scikit-Learn to construct classification pipelines. The project involved intensive feature engineering (extracting social titles from names, clustering ages into bins, mapping cabins, and parsing family size indicators) to feed models like Random Forests and SVMs, achieving an accuracy rating above 80% on test splits.",
        career: "Dinesh's professional objective is to leverage advanced machine learning architectures, signal processing algorithms, and data telemetry to engineer software platforms that optimize logistics, industrial pipelines, and business outcomes. He aims to join forward-looking tech teams or research groups where he can write production-ready code.",
        hire: "<strong>Why Hire Dinesh Reddy?</strong><br>• <strong>Full-Stack Data Science:</strong> He doesn't just train ML models in notebooks; he engineers end-to-end applications (like Food Bridge) featuring fully functional APIs and responsive interfaces.<br>• <strong>Proven Self-Starter:</strong> Demonstrated by his multiple professional credentials from Arm Education, IBM, and SkillDzire.<br>• <strong>Rigorous Validation Mindset:</strong> Focuses heavily on robust cross-validation and feature engineering, which translates to generalized real-world model performance.<br>• <strong>Strong Analytics Foundation:</strong> Pursuing CSE with a Data Science focus means he possesses the core mathematical and coding foundations required for advanced AI engineering.",
        portfolio: "Dinesh's portfolio is a premium recruiter-focused interactive platform. It features:<br>• A detailed timeline of his professional journey (from 2023 foundation to advanced AI in 2026).<br>• Dynamic analytics panels reflecting his Kaggle competitions and live GitHub statistics.<br>• Detailed blog articles explaining model optimization, wellbore telemetry, and routing logistics.<br>• A live Visitor Analytics Engine tracking recruiter interactions (resume downloads, project views, inquiries).<br>• This upgraded AI Assistant chatbot.",
        default: "Sorry, I don't have detailed information about that specific query. Please ask me about Dinesh Reddy, his education, skills, certifications, resume, or projects (such as 'Food Bridge', 'Wellbore Geology', or 'House Price Prediction')!"
    };

    function appendMessage(sender, text) {
        const bubble = document.createElement('div');
        bubble.classList.add('chat-bubble', sender);
        bubble.innerHTML = text;
        chatBody.appendChild(bubble);
        chatBody.scrollTop = chatBody.scrollHeight;
    }

    function showTypingIndicator() {
        const indicator = document.createElement('div');
        indicator.classList.add('chat-bubble', 'bot', 'typing-indicator');
        indicator.innerHTML = `<div style="display:flex; align-items:center; gap:8px;"><span>Thinking</span><div class="typing-dots"><span></span><span></span><span></span></div></div>`;
        chatBody.appendChild(indicator);
        chatBody.scrollTop = chatBody.scrollHeight;
        return indicator;
    }

    function getBotResponse(userMsg) {
        const msg = userMsg.trim().toLowerCase();
        
        if (msg === 'hello' || msg === 'hi' || msg === 'hey' || msg === 'greetings') {
            return "Hello! I'm Dinesh AI Assistant. How can I help you today?";
        }
        
        if (msg.includes('who are you') || msg.includes('identity') || msg.includes('bot') || msg.includes('assistant')) {
            return aiKnowledge.portfolio.replace("Dinesh's portfolio", "I am Dinesh's AI Assistant, powered by a local database of his portfolio and credentials. I can answer questions about his skills, projects, certifications, resume, and experience. Ask me about things like 'Food Bridge', 'Kaggle stats', or 'technical skills'!<br><br>As for his portfolio, it");
        }
        
        if (msg.includes('tell me about dinesh') || msg.includes('who is dinesh') || msg.includes('about dinesh') || msg === 'dinesh') {
            return aiKnowledge.about;
        }
        
        if (msg.includes('portfolio') || msg.includes('explain your portfolio')) {
            return aiKnowledge.portfolio;
        }
        
        if (msg.includes('education') || msg.includes('study') || msg.includes('college') || msg.includes('university') || msg.includes('degree') || msg.includes('academic') || msg.includes('btech') || msg.includes('b.tech')) {
            return aiKnowledge.education;
        }

        if (msg.includes('food bridge') || msg.includes('foodbridge')) {
            if (msg.includes('how does') || msg.includes('work')) {
                return "<strong>Food Bridge Logistics Workflow:</strong><br>1. Commercial food establishments list surplus food along with servings, collection windows, and shelf-life metrics.<br>2. The platform uses geolocation/geofencing to calculate proximity and match listings with nearby registered NGOs.<br>3. The system maps optimized transport routes so volunteers or collection drivers can complete the transport loop quickly, delivering the food safely before it decays.<br>4. Receptions are recorded, providing transparent donation tracking.";
            }
            if (msg.includes('technolog') || msg.includes('tech stack') || msg.includes('use')) {
                return "<strong>Food Bridge Tech Stack:</strong><br>• <strong>Frontend:</strong> Responsive interface built with semantic HTML5, CSS3 (custom glassmorphic theme), and Vanilla JavaScript.<br>• <strong>Backend:</strong> Node.js and Express APIs to manage listings, geolocation matching, and real-time updates.<br>• <strong>Data Storage:</strong> Database integration storing shelter coordinates, active listings, and volunteer loops.<br>• <strong>Algorithms:</strong> Proximity geofencing and routing calculations for route optimization.";
            }
            return aiKnowledge.foodbridge;
        }

        if (msg.includes('house price') || msg.includes('houseprice') || msg.includes('home price')) {
            return aiKnowledge.houseprice;
        }

        if (msg.includes('wellbore') || msg.includes('geology') || msg.includes('stratigraphy') || msg.includes('drilling') || msg.includes('telemetry')) {
            return aiKnowledge.wellbore;
        }

        if (msg.includes('titanic')) {
            return aiKnowledge.titanic;
        }
        
        if (msg.includes('what projects') || msg.includes('projects have you built') || msg.includes('show projects') || msg === 'projects' || msg.includes('project list')) {
            return aiKnowledge.projects;
        }
        
        if (msg.includes('github') || msg.includes('git')) {
            return aiKnowledge.contact.replace("You can reach Dinesh directly through:<br>", "").split("<br>")[2];
        }
        
        if (msg.includes('kaggle')) {
            return aiKnowledge.kaggle;
        }

        if (msg.includes('linkedin')) {
            return aiKnowledge.contact.replace("You can reach Dinesh directly through:<br>", "").split("<br>")[1];
        }

        if (msg.includes('skill') || msg.includes('technolog') || msg.includes('python') || msg.includes('sql') || msg.includes('javascript') || msg.includes('css') || msg.includes('html') || msg.includes('pandas') || msg.includes('numpy')) {
            return aiKnowledge.skills;
        }

        if (msg.includes('location') || msg.includes('live') || msg.includes('where') || msg.includes('tirupati')) {
            return aiKnowledge.location;
        }

        if (msg.includes('certificat') || msg.includes('credential') || msg.includes('internship') || msg.includes('course')) {
            return aiKnowledge.certifications;
        }

        if (msg.includes('career') || msg.includes('goal') || msg.includes('objective') || msg.includes('future') || msg.includes('aspiration')) {
            return aiKnowledge.career;
        }

        if (msg.includes('resume') || msg.includes('cv') || msg.includes('curriculum')) {
            return aiKnowledge.resume;
        }

        if (msg.includes('hire') || msg.includes('why should') || msg.includes('recruit') || msg.includes('employ') || msg.includes('fit') || msg.includes('suitable')) {
            return aiKnowledge.hire;
        }
        
        return aiKnowledge.default;
    }

    function handleChatSubmission(msgText) {
        const text = msgText.trim();
        if (!text) return;
        
        // User message
        appendMessage('user', text);
        chatInput.value = '';

        // Bot response with artificial delay
        const indicator = showTypingIndicator();
        
        setTimeout(() => {
            indicator.remove();
            const responseText = getBotResponse(text);
            appendMessage('bot', responseText);
        }, 600);
    }

    // Click suggested questions
    document.querySelectorAll('.suggested-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const question = btn.textContent;
            handleChatSubmission(question);
        });
    });

    chatSendBtn.addEventListener('click', () => {
        handleChatSubmission(chatInput.value);
    });

    chatInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            handleChatSubmission(chatInput.value);
        }
    });

    // 10. CONTACT FORM HANDLING WITH EMAILJS
    const contactForm = document.getElementById('contact-form');
    
    // Initialize EmailJS if SDK loaded
    if (window.emailjs) {
        emailjs.init('KZ10dnxuhi06tPlke');
    }
    
    contactForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const name = document.getElementById('form-name').value;
        const email = document.getElementById('form-email').value;
        const subject = document.getElementById('form-subject').value;
        const message = document.getElementById('form-message').value;

        if (!name || !email || !subject || !message) return;

        const submitBtn = contactForm.querySelector('button[type="submit"]');
        const originalBtnText = submitBtn.innerHTML;
        
        // Show loading state
        submitBtn.disabled = true;
        submitBtn.innerHTML = 'Sending... <i class="spinner-inline"></i>';

        const formData = {
            name: name,
            email: email,
            subject: subject,
            message: message
        };

        console.log('Service ID:', 'service_owxmrgd');
        console.log('Template ID:', 'template_hcv44et');
        console.log('Public Key:', 'KZ10dnxuhi06tPlke');
        console.log('Form Data:', formData);

        try {
            const result = await emailjs.send(
                'service_owxmrgd',
                'template_hcv44et',
                {
                    name: formData.name,
                    email: formData.email,
                    subject: formData.subject,
                    message: formData.message
                },
                'KZ10dnxuhi06tPlke'
            );

            console.log('SUCCESS:', result);
            showToast('Thank you for contacting Dinesh Reddy. Your message has been sent successfully.');
            
            // Sync with local Analytics Counters
            formSubmissions++;
            localStorage.setItem('form_submissions', formSubmissions.toString());
            document.getElementById('submissions-val').textContent = formSubmissions;
            updateAnalyticsChart();

            // Save contact query locally as backup log
            const queries = JSON.parse(localStorage.getItem('contact_queries') || '[]');
            queries.push({ name, email, subject, message, date: new Date().toISOString() });
            localStorage.setItem('contact_queries', JSON.stringify(queries));

            contactForm.reset();
        } catch (error) {
            console.error('EMAILJS ERROR:', error);
            const errorMsg = error?.text || error?.message || 'Failed to send message';
            showToast(errorMsg);
        } finally {
            submitBtn.disabled = false;
            submitBtn.innerHTML = originalBtnText;
        }
    });

    // Toast function
    const toast = document.getElementById('toast');
    function showToast(message) {
        toast.querySelector('.toast-text').textContent = message;
        toast.classList.add('show');
        
        setTimeout(() => {
            toast.classList.remove('show');
        }, 4000);
    }

    // Back to top click handler
    backToTop.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    // 11. BLOG ARTICLE MODAL LOGIC
    const blogArticles = [
        {
            id: 0,
            category: "Machine Learning",
            title: "Optimizing Model Selection in Tabular Competitions",
            readTime: "5 min read",
            bannerSvg: `<svg width="100%" height="100%" viewBox="0 0 800 240" xmlns="http://www.w3.org/2000/svg" style="background:#1e1b4b; width:100%; height:100%; border-radius:12px;"><circle cx="400" cy="120" r="60" fill="none" stroke="#60a5fa" stroke-width="2"/><circle cx="400" cy="120" r="100" fill="none" stroke="#60a5fa" stroke-width="1" stroke-dasharray="8 8"/><text x="400" y="125" font-family="'Fira Code', monospace" font-size="16" fill="#60a5fa" text-anchor="middle">Neural Net & Tree Models</text></svg>`,
            body: `
                <h3>Introduction to Tabular Competitions</h3>
                <p>Tabular machine learning competitions, such as those hosted on Kaggle, present unique challenges. Unlike unstructured image or text data where Deep Learning models dominate, tabular data relies heavily on decision trees, gradient boosting, and strict feature engineering pipelines to excel.</p>
                
                <h3>Machine Learning Model Selection</h3>
                <p>The core of tabular modeling is finding the right algorithm. We typically select from three major gradient boosting frameworks:</p>
                <ul>
                    <li><strong>XGBoost (Extreme Gradient Boosting):</strong> Highly robust, handles sparse features well, and relies on depth-wise tree growth.</li>
                    <li><strong>LightGBM (Light Gradient Boosting Machine):</strong> Known for leaf-wise growth, fast training speed, and excellent memory efficiency.</li>
                    <li><strong>CatBoost (Categorical Boosting):</strong> Developed by Yandex, this algorithm is specifically optimized to handle categorical features directly without pre-encoding.</li>
                </ul>
                <p>In addition, traditional models like <strong>Scikit-Learn's</strong> Random Forests and Extra Trees serve as great baseline models, providing diversity in ensemble modeling.</p>

                <h3>The Feature Engineering Pipeline</h3>
                <p>Model selection is only half the battle. High-performing pipelines require rigorous preprocessing and feature creation, including:</p>
                <ul>
                    <li><strong>Feature Interaction:</strong> Combining columns (multiplication, ratios) to reveal non-linear dependencies.</li>
                    <li><strong>Clustering & Dimensionality Reduction:</strong> Using PCA or K-Means labels as metadata features for trees.</li>
                    <li><strong>Target Encoding:</strong> Replacing categorical levels with target means using cross-validation loops to prevent leakage.</li>
                </ul>

                <h3>Workflow and Cross-Validation</h3>
                <p>Real-world Data Science workflows require a robust validation strategy. Using <strong>K-Fold Cross-Validation</strong> (typically 5 or 10 splits) ensures models generalize well and mitigates overfitting. Ultimately, predictions from XGBoost, LightGBM, and CatBoost are blended using rank averaging or meta-ensembling (stacking) to capture the strengths of each model, resulting in superior performance on Kaggle leaderboards.</p>
            `
        },
        {
            id: 1,
            category: "Data Science",
            title: "Architecting Food Bridge: Solving Surplus Distribution",
            readTime: "7 min read",
            bannerSvg: `<svg width="100%" height="100%" viewBox="0 0 800 240" xmlns="http://www.w3.org/2000/svg" style="background:#022c22; width:100%; height:100%; border-radius:12px;"><line x1="100" y1="120" x2="700" y2="120" stroke="#10b981" stroke-width="3"/><rect x="150" y="85" width="80" height="70" rx="8" fill="#0f766e" stroke="#10b981" stroke-width="2"/><rect x="570" y="85" width="80" height="70" rx="8" fill="#0f766e" stroke="#10b981" stroke-width="2"/><text x="400" y="105" font-family="'Fira Code', monospace" font-size="16" fill="#10b981" text-anchor="middle">Supply & Geofence Pipeline</text></svg>`,
            body: `
                <h3>Project Overview: What is Food Bridge?</h3>
                <p><strong>Food Bridge</strong> is a food donation and surplus redistribution platform designed and built by Dinesh Reddy. It tackles a critical global issue: large quantities of consumable food are wasted daily by commercial establishments (hotels, restaurants, event spaces) while local shelters and NGOs struggle to feed people in need.</p>

                <h3>The Core Problem Statement</h3>
                <p>Redistributing surplus food has logistics and timing challenges. Food is highly perishable, and transport resources are often limited. Establishing an automated matching pipeline that triggers alerts based on proximity, shelf-life, and capacity is the key to solving surplus distribution.</p>

                <h3>Key Features and Routing Infrastructure</h3>
                <ul>
                    <li><strong>Surplus Food Listing:</strong> Food providers list available food, serving sizes, collection times, and strict shelf-life indicators.</li>
                    <li><strong>Geofenced Matching:</strong> The platform calculates the distance between listings and local NGOs using geolocation algorithms.</li>
                    <li><strong>Route Optimization:</strong> Built-in routing concepts dynamically map out the most efficient transportation route, ensuring volunteers or delivery agents pick up and deliver the food safely and quickly before decay.</li>
                    <li><strong>Real-time Sockets:</strong> Direct integration with notification systems alerts NGOs instantly of nearby matches.</li>
                </ul>

                <h3>Technology Stack</h3>
                <p>Food Bridge is engineered with a modern, lightweight web development stack:</p>
                <ul>
                    <li><strong>Frontend:</strong> HTML5, CSS3 (Vanilla design), and responsive Javascript.</li>
                    <li><strong>Backend:</strong> Node.js and Express APIs managing real-time coordinates.</li>
                    <li><strong>Database Integration:</strong> Storage of listings, user credentials, and shelter coordinates.</li>
                    <li><strong>Analytics Engine:</strong> Proximity mapping calculations and delivery estimations.</li>
                </ul>

                <h3>Future Improvements</h3>
                <p>Planned updates include integrating predictive analytics models to forecast surplus levels at specific times (e.g., event seasons) to help NGOs preemptively allocate vehicles and volunteers, maximizing recovery efficiency.</p>
            `
        },
        {
            id: 2,
            category: "Artificial Intelligence",
            title: "Predicting Subsurface Stratigraphy with Drilling Telemetry",
            readTime: "6 min read",
            bannerSvg: `<svg width="100%" height="100%" viewBox="0 0 800 240" xmlns="http://www.w3.org/2000/svg" style="background:#422006; width:100%; height:100%; border-radius:12px;"><path d="M 50,120 Q 225,20 400,120 T 750,120" fill="none" stroke="#f59e0b" stroke-width="3"/><path d="M 50,120 Q 225,220 400,120 T 750,120" fill="none" stroke="#f59e0b" stroke-width="1.5" stroke-dasharray="6 6"/><text x="400" y="125" font-family="'Fira Code', monospace" font-size="16" fill="#f59e0b" text-anchor="middle">Formation Telemetry Analysis</text></svg>`,
            body: `
                <h3>The Challenge of Subsurface Geology</h3>
                <p>During exploration drilling, operations rely on identifying geological layers (stratigraphy) to adapt parameters, minimize risks, and locate resource deposits. Direct measurements are slow, but analyzing telemetry waveforms from sensors on the drill assembly offers a real-time predictive alternative.</p>

                <h3>Wellbore Geology Prediction</h3>
                <p>The goal of this machine learning classification model is to automatically identify formation strata as the drill bit advances. Sensors capture high-frequency telemetry data including vibration, pressure, rate of penetration (ROP), torque, and rotational speed.</p>

                <h3>Feature Engineering on Sensor Telemetry</h3>
                <p>Raw sensor outputs are noisy and require substantial preprocessing:</p>
                <ul>
                    <li><strong>Signal Aggregation:</strong> Transforming continuous telemetry waveforms using statistical aggregates (standard deviation, rolling averages, kurtosis).</li>
                    <li><strong>Frequency Domain Features:</strong> Applying Fourier Transforms (FFT) to extract frequencies from drill string vibration patterns.</li>
                    <li><strong>Mechanical Specific Energy (MSE):</strong> Calculating the energy required to drill a unit volume of rock, serving as a critical indicator of rock strength and lithology changes.</li>
                </ul>

                <h3>Model Development & Competition Workflow</h3>
                <p>The classification models are trained using supervised algorithms (XGBoost, Random Forests) to map sensor metrics to geological labels. The workflow is structured around Kaggle guidelines, employing stratified cross-validation to maintain correct class ratios and grid searches for hyperparameter tuning. The resulting system enables live geological predictions, significantly lowering costs and increasing drilling safety.</p>
            `
        }
    ];

    const blogModal = document.getElementById('blog-modal');
    const modalClose = document.getElementById('modal-close');
    const modalContent = document.getElementById('modal-content');
    const modalOverlay = blogModal.querySelector('.modal-overlay');

    function openBlogModal(articleId) {
        const article = blogArticles.find(a => a.id === articleId);
        if (!article) return;

        // Track click in analytics as project/article view
        projectClicks++;
        localStorage.setItem('project_clicks', projectClicks.toString());
        document.getElementById('projects-clicked-val').textContent = projectClicks;
        updateAnalyticsChart();

        // Populate modal content
        modalContent.innerHTML = `
            <div class="modal-article-header">
                <span class="modal-article-category">${article.category}</span>
                <h2 class="modal-article-title">${article.title}</h2>
                <div class="modal-article-meta">
                    <span><i data-lucide="clock" style="width:14px; height:14px; display:inline-block; vertical-align:middle; margin-right:4px;"></i> ${article.readTime}</span>
                    <span>Dinesh Reddy</span>
                </div>
            </div>
            <div class="modal-article-banner">
                ${article.bannerSvg}
            </div>
            <div class="modal-article-body">
                ${article.body}
            </div>
        `;

        // Render Lucide icons if available
        if (window.lucide) {
            lucide.createIcons();
        }

        // Show modal and disable body scroll
        blogModal.classList.add('active');
        document.body.classList.add('modal-open');
    }

    function closeBlogModal() {
        blogModal.classList.remove('active');
        document.body.classList.remove('modal-open');
    }

    // Attach listeners to "Read Article" buttons
    document.querySelectorAll('.blog-card .blog-read-more').forEach((btn, index) => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            openBlogModal(index);
        });
    });

    // Close on close button click
    modalClose.addEventListener('click', closeBlogModal);

    // Close on overlay click
    modalOverlay.addEventListener('click', closeBlogModal);

    // Close on ESC key press
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && blogModal.classList.contains('active')) {
            closeBlogModal();
        }
    });
});
