import {
  FaBrain,
  FaCode,
  FaRobot,
  FaPencilAlt,
  FaMobileAlt,
  FaCloud,
  FaLayerGroup,
  FaChalkboardTeacher,
} from "react-icons/fa";

const ServicesData = [
  {
    id: "ml",
    title: "Machine Learning",
    icon: FaBrain,
    specialty: "Predictive Models & Pipelines",
    description:
      "Architecting end-to-end machine learning pipelines, deep learning models, and computer vision systems with high benchmarked accuracy. From exploratory data analysis to model deployment.",
    deliverables: [
      "Custom Deep Learning & Neural Architectures",
      "Computer Vision & YOLO Object Detection",
      "Predictive Analytics & Recommendation Engines",
      "Model Quantization & Production Inference",
    ],
  },
  {
    id: "web",
    title: "Web Development",
    icon: FaCode,
    specialty: "Full-Stack & High-Speed APIs",
    description:
      "Building production-grade web applications and scalable REST/WebSocket microservices. Connecting modern React frontends with high-throughput FastAPI and PostgreSQL backends.",
    deliverables: [
      "Modern React / Next.js Responsive Frontends",
      "High-Performance FastAPI & Express Backends",
      "Database Architecture (PostgreSQL, MongoDB)",
      "Interactive Real-Time Dashboards & Analytics",
    ],
  },
  {
    id: "education",
    title: "Education & Guidance",
    icon: FaPencilAlt,
    specialty: "Technical Mentorship & Roadmaps",
    description:
      "Providing 1-on-1 technical mentoring, machine learning code reviews, and structured project guidance for students, researchers, and aspiring AI engineers.",
    deliverables: [
      "AI/ML Conceptual Guidance & Debugging",
      "Project Architecture & Code Reviews",
      "Career Roadmaps & Portfolio Strategy",
      "Hands-on Python, PyTorch & Web Development",
    ],
  },
  {
    id: "genai",
    title: "Generative AI & LLM Engineering",
    icon: FaRobot,
    specialty: "Autonomous Agents & RAG",
    description:
      "Developing intelligent autonomous agents, Retrieval-Augmented Generation (RAG) systems, and workflow automations powered by modern LLMs to eliminate repetitive manual operations.",
    deliverables: [
      "Custom LLM Agents & Task Automation",
      "RAG Pipelines with Vector Databases (FAISS/Pinecone)",
      "Headless Browser Automations (Playwright/Selenium)",
      "Intelligent Chatbots & Enterprise Assistants",
    ],
  },
  {
    id: "appdev",
    title: "Application Development",
    icon: FaMobileAlt,
    specialty: "Cross-Platform & Desktop Apps",
    description:
      "Designing and engineering responsive mobile and desktop utility applications with clean state management, local-first reliability, and seamless cloud synchronization.",
    deliverables: [
      "Cross-Platform Mobile & Desktop Interfaces",
      "Offline-Resilient Local Storage & Sync",
      "Push Alerts, Auth Flows & Telemetry",
      "Production Packaging & Release Tooling",
    ],
  },
  {
    id: "saas",
    title: "SaaS Product Engineering",
    icon: FaCloud,
    specialty: "Multi-Tenant Platforms & MVPs",
    description:
      "Taking software products from zero-to-one MVP to multi-tenant SaaS architecture with role-based access, metered AI APIs, usage analytics, and clean admin consoles.",
    deliverables: [
      "Multi-Tenant Workspaces & RBAC Security",
      "Usage Metering, Quotas & Billing Hooks",
      "Customer Dashboards & Onboarding Flows",
      "Rapid MVP Launch & Iteration Cycles",
    ],
  },
  {
    id: "fullstack",
    title: "Full-Stack Engineering",
    icon: FaLayerGroup,
    specialty: "Unified Systems & Cloud DevOps",
    description:
      "Owning the complete technical stack across reactive UI systems, typed backend APIs, relational/vector storage, containerization, and automated CI/CD cloud pipelines.",
    deliverables: [
      "End-to-End Frontend, API & Schema Design",
      "Docker Containers & Automated Deployments",
      "Performance Profiling & Caching Layers",
      "Automated Testing & Production Monitoring",
    ],
  },
  {
    id: "presentations",
    title: "Presentations & Pitch Decks",
    icon: FaChalkboardTeacher,
    specialty: "Technical Briefs & Interactive Demos",
    description:
      "Crafting clear technical presentations, architecture walkthroughs, research defense decks, and live interactive product demos that turn complex AI engineering into compelling stories.",
    deliverables: [
      "System Architecture & AI Pipeline Visuals",
      "Executive Startup Pitch & Demo Decks",
      "Research Paper & Capstone Defense Slides",
      "Live Browser-Based Interactive Demonstrations",
    ],
  },
];

export default ServicesData;
