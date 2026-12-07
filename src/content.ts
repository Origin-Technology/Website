// Origin products, services, team profiles and localized copy.
// Edit copy here; components only handle layout and interactions.
export type Language = "en" | "zh";
export type Localized<T> = Record<Language, T>;

export const links = {
  pass: "https://pass.origin.pw/",
  shield: "https://www.origin.pw/shield.html",
  solide: "https://solide.origin.pw/",
  beacon: "https://www.origin.pw/beacon.html",
  network: "https://www.origin.pw/network.html",
  status: "https://www.origin.pw/status.html",
  support: "mailto:support@origin.pw",
};

export type ProductIcon = "key" | "shield" | "boxes" | "radio" | "globe";
interface ProductCopy {
  category: string;
  tagline: string;
  description: string;
}
export interface Product {
  id: string;
  name: string;
  href: string;
  icon: ProductIcon;
  copy: Localized<ProductCopy>;
}

export const products: Product[] = [
  {
    id: "pass",
    name: "Origin Pass",
    href: links.pass,
    icon: "key",
    copy: {
      en: {
        category: "Authenticate",
        tagline: "Identity, connected.",
        description:
          "OAuth authentication, sign-in and token management. A unified identity for your applications, on any platform.",
      },
      zh: {
        category: "认证",
        tagline: "统一应用身份。",
        description:
          "提供 OAuth 认证、登录与令牌管理，帮助应用接入统一的身份体系。",
      },
    },
  },
  {
    id: "shield",
    name: "Shield",
    href: links.shield,
    icon: "shield",
    copy: {
      en: {
        category: "Protect",
        tagline: "Defense in depth.",
        description:
          "Layered security checks powered by Solide technology. Protect application integrity and guard against runtime tampering.",
      },
      zh: {
        category: "防护",
        tagline: "多层应用安全防护。",
        description:
          "基于 Solide 技术，结合完整性校验与运行时防篡改，为应用提供多层安全防护。",
      },
    },
  },
  {
    id: "solide",
    name: "Solide",
    href: links.solide,
    icon: "boxes",
    copy: {
      en: {
        category: "Protect",
        tagline: "Protect your bytecode.",
        description:
          "Lightweight to heavy-duty JVM obfuscation. Ship applications with bytecode that is harder to reverse engineer.",
      },
      zh: {
        category: "防护",
        tagline: "JVM 字节码混淆。",
        description:
          "提供多种强度的 JVM 字节码混淆，增加逆向分析难度，保护应用代码。",
      },
    },
  },
  {
    id: "beacon",
    name: "Beacon",
    href: links.beacon,
    icon: "radio",
    copy: {
      en: {
        category: "Telemetry",
        tagline: "Understand your users.",
        description:
          "Secure, stable, multi-dimensional data collection. Understand how people use your application without compromising trust.",
      },
      zh: {
        category: "数据采集",
        tagline: "了解用户如何使用你的应用。",
        description:
          "采集多维用户数据，帮助你了解用户行为与应用使用情况。",
      },
    },
  },
  {
    id: "network",
    name: "Origin Network",
    href: links.network,
    icon: "globe",
    copy: {
      en: {
        category: "Network",
        tagline: "One connected foundation.",
        description:
          "Cloud infrastructure and network partners working together to deliver Origin services around the world.",
      },
      zh: {
        category: "网络",
        tagline: "连接 Origin 各项服务。",
        description:
          "为 Origin 各项服务提供云基础设施和网络支持。",
      },
    },
  },
];

interface NetworkFeatureCopy {
  category: string;
  title: string;
  summary: string;
  action: string;
}
export interface NetworkFeature {
  id: string;
  href: string;
  copy: Localized<NetworkFeatureCopy>;
}

// One featured overview and two supporting cards for Origin Network.
export const networkFeatures: NetworkFeature[] = [
  {
    id: "overview",
    href: links.network,
    copy: {
      en: {
        category: "Origin Network",
        title: "The foundation behind Origin services.",
        summary:
          "Cloud infrastructure and network partners supporting authentication, application protection and data services.",
        action: "Discover Origin Network",
      },
      zh: {
        category: "Origin Network",
        title: "Origin 服务背后的基础设施。",
        summary:
          "为认证、应用防护和数据服务提供云基础设施与网络支持。",
        action: "了解 Origin Network",
      },
    },
  },
  {
    id: "infrastructure",
    href: links.network,
    copy: {
      en: {
        category: "Cloud infrastructure",
        title: "Infrastructure for your applications.",
        summary:
          "A shared cloud foundation for Origin services, supporting the applications you build with authentication, protection and data.",
        action: "Explore the infrastructure",
      },
      zh: {
        category: "云基础设施",
        title: "支撑应用与服务运行。",
        summary:
          "为 Origin 的认证、防护与数据处理服务提供云端运行环境。",
        action: "了解基础设施",
      },
    },
  },
  {
    id: "partners",
    href: links.support,
    copy: {
      en: {
        category: "Network partners",
        title: "Connected through network partners.",
        summary:
          "Working with network service partners to connect applications, users and data, and support service delivery around the world.",
        action: "Talk to our team",
      },
      zh: {
        category: "网络合作伙伴",
        title: "让服务更贴近用户。",
        summary:
          "与网络服务商协作，让 Origin 服务触达不同地区的用户。",
        action: "联系我们",
      },
    },
  },
];

export const team = [
  {
    name: "CuteMic",
    github: "MicIsHere",
    role: { en: "Leader", zh: "负责人" },
    initials: "CM",
    avatar: "/assets/team-MicIsHere.jpg",
    intro: {
      en: "Leads Origin's direction, product development and team collaboration.",
      zh: "负责 Origin 的整体规划、产品开发/维护与团队协作。",
    },
  },
  {
    name: "Xiguajerry",
    github: "moeyinlo",
    role: { en: "Core Developer", zh: "核心开发者" },
    initials: "XJ",
    avatar: "/assets/team-moeyinlo.png",
    intro: {
      en: "Designs and develops Origin's core services, continually improving their capabilities.",
      zh: "参与 Origin 核心服务的设计与开发，持续完善产品能力。",
    },
  },
  {
    name: "jiyun233",
    github: "jiyun233",
    role: { en: "Developer", zh: "开发者" },
    initials: "JY",
    avatar: "/assets/team-jiyun233.png",
    intro: {
      en: "Develops Origin products and features, turning ideas into usable services.",
      zh: "参与 Origin 产品开发与功能完善，将想法转化为服务。",
    },
  },
  {
    name: "Trdyun",
    github: "LingzhiGod",
    role: { en: "Technical Advisor", zh: "技术顾问" },
    initials: "LG",
    avatar: "https://github.com/LingzhiGod.png",
    intro: {
      en: "Reviews technical approaches and advises on product development and ongoing improvements.",
      zh: "参与技术方案评估，为产品开发与持续改进提供建议。",
    },
  },
  {
    name: "StaR4y",
    github: "StaR4y",
    role: { en: "Technical Advisor", zh: "技术顾问" },
    initials: "SR",
    avatar: "https://github.com/StaR4y.png",
    intro: {
      en: "Advises on technical approaches, architecture and development decisions.",
      zh: "参与技术方案讨论，为架构设计与开发决策提供建议。",
    },
  },
] as const;

const en = {
  meta: {
    title: "Origin Technology — Open. Innovative. Powerful.",
    description:
      "Authentication, application protection, telemetry and network infrastructure for developers and teams.",
  },
  nav: {
    main: "Main navigation",
    products: "Products",
    network: "Network",
    audiences: "Solutions",
    team: "Company",
    login: "Origin Pass",
    contact: "Contact us",
    menu: "Open menu",
    close: "Close menu",
    home: "Origin home",
  },
  hero: {
    eyebrow: "Open. Innovative. Powerful.",
    line1: "Everything you need",
    line2: "for everything you build.",
    description:
      "One platform for authentication, application protection, data and network services. Build with Origin.",
    start: "Start with Origin Pass",
    secondary: "Explore our products",
    badgeLabel: "Product update",
    badge: "Meet Origin Pass",
  },
  products: {
    eyebrow: "Our products",
    title: "One platform. For every application.",
    learn: "Learn more",
  },
  network: {
    eyebrow: "Powered by Origin Network",
    title: "One network for users, apps and data.",
    action: "Discover Origin Network",
  },
  audiences: {
    eyebrow: "Developers & Enterprise",
    title: "Origin, built around your work.",
    developer: "Individual developers",
    developerBody:
      "Bring authentication, bytecode protection and telemetry into your own application. Use the services you need with your existing workflow.",
    developerAction: "Explore the products",
    enterprise: "Enterprise",
    enterpriseBody:
      "Connect identity, application protection, data and infrastructure across your team. Talk to us about the services your organization needs.",
    enterpriseAction: "Contact the team",
  },
  team: {
    eyebrow: "The people behind Origin",
    title: "Our team.",
    lead: "Building together since 2022.",
    github: "View GitHub profile",
  },
  start: {
    title: "Choose how to get started.",
    personal: "Build with Origin Pass.",
    personalAction: "Open Origin Pass",
    personalLabel: "A connected identity for your application",
    personalPoints: [
      "OAuth authentication",
      "Sign-in and token management",
      "Cross-platform identity",
    ],
    business: "Find the right services for your team.",
    businessAction: "Contact us",
    businessLabel: "Tell us what you are building",
    businessPoints: [
      "Application protection with Shield and Solide",
      "User insights with Beacon",
      "Infrastructure with Origin Network",
    ],
  },
  footer: {
    slogan: "Open. Innovative. Powerful.",
    description:
      "Authentication, protection, data and network. Built together, with Origin.",
    products: "Products",
    explore: "Explore",
    start: "Getting started",
    support: "Support",
    developers: "Developers & Enterprise",
    team: "Our team",
    status: "Service status",
    contact: "Contact us",
    copyright: "Origin Technology. All rights reserved.",
    light: "Switch to light mode",
    dark: "Switch to dark mode",
  },
};

// This type keeps the two languages in sync without a translation framework.
export type PageCopy = typeof en;
const zh: PageCopy = {
  meta: {
    title: "Origin Technology — 以开放之力，成就创新。",
    description:
      "为开发者与企业提供身份认证、应用防护、用户数据采集与网络服务。",
  },
  nav: {
    main: "主导航",
    products: "产品",
    network: "网络服务",
    audiences: "解决方案",
    team: "关于我们",
    login: "Origin Pass",
    contact: "联系我们",
    menu: "打开菜单",
    close: "关闭菜单",
    home: "Origin 首页",
  },
  hero: {
    eyebrow: "以开放之力，成就创新。",
    line1: "认证、防护与网络，",
    line2: "让应用开发更简单。",
    description:
      "身份认证、应用防护、用户数据采集与网络服务，按需接入，让你专注应用开发。",
    start: "开始使用 Origin Pass",
    secondary: "查看全部产品",
    badgeLabel: "产品动态",
    badge: "认识 Origin Pass",
  },
  products: {
    eyebrow: "我们的产品",
    title: "面向应用开发的工具与服务。",
    learn: "了解更多",
  },
  network: {
    eyebrow: "由 Origin Network 提供支持",
    title: "一个网络，连接用户、应用与数据。",
    action: "了解 Origin Network",
  },
  audiences: {
    eyebrow: "个人开发者与企业",
    title: "从个人项目，到企业应用。",
    developer: "个人开发者",
    developerBody:
      "按需选择身份认证、JVM 字节码防护和用户数据采集服务，融入现有开发流程。",
    developerAction: "查看产品",
    enterprise: "企业团队",
    enterpriseBody:
      "根据业务需求，选择认证、防护、数据采集与网络服务。联系我们，讨论适合团队的接入方案。",
    enterpriseAction: "联系我们",
  },
  team: {
    eyebrow: "关于 Origin",
    title: "认识我们的团队。",
    lead: "自 2022 年起，共同打造 Origin。",
    github: "查看 GitHub 主页",
  },
  start: {
    title: "开始使用 Origin。",
    personal: "从 Origin Pass 开始。",
    personalAction: "进入 Origin Pass",
    personalLabel: "应用登录与身份管理",
    personalPoints: ["OAuth 身份认证", "登录与令牌管理", "跨平台身份管理"],
    business: "为团队选择合适的服务。",
    businessAction: "联系我们",
    businessLabel: "告诉我们你的业务需求",
    businessPoints: [
      "Shield 与 Solide 应用防护",
      "Beacon 用户数据采集",
      "Origin Network 云与网络服务",
    ],
  },
  footer: {
    slogan: "以开放之力，成就创新。",
    description: "为应用开发提供认证、防护、数据采集与网络服务。",
    products: "产品",
    explore: "了解 Origin",
    start: "开始使用",
    support: "支持",
    developers: "个人开发者与企业",
    team: "我们的团队",
    status: "服务状态",
    contact: "联系我们",
    copyright: "Origin Technology 版权所有。",
    light: "切换到浅色模式",
    dark: "切换到深色模式",
  },
};

export const messages: Localized<PageCopy> = { en, zh };
