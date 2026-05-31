# -*- coding: utf-8 -*-
"""Generate the clean resume PDF (public/Sumana_Kasturi_Resume.pdf).

Mirrors the content in data/profile.ts. Run: python scripts/gen-resume-pdf.py
Requires: pip install reportlab
"""
from reportlab.lib.pagesizes import A4
from reportlab.lib.units import mm
from reportlab.lib.colors import HexColor
from reportlab.lib.enums import TA_JUSTIFY
from reportlab.platypus import (
    BaseDocTemplate, PageTemplate, Frame, Paragraph, Spacer, Table, TableStyle,
    HRFlowable, ListFlowable, ListItem, KeepTogether,
)
from reportlab.lib.styles import ParagraphStyle

ACCENT = HexColor("#9f1239")
DARK = HexColor("#09090b")
GREY = HexColor("#3f3f46")
LINE = HexColor("#d4d4d8")

OUT = "public/Sumana_Kasturi_Resume.pdf"

styles = {
    "name": ParagraphStyle("name", fontName="Helvetica-Bold", fontSize=20,
                           textColor=DARK, leading=23, spaceAfter=2),
    "role": ParagraphStyle("role", fontName="Helvetica-Bold", fontSize=9,
                           textColor=ACCENT, leading=12, spaceAfter=3, tracking=1),
    "contact": ParagraphStyle("contact", fontName="Helvetica", fontSize=8.5,
                              textColor=GREY, leading=12, spaceAfter=2),
    "summary": ParagraphStyle("summary", fontName="Helvetica", fontSize=9,
                              textColor=GREY, leading=13, alignment=TA_JUSTIFY, spaceBefore=6),
    "h2": ParagraphStyle("h2", fontName="Helvetica-Bold", fontSize=9.5,
                         textColor=ACCENT, leading=12, spaceBefore=11, spaceAfter=4, tracking=1),
    "role_t": ParagraphStyle("role_t", fontName="Helvetica-Bold", fontSize=10.5,
                            textColor=DARK, leading=13),
    "role_d": ParagraphStyle("role_d", fontName="Helvetica", fontSize=8.5,
                            textColor=GREY, leading=11),
    "meta": ParagraphStyle("meta", fontName="Helvetica-Oblique", fontSize=8.5,
                          textColor=GREY, leading=12, spaceAfter=2),
    "bullet": ParagraphStyle("bullet", fontName="Helvetica", fontSize=8.8,
                            textColor=GREY, leading=12),
    "body": ParagraphStyle("body", fontName="Helvetica", fontSize=8.8,
                          textColor=GREY, leading=12, spaceAfter=2),
    "label": ParagraphStyle("label", fontName="Helvetica-Bold", fontSize=8.8,
                           textColor=DARK, leading=12),
}

NAME = "Sumana Kasturi"
ROLE = "PRODUCT MANAGER &nbsp;&middot;&nbsp; AI-POWERED HR TECH &nbsp;&middot;&nbsp; AGILE DELIVERY LEADER"
CONTACT = ("Hyderabad, Telangana, India &nbsp;&middot;&nbsp; "
           "sumanakasturi11@gmail.com &nbsp;&middot;&nbsp; linkedin.com/in/sumana-kasturi")
SUMMARY = ("Product Manager with 5 years building and scaling SaaS, HRMS, and AI-driven recruitment "
           "platforms. Replaced $24K/year in SaaS costs with a 0&rarr;1 HRMS, lifted hire quality 30% "
           "and retention 50% with a GenAI hiring tool, and shipped IoT products 2 months ahead of "
           "schedule for 150+ EU users. Skilled in backlog ownership, INVEST user stories, sprint "
           "execution, and cross-functional stakeholder alignment across global teams.")

EXPERIENCE = [
    ("Business Analyst & Product Owner", "Touchcore Systems",
     "Bangalore, India (Remote, US & EU Clients)", "Jan 2025 &ndash; Present", [
        "Own the product backlog and delivery for two IoT SaaS products (CCR Dashboards & CCR Pulse) "
        "serving 150+ EU end users: a real-time refrigerator temperature-monitoring platform for "
        "food-safety compliance and a QR-based device lifecycle management platform.",
        "Reduced missed delivery deadlines by 70% by introducing Scrum, structured sprint cadences, and "
        "a strict change-request policy to a previously ad-hoc team that missed 90&ndash;100% of deadlines.",
        "Shipped the first major release 2 months ahead of schedule by prioritizing core functionality "
        "over cosmetic requests and pushing back on premature UI redesign demands.",
        "Coordinate a 15-member cross-functional team (5 developers, 2 DevOps, 2 designers, 4 QA, 1 BA) "
        "as Scrum Master, facilitating all ceremonies and managing risk.",
        "Led requirements gathering, user stories with acceptance criteria, release management, and "
        "multi-tenant architecture migration for 5 customer organizations on a U.S.-based health "
        "research platform.",
     ]),
    ("PMO Executive & Product Lead", "Touchcore Systems",
     "Pune, India (Remote)", "Apr 2023 &ndash; Jan 2025", [
        "Built and commercialized TeamStack, an internal workforce-planning and HRMS platform that "
        "replaced Zoho ($40/user/month), saving ~$24,000/year across 50 employees; sold it to external "
        "clients and led multi-tenant migration for 2 organizations.",
        "Conceived and led a GenAI hiring tool (MERN stack) scoring candidates on core-value alignment; "
        "all ~10 hires since Aug 2024 ran through it, lifting hire-quality scores 30% and 12-month "
        "retention 50%.",
        "Served on the EOS-driven leadership team, managing rocks, scorecards, and accountability charts "
        "via Ninety.io to maintain execution discipline.",
        "Standardized PM practices across the organization, championing continuous improvement and "
        "aligning product initiatives with long-term business strategy.",
     ]),
    ("Associate Project Manager", "Touchcore Systems",
     "Pune, India (Remote)", "Jan 2022 &ndash; Apr 2023", [
        "Managed end-to-end delivery of multiple software projects using Agile/Scrum, coordinating "
        "cross-functional teams for on-time, on-scope releases.",
        "Served as Scrum Master across multiple teams; facilitated sprint planning, stand-ups, reviews, "
        "and retrospectives; removed blockers and ensured transparent status reporting.",
        "Bridged technical teams and business stakeholders, managing scope, timelines, and resource "
        "allocation while proactively mitigating delivery risks.",
     ]),
    ("Associate Business Analyst", "RapidQuest Solutions",
     "Pune, India (Remote)", "Jul 2021 &ndash; Jan 2022", [
        "Supported end-to-end business analysis, gathering and refining client requirements into user "
        "stories, functional specs, and process flows.",
        "Assisted Scrum ceremonies and cross-functional coordination to align technical execution with "
        "business objectives.",
     ]),
]

ACHIEVEMENTS = [
    ("HRMS Platform (TeamStack)",
     "Took a product from 0&rarr;1: identified the problem (expensive Zoho licenses), built the business "
     "case, drove development, launched internally, and commercialized to external clients, saving "
     "~$24K/year and generating new revenue."),
    ("GenAI Recruitment Tool",
     "Applied generative AI to behavioural hiring assessments, improving hire-quality scores 30% and "
     "12-month retention 50% across all hires since Aug 2024."),
    ("Multi-Tenant SaaS Migration",
     "Led architecture migration for 7 customer organizations across two products, navigating data "
     "isolation, tenant configuration, and onboarding workflows."),
]

CORE = ("Backlog Ownership, Product Discovery & Strategy, Requirements Gathering, User Stories & "
        "Acceptance Criteria, Roadmapping, Stakeholder Management, Change Request Governance, Release "
        "Planning, Scrum (CSPO), Kanban, Sprint Ceremonies, Cross-functional Team Coordination, Risk "
        "Management")
DOMAINS = ("HRMS & Workforce Planning, AI-Driven Recruitment & Talent Acquisition, Multi-Tenant SaaS "
           "Architecture, IoT Platforms, Health Research Platforms, GenAI Product Development")
TOOLS = ("Jira, Azure DevOps, Confluence, Ninety.io (EOS), Notion, Microsoft 365, Google Workspace, "
         "LucidChart, Miro, Visio, Draw.io")

EDUCATION = [
    ("Indian Institute of Management Visakhapatnam", "Executive MBA", "2025 &ndash; 2027"),
    ("Villa Marie Degree College, Osmania University", "Bachelor of Commerce (BCom)", "2017 &ndash; 2020"),
]
CERTS = [
    ("Certified Scrum Product Owner (CSPO)", "Scrum Alliance &middot; Oct 2025"),
    ("Certified Associate in Project Management (CAPM)", "Project Management Institute &middot; Oct 2024"),
    ("ISO 27001 ISMS Internal Auditor", "IRCLASS &middot; Aug 2024"),
]


def section(title):
    return [Paragraph(title, styles["h2"]),
            HRFlowable(width="100%", thickness=0.6, color=LINE, spaceBefore=1, spaceAfter=4)]


def bullets(items):
    return ListFlowable(
        [ListItem(Paragraph(b, styles["bullet"]), leftIndent=10, value="•") for b in items],
        bulletType="bullet", bulletColor=ACCENT, bulletFontSize=7, leftIndent=8, spaceBefore=1,
    )


def build():
    doc = BaseDocTemplate(OUT, pagesize=A4,
                          leftMargin=16 * mm, rightMargin=16 * mm,
                          topMargin=14 * mm, bottomMargin=12 * mm,
                          title="Sumana Kasturi Resume", author="Sumana Kasturi")
    frame = Frame(doc.leftMargin, doc.bottomMargin, doc.width, doc.height, id="main")
    doc.addPageTemplates([PageTemplate(id="main", frames=[frame])])

    s = []
    s.append(Paragraph(NAME, styles["name"]))
    s.append(Paragraph(ROLE, styles["role"]))
    s.append(Paragraph(CONTACT, styles["contact"]))
    s.append(HRFlowable(width="100%", thickness=1, color=ACCENT, spaceBefore=4, spaceAfter=0))
    s.append(Paragraph(SUMMARY, styles["summary"]))

    s += section("EXPERIENCE")
    for i, (role, comp, loc, dates, bl) in enumerate(EXPERIENCE):
        head = Table([[Paragraph(role, styles["role_t"]),
                       Paragraph(dates, ParagraphStyle("rd", parent=styles["role_d"], alignment=2))]],
                     colWidths=[doc.width * 0.72, doc.width * 0.28])
        head.setStyle(TableStyle([("VALIGN", (0, 0), (-1, -1), "BOTTOM"),
                                   ("LEFTPADDING", (0, 0), (-1, -1), 0),
                                   ("RIGHTPADDING", (0, 0), (-1, -1), 0),
                                   ("TOPPADDING", (0, 0), (-1, -1), 0),
                                   ("BOTTOMPADDING", (0, 0), (-1, -1), 0)]))
        block = [head, Paragraph("%s &middot; %s" % (comp, loc), styles["meta"]), bullets(bl)]
        if i < len(EXPERIENCE) - 1:
            block.append(Spacer(1, 6))
        if i >= 2:
            s.append(KeepTogether(block))
        else:
            s.extend(block)

    s += section("KEY PRODUCT ACHIEVEMENTS")
    for title, detail in ACHIEVEMENTS:
        s.append(Paragraph("<b>%s:</b> %s" % (title, detail), styles["body"]))

    s += section("SKILLS & TOOLS")
    skills_tbl = Table(
        [[Paragraph("Core", styles["label"]), Paragraph(CORE, styles["body"])],
         [Paragraph("Domains", styles["label"]), Paragraph(DOMAINS, styles["body"])],
         [Paragraph("Tools", styles["label"]), Paragraph(TOOLS, styles["body"])]],
        colWidths=[22 * mm, doc.width - 22 * mm])
    skills_tbl.setStyle(TableStyle([("VALIGN", (0, 0), (-1, -1), "TOP"),
                                    ("LEFTPADDING", (0, 0), (-1, -1), 0),
                                    ("RIGHTPADDING", (0, 0), (-1, -1), 0),
                                    ("TOPPADDING", (0, 0), (-1, -1), 2),
                                    ("BOTTOMPADDING", (0, 0), (-1, -1), 2)]))
    s.append(skills_tbl)

    edu_cells = [Paragraph("<b>%s</b><br/>%s<br/><font size=7>%s</font>" % (i, d, dt), styles["body"])
                 for i, d, dt in EDUCATION]
    cert_cells = [Paragraph("<b>%s</b><br/><font size=7>%s</font>" % (t, m), styles["body"])
                  for t, m in CERTS]
    half = doc.width / 2 - 4
    ec = Table([[c] for c in edu_cells], colWidths=[half])
    cc = Table([[c] for c in cert_cells], colWidths=[half])
    for t in (ec, cc):
        t.setStyle(TableStyle([("LEFTPADDING", (0, 0), (-1, -1), 0),
                               ("RIGHTPADDING", (0, 0), (-1, -1), 0),
                               ("TOPPADDING", (0, 0), (-1, -1), 1),
                               ("BOTTOMPADDING", (0, 0), (-1, -1), 4)]))
    two = Table([[Paragraph("EDUCATION", styles["h2"]), Paragraph("CERTIFICATIONS", styles["h2"])],
                 [ec, cc]], colWidths=[half, half])
    two.setStyle(TableStyle([("VALIGN", (0, 0), (-1, -1), "TOP"),
                            ("LEFTPADDING", (0, 0), (0, -1), 0),
                            ("LEFTPADDING", (1, 0), (1, -1), 8),
                            ("RIGHTPADDING", (0, 0), (-1, -1), 0),
                            ("TOPPADDING", (0, 0), (-1, -1), 0),
                            ("BOTTOMPADDING", (0, 0), (-1, -1), 0)]))
    s.append(Spacer(1, 4))
    s.append(two)

    doc.build(s)
    print("WROTE", OUT)


if __name__ == "__main__":
    build()
