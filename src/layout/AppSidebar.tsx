import { useSidebar } from "@/context/SidebarContext";
import { useAuth } from "@/context/AuthContext";
import { getDefaultRouteForRole } from "@/config/permissions";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link, useLocation } from "react-router";
import {
  BellAltIcon,
  BoxCubeIcon,
  CalenderIcon,
  CheckLineIcon,
  ChevronDownIcon,
  DocsIcon,
  DollarLineIcon,
  FolderIcon,
  GridIcon,
  GroupIcon,
  HorizontaLDots,
  MultiUserIcon,
  PieChartIcon,
  ShootingStarIcon,
  TaskIcon,
  TimeIcon,
  UserCircleIcon,
  UserMoneyIcon,
} from "../icons";
import { cn } from "../utils";

type NavItem = {
  name: string;
  key?: string;
  icon: React.ReactNode;
  path?: string;
  new?: boolean;
  target?: string;
  subItems?: {
    name: string;
    key?: string;
    path: string;
    pro?: boolean;
    new?: boolean;
    target?: string;
  }[];
};

const navItems: NavItem[] = [
  {
    icon: <GridIcon fontSize={24} />,
    name: "Dashboard",
    key: "dashboard",
    path: "/dashboard",
  },
  {
    icon: <TimeIcon fontSize={24} />,
    name: "Academic Sessions",
    path: "/admin/sessions",
  },
  {
    icon: <FolderIcon fontSize={24} />,
    name: "Academics: Depts, Darjas & Subjects",
    path: "/admin/academics",
  },
  {
    icon: <GroupIcon fontSize={24} />,
    name: "Staff & Teachers",
    path: "/admin/staff",
  },
  {
    icon: <MultiUserIcon fontSize={24} />,
    name: "Students & Admissions",
    path: "/admin/students",
  },
  {
    icon: <BoxCubeIcon fontSize={24} />,
    name: "Rooms",
    path: "/admin/rooms",
  },
  {
    icon: <TaskIcon fontSize={24} />,
    name: "Timetable & Sessions",
    path: "/admin/timetable",
  },
  {
    icon: <CheckLineIcon fontSize={24} />,
    name: "Attendance",
    path: "/admin/attendance",
  },
  {
    icon: <DocsIcon fontSize={24} />,
    name: "Exams & Results",
    path: "/admin/exams",
  },
  {
    icon: <ShootingStarIcon fontSize={24} />,
    name: "Promotions",
    path: "/admin/promotions",
  },
  {
    icon: <PieChartIcon fontSize={24} />,
    name: "Academic Reports",
    path: "/admin/reports",
  },
  {
    icon: <DollarLineIcon fontSize={24} />,
    name: "Fees & Vouchers",
    path: "/admin/fees",
  },
  {
    icon: <UserMoneyIcon fontSize={24} />,
    name: "Staff Payroll",
    path: "/admin/payroll",
  },
  {
    icon: <DollarLineIcon fontSize={24} />,
    name: "Finance & Donations",
    path: "/admin/finance",
  },
  {
    icon: <ShootingStarIcon fontSize={24} />,
    name: "Competitions",
    path: "/admin/competitions",
  },
  {
    icon: <BellAltIcon fontSize={24} />,
    name: "Announcements",
    path: "/admin/announcements",
  },
  {
    icon: <CalenderIcon fontSize={24} />,
    name: "Academic Calendar",
    path: "/calendar",
  },
];

const adminOtherNavItems: NavItem[] = [
  {
    icon: <UserCircleIcon fontSize={24} />,
    name: "Profile",
    key: "userProfile",
    path: "/profile",
  },
];

// Student Role Dedicated Navigation
const studentNavItems: NavItem[] = [
  {
    icon: <GridIcon fontSize={24} />,
    name: "Dashboard",
    path: "/student/dashboard",
  },
  {
    icon: <FolderIcon fontSize={24} />,
    name: "My Subjects & Timetable",
    path: "/student/academics",
  },
  {
    icon: <CheckLineIcon fontSize={24} />,
    name: "My Attendance",
    path: "/student/attendance",
  },
  {
    icon: <DocsIcon fontSize={24} />,
    name: "Exam Results",
    path: "/student/results",
  },
  {
    icon: <DollarLineIcon fontSize={24} />,
    name: "Fee Vouchers & Receipts",
    path: "/student/fees",
  },
  {
    icon: <ShootingStarIcon fontSize={24} />,
    name: "Competitions",
    path: "/student/competitions",
  },
  {
    icon: <UserCircleIcon fontSize={24} />,
    name: "Profile & Notices",
    path: "/student/profile",
  },
  {
    icon: <CalenderIcon fontSize={24} />,
    name: "Academic Calendar",
    path: "/calendar",
  },
];

// Teacher Role Dedicated Navigation
const teacherNavItems: NavItem[] = [
  {
    icon: <GridIcon fontSize={24} />,
    name: "Dashboard",
    path: "/teacher/dashboard",
  },
  {
    icon: <FolderIcon fontSize={24} />,
    name: "My Subjects & Timetable",
    path: "/teacher/academics",
  },
  {
    icon: <CheckLineIcon fontSize={24} />,
    name: "Class Attendance",
    path: "/teacher/attendance",
  },
  {
    icon: <DocsIcon fontSize={24} />,
    name: "Exam Marks",
    path: "/teacher/marks",
  },
  {
    icon: <ShootingStarIcon fontSize={24} />,
    name: "Competition Judging",
    path: "/teacher/judging",
  },
  {
    icon: <UserMoneyIcon fontSize={24} />,
    name: "My Attendance & Salary",
    path: "/teacher/hr",
  },
  {
    icon: <UserCircleIcon fontSize={24} />,
    name: "Profile & Notices",
    path: "/teacher/profile",
  },
  {
    icon: <CalenderIcon fontSize={24} />,
    name: "Academic Calendar",
    path: "/calendar",
  },
];

const AppSidebar: React.FC = () => {
  const { isExpanded, isMobileOpen, isHovered, setIsHovered, setIsMobileOpen } =
    useSidebar();
  const { currentUser } = useAuth();
  const currentRole = currentUser?.role ?? null;
  const homeRoute = currentUser ? getDefaultRouteForRole(currentUser.role) : "/";
  const { t } = useTranslation();
  const location = useLocation();

  const activeNavItems = useMemo(() => {
    if (currentRole === "STUDENT") return studentNavItems;
    if (currentRole === "TEACHER") return teacherNavItems;
    if (currentRole === "ADMIN") return navItems;
    return [];
  }, [currentRole]);

  const activeOthersItems = useMemo(() => {
    if (currentRole === "ADMIN") return adminOtherNavItems;
    return [];
  }, [currentRole]);

  const [openSubmenu, setOpenSubmenu] = useState<{
    type: "main" | "others";
    index: number;
  } | null>(null);
  const [subMenuHeight, setSubMenuHeight] = useState<Record<string, number>>(
    {},
  );
  const subMenuRefs = useRef<Record<string, HTMLDivElement | null>>({});

  // Auto-close sidebar on mobile after route change
  useEffect(() => {
    if (isMobileOpen) {
      setIsMobileOpen(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.pathname]);

  // const isActive = (path: string) => location.pathname === path;
  const isActive = useCallback(
    (path: string) =>
      location.pathname === path ||
      (path === "/teacher/profile" && location.pathname === "/teacher/announcements") ||
      (path === "/student/profile" && location.pathname === "/student/announcements"),
    [location.pathname],
  );

  useEffect(() => {
    let submenuMatched = false;

    ["main", "others"].forEach((menuType) => {
      const items = menuType === "main" ? activeNavItems : activeOthersItems;

      items.forEach((nav, index) => {
        if (nav.subItems) {
          nav.subItems.forEach((subItem) => {
            if (isActive(subItem.path)) {
              setOpenSubmenu({
                type: menuType as "main" | "others",
                index,
              });
              submenuMatched = true;
            }
          });
        }
      });
    });

    if (!submenuMatched) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setOpenSubmenu(null);
    }
  }, [location, isActive, activeNavItems, activeOthersItems]);

  useEffect(() => {
    if (openSubmenu !== null) {
      const key = `${openSubmenu.type}-${openSubmenu.index}`;
      if (subMenuRefs.current[key]) {
        setSubMenuHeight((prevHeights) => ({
          ...prevHeights,
          [key]: subMenuRefs.current[key]?.scrollHeight || 0,
        }));
      }
    }
  }, [openSubmenu]);

  const handleSubmenuToggle = (index: number, menuType: "main" | "others") => {
    setOpenSubmenu((prevOpenSubmenu) => {
      if (
        prevOpenSubmenu &&
        prevOpenSubmenu.type === menuType &&
        prevOpenSubmenu.index === index
      ) {
        return null;
      }
      return { type: menuType, index };
    });
  };

  const renderMenuItems = (items: NavItem[], menuType: "main" | "others") => (
    <ul className="flex flex-col gap-1">
      {items.map((nav, index) => (
        <li key={nav.name}>
          {nav.subItems ? (
            <button
              onClick={() => handleSubmenuToggle(index, menuType)}
              className={`group menu-item ${
                openSubmenu?.type === menuType && openSubmenu?.index === index
                  ? "menu-item-active"
                  : "menu-item-inactive"
              } cursor-pointer ${
                !isExpanded && !isHovered
                  ? "xl:justify-center"
                  : "xl:justify-start"
              }`}
            >
              <span
                className={`menu-item-icon-size ${
                  openSubmenu?.type === menuType && openSubmenu?.index === index
                    ? "menu-item-icon-active"
                    : "menu-item-icon-inactive"
                }`}
              >
                {nav.icon}
              </span>

              {(isExpanded || isHovered || isMobileOpen) && (
                <span className="menu-item-text">
                  {nav.key ? t(`sidebar.items.${nav.key}`, { defaultValue: nav.name }) : nav.name}
                </span>
              )}
              {nav.new && (isExpanded || isHovered || isMobileOpen) && (
                <span
                  className={`absolute inset-e-10 ms-auto ${
                    openSubmenu?.type === menuType &&
                    openSubmenu?.index === index
                      ? "menu-dropdown-badge-active"
                      : "menu-dropdown-badge-inactive"
                  } menu-dropdown-badge`}
                >
                  {t("sidebar.badges.new")}
                </span>
              )}
              {(isExpanded || isHovered || isMobileOpen) && (
                <ChevronDownIcon
                  className={`ms-auto h-5 w-5 transition-transform duration-200 ${
                    openSubmenu?.type === menuType &&
                    openSubmenu?.index === index
                      ? "rotate-180 text-brand-500"
                      : ""
                  }`}
                />
              )}
            </button>
          ) : (
            nav.path && (
              <Link
                to={nav.path}
                target={nav.target}
                className={`group menu-item ${
                  isActive(nav.path) ? "menu-item-active" : "menu-item-inactive"
                }`}
              >
                <span
                  className={`menu-item-icon-size ${
                    isActive(nav.path)
                      ? "menu-item-icon-active"
                      : "menu-item-icon-inactive"
                  }`}
                >
                  {nav.icon}
                </span>
                {(isExpanded || isHovered || isMobileOpen) && (
                  <span className="menu-item-text">
                    {nav.key ? t(`sidebar.items.${nav.key}`, { defaultValue: nav.name }) : nav.name}
                  </span>
                )}
              </Link>
            )
          )}
          {nav.subItems && (isExpanded || isHovered || isMobileOpen) && (
            <div
              ref={(el) => {
                subMenuRefs.current[`${menuType}-${index}`] = el;
              }}
              className="overflow-hidden transition-all duration-300"
              style={{
                height:
                  openSubmenu?.type === menuType && openSubmenu?.index === index
                    ? `${subMenuHeight[`${menuType}-${index}`]}px`
                    : "0px",
              }}
            >
              <ul className="ms-9 mt-2 space-y-1">
                {nav.subItems.map((subItem) => (
                  <li key={subItem.name}>
                    <Link
                      to={subItem.path}
                      target={subItem.target}
                      className={`menu-dropdown-item ${
                        isActive(subItem.path)
                          ? "menu-dropdown-item-active"
                          : "menu-dropdown-item-inactive"
                      }`}
                    >
                      {subItem.key
                        ? t(`sidebar.items.${subItem.key}`)
                        : subItem.name}
                      <span className="ms-auto flex items-center gap-1">
                        {subItem.new && (
                          <span
                            className={`ms-auto ${
                              isActive(subItem.path)
                                ? "menu-dropdown-badge-active"
                                : "menu-dropdown-badge-inactive"
                            } menu-dropdown-badge`}
                          >
                            {t("sidebar.badges.new")}
                          </span>
                        )}
                        {subItem.pro && (
                          <span
                            className={`ms-auto ${
                              isActive(subItem.path)
                                ? "menu-dropdown-badge-pro-active"
                                : "menu-dropdown-badge-pro-inactive"
                            } menu-dropdown-badge-pro`}
                          >
                            {t("sidebar.badges.pro")}
                          </span>
                        )}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </li>
      ))}
    </ul>
  );

  return (
    <aside
      className={cn(
        "fixed inset-s-0 top-0 z-50 flex h-screen flex-col border-e border-gray-200 bg-white px-5 text-gray-900 transition-all duration-300 ease-in-out xl:translate-x-0 xl:rtl:translate-x-0 dark:border-gray-800 dark:bg-gray-900",
        isExpanded || isMobileOpen ? "w-72.5" : isHovered ? "w-72.5" : "w-22.5",
        isMobileOpen
          ? "translate-x-0"
          : "-translate-x-full rtl:translate-x-full",
      )}
      onMouseEnter={() => !isExpanded && setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div
        className={cn(
          "flex py-8",
          !isExpanded && !isHovered ? "xl:justify-center" : "justify-start",
        )}
      >
        <Link to={homeRoute}>
          {isExpanded || isHovered || isMobileOpen ? (
            <>
              <img
                className="dark:hidden"
                src="/images/logo/logo.svg"
                alt="Logo"
                width={150}
                height={40}
              />
              <img
                className="hidden dark:block"
                src="/images/logo/logo-dark.svg"
                alt="Logo"
                width={150}
                height={40}
              />
            </>
          ) : (
            <img
              src="/images/logo/logo-icon.svg"
              alt="Logo"
              width={32}
              height={32}
            />
          )}
        </Link>
      </div>

      <div className="no-scrollbar flex flex-col overflow-y-auto duration-300 ease-linear">
        <nav className="mb-6">
          <div className="flex flex-col gap-4">
            <div>
              <h2
                className={`mb-4 flex text-xs leading-5 text-gray-400 uppercase ${
                  !isExpanded && !isHovered
                    ? "xl:justify-center"
                    : "justify-start"
                }`}
              >
                {isExpanded || isHovered || isMobileOpen ? (
                  currentRole === "STUDENT"
                    ? "Student Portal"
                    : currentRole === "TEACHER"
                      ? "Teacher Portal"
                      : currentRole === "ADMIN"
                        ? "Madrassa Administration"
                        : "Portal"
                ) : (
                  <HorizontaLDots className="size-6" />
                )}
              </h2>
              {renderMenuItems(activeNavItems, "main")}
            </div>

            {activeOthersItems.length > 0 && (
              <div>
                <h2
                  className={`mb-4 flex text-xs leading-5 text-gray-400 uppercase ${
                    !isExpanded && !isHovered
                      ? "xl:justify-center"
                      : "justify-start"
                  }`}
                >
                  {isExpanded || isHovered || isMobileOpen ? (
                    t("sidebar.groups.others")
                  ) : (
                    <HorizontaLDots className="size-6" />
                  )}
                </h2>
                {renderMenuItems(activeOthersItems, "others")}
              </div>
            )}
          </div>
        </nav>
      </div>
    </aside>
  );
};

export default AppSidebar;
