import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  ArrowRight,
  Award,
  Braces,
  Check,
  ChevronRight,
  Code2,
  Download,
  ExternalLink,
  Mail,
  Menu,
  ShieldCheck,
  Terminal,
  X,
} from 'lucide-react'
import './index.css'

const links = {
  github: 'https://github.com/mohammeda8786',
  linkedin: 'https://www.linkedin.com/in/mohammed-a-609662328/',
  leetcode: 'https://leetcode.com/u/Mohammed8786/',
  email: 'mohammeda.ei23@bitsathy.ac.in',
}

const navItems = ['Home', 'About', 'Skills', 'Projects', 'Certifications', 'Contact']

const projects = [
  {
    number: '01',
    title: 'CareConnect Health Assistant',
    category: 'Conversational AI / Salesforce CRM',
    accent: 'blue',
    demo: 'https://neoagent.hellotars.com/chat/cI3DDCxw?region=us',
    images: [
      { src: '/images/projects/careconnect.png', label: 'CareConnect assistant', alt: 'CareConnect Health Assistant chat interface for AIIMS Delhi information' },
    ],
    stack: ['Tars', 'Salesforce CRM'],
    description:
      'A conversational health assistant that helps users explore information about AIIMS Delhi through a chat interface, with Salesforce CRM integration.',
    features: [
      'Conversational assistance about AIIMS Delhi',
      'Chat-based information discovery',
      'Salesforce CRM integration',
      'Tars-powered chat interface',
    ],
  },
  {
    number: '02',
    title: 'Adaptive RAG Pipeline',
    subtitle: 'for Banking Regulation Compliance',
    category: 'AI Engineering / Research Project',
    accent: 'cyan',
    demo: 'https://regulamind-frontend.onrender.com/',
    images: [
      { src: '/images/projects/regulamind.png', label: 'RegulaMind AI', alt: 'RegulaMind AI regulatory assistant with RBI source-grounded chat' },
    ],
    stack: ['Python', 'FastAPI', 'Qdrant', 'Groq API', 'Sentence Transformers', 'PyMuPDF'],
    description:
      'An adaptive Retrieval-Augmented Generation pipeline designed to analyze banking regulations and support policy compliance checking using regulatory documents.',
    features: [
      'RBI regulatory document ingestion',
      'PDF extraction and text chunking',
      'Semantic embedding generation',
      'Qdrant vector search',
      'Adaptive retrieval strategies',
      'Compliance verdict generation with supporting references',
      'Incremental regulatory document indexing',
    ],
  },
  {
    number: '03',
    title: 'Grocery Billing & Inventory',
    subtitle: 'Management System',
    category: 'Full Stack Development',
    accent: 'violet',
    demo: 'https://grocery-billing.vercel.app/',
    images: [
      { src: '/images/projects/grocery-billing.png', label: 'Billing workspace', alt: 'Grocery billing workspace with product search and bill summary' },
      { src: '/images/projects/grocery-stock.png', label: 'Stock management', alt: 'Product stock management screen' },
      { src: '/images/projects/grocery-crm.png', label: 'Customer management', alt: 'Customer relationship management screen' },
      { src: '/images/projects/grocery-accounts.png', label: 'Accounts', alt: 'Create account screen for team access' },
      { src: '/images/projects/grocery-login.png', label: 'Sign in', alt: 'Branded grocery billing sign-in screen' },
    ],
    stack: ['React + Vite', 'Node.js', 'Express.js', 'MongoDB', 'Tailwind CSS'],
    description:
      'A real-world grocery wholesale billing and inventory management application developed to digitize a family-run pulses and spices business.',
    features: [
      'Customer management',
      'Billing and invoice generation',
      'Inventory and stock management',
      'Product pricing management',
      'KG and PADI-based quantity calculations',
      'Customer phone number management',
      'Admin dashboard',
      'Thermal printer support',
      'Sales and billing records',
    ],
  },
]

const skillGroups = [
  { title: 'Programming', icon: Braces, items: ['Java', 'Python', 'JavaScript'] },
  { title: 'Frontend', icon: Code2, items: ['React', 'HTML', 'CSS', 'Tailwind CSS'] },
  { title: 'Backend', icon: Terminal, items: ['Node.js', 'Express.js', 'REST APIs'] },
  { title: 'Databases', icon: ShieldCheck, items: ['MongoDB', 'MySQL', 'Qdrant', 'ChromaDB'] },
  { title: 'AI / GenAI', icon: Braces, items: ['RAG', 'LLM Integration', 'Vector Search', 'Sentence Transformers', 'Ollama', 'Prompt Engineering'] },
  { title: 'Tools', icon: Terminal, items: ['Git', 'GitHub', 'VS Code', 'Postman', 'Docker'] },
]

function SectionHeading({ eyebrow, title, centered = false }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.5 }}
      className={centered ? 'section-heading centered' : 'section-heading'}
    >
      <span className="eyebrow"><span />{eyebrow}</span>
      <h2>{title}</h2>
    </motion.div>
  )
}

function ProjectModal({ project, onClose }) {
  const [selectedImage, setSelectedImage] = useState(project.images?.[0] ?? null)

  useEffect(() => {
    const closeOnEscape = (event) => event.key === 'Escape' && onClose()
    document.addEventListener('keydown', closeOnEscape)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', closeOnEscape)
      document.body.style.overflow = ''
    }
  }, [onClose])

  return (
    <motion.div className="modal-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
      <motion.article
        className="project-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        initial={{ opacity: 0, y: 30, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 20, scale: 0.98 }}
        onClick={(event) => event.stopPropagation()}
      >
        <button className="modal-close" onClick={onClose} aria-label="Close project details"><X size={20} /></button>
        {selectedImage ? (
          <div className={`modal-visual project-modal-gallery ${project.accent}`}>
            <div className="project-modal-image">
              <img src={selectedImage.src} alt={selectedImage.alt} />
            </div>
            <span className="gallery-caption">{selectedImage.label}</span>
            {project.images.length > 1 && (
              <div className="gallery-thumbs" role="group" aria-label="Project screenshots">
                {project.images.map((image) => (
                  <button
                    className={selectedImage.src === image.src ? 'gallery-thumb selected' : 'gallery-thumb'}
                    key={image.src}
                    type="button"
                    aria-label={`Show ${image.label} screenshot`}
                    aria-pressed={selectedImage.src === image.src}
                    onClick={() => setSelectedImage(image)}
                  >
                    <img src={image.src} alt="" />
                  </button>
                ))}
              </div>
            )}
            <span className="modal-index">{project.number}</span>
          </div>
        ) : (
          <div className={`modal-visual ${project.accent}`}>
            <div className="modal-orb" />
            <span className="modal-index">{project.number}</span>
          </div>
        )}
        <div className="modal-content">
          <span className="project-category">{project.category}</span>
          <h3 id="modal-title">{project.title}{project.subtitle && <><br /><span>{project.subtitle}</span></>}</h3>
          <p className="modal-description">{project.description}</p>
          <h4>Key features</h4>
          <ul className="feature-list">
            {project.features.map((feature) => <li key={feature}><Check size={15} />{feature}</li>)}
          </ul>
          <h4>Technology stack</h4>
          <div className="tech-list">
            {project.stack.map((item) => <span key={item}>{item}</span>)}
          </div>
          {project.demo && (
            <a className="modal-demo" href={project.demo} target="_blank" rel="noreferrer">
              Open live project <ExternalLink size={15} />
            </a>
          )}
        </div>
      </motion.article>
    </motion.div>
  )
}

function App() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [activeProject, setActiveProject] = useState(null)
  const [form, setForm] = useState({ name: '', email: '', message: '' })
  const [submitted, setSubmitted] = useState(false)

  useEffect(() => {
    document.title = 'Mohammed A | AI Engineer & Software Developer'
  }, [])

  const scrollTo = (item) => {
    document.getElementById(item.toLowerCase().replace('home', 'top'))?.scrollIntoView({ behavior: 'smooth' })
    setMenuOpen(false)
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    if (!form.name || !form.email || !form.message) return
    const subject = encodeURIComponent(`Portfolio inquiry from ${form.name}`)
    const body = encodeURIComponent(`${form.message}\n\nFrom: ${form.name}\nEmail: ${form.email}`)
    window.location.href = `mailto:${links.email}?subject=${subject}&body=${body}`
    setSubmitted(true)
  }

  return (
    <div className="site-shell" id="top">
      <nav className="navbar" aria-label="Main navigation">
        <button className="brand" onClick={() => scrollTo('Home')} aria-label="Go to home">
          <span>MA</span><i />
        </button>
        <div className="nav-links desktop-nav">
          {navItems.map((item) => (
            <button key={item} onClick={() => scrollTo(item)}>{item}</button>
          ))}
        </div>
        <a className="nav-cta" href={`mailto:${links.email}`}>Let&apos;s talk <ArrowRight size={15} /></a>
        <button className="menu-button" onClick={() => setMenuOpen(!menuOpen)} aria-expanded={menuOpen} aria-label="Toggle navigation">
          {menuOpen ? <X /> : <Menu />}
        </button>
        <AnimatePresence>
          {menuOpen && (
            <motion.div className="mobile-nav" initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
              {navItems.map((item) => <button key={item} onClick={() => scrollTo(item)}>{item}</button>)}
            </motion.div>
          )}
        </AnimatePresence>
      </nav>

      <main>
        <section className="hero-section">
          <div className="hero-grid">
            <motion.div className="hero-copy" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
              <div className="status-pill"><span /> Available for opportunities</div>
              <p className="hero-name">MOHAMMED A</p>
              <h1>Building Intelligent Software.<br /><em>Engineering Real-World Solutions.</em></h1>
              <p className="identity">AI Engineer <span>|</span> Software Developer <span>|</span> Generative AI Enthusiast</p>
              <p className="hero-intro">I&apos;m an Electronics and Instrumentation Engineering student passionate about building intelligent applications, solving real-world problems and exploring the intersection of software engineering and Generative AI.</p>
              <div className="hero-actions">
                <button className="primary-button" onClick={() => scrollTo('Projects')}>View My Projects <ArrowRight size={17} /></button>
                <a className="secondary-button" href="/Mohammed_A.pdf" download="Mohammed_A.pdf">Download Resume <Download size={17} /></a>
              </div>
              <div className="social-row">
                <a href={links.github} target="_blank" rel="noreferrer" aria-label="GitHub"><Code2 size={19} /></a>
                <a href={links.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn"><ExternalLink size={19} /></a>
                <a href={links.leetcode} target="_blank" rel="noreferrer" aria-label="LeetCode"><Braces size={19} /></a>
              </div>
            </motion.div>

            <motion.div className="hero-visual" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.8, delay: 0.15 }}>
              <div className="visual-grid" />
              <div className="orbit orbit-one" /><div className="orbit orbit-two" />
              <div className="holo-scene" aria-hidden="true">
                <div className="holo-sphere">
                  <i className="sphere-ring sphere-ring-one" />
                  <i className="sphere-ring sphere-ring-two" />
                  <i className="sphere-ring sphere-ring-three" />
                </div>
                <div className="holo-cube">
                  <i className="cube-face cube-front" />
                  <i className="cube-face cube-back" />
                  <i className="cube-face cube-left" />
                  <i className="cube-face cube-right" />
                  <i className="cube-face cube-top" />
                  <i className="cube-face cube-bottom" />
                </div>
                <span className="holo-spark spark-one" />
                <span className="holo-spark spark-two" />
              </div>
              <div className="code-window">
                <div className="window-bar"><i /><i /><i /><span>intelligence.py</span></div>
                <div className="code-body">
                  <p><b>01</b><span className="pink">class</span> <span className="cyan">Developer</span>:</p>
                  <p><b>02</b>&nbsp;&nbsp;<span className="pink">def</span> <span className="yellow">__init__</span>(<span className="cyan">self</span>):</p>
                  <p><b>03</b>&nbsp;&nbsp;&nbsp;&nbsp;self.name = <span className="green">&quot;Mohammed&quot;</span></p>
                  <p><b>04</b>&nbsp;&nbsp;&nbsp;&nbsp;self.focus = [</p>
                  <p><b>05</b>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<span className="green">&quot;AI Engineering&quot;</span>,</p>
                  <p><b>06</b>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<span className="green">&quot;Full-Stack&quot;</span></p>
                  <p><b>07</b>&nbsp;&nbsp;&nbsp;&nbsp;]</p>
                  <p><b>08</b>&nbsp;&nbsp;&nbsp;&nbsp;self.build = <span className="cyan">True</span></p>
                </div>
              </div>
              <div className="floating-chip chip-one"><Braces size={15} /> RAG Systems</div>
              <div className="floating-chip chip-two"><ShieldCheck size={15} /> Secure APIs</div>
              <div className="floating-chip chip-three"><Terminal size={15} /> Full Stack</div>
            </motion.div>
          </div>
        </section>

        <section className="about-section" id="about">
          <div className="container about-grid">
            <SectionHeading eyebrow="01 / ABOUT" title="Engineering meets intelligence." />
            <motion.div className="about-content" initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
              <p className="about-lead">I’m a developer who combines <strong>engineering fundamentals</strong> with modern software and AI development.</p>
              <p>I’m a final-year Electronics and Instrumentation Engineering student interested in Software Engineering, AI Engineering and Generative AI. I enjoy building hands-on full-stack applications and practical systems that solve meaningful problems.</p>
              <p>My work includes experience with RAG architectures, vector databases and API development—turning emerging AI concepts into useful, maintainable applications.</p>
              <div className="about-facts">
                <div><span>04+</span><p>Core engineering domains</p></div>
                <div><span>03</span><p>Flagship projects</p></div>
                <div><span>AI</span><p>Practical RAG focus</p></div>
              </div>
            </motion.div>
          </div>
        </section>

        <section className="skills-section" id="skills">
          <div className="container">
            <SectionHeading eyebrow="02 / EXPERTISE" title="A practical, modern tech stack." centered />
            <div className="skills-grid">
              {skillGroups.map((group, index) => (
                <motion.article className="skill-card" key={group.title} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: index * 0.05 }}>
                  <div className="skill-card-header"><group.icon size={20} /><h3>{group.title}</h3></div>
                  <div className="skill-tags">{group.items.map((item) => <span key={item}>{item}</span>)}</div>
                </motion.article>
              ))}
            </div>
          </div>
        </section>

        <section className="projects-section" id="projects">
          <div className="container">
            <SectionHeading eyebrow="03 / SELECTED WORK" title="Built to solve real problems." />
            <div className="projects-list">
              {projects.map((project, index) => (
                <motion.article className={`project-card ${project.accent}`} key={project.number} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.2 }} transition={{ delay: index * 0.08 }}>
                  <div className={project.images?.length ? 'project-preview has-screenshot' : 'project-preview'}>
                    <div className="preview-grid" />
                    <span className="preview-number">{project.number}</span>
                    {project.images?.length ? (
                      <img className="project-preview-image" src={project.images[0].src} alt={project.images[0].alt} loading="lazy" />
                    ) : (
                      <div className="preview-interface">
                        <div className="preview-top"><i /><i /><i /></div>
                        <div className="preview-content">
                          <div className="preview-sidebar">{[1,2,3,4].map((n) => <i key={n} />)}</div>
                          <div className="preview-main">
                            <span /><span /><span /><span />
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                  <div className="project-info">
                    <span className="project-category">{project.category}</span>
                    <h3>{project.title}{project.subtitle && <><br /><span>{project.subtitle}</span></>}</h3>
                    <p>{project.description}</p>
                    <div className="project-stack">{project.stack.slice(0, 4).map((item) => <span key={item}>{item}</span>)}</div>
                    <button className="project-button" onClick={() => setActiveProject(project)}>View project <ChevronRight size={16} /></button>
                  </div>
                </motion.article>
              ))}
            </div>
          </div>
        </section>

        <section className="certifications-section" id="certifications">
          <div className="container certifications-grid">
            <SectionHeading eyebrow="04 / CREDENTIALS" title="Industry-certified foundations." />
            <div className="cert-list">
              {[
                ['CSA', 'ServiceNow Certified', 'System Administrator'],
                ['CAD', 'ServiceNow Certified', 'Application Developer'],
              ].map(([code, label, title]) => (
                <motion.article className="cert-card" key={code} initial={{ opacity: 0, x: 20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}>
                  <div className="cert-badge"><Award size={26} /><span>{code}</span></div>
                  <div><p>{label}</p><h3>{title}</h3></div>
                  <Check className="cert-check" size={18} />
                </motion.article>
              ))}
            </div>
          </div>
        </section>

        <section className="profiles-section">
          <div className="container profile-strip">
            <div><span className="eyebrow">05 / CODING PROFILES</span><h2>Find my work online.</h2></div>
            <div className="profile-links">
              <a href={links.github} target="_blank" rel="noreferrer"><Code2 /><span><small>GitHub</small>mohammeda8786</span><ExternalLink /></a>
              <a href={links.linkedin} target="_blank" rel="noreferrer"><ExternalLink /><span><small>LinkedIn</small>Mohammed A</span><ExternalLink /></a>
              <a href={links.leetcode} target="_blank" rel="noreferrer"><Braces /><span><small>LeetCode</small>Mohammed8786</span><ExternalLink /></a>
            </div>
          </div>
        </section>

        <section className="contact-section" id="contact">
          <div className="container contact-grid">
            <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
              <SectionHeading eyebrow="06 / CONTACT" title="Let’s build something meaningful." />
              <p className="contact-copy">Have a project, opportunity or an interesting problem to solve? I’d be glad to hear from you.</p>
              <a className="email-link" href={`mailto:${links.email}`}><Mail size={18} />{links.email}<ArrowRight size={16} /></a>
            </motion.div>
            <motion.form className="contact-form" onSubmit={handleSubmit} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
              <label>Name<input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Your name" /></label>
              <label>Email<input required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="you@example.com" /></label>
              <label>Message<textarea required rows="4" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} placeholder="Tell me about your project..." /></label>
              <button className="primary-button" type="submit">{submitted ? 'Opening email...' : 'Send Message'} <ArrowRight size={17} /></button>
            </motion.form>
          </div>
        </section>
      </main>

      <footer>
        <div className="container footer-inner">
          <button className="brand footer-brand" onClick={() => scrollTo('Home')}><span>MA</span><i /></button>
          <p>© {new Date().getFullYear()} Mohammed A. Built with intent.</p>
          <button className="back-top" onClick={() => scrollTo('Home')}>Back to top <ArrowRight size={14} /></button>
        </div>
      </footer>

      <AnimatePresence>
        {activeProject && <ProjectModal project={activeProject} onClose={() => setActiveProject(null)} />}
      </AnimatePresence>
    </div>
  )
}

export default App
