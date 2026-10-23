import { designSystemNavigation, navigation } from "@hr/constants/navigation"
import { paths } from "@hr/constants/paths"
import type { NavItem, NavSection } from "@hr/types/navigation"

function sectionItems(section: NavSection) {
  return [...(section.items ?? []), ...(section.groups ?? []).flatMap((group) => group.items)]
}

export type BreadcrumbCrumb = {
  title: string
  href: string
}

const extraCrumbs: NavItem[] = designSystemNavigation.flatMap((section) => sectionItems(section))

const createTitles: Record<string, string> = {
  [paths.departments]: "Add department",
  [paths.designations]: "Add designation",
  [paths.employees]: "Add employee",
  [paths.leave]: "Apply leave",
  [paths.announcements]: "New announcement",
  [paths.clients]: "Add client",
  [paths.agreements]: "Add agreement",
  [paths.mandates]: "Add mandate",
  [paths.candidates]: "Add candidate",
  [paths.consents]: "Record consent",
  [paths.evaluations]: "Evaluate candidate",
  [paths.submissions]: "Submit candidate",
  [paths.interviews]: "Schedule interview",
  [paths.offers]: "Record offer",
  [paths.followUps]: "Record follow-up",
  [paths.joinings]: "Record joining",
  [paths.invoices]: "Record invoice",
  [paths.payments]: "Record payment",
  [paths.guarantees]: "Record guarantee",
  [paths.replacements]: "Open replacement",
}

const editTitles: Record<string, string> = {
  [paths.departments]: "Edit department",
  [paths.designations]: "Edit designation",
  [paths.employees]: "Edit employee",
  [paths.announcements]: "Edit announcement",
  [paths.clients]: "Edit client",
  [paths.agreements]: "Edit agreement",
  [paths.mandates]: "Edit mandate",
  [paths.candidates]: "Edit candidate",
  [paths.consents]: "Edit consent",
  [paths.evaluations]: "Edit evaluation",
  [paths.submissions]: "Edit submission",
  [paths.interviews]: "Edit interview",
  [paths.offers]: "Edit offer",
  [paths.followUps]: "Edit follow-up",
  [paths.joinings]: "Edit joining",
  [paths.invoices]: "Edit invoice",
  [paths.payments]: "Edit payment",
  [paths.guarantees]: "Edit guarantee",
  [paths.replacements]: "Edit replacement",
}

export function flattenNavigation() {
  return navigation.flatMap((section) => sectionItems(section))
}

export function allKnownRoutes() {
  return [...flattenNavigation(), ...extraCrumbs]
}

export function isActivePath(pathname: string, href: string) {
  if (href === paths.dashboard) {
    return pathname === paths.dashboard || pathname === "/" || pathname === "/hr" || pathname === "/hr/"
  }

  if (pathname === href) {
    return true
  }

  if (!pathname.startsWith(`${href}/`)) {
    return false
  }

  const moreSpecific = flattenNavigation().some(
    (item) =>
      item.href !== href &&
      item.href.startsWith(`${href}/`) &&
      (pathname === item.href || pathname.startsWith(`${item.href}/`))
  )

  return !moreSpecific
}

export function findRoute(pathname: string) {
  return allKnownRoutes().find((item) => item.href === pathname)
}

function currentNavItem(pathname: string) {
  return flattenNavigation()
    .filter((item) => isActivePath(pathname, item.href))
    .sort((left, right) => right.href.length - left.href.length)[0]
}

export function getBreadcrumbs(pathname: string): BreadcrumbCrumb[] {
  if (pathname === paths.dashboard || pathname === "/" || pathname === "/hr" || pathname === "/hr/") {
    return [{ title: "Dashboard", href: paths.dashboard }]
  }

  const designSystemPaths = new Set<string>([
    paths.designSystem,
    paths.foundations,
    paths.components,
    paths.patterns,
  ])

  if (designSystemPaths.has(pathname)) {
    const current = extraCrumbs.find((item) => item.href === pathname)
    const crumbs: BreadcrumbCrumb[] = [
      { title: "Dashboard", href: paths.dashboard },
      { title: "Design system", href: paths.designSystem },
    ]

    if (pathname !== paths.designSystem && current) {
      crumbs.push({ title: current.title, href: current.href })
    }

    return crumbs
  }

  const current = currentNavItem(pathname)
  const crumbs: BreadcrumbCrumb[] = [{ title: "Dashboard", href: paths.dashboard }]

  if (pathname === paths.profile || pathname.startsWith(`${paths.profile}/`)) {
    crumbs.push({ title: "My profile", href: paths.profile })
    if (pathname === paths.profileEdit) {
      crumbs.push({ title: "Edit profile", href: paths.profileEdit })
    }
    if (pathname === paths.changePassword) {
      crumbs.push({ title: "Change password", href: paths.changePassword })
    }
    return crumbs
  }

  const underRecruitment =
    pathname === paths.recruitment || pathname.startsWith(`${paths.recruitment}/`)

  if (underRecruitment) {
    crumbs.push({ title: "Recruitment", href: paths.recruitment })
    if (current && current.href !== paths.recruitment) {
      crumbs.push({ title: current.title, href: current.href })
    }
  } else if (current) {
    crumbs.push({ title: current.title, href: current.href })
  } else {
    crumbs.push({ title: "Page", href: pathname })
  }

  if (pathname.endsWith("/new")) {
    crumbs.push({
      title: (current && createTitles[current.href]) || "Add",
      href: pathname,
    })
  } else if (pathname.endsWith("/edit")) {
    crumbs.push({
      title: (current && editTitles[current.href]) || "Edit",
      href: pathname,
    })
  } else if (current?.href === paths.employees && pathname.startsWith(`${paths.employees}/`)) {
    crumbs.push({ title: "Profile", href: pathname })
  } else if (
    current?.href === paths.announcements &&
    pathname.startsWith(`${paths.announcements}/`)
  ) {
    crumbs.push({ title: "Announcement", href: pathname })
  }

  return crumbs
}
