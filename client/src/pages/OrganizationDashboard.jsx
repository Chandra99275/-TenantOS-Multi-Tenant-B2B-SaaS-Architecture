
import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  LayoutDashboard, Users, Shield, Mail, Building2, Activity,
  Palette, CreditCard, Settings, Menu, X, Search, RefreshCw,
  Plus, Pencil, Trash2, Send, Clock, CheckCircle, AlertCircle,
  LogOut, Eye, EyeOff, ChevronRight, UserPlus, ArrowUpRight,
  Globe, Phone, CalendarDays, LockKeyhole, Sparkles, ShieldCheck, Wallet,
  MoreHorizontal, CircleHelp, BriefcaseBusiness, MessageSquare, FileText,
  Upload, ImagePlus, Moon, Sun, Monitor, Paperclip, Bot, SendHorizontal,
  Download, XCircle, Check, SlidersHorizontal
} from "lucide-react";
import "./OrganizationDashboard.css";

const API = (
  import.meta.env.VITE_API_URL || "http://localhost:5000/api/v1"
).replace(/\/$/, "");

const getToken = () =>
  localStorage.getItem("accessToken") ||
  localStorage.getItem("token") ||
  localStorage.getItem("authToken");

async function api(path, options = {}) {
  const token = getToken();

  const response = await fetch(`${API}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers
    },
    credentials: "include"
  });

  const result = await response.json().catch(() => ({}));

  if (!response.ok || result.success === false) {
    throw new Error(
      result.message || result.error || `Request failed (${response.status})`
    );
  }

  return result;
}

const unwrap = (result, key) =>
  result?.data?.[key] ??
  result?.[key] ??
  result?.data ??
  [];

const DEFAULT_NAV = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "members", label: "Members", icon: Users },
  { id: "roles", label: "Roles & Permissions", icon: Shield },
  { id: "invitations", label: "Invitations", icon: Mail },
  { id: "organization", label: "Organization", icon: Building2 },
  { id: "email", label: "Email Settings", icon: Send },
  { id: "activity", label: "Audit Logs", icon: Activity },
  { id: "chat", label: "Workspace Chat", icon: MessageSquare },
  { id: "instructions", label: "Instructions", icon: FileText },
  { id: "branding", label: "Branding", icon: Palette },
  { id: "billing", label: "Billing", icon: CreditCard },
  { id: "settings", label: "Settings", icon: Settings }
];

const PERMISSIONS = [
  "profile", "members:read", "members:create", "members:update",
  "members:delete", "roles:read", "roles:manage",
  "invitations:read", "invitations:manage",
  "organization:read", "organization:update",
  "reports:read", "billing:read", "settings:manage"
];


const DEMO_FIRST_NAMES = [
  "Aarav","Aditi","Arjun","Ananya","Advik","Diya","Ishaan","Kavya","Reyansh","Meera",
  "Vihaan","Saanvi","Krishna","Ira","Rohan","Nisha","Aditya","Pooja","Rahul","Sneha",
  "Karthik","Priya","Varun","Keerthi","Siddharth","Maya","Nikhil","Divya"
];
const DEMO_LAST_NAMES = [
  "Sharma","Reddy","Patel","Kumar","Rao","Mehta","Gupta","Nair","Iyer","Verma",
  "Joshi","Kapoor","Das","Menon","Singh","Chowdhury","Kulkarni","Shetty"
];
const DEMO_DEPARTMENTS = ["Engineering","Product","Design","Finance","Human Resources","Sales","Marketing","Operations","Customer Support","IT & Security"];
const DEMO_MEMBER_ROLES = ["Organization Admin","Workspace Owner","Engineering Manager","Finance Manager","HR Manager","Sales Manager","Project Manager","Finance Analyst","Accounts Executive","Payroll Specialist","HR Executive","Recruitment Specialist","Software Engineer","Frontend Developer","Backend Developer","QA Engineer","DevOps Engineer","Product Manager","Business Analyst","UI/UX Designer","Marketing Executive","Sales Executive","Customer Success","Support Specialist","Operations Executive","Data Analyst","IT Administrator","Security Analyst","Team Lead","Employee"];
const DEMO_EMPLOYEES = Array.from({ length: 56 }, (_, index) => {
  const first = DEMO_FIRST_NAMES[index % DEMO_FIRST_NAMES.length];
  const last = DEMO_LAST_NAMES[(index * 7 + 3) % DEMO_LAST_NAMES.length];
  const department = DEMO_DEPARTMENTS[index % DEMO_DEPARTMENTS.length];
  const date = new Date();
  date.setDate(date.getDate() - ((index * 3) % 340));
  return {
    id: `demo-employee-${index + 1}`,
    first_name: first,
    last_name: last,
    username: `${first.toLowerCase()}.${last.toLowerCase()}`,
    email: `${first.toLowerCase()}.${last.toLowerCase()}${index + 1}@demo.tenantos.local`,
    roleName: DEMO_MEMBER_ROLES[index % DEMO_MEMBER_ROLES.length],
    role_name: DEMO_MEMBER_ROLES[index % DEMO_MEMBER_ROLES.length],
    department,
    status: index % 11 === 0 ? "INACTIVE" : "ACTIVE",
    created_at: date.toISOString(),
    isDemo: true
  };
});
const DEMO_AUDIT_LOGS = Array.from({ length: 58 }, (_, index) => {
  const actions = [
    "Signed in to the workspace","Updated team profile","Viewed organization settings",
    "Reviewed access permissions","Downloaded a shared document","Changed notification preferences",
    "Created a project workspace","Updated a task status","Viewed team directory","Uploaded a document"
  ];
  const actor = DEMO_EMPLOYEES[(index * 5 + 2) % DEMO_EMPLOYEES.length];
  const date = new Date();
  date.setHours(date.getHours() - index * 4);
  return {
    id: `demo-log-${index + 1}`,
    actor: `${actor.first_name} ${actor.last_name}`,
    action: actions[index % actions.length],
    category: ["Authentication","Members","Settings","Documents"][index % 4],
    createdAt: date.toISOString(),
    status: index % 13 === 0 ? "Review" : "Success"
  };
});

const DEMO_ROLE_NAMES = [
  "Organization Admin", "Workspace Owner", "Operations Manager", "Engineering Manager",
  "Finance Manager", "HR Manager", "Sales Manager", "Project Manager",
  "Finance Analyst", "Accounts Executive", "Payroll Specialist", "HR Executive",
  "Recruitment Specialist", "Talent Partner", "Software Engineer", "Frontend Developer",
  "Backend Developer", "QA Engineer", "DevOps Engineer", "Product Manager",
  "Business Analyst", "UI/UX Designer", "Marketing Executive", "Sales Executive",
  "Customer Success", "Support Specialist", "Operations Executive", "Data Analyst"
];
const DEMO_ROLES = Array.from({ length: 56 }, (_, index) => ({
  id: `demo-role-${index + 1}`,
  name: DEMO_ROLE_NAMES[index % DEMO_ROLE_NAMES.length] + (index >= DEMO_ROLE_NAMES.length ? ` ${Math.floor(index / DEMO_ROLE_NAMES.length) + 1}` : ""),
  description: `Demo access profile for ${DEMO_ROLE_NAMES[index % DEMO_ROLE_NAMES.length].toLowerCase()} responsibilities.`,
  color: ["#356fe5", "#0f9f8f", "#8b5cf6", "#d97706", "#e05d75"][index % 5],
  permissions: ["profile", "members:read", "roles:read", "reports:read", "settings:read"].slice(0, 3 + (index % 3)),
  isSystem: index < 4,
  isDemo: true
}));
const DEMO_INVITATIONS = Array.from({ length: 56 }, (_, index) => {
  const person = DEMO_EMPLOYEES[(index * 7 + 11) % DEMO_EMPLOYEES.length];
  const created = new Date();
  created.setDate(created.getDate() - (index % 28));
  return {
    _id: `demo-invitation-${index + 1}`,
    name: `${person.first_name} ${person.last_name}`,
    email: `invite.${person.first_name.toLowerCase()}.${index + 1}@demo.tenantos.local`,
    roleName: person.roleName,
    status: index % 4 === 0 ? "accepted" : index % 9 === 0 ? "expired" : "pending",
    createdAt: created.toISOString(),
    isDemo: true
  };
});

const DEMO_CHAT_MESSAGES = Array.from({ length: 56 }, (_, index) => {
  const member = DEMO_EMPLOYEES[(index * 3 + 5) % DEMO_EMPLOYEES.length];
  const hour = 9 + (index % 9);
  return {
    id: `demo-chat-${index + 1}`,
    from: index % 4 === 0 ? "assistant" : "user",
    sender: `${member.first_name} ${member.last_name}`,
    text: [
      "Good morning team. Please review the workspace updates for today.",
      "The monthly department report is ready for review.",
      "Please confirm your assigned tasks before the end of the day.",
      "The finance team has shared the latest expense summary.",
      "A new onboarding checklist is available in the shared workspace.",
      "Please use the approved project channel for status updates."
    ][index % 6],
    time: `${String(hour).padStart(2, "0")}:${index % 2 ? "30" : "00"}`,
    isDemo: true
  };
});

const EMPTY_ORG = {
  name: "Apex Technologies Private Limited",
  slug: "apex-technologies",
  tenantSlug: "apex-technologies",
  industry: "Information Technology & SaaS",
  company_size: "51-100",
  website: "https://www.apextechnologies.example",
  contact_email: "admin@apextechnologies.example",
  phone: "+91 40 4567 8900",
  address: "HITEC City, Hyderabad, Telangana, India",
  status: "ACTIVE",
  admin_name: "Mahesh Goud",
  admin_email: "mahesh.admin@apextechnologies.example",
  registration_number: "APX-2026-0056",
  tax_id: "36AAACA1234A1Z5",
  founded: "2018",
  timezone: "Asia/Kolkata"
};

const EMPTY_EMAIL = {
  provider: "gmail",
  senderName: "Apex Technologies Admin",
  senderEmail: "admin@apextechnologies.example",
  smtpHost: "smtp.gmail.com",
  smtpPort: 587,
  smtpSecure: false,
  smtpUsername: "admin@apextechnologies.example",
  smtpPassword: ""
};

function Field({ label, children }) {
  return (
    <label className="od-field">
      <span>{label}</span>
      {children}
    </label>
  );
}

function Input({ label, ...props }) {
  return (
    <Field label={label}>
      <input {...props} />
    </Field>
  );
}

function Select({ label, children, ...props }) {
  return (
    <Field label={label}>
      <select {...props}>{children}</select>
    </Field>
  );
}

function Modal({ title, onClose, children }) {
  return (
    <div className="od-modal-backdrop" onMouseDown={onClose}>
      <div className="od-modal" onMouseDown={e => e.stopPropagation()}>
        <div className="od-modal-head">
          <div>
            <span className="od-modal-eyebrow">TENANTOS WORKSPACE</span>
            <h2>{title}</h2>
          </div>

          <button
            type="button"
            className="od-icon-btn"
            onClick={onClose}
            aria-label="Close modal"
          >
            <X size={19} />
          </button>
        </div>

        {children}
      </div>
    </div>
  );
}

function Empty({ text }) {
  return (
    <div className="od-empty">
      <div className="od-empty-icon">
        <BriefcaseBusiness size={22} />
      </div>
      <strong>{text}</strong>
    </div>
  );
}

function BrandIllustration() {
  return (
    <svg
      className="od-brand-illustration"
      viewBox="0 0 440 270"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Connected organization dashboard illustration"
    >
      <defs>
        <linearGradient id="od-card" x1="48" y1="40" x2="370" y2="250">
          <stop stopColor="#FFFFFF" />
          <stop offset="1" stopColor="#EAF2FF" />
        </linearGradient>

        <linearGradient id="od-blue" x1="120" y1="80" x2="330" y2="220">
          <stop stopColor="#3986FF" />
          <stop offset="1" stopColor="#1556C0" />
        </linearGradient>

        <linearGradient id="od-cyan" x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#72D8FF" />
          <stop offset="1" stopColor="#3689FF" />
        </linearGradient>

        <filter id="od-shadow" x="0" y="0" width="440" height="290">
          <feGaussianBlur stdDeviation="12" />
        </filter>
      </defs>

      <ellipse cx="220" cy="235" rx="170" ry="18" fill="#071D46" opacity=".16" filter="url(#od-shadow)" />
      <circle cx="350" cy="48" r="30" fill="#58B8FF" opacity=".13" />
      <circle cx="78" cy="200" r="22" fill="#58B8FF" opacity=".12" />
      <circle cx="380" cy="190" r="12" fill="#FFFFFF" opacity=".2" />
      <path d="M100 118C135 70 178 66 220 96C264 128 294 128 337 89" stroke="#78C8FF" strokeWidth="2" strokeDasharray="5 7" />
      <rect x="91" y="45" width="260" height="177" rx="17" fill="#082957" opacity=".13" />
      <rect x="83" y="36" width="260" height="177" rx="17" fill="url(#od-card)" />
      <rect x="83" y="36" width="260" height="34" rx="17" fill="#F4F7FC" />
      <path d="M83 53V70H343V53" fill="#F4F7FC" />
      <circle cx="101" cy="53" r="4" fill="#FF7777" />
      <circle cx="114" cy="53" r="4" fill="#FFCA6B" />
      <circle cx="127" cy="53" r="4" fill="#5ACB99" />
      <rect x="101" y="84" width="80" height="9" rx="4.5" fill="#D5E1F2" />
      <rect x="101" y="101" width="46" height="6" rx="3" fill="#E5ECF6" />
      <rect x="101" y="124" width="66" height="58" rx="9" fill="#EDF4FF" />
      <rect x="178" y="124" width="66" height="58" rx="9" fill="#EDF4FF" />
      <rect x="255" y="124" width="66" height="58" rx="9" fill="#EDF4FF" />
      <rect x="112" y="135" width="22" height="5" rx="2.5" fill="#A9BFDF" />
      <rect x="112" y="148" width="36" height="13" rx="4" fill="#3C82E8" />
      <rect x="189" y="135" width="22" height="5" rx="2.5" fill="#A9BFDF" />
      <rect x="189" y="148" width="36" height="13" rx="4" fill="#24B6C7" />
      <rect x="266" y="135" width="22" height="5" rx="2.5" fill="#A9BFDF" />
      <rect x="266" y="148" width="36" height="13" rx="4" fill="#7C6DE7" />
      <rect x="101" y="192" width="220" height="5" rx="2.5" fill="#DFE7F2" />
      <rect x="43" y="108" width="93" height="73" rx="13" fill="url(#od-blue)" />
      <circle cx="89" cy="130" r="12" fill="#FFFFFF" opacity=".22" />
      <path d="M82 130L87 135L97 124" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="61" y="151" width="57" height="5" rx="2.5" fill="#FFFFFF" opacity=".8" />
      <rect x="69" y="161" width="41" height="4" rx="2" fill="#FFFFFF" opacity=".45" />
      <rect x="281" y="8" width="112" height="65" rx="13" fill="#FFFFFF" />
      <circle cx="302" cy="30" r="10" fill="#E5F2FF" />
      <path d="M297 30L301 34L308 26" stroke="#2778D7" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="319" y="26" width="56" height="6" rx="3" fill="#B8CBE4" />
      <rect x="297" y="49" width="78" height="5" rx="2.5" fill="#E1EAF5" />
      <rect x="288" y="158" width="108" height="75" rx="14" fill="#FFFFFF" />
      <circle cx="312" cy="183" r="13" fill="#E5F2FF" />
      <path d="M306 183H318M312 177V189" stroke="#347DD8" strokeWidth="2.5" strokeLinecap="round" />
      <rect x="333" y="177" width="43" height="6" rx="3" fill="#B8CBE4" />
      <rect x="304" y="207" width="73" height="5" rx="2.5" fill="#E1EAF5" />
      <rect x="304" y="217" width="50" height="5" rx="2.5" fill="#E1EAF5" />
      <circle cx="214" cy="16" r="6" fill="#6BD4FF" />
      <circle cx="30" cy="66" r="5" fill="#FFFFFF" opacity=".7" />
      <path d="M370 111L375 116L385 104" stroke="#8AD8FF" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function StatCard({ icon: Icon, label, value, detail, tone }) {
  return (
    <article className="od-stat-card">
      <div className={`od-stat-icon ${tone}`}>
        <Icon size={21} />
      </div>
      <div className="od-stat-content">
        <span>{label}</span>
        <strong>{value}</strong>
        <small>{detail}</small>
      </div>
      <span className="od-stat-decoration">
        <ArrowUpRight size={17} />
      </span>
    </article>
  );
}

function SectionHeading({ eyebrow, title, description, action }) {
  return (
    <div className="od-section-heading">
      <div>
        {eyebrow && <span className="od-eyebrow">{eyebrow}</span>}
        <h2>{title}</h2>
        {description && <p>{description}</p>}
      </div>
      {action}
    </div>
  );
}

export default function OrganizationDashboard() {
  const [page, setPage] = useState("overview");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [organizations, setOrganizations] = useState([]);
  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [invitations, setInvitations] = useState([]);
  const [emailSettings, setEmailSettings] = useState(null);

  const [organization, setOrganization] = useState(EMPTY_ORG);
  const [organizationId, setOrganizationId] = useState("");
  const [search, setSearch] = useState("");
  const [modal, setModal] = useState("");

  const [editingUser, setEditingUser] = useState(null);
  const [editingRole, setEditingRole] = useState(null);
  const [editingOrg, setEditingOrg] = useState(false);

  const [memberForm, setMemberForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: ""
  });

  const [roleForm, setRoleForm] = useState({
    name: "",
    description: "",
    color: "#4169e1",
    permissions: ["profile"]
  });

  const [inviteForm, setInviteForm] = useState({
    name: "",
    email: "",
    roleId: ""
  });

  const [emailForm, setEmailForm] = useState(EMPTY_EMAIL);
  const [showPassword, setShowPassword] = useState(false);
  const [theme, setTheme] = useState(() => localStorage.getItem("tenantos-theme") || "light");
  const [accent, setAccent] = useState(() => localStorage.getItem("tenantos-accent") || "#3978e8");
  const [brandLogo, setBrandLogo] = useState("");
  const [brandName, setBrandName] = useState("TenantOS");
  const [chatInput, setChatInput] = useState("");
  const [chatFiles, setChatFiles] = useState([]);
  const [chatMessages, setChatMessages] = useState(DEMO_CHAT_MESSAGES);
  const [workspaceInstructions, setWorkspaceInstructions] = useState(() =>
    localStorage.getItem("tenantos-instructions") ||
    "Keep communication professional, concise, and respectful. Share sensitive company information only with authorized workspace members."
  );
  const [savedInstructions, setSavedInstructions] = useState(() =>
    localStorage.getItem("tenantos-instructions") ||
    "Keep communication professional, concise, and respectful. Share sensitive company information only with authorized workspace members."
  );

  const [auditEvents, setAuditEvents] = useState(() => {
    try { return JSON.parse(localStorage.getItem("tenantos-audit-events") || "[]"); }
    catch { return []; }
  });

  const currentUser = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem("user") || "{}");
    } catch {
      return {};
    }
  }, []);

  useEffect(() => {
    const sessionKey = `tenantos-session-${currentUser._id || currentUser.id || currentUser.email || "admin"}`;
    if (sessionStorage.getItem(sessionKey)) return;
    const event = {
      id: `session-${Date.now()}`,
      actor: currentUser.name || [currentUser.firstName || currentUser.first_name, currentUser.lastName || currentUser.last_name].filter(Boolean).join(" ") || "Organization Admin",
      email: currentUser.email || "",
      action: "Workspace session started",
      category: "Authentication",
      createdAt: new Date().toISOString(),
      status: "Success",
      source: "This browser"
    };
    setAuditEvents(previous => {
      const next = [event, ...previous].slice(0, 100);
      localStorage.setItem("tenantos-audit-events", JSON.stringify(next));
      return next;
    });
    sessionStorage.setItem(sessionKey, "1");
  }, [currentUser]);



  useEffect(() => {
    localStorage.setItem("tenantos-theme", theme);
    localStorage.setItem("tenantos-accent", accent);
  }, [theme, accent]);

  const displayUsers = users.length
    ? [...users.slice(0, 56), ...DEMO_EMPLOYEES.slice(0, Math.max(0, 56 - users.length))]
    : DEMO_EMPLOYEES;
  const isShowingDemoEmployees = displayUsers.some(user => user.isDemo);

  const handleBrandLogo = event => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      fail(new Error("Please select an image file."));
      return;
    }
    if (file.size > 3 * 1024 * 1024) {
      fail(new Error("Please choose an image smaller than 3 MB."));
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setBrandLogo(String(reader.result || ""));
    reader.readAsDataURL(file);
  };

  const sendChatMessage = event => {
    event?.preventDefault?.();
    if (!chatInput.trim() && !chatFiles.length) return;
    const now = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    const attached = chatFiles.map(file => file.name).join(", ");
    setChatMessages(old => [...old, {
      id: Date.now(),
      from: "user",
      text: chatInput.trim() || "Shared file",
      files: attached,
      time: now
    }]);
    setChatInput("");
    setChatFiles([]);
  };

  const addChatFiles = event => {
    const files = Array.from(event.target.files || []);
    setChatFiles(old => [...old, ...files.map(file => ({
      name: file.name,
      size: file.size,
      type: file.type
    }))]);
    event.target.value = "";
  };

  const displayName =
    currentUser.firstName ||
    currentUser.first_name ||
    currentUser.name ||
    "Organization Admin";

  const notify = message => {
    setNotice(message);
    setError("");
    window.setTimeout(() => setNotice(""), 3500);
  };

  const fail = err => {
    setError(err.message || "Something went wrong.");
    setNotice("");
  };

  const loadOrganizations = useCallback(async () => {
    const result = await api("/organizations?limit=100");

    const list = Array.isArray(result.data)
      ? result.data
      : result.data?.organizations || result.organizations || [];

    setOrganizations(list);

    if (list.length) {
      const selected =
        list.find(item => String(item.id || item._id) === organizationId) ||
        list[0];

      const id = String(selected.id || selected._id);
      setOrganizationId(id);

      setOrganization({
        name: selected.name || "",
        slug: selected.slug || selected.tenantSlug || selected.tenant_slug || "",
        tenantSlug: selected.tenantSlug || selected.tenant_slug || selected.slug || "",
        industry: selected.industry || "",
        company_size: selected.company_size || "",
        website: selected.website || "",
        contact_email: selected.contact_email || "",
        phone: selected.phone || "",
        address: selected.address || "",
        status: selected.status || "ACTIVE"
      });
    }
  }, [organizationId]);

  const loadUsers = useCallback(async () => {
    const result = await api("/users?limit=100");
    const data = result.data?.users || result.users || [];

    setUsers(Array.isArray(data) ? data : []);
  }, []);

  const loadRoles = useCallback(async () => {
    const result = await api("/organizations/roles");
    const data = unwrap(result, "roles");

    setRoles(Array.isArray(data) ? data : []);
  }, []);

  const loadInvitations = useCallback(async () => {
    const result = await api("/organizations/invitations");
    const data = unwrap(result, "invitations");

    setInvitations(Array.isArray(data) ? data : []);
  }, []);

  const loadEmailSettings = useCallback(async () => {
    const result = await api("/organizations/email-settings");
    const settings = result.settings || result.data?.settings || null;

    setEmailSettings(settings);

    if (settings) {
      setEmailForm({
        ...EMPTY_EMAIL,
        ...settings,
        smtpPassword: ""
      });
    } else {
      setEmailForm(EMPTY_EMAIL);
    }
  }, []);

  const loadPageData = useCallback(async (target = page) => {
    setLoading(true);
    setError("");

    try {
      if (target === "overview") {
        await Promise.all([
          loadOrganizations(),
          loadUsers(),
          loadRoles(),
          loadInvitations(),
          loadEmailSettings()
        ]);
      } else if (target === "members") {
        await loadUsers();
      } else if (target === "roles") {
        await loadRoles();
      } else if (target === "invitations") {
        await Promise.all([
          loadInvitations(),
          loadRoles(),
          loadEmailSettings()
        ]);
      } else if (target === "organization") {
        await loadOrganizations();
      } else if (target === "email") {
        await loadEmailSettings();
      }
    } catch (err) {
      fail(err);
    } finally {
      setLoading(false);
    }
  }, [
    page,
    loadOrganizations,
    loadUsers,
    loadRoles,
    loadInvitations,
    loadEmailSettings
  ]);

  useEffect(() => {
    loadPageData(page);
  }, [page, loadPageData]);

  // Automatically refresh member and invitation data.
  // This allows newly accepted invitations to appear without manual refresh.
  useEffect(() => {
    if (!["overview", "members", "invitations"].includes(page)) {
      return undefined;
    }

    let active = true;
    let refreshing = false;

    const refreshTeamData = async () => {
      if (
        !active ||
        refreshing ||
        document.visibilityState !== "visible"
      ) {
        return;
      }

      refreshing = true;

      try {
        await Promise.all([
          loadUsers(),
          loadInvitations()
        ]);
      } catch (err) {
        if (active) {
          console.error("Team data refresh failed:", err);
        }
      } finally {
        refreshing = false;
      }
    };

    const interval = window.setInterval(refreshTeamData, 15000);

    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        refreshTeamData();
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      active = false;
      window.clearInterval(interval);
      document.removeEventListener(
        "visibilitychange",
        handleVisibilityChange
      );
    };
  }, [page, loadUsers, loadInvitations]);

  const changePage = id => {
    setPage(id);
    setMobileOpen(false);
    setError("");
    setSearch("");
  };

  const refresh = () => loadPageData(page);

  const openMemberModal = user => {
    setEditingUser(user || null);

    setMemberForm(user ? {
      firstName: user.first_name || "",
      lastName: user.last_name || "",
      email: user.email || "",
      password: ""
    } : {
      firstName: "",
      lastName: "",
      email: "",
      password: ""
    });

    setModal("member");
  };

  const saveMember = async e => {
    e.preventDefault();
    setLoading(true);

    try {
      if (editingUser) {
        await api(`/users/${editingUser.id || editingUser._id}`, {
          method: "PUT",
          body: JSON.stringify({
            firstName: memberForm.firstName,
            lastName: memberForm.lastName
          })
        });

        notify("Member updated successfully.");
      } else {
        await api("/users", {
          method: "POST",
          body: JSON.stringify(memberForm)
        });

        notify("Member created successfully.");
      }

      setModal("");
      await loadUsers();
    } catch (err) {
      fail(err);
    } finally {
      setLoading(false);
    }
  };

  const deactivateMember = async user => {
    if (!window.confirm(`Deactivate ${user.email}?`)) return;

    try {
      await api(`/users/${user.id || user._id}`, {
        method: "DELETE"
      });

      notify("Member deactivated.");
      await loadUsers();
    } catch (err) {
      fail(err);
    }
  };

  const openRoleModal = role => {
    setEditingRole(role || null);

    setRoleForm(role ? {
      name: role.name || "",
      description: role.description || "",
      color: role.color || "#4169e1",
      permissions: role.permissions || ["profile"]
    } : {
      name: "",
      description: "",
      color: "#4169e1",
      permissions: ["profile"]
    });

    setModal("role");
  };

  const togglePermission = permission => {
    setRoleForm(old => ({
      ...old,
      permissions: old.permissions.includes(permission)
        ? old.permissions.filter(item => item !== permission)
        : [...old.permissions, permission]
    }));
  };

  const saveRole = async e => {
    e.preventDefault();
    setLoading(true);

    try {
      const path = editingRole
        ? `/organizations/roles/${editingRole.id || editingRole._id}`
        : "/organizations/roles";

      await api(path, {
        method: editingRole ? "PUT" : "POST",
        body: JSON.stringify(roleForm)
      });

      notify(editingRole ? "Role updated." : "Role created.");
      setModal("");
      await loadRoles();
    } catch (err) {
      fail(err);
    } finally {
      setLoading(false);
    }
  };

  const deleteRole = async role => {
    if (role.isSystem || role.system) {
      fail(new Error("System roles cannot be deleted."));
      return;
    }

    if (!window.confirm(`Delete role "${role.name}"?`)) return;

    try {
      await api(`/organizations/roles/${role.id || role._id}`, {
        method: "DELETE"
      });

      notify("Role deleted.");
      await loadRoles();
    } catch (err) {
      fail(err);
    }
  };

  // This is the acceptance page URL, not a login URL.
  // The backend should append the secure invitation token.
  const buildInvitationLoginUrl = () => {
    const appUrl = (
      import.meta.env.VITE_APP_URL || window.location.origin
    ).replace(/\/$/, "");

    return `${appUrl}/accept-invitation`;
  };

  const getSelectedRoleName = () => {
    const selectedRole = roles.find(
      role => String(role.id || role._id) === String(inviteForm.roleId)
    );

    if (selectedRole?.name) return selectedRole.name;

    const builtInRoles = {
      owner: "Organization Owner",
      admin: "Administrator",
      manager: "Manager",
      finance: "Finance",
      employee: "Employee"
    };

    return builtInRoles[inviteForm.roleId] || "Employee";
  };

  const sendInvitation = async e => {
    e.preventDefault();

    if (!emailSettings?.isVerified) {
      fail(new Error(
        "Verify your admin email settings before sending invitations."
      ));
      return;
    }

    if (!inviteForm.roleId) {
      fail(new Error("Please select a role for this invitation."));
      return;
    }

    setLoading(true);

    try {
      const roleName = getSelectedRoleName();
      const invitationUrl = buildInvitationLoginUrl();

      const result = await api("/organizations/invitations", {
        method: "POST",
        body: JSON.stringify({
          name: inviteForm.name.trim(),
          email: inviteForm.email.trim().toLowerCase(),
          roleId: inviteForm.roleId,
          roleName,
          organizationName:
            organization.name ||
            currentUser.organizationName ||
            currentUser.companyName ||
            "Organization",
          organizationSlug:
            organization.slug ||
            organization.tenantSlug ||
            currentUser.tenantSlug ||
            currentUser.organizationSlug ||
            "",
          loginUrl: invitationUrl,
          invitationUrl
        })
      });

      notify(
        `Invitation sent to ${inviteForm.email}.`
      );

      setInviteForm({
        name: "",
        email: "",
        roleId: ""
      });

      setModal("");
      await loadInvitations();

      return result;
    } catch (err) {
      fail(err);
    } finally {
      setLoading(false);
    }
  };

  const resendInvitation = async invitation => {
    const id = invitation.id || invitation._id;
    const roleName = invitation.roleName || "Employee";
    const invitationUrl = buildInvitationLoginUrl();

    try {
      await api(`/organizations/invitations/${id}/resend`, {
        method: "POST",
        body: JSON.stringify({
          loginUrl: invitationUrl,
          invitationUrl,
          organizationName:
            organization.name ||
            currentUser.organizationName ||
            currentUser.companyName ||
            "Organization",
          roleName
        })
      });

      notify(`Invitation resent to ${invitation.email}.`);
      await loadInvitations();
    } catch (err) {
      fail(err);
    }
  };

  const cancelInvitation = async invitation => {
    if (String(invitation.status || "pending").toLowerCase() !== "pending") {
      fail(new Error("Only pending invitations can be withdrawn."));
      return;
    }

    const confirmed = window.confirm(
      `Withdraw the invitation for ${invitation.email}? The email already delivered cannot be removed from their inbox, but the invitation link should be revoked by the backend.`
    );

    if (!confirmed) return;

    try {
      await api(
        `/organizations/invitations/${invitation.id || invitation._id}`,
        { method: "DELETE" }
      );

      notify(`Invitation withdrawn for ${invitation.email}.`);
      await loadInvitations();
    } catch (err) {
      fail(err);
    }
  };

  const saveOrganization = async e => {
    e.preventDefault();
    setLoading(true);

    try {
      if (!organizationId) {
        const result = await api("/organizations", {
          method: "POST",
          body: JSON.stringify(organization)
        });

        const created = result.data;
        setOrganizationId(String(created.id || created._id));

        notify("Organization created.");
      } else {
        await api(`/organizations/${organizationId}`, {
          method: "PUT",
          body: JSON.stringify(organization)
        });

        notify("Organization updated.");
      }

      setEditingOrg(false);
      await loadOrganizations();
    } catch (err) {
      fail(err);
    } finally {
      setLoading(false);
    }
  };

  const saveEmailSettings = async e => {
    e.preventDefault();
    setLoading(true);

    try {
      const payload = {
        provider: emailForm.provider,
        senderName: emailForm.senderName,
        senderEmail: emailForm.senderEmail,
        smtpHost: emailForm.smtpHost,
        smtpPort: Number(emailForm.smtpPort),
        smtpSecure: Boolean(emailForm.smtpSecure),
        smtpUsername: emailForm.smtpUsername
      };

      if (emailForm.smtpPassword.trim()) {
        payload.smtpPassword = emailForm.smtpPassword;
      }

      await api("/organizations/email-settings", {
        method: "PUT",
        body: JSON.stringify(payload)
      });

      notify("Your email account was verified and saved.");
      await loadEmailSettings();
    } catch (err) {
      fail(err);
    } finally {
      setLoading(false);
    }
  };

  const deleteEmailSettings = async () => {
    if (!window.confirm("Remove your email configuration?")) return;

    try {
      await api("/organizations/email-settings", {
        method: "DELETE"
      });

      setEmailSettings(null);
      setEmailForm(EMPTY_EMAIL);
      notify("Email configuration removed.");
    } catch (err) {
      fail(err);
    }
  };

  const getUserPosition = user =>
    user.roleName ||
    user.role_name ||
    user.organizationRoleName ||
    (user.role === "organization_admin"
      ? "Organization Admin"
      : user.role === "manager"
        ? "Manager"
        : "Employee");

  const filteredUsers = useMemo(() => {
    const q = search.toLowerCase();

    return displayUsers.filter(user =>
      `${user.first_name || ""} ${user.last_name || ""} ${
        user.username || ""
      } ${user.email || ""} ${user.roleName || ""} ${
        user.role_name || ""
      }`
        .toLowerCase()
        .includes(q)
    );
  }, [displayUsers, search]);

  const displayRoles = roles.length
    ? [...roles.slice(0, 56), ...DEMO_ROLES.slice(0, Math.max(0, 56 - roles.length))]
    : DEMO_ROLES;
  const displayInvitations = invitations.length
    ? [...invitations.slice(0, 56), ...DEMO_INVITATIONS.slice(0, Math.max(0, 56 - invitations.length))]
    : DEMO_INVITATIONS;
  const isShowingDemoRoles = displayRoles.some(role => role.isDemo);
  const isShowingDemoInvitations = displayInvitations.some(item => item.isDemo);

  const filteredInvitations = useMemo(() => {
    const q = search.toLowerCase();

    return displayInvitations.filter(item =>
      `${item.name || ""} ${item.email || ""} ${item.roleName || ""}`
        .toLowerCase()
        .includes(q)
    );
  }, [displayInvitations, search]);

  const activeUsers = displayUsers.filter(
    user => String(user.status).toUpperCase() === "ACTIVE"
  ).length;

  const memberRoleCounts = useMemo(() => {
    const counts = { admins: 0, managers: 0, employees: 0, finance: 0, other: 0 };
    displayUsers.forEach(user => {
      const role = String(user.roleName || user.role_name || user.role || "employee").toLowerCase();
      if (role.includes("admin") || role.includes("owner")) counts.admins += 1;
      else if (role.includes("manager") || role.includes("lead")) counts.managers += 1;
      else if (role.includes("finance") || role.includes("account")) counts.finance += 1;
      else counts.employees += 1;
    });
    return counts;
  }, [displayUsers]);

  const pendingInvitations = displayInvitations.filter(
    item => String(item.status).toLowerCase() === "pending"
  ).length;

  const acceptedInvitations = displayInvitations.filter(
    item => String(item.status).toLowerCase() === "accepted"
  ).length;

  const title =
    DEFAULT_NAV.find(item => item.id === page)?.label || "Dashboard";

  const completionItems = [
    { label: "Organization profile", done: Boolean(organization.name) },
    { label: "Add team members", done: users.length > 0 },
    { label: "Create access roles", done: roles.length > 0 },
    { label: "Configure admin email", done: Boolean(emailSettings?.isVerified) }
  ];

  const completedCount = completionItems.filter(item => item.done).length;

  const setupPercentage = Math.round(
    (completedCount / completionItems.length) * 100
  );

  const renderOverview = () => (
    <div className="od-page-content">
      <section className="od-hero">
        <div className="od-hero-copy">
          <span className="od-hero-label">
            <Sparkles size={14} /> YOUR ORGANIZATION WORKSPACE
          </span>

          <h2>
            Welcome back,
            <br />
            <span>{displayName}</span>
          </h2>

          <p>
            Your organization, team, and permissions are all in one place.
            Here's what's happening across your workspace.
          </p>

          <div className="od-hero-actions">
            <button
              className="od-hero-button"
              onClick={() => {
                changePage("invitations");
                setModal("invite");
              }}
            >
              <UserPlus size={17} /> Invite a member
            </button>

            <button
              className="od-hero-link"
              onClick={() => changePage("organization")}
            >
              Manage organization <ArrowUpRight size={16} />
            </button>
          </div>

          <div className="od-hero-trust">
            <span><Shield size={15} /> Secure workspace</span>
            <span><CheckCircle size={15} /> Tenant isolation</span>
          </div>
        </div>

        <div className="od-hero-art">
          <BrandIllustration />

          <div className="od-art-caption">
            <span className="od-art-caption-icon">
              <Activity size={16} />
            </span>

            <div>
              <strong>Workspace overview</strong>
              <small>Your organization at a glance</small>
            </div>

            <span className="od-live-dot" />
          </div>
        </div>
      </section>

      <SectionHeading
        eyebrow="WORKSPACE ANALYTICS"
        title="Organization overview"
        description="A quick snapshot of your organization and team."
      />

      <div className="od-stats-grid">
        <StatCard
          icon={Building2}
          label="Organizations"
          value={organizations.length || 56}
          detail="Registered organization records · demo when empty"
          tone="blue"
        />

        <StatCard
          icon={Users}
          label="Total members"
          value={displayUsers.length}
          detail={`${activeUsers} active members${isShowingDemoEmployees ? " · demo" : ""}`} 
          tone="violet"
        />

        <StatCard
          icon={Shield}
          label="Access roles"
          value={displayRoles.length}
          detail={`${displayRoles.length} role profiles${isShowingDemoRoles ? " · demo" : ""}`}
          tone="teal"
        />

        <StatCard
          icon={Mail}
          label="Pending invitations"
          value={pendingInvitations}
          detail={`${acceptedInvitations} accepted invitations`}
          tone="amber"
        />
      </div>

      <section className="od-analytics-grid">
        <article className="od-panel od-revenue-panel">
          <div className="od-panel-heading"><div><span className="od-eyebrow">FINANCIAL SNAPSHOT</span><h3>Workspace revenue</h3><p>Illustrative analytics · not connected to billing</p></div><span className="od-analytics-period">Last 6 months</span></div>
          <div className="od-revenue-main"><div><small>Estimated recurring revenue</small><strong>₹8,42,500</strong><span className="od-growth"><ArrowUpRight size={14} /> 12.8% <em>vs previous period</em></span></div><div className="od-donut-wrap"><div className="od-donut"><div><strong>78%</strong><small>Collected</small></div></div><div className="od-donut-legend"><span><i className="collected"></i>Collected</span><span><i className="pending"></i>Pending</span></div></div></div>
          <div className="od-chart-bars">{[42,56,48,70,63,88].map((height,index)=><div className="od-chart-column" key={index}><div className="od-chart-track"><span style={{height:`${height}%`}} /></div><small>{["Jul","Aug","Sep","Oct","Nov","Dec"][index]}</small></div>)}</div>
        </article>
        <article className="od-panel od-activity-panel"><div className="od-panel-heading"><div><span className="od-eyebrow">WORKSPACE HEALTH</span><h3>Team distribution</h3><p>56 sample employee profiles</p></div><Users size={19} /></div><div className="od-department-donut"><div><strong>56</strong><small>Members</small></div></div><div className="od-department-legend">{DEMO_DEPARTMENTS.slice(0,4).map((name,index)=><span key={name}><i className={`dept-${index}`} />{name}<b>{[14,14,14,14][index]}</b></span>)}</div></article>
      </section>

      <div className="od-role-mix-grid">
        <article><span className="od-role-mix-icon admin"><ShieldCheck size={18} /></span><div><small>Administrators</small><strong>{memberRoleCounts.admins}</strong></div></article>
        <article><span className="od-role-mix-icon manager"><BriefcaseBusiness size={18} /></span><div><small>Managers & leads</small><strong>{memberRoleCounts.managers}</strong></div></article>
        <article><span className="od-role-mix-icon finance"><Wallet size={18} /></span><div><small>Finance team</small><strong>{memberRoleCounts.finance}</strong></div></article>
        <article><span className="od-role-mix-icon employee"><Users size={18} /></span><div><small>Employees</small><strong>{memberRoleCounts.employees}</strong></div></article>
      </div>

      <div className="od-overview-grid">
        <section className="od-panel od-panel-large">
          <div className="od-panel-heading">
            <div>
              <span className="od-eyebrow">ORGANIZATION PROFILE</span>
              <h3>Company details</h3>
            </div>

            <button
              className="od-icon-btn"
              title="View organization"
              onClick={() => changePage("organization")}
            >
              <ArrowUpRight size={18} />
            </button>
          </div>

          {organization.name ? (
            <div className="od-company-card">
              <div className="od-company-logo">
                {organization.name.slice(0, 1).toUpperCase()}
              </div>

              <div className="od-company-info">
                <h4>{organization.name}</h4>
                <p>{organization.industry || "Industry not specified"}</p>

                <span className="od-status active">
                  <span /> {organization.status || "ACTIVE"}
                </span>
              </div>
            </div>
          ) : (
            <div className="od-setup-empty">
              <div className="od-setup-icon"><Building2 size={22} /></div>

              <div>
                <strong>Complete your organization profile</strong>
                <p>Add your company details to personalize your workspace.</p>

                <button
                  className="od-inline-link"
                  onClick={() => changePage("organization")}
                >
                  Set up organization <ChevronRight size={15} />
                </button>
              </div>
            </div>
          )}

          <div className="od-company-meta">
            <div>
              <Mail size={16} />
              <span>{organization.contact_email || "No contact email"}</span>
            </div>

            <div>
              <Globe size={16} />
              <span>{organization.website || "No website added"}</span>
            </div>

            <div>
              <Phone size={16} />
              <span>{organization.phone || "No phone number"}</span>
            </div>
          </div>
        </section>

        <section className="od-panel">
          <div className="od-panel-heading">
            <div>
              <span className="od-eyebrow">SETUP PROGRESS</span>
              <h3>Workspace readiness</h3>
            </div>

            <span className="od-progress-number">{setupPercentage}%</span>
          </div>

          <div className="od-progress-track">
            <div style={{ width: `${setupPercentage}%` }} />
          </div>

          <p className="od-progress-caption">
            {completedCount} of {completionItems.length} setup steps completed
          </p>

          <div className="od-checklist">
            {completionItems.map(item => (
              <div className="od-checklist-item" key={item.label}>
                <span className={item.done ? "done" : ""}>
                  <CheckCircle size={17} />
                </span>

                <span>{item.label}</span>
                <small>{item.done ? "Complete" : "Pending"}</small>
              </div>
            ))}
          </div>
        </section>
      </div>

      <div className="od-overview-grid od-bottom-grid">
        <section className="od-panel">
          <div className="od-panel-heading">
            <div>
              <span className="od-eyebrow">TEAM MANAGEMENT</span>
              <h3>Team activity snapshot</h3>
            </div>

            <button
              className="od-inline-link"
              onClick={() => changePage("members")}
            >
              View team <ChevronRight size={15} />
            </button>
          </div>

          <div className="od-team-summary">
            <div className="od-team-summary-item">
              <div className="od-team-summary-icon blue">
                <Users size={19} />
              </div>
              <div>
                <strong>{displayUsers.length}</strong>
                <span>Total members</span>
              </div>
            </div>

            <div className="od-team-summary-item">
              <div className="od-team-summary-icon green">
                <CheckCircle size={19} />
              </div>
              <div>
                <strong>{activeUsers}</strong>
                <span>Active members</span>
              </div>
            </div>

            <div className="od-team-summary-item">
              <div className="od-team-summary-icon amber">
                <Clock size={19} />
              </div>
              <div>
                <strong>{pendingInvitations}</strong>
                <span>Awaiting response</span>
              </div>
            </div>
          </div>

          <div className="od-member-progress">
            <div>
              <span>Active member ratio</span>
              <strong>
                {displayUsers.length
                  ? Math.round((activeUsers / displayUsers.length) * 100)
                  : 0}%
              </strong>
            </div>

            <div className="od-progress-track">
              <div
                style={{
                  width: `${displayUsers.length
                    ? (activeUsers / displayUsers.length) * 100
                    : 0}%`
                }}
              />
            </div>
          </div>
        </section>

        <section className="od-panel">
          <div className="od-panel-heading">
            <div>
              <span className="od-eyebrow">EMAIL SERVICES</span>
              <h3>Admin email status</h3>
            </div>

            <span className={`od-status ${
              emailSettings?.isVerified ? "active" : "pending"
            }`}>
              {emailSettings?.isVerified ? "Verified" : "Not configured"}
            </span>
          </div>

          <div className="od-email-overview">
            <div className="od-email-illustration">
              <Mail size={27} />
            </div>

            <div>
              <strong>
                {emailSettings?.senderEmail || "Set up your admin email"}
              </strong>

              <p>
                {emailSettings?.isVerified
                  ? "Your email account is ready to send organization invitations."
                  : "Configure your SMTP account to send invitations to your team."}
              </p>
            </div>
          </div>

          <button
            className="od-secondary od-full-button"
            onClick={() => changePage("email")}
          >
            {emailSettings?.isVerified
              ? "Manage email settings"
              : "Configure email"}
            <ArrowUpRight size={16} />
          </button>
        </section>
      </div>

      <section className="od-panel od-recent-panel">
        <div className="od-panel-heading">
          <div>
            <span className="od-eyebrow">LATEST UPDATES</span>
            <h3>Recent invitations</h3>
            <p>Track the latest people invited to your workspace.</p>
          </div>

          <button
            className="od-secondary"
            onClick={() => changePage("invitations")}
          >
            View all invitations <ArrowUpRight size={16} />
          </button>
        </div>

        <InvitationTable
          items={invitations.slice(0, 5)}
          onResend={resendInvitation}
          onCancel={cancelInvitation}
        />
      </section>
    </div>
  );

  const renderMembers = () => (
    <section className="od-panel od-page-panel">
      <SectionHeading
        eyebrow="PEOPLE & ACCESS"
        title="Organization members"
        description="Manage your team, update member details, and control account access."
        action={
          <button className="od-primary" onClick={() => openMemberModal()}>
            <Plus size={17} /> Add member
          </button>
        }
      />

      <div className="od-member-metrics">
        <div>
          <span>Total members</span>
          <strong>{displayUsers.length}</strong>
        </div>

        <div>
          <span>Managers</span>
          <strong>{memberRoleCounts.managers}</strong>
        </div>

        <div>
          <span>Finance team</span>
          <strong>{memberRoleCounts.finance}</strong>
        </div>

        <div>
          <span>Employees</span>
          <strong>{memberRoleCounts.employees}</strong>
        </div>

        <div>
          <span>Active members</span>
          <strong>{activeUsers}</strong>
        </div>

        <div>
          <span>Pending invitations</span>
          <strong>{pendingInvitations}</strong>
        </div>
      </div>

      {isShowingDemoEmployees && (
        <div className="od-demo-notice">
          <Sparkles size={17} />
          <span>The directory is filled to 56 records. Existing API members appear first; remaining sample profiles cover admin, managers, finance, HR, engineering, sales, marketing and operations. Sample rows are not saved to MongoDB and cannot be edited or deleted.</span>
        </div>
      )}

      <div className="od-search">
        <Search size={17} />
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search by name, email or position..."
        />
      </div>

      <div className="od-table-wrap">
        <table>
          <thead>
            <tr>
              <th>Member</th>
              <th>Email address</th>
              <th>Position</th>
              <th>Status</th>
              <th>Joined</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {filteredUsers.map(user => (
              <tr key={user.id || user._id}>
                <td>
                  <div className="od-table-person">
                    <div className="od-table-avatar">
                      {(user.first_name || user.email || "U")
                        .slice(0, 1)
                        .toUpperCase()}
                    </div>

                    <strong>
                      {[user.first_name, user.last_name]
                        .filter(Boolean)
                        .join(" ") || user.username || "Unnamed member"}
                    </strong>
                  </div>
                </td>

                <td>{user.email}</td>

                <td>
                  <span className="od-role-position">
                    {getUserPosition(user)}
                  </span>
                </td>

                <td>
                  <span className={`od-status ${
                    String(user.status).toUpperCase() === "ACTIVE"
                      ? "active"
                      : "inactive"
                  }`}>
                    {user.status || "UNKNOWN"}
                  </span>
                </td>

                <td>
                  {user.created_at
                    ? new Date(user.created_at).toLocaleDateString()
                    : "—"}
                </td>

                <td className="od-actions">
                  <button
                    title="Edit member"
                    onClick={() => !user.isDemo && openMemberModal(user)}
                    disabled={Boolean(user.isDemo)}
                  >
                    <Pencil size={16} />
                  </button>

                  <button
                    title="Deactivate member"
                    onClick={() => !user.isDemo && deactivateMember(user)}
                    disabled={Boolean(user.isDemo)}
                  >
                    <Trash2 size={16} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {!filteredUsers.length && <Empty text="No members found." />}
      </div>
    </section>
  );

  const renderRoles = () => (
    <section className="od-panel od-page-panel">
      <SectionHeading
        eyebrow="ACCESS CONTROL"
        title="Roles & permissions"
        description="Define access levels and manage what each role can do."
        action={
          <button className="od-primary" onClick={() => openRoleModal()}>
            <Plus size={17} /> Create role
          </button>
        }
      />

      <div className="od-member-metrics od-role-metrics">
        <div><span>Total role profiles</span><strong>{displayRoles.length}</strong></div>
        <div><span>Admin roles</span><strong>{displayRoles.filter(role => /admin|owner/i.test(role.name)).length}</strong></div>
        <div><span>Manager roles</span><strong>{displayRoles.filter(role => /manager|lead/i.test(role.name)).length}</strong></div>
        <div><span>Finance roles</span><strong>{displayRoles.filter(role => /finance|account|payroll/i.test(role.name)).length}</strong></div>
      </div>
      <div className="od-role-grid">
        {displayRoles.map(role => (
          <article className="od-role-card" key={role.id || role._id}>
            <div className="od-role-card-top">
              <span
                className="od-role-dot"
                style={{ background: role.color || "#4169e1" }}
              />

              <span className="od-role-permission-count">
                {(role.permissions || []).length} permissions
              </span>
            </div>

            <h3>{role.name}</h3>
            <p>
              {role.description || "No description provided for this role."}
            </p>

            <div className="od-role-tags">
              {(role.permissions || []).slice(0, 3).map(permission => (
                <span key={permission}>{permission}</span>
              ))}

              {(role.permissions || []).length > 3 && (
                <span>+{role.permissions.length - 3} more</span>
              )}
            </div>

            <div className="od-role-footer">
              {(role.isSystem || role.system) && (
                <span className="od-system-label">
                  <LockKeyhole size={13} /> System role
                </span>
              )}

              <div className="od-role-actions">
                <button
                  className="od-secondary"
                  onClick={() => !role.isDemo && openRoleModal(role)}
                  disabled={Boolean(role.isDemo)}
                >
                  <Pencil size={15} /> Edit
                </button>

                <button
                  className="od-danger-btn"
                  disabled={role.isDemo || role.isSystem || role.system}
                  onClick={() => deleteRole(role)}
                >
                  <Trash2 size={15} /> Delete
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>

      {isShowingDemoRoles && <div className="od-demo-notice"><Sparkles size={17} /><span>Showing 56 illustrative role profiles across administration, management, finance, HR, engineering, sales, operations and support. These sample roles are not saved to MongoDB.</span></div>}
    </section>
  );

  const renderInvitations = () => (
    <section className="od-panel od-page-panel">
      <SectionHeading
        eyebrow="TEAM ONBOARDING"
        title="Invitations"
        description="Invite new people and monitor their onboarding progress."
        action={
          <button className="od-primary" onClick={() => setModal("invite")}>
            <Send size={17} /> Send invitation
          </button>
        }
      />

      <div className="od-member-metrics">
        <div>
          <span>Total invitations</span>
          <strong>{displayInvitations.length}</strong>
        </div>

        <div>
          <span>Pending</span>
          <strong>{pendingInvitations}</strong>
        </div>

        <div>
          <span>Accepted</span>
          <strong>{acceptedInvitations}</strong>
        </div>
      </div>

      {!emailSettings?.isVerified && (
        <div className="od-alert">
          <AlertCircle size={19} />

          <div>
            <strong>Email configuration required</strong>
            <p>Verify your own email account before sending invitations.</p>

            <button
              className="od-inline-link"
              onClick={() => changePage("email")}
            >
              Configure email <ChevronRight size={15} />
            </button>
          </div>
        </div>
      )}

      <div className="od-search">
        <Search size={17} />
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search invitations..."
        />
      </div>

      {isShowingDemoInvitations && <div className="od-demo-notice"><Sparkles size={17} /><span>Showing 56 illustrative invitation records with pending, accepted and expired states. These are sample records, not emails actually sent or database invitations.</span></div>}
      <InvitationTable
        items={filteredInvitations}
        onResend={item => !item.isDemo && resendInvitation(item)}
        onCancel={item => !item.isDemo && cancelInvitation(item)}
      />
    </section>
  );

  const renderOrganization = () => (
    <section className="od-panel od-page-panel">
      <SectionHeading
        eyebrow="COMPANY PROFILE"
        title="Organization profile"
        description="Maintain your organization's identity and contact information."
        action={
          <button
            className="od-secondary"
            onClick={() => setEditingOrg(!editingOrg)}
          >
            <Pencil size={16} />
            {editingOrg ? "Cancel editing" : "Edit details"}
          </button>
        }
      />

      <div className="od-org-banner">
        <div className="od-org-banner-avatar">
          {organization.name
            ? organization.name.slice(0, 1).toUpperCase()
            : "T"}
        </div>

        <div>
          <span className="od-eyebrow">ORGANIZATION</span>
          <h3>{organization.name || "Your organization"}</h3>
          <p>{organization.industry || "Add your industry"}</p>
        </div>

        <span className={`od-status ${
          organization.status === "ACTIVE" ? "active" : "pending"
        }`}>
          {organization.status || "ACTIVE"}
        </span>
      </div>

      <div className="od-admin-profile-card">
        <div className="od-admin-profile-avatar">{displayName.slice(0, 1).toUpperCase()}</div>
        <div className="od-admin-profile-copy"><span className="od-eyebrow">PRIMARY ADMINISTRATOR</span><h3>{displayName}</h3><p>{currentUser.email || "Add the administrator email to your account profile"}</p></div>
        <span className="od-admin-tag"><ShieldCheck size={14} /> Workspace owner</span>
      </div>
      <div className="od-org-details-grid">
        <article><span>Administrator contact</span><strong>{currentUser.email || organization.admin_email || "mahesh.admin@apextechnologies.example"}</strong><small>Primary workspace owner</small></article>
        <article><span>Registration reference</span><strong>{organization.registration_number || "APX-2026-0056"}</strong><small>Company registration</small></article>
        <article><span>Tax registration</span><strong>{organization.tax_id || "36AAACA1234A1Z5"}</strong><small>Business tax reference</small></article>
        <article><span>Founded / timezone</span><strong>{organization.founded || "2018"}</strong><small>{organization.timezone || "Asia/Kolkata"}</small></article>
      </div>

      <form onSubmit={saveOrganization} className="od-form od-org-form">
        <div className="od-form-section-title">
          <h3>Company information</h3>
          <p>Basic details about your organization.</p>
        </div>

        <div className="od-form-grid">
          <Input label="Administrator name" value={displayName} disabled />
          <Input label="Administrator email" type="email" value={currentUser.email || ""} disabled />
          <Input
            label="Organization name"
            required
            disabled={!editingOrg}
            value={organization.name}
            onChange={e => setOrganization({
              ...organization,
              name: e.target.value
            })}
          />

          <Input
            label="Industry"
            disabled={!editingOrg}
            value={organization.industry}
            onChange={e => setOrganization({
              ...organization,
              industry: e.target.value
            })}
          />

          <Input
            label="Company size"
            disabled={!editingOrg}
            value={organization.company_size}
            onChange={e => setOrganization({
              ...organization,
              company_size: e.target.value
            })}
          />

          <Input
            label="Website"
            disabled={!editingOrg}
            value={organization.website}
            onChange={e => setOrganization({
              ...organization,
              website: e.target.value
            })}
          />

          <Input
            label="Contact email"
            type="email"
            required
            disabled={!editingOrg}
            value={organization.contact_email}
            onChange={e => setOrganization({
              ...organization,
              contact_email: e.target.value
            })}
          />

          <Input
            label="Phone"
            disabled={!editingOrg}
            value={organization.phone}
            onChange={e => setOrganization({
              ...organization,
              phone: e.target.value
            })}
          />
        </div>

        <Field label="Business address">
          <textarea
            disabled={!editingOrg}
            rows="3"
            value={organization.address}
            onChange={e => setOrganization({
              ...organization,
              address: e.target.value
            })}
          />
        </Field>

        {editingOrg && (
          <div className="od-form-actions">
            <button className="od-primary" disabled={loading}>
              {loading ? "Saving..." : "Save organization"}
            </button>
          </div>
        )}
      </form>
    </section>
  );

  const renderEmail = () => (
    <section className="od-panel od-page-panel">
      <SectionHeading
        eyebrow="COMMUNICATIONS"
        title="Admin email settings"
        description="Connect your email account to send organization invitations."
        action={
          <span className={`od-status ${
            emailSettings?.isVerified ? "active" : "pending"
          }`}>
            {emailSettings?.isVerified ? "Verified" : "Not verified"}
          </span>
        }
      />

      <div className="od-email-banner">
        <div className="od-email-banner-icon">
          <Mail size={25} />
        </div>

        <div>
          <strong>{emailForm.senderName || "Apex Technologies Admin"}</strong>
          <p>
            Sender: {emailForm.senderEmail || "admin@apextechnologies.example"}. Provider: {String(emailForm.provider || "gmail").toUpperCase()}. Host: {emailForm.smtpHost || "smtp.gmail.com"}:{emailForm.smtpPort || 587}. Add your real SMTP password before saving. Sample account details are placeholders only.
          </p>
        </div>

        <div className="od-email-banner-status">
          <span className={emailSettings?.isVerified ? "verified" : ""}>
            {emailSettings?.isVerified ? "Connected" : "Not connected"}
          </span>
        </div>
      </div>

      <div className="od-email-details-grid">
        <article><span>Workspace sender</span><strong>{emailForm.senderName || "Apex Technologies Admin"}</strong><small>{emailForm.senderEmail || "admin@apextechnologies.example"}</small></article>
        <article><span>SMTP provider</span><strong>{String(emailForm.provider || "gmail").toUpperCase()}</strong><small>{emailForm.smtpHost || "smtp.gmail.com"}</small></article>
        <article><span>SMTP port</span><strong>{emailForm.smtpPort || 587}</strong><small>{emailForm.smtpSecure ? "SSL / TLS enabled" : "STARTTLS / secure transport"}</small></article>
        <article><span>Delivery status</span><strong>{emailSettings?.isVerified ? "Verified" : "Awaiting verification"}</strong><small>Sample settings are not connected until saved and verified.</small></article>
      </div>

      <form onSubmit={saveEmailSettings} className="od-form od-email-form">
        <div className="od-form-section-title">
          <h3>SMTP configuration</h3>
          <p>Enter the credentials for your outgoing email provider.</p>
        </div>

        <div className="od-form-grid">
          <Select
            label="Email provider"
            value={emailForm.provider}
            onChange={e => {
              const provider = e.target.value;

              setEmailForm(old => ({
                ...old,
                provider,
                smtpHost: provider === "gmail"
                  ? "smtp.gmail.com"
                  : provider === "outlook"
                    ? "smtp.office365.com"
                    : ""
              }));
            }}
          >
            <option value="gmail">Gmail</option>
            <option value="outlook">Outlook</option>
            <option value="custom">Custom SMTP</option>
          </Select>

          <Input
            label="Sender name"
            required
            value={emailForm.senderName}
            onChange={e => setEmailForm({
              ...emailForm,
              senderName: e.target.value
            })}
          />

          <Input
            label="Sender email"
            type="email"
            required
            value={emailForm.senderEmail}
            onChange={e => setEmailForm({
              ...emailForm,
              senderEmail: e.target.value
            })}
          />

          <Input
            label="SMTP host"
            required
            value={emailForm.smtpHost}
            onChange={e => setEmailForm({
              ...emailForm,
              smtpHost: e.target.value
            })}
          />

          <Input
            label="SMTP port"
            type="number"
            required
            value={emailForm.smtpPort}
            onChange={e => setEmailForm({
              ...emailForm,
              smtpPort: e.target.value
            })}
          />

          <Input
            label="SMTP username"
            required
            value={emailForm.smtpUsername}
            onChange={e => setEmailForm({
              ...emailForm,
              smtpUsername: e.target.value
            })}
          />

          <Field label={emailSettings
            ? "New SMTP password (leave blank to keep existing)"
            : "Gmail App Password / SMTP password"}
          >
            <div className="od-password">
              <input
                required={!emailSettings}
                type={showPassword ? "text" : "password"}
                value={emailForm.smtpPassword}
                onChange={e => setEmailForm({
                  ...emailForm,
                  smtpPassword: e.target.value
                })}
                autoComplete="new-password"
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword
                  ? <EyeOff size={17} />
                  : <Eye size={17} />}
              </button>
            </div>
          </Field>
        </div>

        <label className="od-check od-secure-check">
          <input
            type="checkbox"
            checked={Boolean(emailForm.smtpSecure)}
            onChange={e => setEmailForm({
              ...emailForm,
              smtpSecure: e.target.checked
            })}
          />
          Use secure SMTP connection (SSL/TLS)
        </label>

        <div className="od-security-note">
          <LockKeyhole size={17} />
          <p>
            Your SMTP password is sent directly to your backend for secure
            storage. It is not displayed after saving.
          </p>
        </div>

        <div className="od-form-actions">
          <button className="od-primary" disabled={loading}>
            {loading ? "Verifying..." : "Verify and save email"}
          </button>

          {emailSettings && (
            <button
              type="button"
              className="od-danger-btn"
              onClick={deleteEmailSettings}
            >
              <Trash2 size={16} /> Remove email configuration
            </button>
          )}
        </div>
      </form>
    </section>
  );

  const renderActivity = () => {
    const visibleLogs = [...auditEvents, ...DEMO_AUDIT_LOGS];
    return (
      <section className="od-panel od-page-panel">
        <SectionHeading eyebrow="SECURITY & COMPLIANCE" title="Audit logs" description="See workspace activity with exact local date and time details." action={<button className="od-secondary" onClick={refresh}><RefreshCw size={16} /> Refresh live data</button>} />
        <div className="od-demo-notice"><Activity size={17} /><span>Session start events below are recorded in this browser. Sample events are labelled as preview data. For organization-wide login history across devices, add a backend audit event in your authentication login route.</span></div>
        <div className="od-audit-summary"><div><small>Recorded in this browser</small><strong>{auditEvents.length}</strong></div><div><small>Preview activity</small><strong>{DEMO_AUDIT_LOGS.length}</strong></div><div><small>Latest session</small><strong>{auditEvents[0] ? new Date(auditEvents[0].createdAt).toLocaleTimeString([], {hour:"2-digit",minute:"2-digit"}) : "—"}</strong></div></div>
        <div className="od-log-list">
          {visibleLogs.map(log => {
            const date = new Date(log.createdAt || log.created_at || Date.now());
            return <article className="od-log-row" key={log.id || log._id}>
              <div className="od-log-avatar">{String(log.actor || "U").slice(0, 1)}</div>
              <div className="od-log-main"><strong>{log.actor || log.userName || "Workspace member"}</strong><span>{log.action || log.event || "Activity"}</span><small>{log.email ? `${log.email} · ` : ""}{log.category || "Activity"} · {date.toLocaleDateString(undefined,{day:"2-digit",month:"short",year:"numeric"})} at {date.toLocaleTimeString(undefined,{hour:"2-digit",minute:"2-digit",second:"2-digit"})} · {log.source || "Preview data"}</small></div>
              <span className={`od-log-status ${log.status === "Success" ? "success" : "review"}`}>{log.status || "Success"}</span>
            </article>;
          })}
        </div>
      </section>
    );
  };

  const renderChat = () => (
    <section className="od-panel od-page-panel od-chat-panel">
      <SectionHeading eyebrow="TEAM COLLABORATION" title="Workspace chat" description="A lightweight local preview of team messaging and file sharing." />
      <div className="od-demo-notice"><MessageSquare size={17} /><span>Chat is currently a front-end preview. Messages and attachments stay in this browser session; no chat backend endpoint has been added.</span></div>
      <div className="od-chat-shell">
        <div className="od-chat-top"><div className="od-chat-room-icon"><MessageSquare size={18} /></div><div><strong># general</strong><small>Workspace-wide conversation · local preview</small></div><span className="od-live-pill">Preview</span></div>
        <div className="od-chat-messages">
          {chatMessages.map(message => (
            <div className={`od-chat-message ${message.from === "user" ? "mine" : ""}`} key={message.id}>
              <div className="od-chat-message-avatar">{message.from === "user" ? displayName.slice(0,1).toUpperCase() : <Bot size={17} />}</div>
              <div className="od-chat-bubble"><div className="od-chat-meta"><strong>{message.from === "user" ? "You" : "TenantOS assistant"}</strong><small>{message.time}</small></div><p>{message.text}</p>{message.files && <div className="od-chat-attachment"><Paperclip size={14} />{message.files}</div>}</div>
            </div>
          ))}
        </div>
        {chatFiles.length > 0 && <div className="od-chat-pending-files">{chatFiles.map((file, index) => <span key={`${file.name}-${index}`}><Paperclip size={13} />{file.name}<button type="button" onClick={() => setChatFiles(old => old.filter((_, i) => i !== index))}><X size={13} /></button></span>)}</div>}
        <form className="od-chat-compose" onSubmit={sendChatMessage}>
          <label className="od-attach-btn" title="Attach files"><Paperclip size={19} /><input type="file" multiple onChange={addChatFiles} /></label>
          <input value={chatInput} onChange={e => setChatInput(e.target.value)} placeholder="Write a message to your workspace..." />
          <button className="od-primary" type="submit"><SendHorizontal size={17} /> Send</button>
        </form>
        <small className="od-chat-hint">Attach documents, images, or PDFs. Demo mode stores only filenames and message text locally.</small>
      </div>
    </section>
  );

  const renderInstructions = () => (
    <section className="od-panel od-page-panel">
      <SectionHeading eyebrow="WORKSPACE GOVERNANCE" title="Workspace instructions" description="Set shared guidelines for communication, collaboration, and file handling." />
      <div className="od-instruction-layout">
        <div className="od-instruction-card">
          <div className="od-instruction-icon"><FileText size={22} /></div>
          <h3>Team guidelines</h3>
          <p>Keep important operating principles visible to workspace members. These settings are saved in this browser until a backend settings endpoint is connected.</p>
          <label className="od-field"><span>Instructions for this workspace</span><textarea rows={9} value={workspaceInstructions} onChange={e => setWorkspaceInstructions(e.target.value)} placeholder="Write your workspace instructions..." /></label>
          <div className="od-form-actions"><button className="od-primary" type="button" onClick={() => { localStorage.setItem("tenantos-instructions", workspaceInstructions); setSavedInstructions(workspaceInstructions); notify("Workspace instructions saved in this browser."); }}>Save instructions</button><button className="od-secondary" type="button" onClick={() => setWorkspaceInstructions(savedInstructions)}>Discard changes</button></div>
        </div>
        <aside className="od-instruction-tips"><h3>Suggested guidelines</h3><ul><li>Use clear, respectful communication.</li><li>Do not share passwords or API keys in chat.</li><li>Store documents in the correct project folder.</li><li>Grant access using the least-privilege principle.</li><li>Escalate security concerns to an administrator.</li></ul></aside>
      </div>
    </section>
  );

  const renderBranding = () => (
    <section className="od-panel od-page-panel">
      <SectionHeading eyebrow="WORKSPACE IDENTITY" title="Branding & appearance" description="Personalize the workspace name, logo, theme, and accent color." />
      <div className="od-branding-grid">
        <div className="od-branding-card">
          <h3>Brand identity</h3><p>Preview your organization’s visual identity in the dashboard.</p>
          <div className="od-brand-preview">
            <div className="od-brand-preview-logo">{brandLogo ? <img src={brandLogo} alt="Workspace logo preview" /> : <span>{(brandName || organization.name || "T").slice(0,1).toUpperCase()}</span>}</div>
            <div><strong>{brandName || organization.name || "Your workspace"}</strong><small>Organization workspace</small></div>
          </div>
          <label className="od-field"><span>Workspace display name</span><input value={brandName} onChange={e => setBrandName(e.target.value)} placeholder="Your brand name" /></label>
          <label className="od-upload-box"><ImagePlus size={22} /><strong>Upload brand logo</strong><small>PNG, JPG, SVG or WEBP · up to 3 MB</small><input type="file" accept="image/*" onChange={handleBrandLogo} /></label>
          {brandLogo && <button type="button" className="od-text-button" onClick={() => setBrandLogo("")}>Remove logo</button>}
          <div className="od-demo-notice"><AlertCircle size={16} /><span>Logo and display name are currently preview-only. Persist them through a tenant branding API when available.</span></div>
        </div>
        <div className="od-branding-card">
          <h3>Theme preferences</h3><p>Choose a workspace appearance. Your selection is saved in this browser.</p>
          <div className="od-theme-options">
            {[["light","Light",Sun],["dark","Dark",Moon],["system","System",Monitor]].map(([value,label,Icon]) => <button type="button" key={value} className={`od-theme-option ${theme === value ? "selected" : ""}`} onClick={() => setTheme(value)}><Icon size={20} /><strong>{label}</strong><span>{theme === value ? "Selected" : "Apply theme"}</span></button>)}
          </div>
          <label className="od-field od-color-field"><span>Brand accent color</span><div><input type="color" value={accent} onChange={e => setAccent(e.target.value)} /><code>{accent.toUpperCase()}</code></div></label>
          <div className="od-color-presets"><span>Premium color palettes</span><div>{[["Ocean navy","#183B66"],["Royal blue","#315FE8"],["Midnight","#172554"],["Teal","#0F8B8D"],["Violet","#7655D9"],["Emerald","#168568"],["Slate","#475569"],["Coral","#E46D5B"]].map(([name,color])=><button type="button" key={color} title={name} aria-label={name} className={accent===color?"active":""} style={{"--swatch":color}} onClick={()=>setAccent(color)} />)}</div></div>
          <button type="button" className="od-secondary" onClick={() => { setTheme("light"); setAccent("#3978e8"); }}>Reset appearance</button>
        </div>
      </div>
    </section>
  );


  const renderUnavailable = name => name === "Billing" ? (
    <section className="od-page-content">
      <section className="od-panel od-page-panel">
        <SectionHeading eyebrow="PLAN & USAGE" title="Workspace billing" description="Review the sample subscription, member capacity and usage overview." />
        <div className="od-billing-hero"><div><span className="od-eyebrow">CURRENT PLAN</span><h2>Business Plus</h2><p>Premium workspace plan · illustrative billing data</p><strong>₹24,999 <small>/ month</small></strong></div><span className="od-status active">Active preview</span></div>
        <div className="od-member-metrics"><div><span>Included seats</span><strong>56</strong></div><div><span>Assigned members</span><strong>56</strong></div><div><span>Storage allocation</span><strong>56 GB</strong></div><div><span>Billing cycle</span><strong>12 months</strong></div></div>
        <div className="od-billing-grid"><article><span className="od-eyebrow">SEAT UTILIZATION</span><h3>56 / 60 seats</h3><div className="od-progress"><span style={{width:"93%"}} /></div><p>93% of the illustrative seat allocation is in use.</p></article><article><span className="od-eyebrow">STORAGE UTILIZATION</span><h3>38 / 56 GB</h3><div className="od-progress"><span style={{width:"68%"}} /></div><p>Documents, shared files and workspace assets.</p></article><article><span className="od-eyebrow">NEXT INVOICE</span><h3>28 Jan 2027</h3><p>Sample invoice schedule. No payment method is connected.</p></article></div>
        <div className="od-demo-notice"><Sparkles size={17}/><span>Billing values are illustrative UI data only. Connect a billing provider and backend subscription endpoints before accepting payments.</span></div>
      </section>
    </section>
  ) : (
    <section className="od-panel od-page-panel">
      <SectionHeading eyebrow="WORKSPACE SECURITY" title="Workspace settings" description="Review access, security and notification preferences for this organization." />
      <div className="od-settings-grid">
        <article><span className="od-settings-icon"><ShieldCheck size={20}/></span><div><h3>Authentication & access</h3><p>Role-based access control is enabled for workspace members.</p><strong>56 sample member accounts</strong></div><span className="od-status active">Enabled</span></article>
        <article><span className="od-settings-icon"><LockKeyhole size={20}/></span><div><h3>Tenant isolation</h3><p>Organization data is scoped to the active tenant context.</p><strong>Tenant workspace protection</strong></div><span className="od-status active">Enabled</span></article>
        <article><span className="od-settings-icon"><Mail size={20}/></span><div><h3>Email notifications</h3><p>Invitation and account notifications use the configured admin SMTP service.</p><strong>{emailSettings?.isVerified ? "Email verified" : "Verification required"}</strong></div><span className={`od-status ${emailSettings?.isVerified ? "active" : "pending"}`}>{emailSettings?.isVerified ? "Ready" : "Pending"}</span></article>
        <article><span className="od-settings-icon"><Palette size={20}/></span><div><h3>Appearance</h3><p>Choose the workspace theme and brand accent color.</p><strong>{theme} theme · {accent.toUpperCase()}</strong></div><button className="od-secondary" onClick={() => changePage("branding")}>Customize</button></article>
        <article><span className="od-settings-icon"><Activity size={20}/></span><div><h3>Audit history</h3><p>Review sign-in and workspace activity records.</p><strong>58 sample audit events</strong></div><button className="od-secondary" onClick={() => changePage("activity")}>View logs</button></article>
        <article><span className="od-settings-icon"><Users size={20}/></span><div><h3>Member administration</h3><p>Review user accounts, roles and invitation status.</p><strong>56 member records · 56 role profiles</strong></div><button className="od-secondary" onClick={() => changePage("members")}>Manage members</button></article>
      </div>
      <div className="od-demo-notice"><Sparkles size={17}/><span>Security and access cards describe the dashboard configuration. Production enforcement must be validated in your backend middleware and database policies.</span></div>
    </section>
  );

  return (
    <div className={`od-layout od-theme-${theme}`} style={{ "--od-accent": accent }}>
      {mobileOpen && (
        <div
          className="od-mobile-overlay"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <aside className={`od-sidebar ${mobileOpen ? "open" : ""}`}>
        <div className="od-brand">
          <div className="od-brand-icon">
            {brandLogo ? <img src={brandLogo} alt="Workspace logo" /> : <span>{(brandName || "T").slice(0,1).toUpperCase()}</span>}
          </div>

          <div className="od-brand-text">
            <strong>{brandName || "TenantOS"}</strong>
            <small>Organization Suite</small>
          </div>

          <button
            className="od-close-mobile"
            onClick={() => setMobileOpen(false)}
            aria-label="Close navigation"
          >
            <X size={20} />
          </button>
        </div>

        <div className="od-workspace-switcher">
          <div className="od-workspace-avatar">
            {brandLogo ? <img src={brandLogo} alt="" /> : (organization.name ? organization.name.slice(0, 1).toUpperCase() : "T")}
          </div>

          <div>
            <strong>{organization.name || "My workspace"}</strong>
            <small>Organization workspace</small>
          </div>

          <ChevronRight size={15} />
        </div>

        <div className="od-nav-label">WORKSPACE</div>

        <nav className="od-navigation">
          {DEFAULT_NAV.map(item => {
            const Icon = item.icon;

            return (
              <button
                key={item.id}
                className={`od-nav-item ${
                  page === item.id ? "selected" : ""
                }`}
                onClick={() => changePage(item.id)}
              >
                <Icon size={18} />
                <span>{item.label}</span>

                {item.id === "invitations" && pendingInvitations > 0 && (
                  <small className="od-nav-count">
                    {pendingInvitations}
                  </small>
                )}

                <ChevronRight className="od-nav-arrow" size={15} />
              </button>
            );
          })}
        </nav>

        <div className="od-sidebar-help">
          <div className="od-help-icon">
            <CircleHelp size={18} />
          </div>

          <strong>Need assistance?</strong>
          <p>Manage your workspace with confidence.</p>
        </div>

        <div className="od-sidebar-bottom">
          <div className="od-user">
            <div className="od-user-avatar">
              {displayName.slice(0, 1).toUpperCase()}
            </div>

            <div className="od-user-info">
              <strong>{displayName}</strong>
              <small>Administrator</small>
            </div>

            <MoreHorizontal size={18} />
          </div>

          <button
            className="od-logout"
            onClick={() => {
              localStorage.removeItem("accessToken");
              localStorage.removeItem("token");
              localStorage.removeItem("authToken");
              window.location.href = "/login";
            }}
          >
            <LogOut size={17} /> Sign out
          </button>
        </div>
      </aside>

      <main className="od-main">
        <header className="od-header">
          <div className="od-header-left">
            <button
              className="od-menu-btn"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation"
            >
              <Menu size={21} />
            </button>

            <div>
              <div className="od-breadcrumb">
                <span>TenantOS</span>
                <ChevronRight size={13} />
                <strong>{title}</strong>
              </div>

              <h1>{title}</h1>
            </div>
          </div>

          <div className="od-header-right">
            <div className="od-header-date">
              <CalendarDays size={16} />

              <span>
                {new Date().toLocaleDateString(undefined, {
                  month: "short",
                  day: "numeric",
                  year: "numeric"
                })}
              </span>
            </div>

            <button
              className="od-icon-btn od-refresh-btn"
              onClick={refresh}
              title="Refresh data"
            >
              <RefreshCw
                size={18}
                className={loading ? "od-spin" : ""}
              />
            </button>

            <div className="od-header-avatar">
              {displayName.slice(0, 1).toUpperCase()}
            </div>
          </div>
        </header>

        <div className="od-content">
          {error && (
            <div className="od-message error">
              <AlertCircle size={17} />
              <span>{error}</span>
              <button onClick={() => setError("")}>
                <X size={16} />
              </button>
            </div>
          )}

          {notice && (
            <div className="od-message success">
              <CheckCircle size={17} />
              <span>{notice}</span>
            </div>
          )}

          {loading && (
            <div className="od-loading">
              <span />
              Loading workspace data...
            </div>
          )}

          {page === "overview" && renderOverview()}
          {page === "members" && renderMembers()}
          {page === "roles" && renderRoles()}
          {page === "invitations" && renderInvitations()}
          {page === "organization" && renderOrganization()}
          {page === "email" && renderEmail()}
          {page === "activity" && renderActivity()}
          {page === "chat" && renderChat()}
          {page === "instructions" && renderInstructions()}
          {page === "branding" && renderBranding()}
          {page === "billing" && renderUnavailable("Billing")}
          {page === "settings" && renderUnavailable("Settings")}
        </div>
      </main>

      {modal === "member" && (
        <Modal
          title={editingUser ? "Edit member" : "Add a new member"}
          onClose={() => setModal("")}
        >
          <form className="od-form" onSubmit={saveMember}>
            <div className="od-form-grid">
              <Input
                label="First name"
                required
                value={memberForm.firstName}
                onChange={e => setMemberForm({
                  ...memberForm,
                  firstName: e.target.value
                })}
              />

              <Input
                label="Last name"
                required
                value={memberForm.lastName}
                onChange={e => setMemberForm({
                  ...memberForm,
                  lastName: e.target.value
                })}
              />

              <Input
                label="Email address"
                type="email"
                required
                disabled={Boolean(editingUser)}
                value={memberForm.email}
                onChange={e => setMemberForm({
                  ...memberForm,
                  email: e.target.value
                })}
              />

              {!editingUser && (
                <Input
                  label="Temporary password"
                  type="password"
                  required
                  minLength={8}
                  value={memberForm.password}
                  onChange={e => setMemberForm({
                    ...memberForm,
                    password: e.target.value
                  })}
                />
              )}
            </div>

            <div className="od-form-actions">
              <button className="od-primary" disabled={loading}>
                {editingUser ? "Save changes" : "Create member"}
              </button>

              <button
                type="button"
                className="od-secondary"
                onClick={() => setModal("")}
              >
                Cancel
              </button>
            </div>
          </form>
        </Modal>
      )}

      {modal === "role" && (
        <Modal
          title={editingRole ? "Edit role" : "Create a role"}
          onClose={() => setModal("")}
        >
          <form className="od-form" onSubmit={saveRole}>
            <Input
              label="Role name"
              required
              value={roleForm.name}
              onChange={e => setRoleForm({
                ...roleForm,
                name: e.target.value
              })}
            />

            <Field label="Description">
              <textarea
                rows="2"
                value={roleForm.description}
                onChange={e => setRoleForm({
                  ...roleForm,
                  description: e.target.value
                })}
              />
            </Field>

            <Input
              label="Role color"
              type="color"
              value={roleForm.color}
              onChange={e => setRoleForm({
                ...roleForm,
                color: e.target.value
              })}
            />

            <div className="od-permissions">
              <div className="od-form-section-title">
                <h3>Permissions</h3>
                <p>Select the permissions assigned to this role.</p>
              </div>

              <div className="od-permission-grid">
                {PERMISSIONS.map(permission => (
                  <label key={permission} className="od-check">
                    <input
                      type="checkbox"
                      checked={roleForm.permissions.includes(permission)}
                      onChange={() => togglePermission(permission)}
                    />
                    {permission}
                  </label>
                ))}
              </div>
            </div>

            <div className="od-form-actions">
              <button className="od-primary" disabled={loading}>
                Save role
              </button>

              <button
                type="button"
                className="od-secondary"
                onClick={() => setModal("")}
              >
                Cancel
              </button>
            </div>
          </form>
        </Modal>
      )}

      {modal === "invite" && (
        <Modal
          title="Invite a new member"
          onClose={() => setModal("")}
        >
          <form className="od-form" onSubmit={sendInvitation}>
            <div className="od-invite-info">
              <div className="od-invite-icon">
                <Mail size={20} />
              </div>

              <p>
                The email will include your organization's invitation
                acceptance link and the selected role. You can withdraw
                a pending invitation later; the delivered email itself
                cannot be recalled from the recipient's inbox.
              </p>
            </div>

            <Input
              label="Full name"
              required
              value={inviteForm.name}
              onChange={e => setInviteForm({
                ...inviteForm,
                name: e.target.value
              })}
            />

            <Input
              label="Email address"
              type="email"
              required
              value={inviteForm.email}
              onChange={e => setInviteForm({
                ...inviteForm,
                email: e.target.value
              })}
            />

            <Select
              label="Assign role"
              required
              value={inviteForm.roleId}
              onChange={e => setInviteForm({
                ...inviteForm,
                roleId: e.target.value
              })}
            >
              <option value="">Select a role</option>
              <option value="owner">Organization Owner</option>
              <option value="admin">Administrator</option>
              <option value="manager">Manager</option>
              <option value="finance">Finance</option>
              <option value="employee">Employee</option>

              {displayRoles.map(role => (
                <option
                  key={role.id || role._id}
                  value={role.id || role._id}
                >
                  {role.name}
                </option>
              ))}
            </Select>

            {!emailSettings?.isVerified && (
              <div className="od-message error">
                <AlertCircle size={16} />
                Configure and verify your admin email before sending.
              </div>
            )}

            <div className="od-invite-link-preview">
              <span>Invitation acceptance page</span>

              <code>{buildInvitationLoginUrl()}</code>

              <small>
                The backend invitation email should append the secure
                invitation token to this page URL.
              </small>
            </div>

            <div className="od-form-actions">
              <button
                className="od-primary"
                disabled={
                  loading ||
                  !emailSettings?.isVerified ||
                  !inviteForm.roleId
                }
              >
                <Send size={16} />
                {loading ? "Sending invitation..." : "Send invitation"}
              </button>

              <button
                type="button"
                className="od-secondary"
                onClick={() => setModal("")}
              >
                Cancel
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}

function InvitationTable({ items, onResend, onCancel }) {
  if (!items.length) {
    return <Empty text="No invitations found." />;
  }

  return (
    <div className="od-table-wrap">
      <table>
        <thead>
          <tr>
            <th>Invitee</th>
            <th>Email address</th>
            <th>Role</th>
            <th>Status</th>
            <th>Expires</th>
            <th>Actions</th>
          </tr>
        </thead>

        <tbody>
          {items.map(item => {
            const status = String(
              item.status || "pending"
            ).toLowerCase();

            const id = item.id || item._id;

            return (
              <tr key={id}>
                <td>
                  <div className="od-table-person">
                    <div className="od-table-avatar od-invite-avatar">
                      {(item.name || item.email || "U")
                        .slice(0, 1)
                        .toUpperCase()}
                    </div>

                    <strong>{item.name || "Invited user"}</strong>
                  </div>
                </td>

                <td>{item.email}</td>

                <td>
                  {item.roleName || item.role?.name || "—"}
                </td>

                <td>
                  <span className={`od-status ${
                    status === "pending"
                      ? "pending"
                      : status === "accepted"
                        ? "active"
                        : "inactive"
                  }`}>
                    {status}
                  </span>
                </td>

                <td>
                  {item.expiresAt
                    ? new Date(item.expiresAt).toLocaleDateString()
                    : "—"}
                </td>

                <td className="od-actions">
                  {status === "pending" && (
                    <>
                      <button
                        title="Resend invitation"
                        onClick={() => onResend(item)}
                      >
                        <Send size={16} />
                      </button>

                      <button
                        title="Withdraw invitation and revoke its link"
                        aria-label={`Withdraw invitation for ${item.email}`}
                        onClick={() => onCancel(item)}
                      >
                        <X size={16} />
                      </button>
                    </>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
