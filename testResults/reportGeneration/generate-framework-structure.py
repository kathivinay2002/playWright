from pathlib import Path

from reportlab.lib import colors
from reportlab.lib.enums import TA_LEFT
from reportlab.lib.pagesizes import LETTER
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import inch
from reportlab.graphics.shapes import Drawing, Line, Polygon, Rect, String
from reportlab.platypus import (
    PageBreak,
    Paragraph,
    Preformatted,
    SimpleDocTemplate,
    Spacer,
)


PROJECT_ROOT = Path(__file__).resolve().parents[2]
OUTPUT_FILE = PROJECT_ROOT / "Playwright-BDD-Framework-Structure.pdf"
EXCLUDED_DIRECTORIES = {
    ".git",
    ".features-gen",
    "node_modules",
    "playwright-report",
    "testResults",
    "vscode-testing",
}
EXCLUDED_FILES = {".DS_Store"}


def build_tree(directory: Path, prefix: str = "") -> list[str]:
    entries = sorted(
        (
            entry
            for entry in directory.iterdir()
            if entry.name not in EXCLUDED_FILES
            and entry.name not in EXCLUDED_DIRECTORIES
        ),
        key=lambda entry: (entry.is_file(), entry.name.lower()),
    )
    lines = []
    for index, entry in enumerate(entries):
        is_last = index == len(entries) - 1
        connector = "`-- " if is_last else "|-- "
        lines.append(f"{prefix}{connector}{entry.name}{'/' if entry.is_dir() else ''}")
        if entry.is_dir():
            extension = "    " if is_last else "|   "
            lines.extend(build_tree(entry, prefix + extension))
    return lines


def make_header_footer(canvas, document):
    canvas.saveState()
    canvas.setFillColor(colors.HexColor("#334155"))
    canvas.setFont("Helvetica", 8)
    canvas.drawString(
        0.75 * inch,
        0.45 * inch,
        "Playwright BDD Framework Structure",
    )
    canvas.drawRightString(
        document.pagesize[0] - 0.75 * inch,
        0.45 * inch,
        f"Page {document.page}",
    )
    canvas.restoreState()


def make_framework_diagram() -> Drawing:
    drawing = Drawing(504, 270)

    node_width = 82
    node_height = 94
    y = 154
    x_positions = [8, 111, 214, 317, 420]

    nodes = [
        ("1", "Settings", ("appSettings.json", "fixtures/appSettings.ts")),
        ("2", "Features", ("features/**/*.feature", "helpers/commonSteps.ts")),
        ("3", "BDD Generate", ("playwright.config.ts", ".features-gen/*.spec.js")),
        ("4", "Playwright", ("playwrightOptions.ts", "stepDefs + pageObjects")),
        ("5", "Artifacts", ("run-tests.js", "logs + HTML reports")),
    ]

    for start_x, end_x in zip(x_positions[:-1], x_positions[1:]):
        start = start_x + node_width
        end = end_x
        drawing.add(Line(start, y + node_height / 2, end - 8, y + node_height / 2,
                         strokeColor=colors.HexColor("#64748B"), strokeWidth=2))
        drawing.add(Polygon(
            points=[
                end - 8, y + node_height / 2,
                end - 15, y + node_height / 2 + 5,
                end - 15, y + node_height / 2 - 5,
            ],
            fillColor=colors.HexColor("#64748B"),
            strokeColor=colors.HexColor("#64748B"),
        ))

    palette = [
        "#2563EB",
        "#7C3AED",
        "#0891B2",
        "#16A34A",
        "#EA580C",
    ]

    for (number, title, subtitle_lines), x, fill in zip(nodes, x_positions, palette):
        color = colors.HexColor(fill)
        drawing.add(Rect(
            x,
            y,
            node_width,
            node_height,
            rx=10,
            ry=10,
            fillColor=colors.HexColor("#F8FAFC"),
            strokeColor=color,
            strokeWidth=2,
        ))
        drawing.add(Rect(
            x + 26,
            y + 52,
            30,
            30,
            rx=15,
            ry=15,
            fillColor=color,
            strokeColor=color,
        ))
        drawing.add(String(
            x + 41,
            y + 62,
            number,
            textAnchor="middle",
            fontName="Helvetica-Bold",
            fontSize=11,
            fillColor=colors.white,
        ))
        drawing.add(String(
            x + node_width / 2,
            y + 44,
            title,
            textAnchor="middle",
            fontName="Helvetica-Bold",
            fontSize=8.5,
            fillColor=colors.HexColor("#1E293B"),
        ))
        for line_index, subtitle in enumerate(subtitle_lines):
            drawing.add(String(
                x + node_width / 2,
                y + 29 - (line_index * 10),
                subtitle,
                textAnchor="middle",
                fontName="Helvetica",
                fontSize=5.8,
                fillColor=colors.HexColor("#475569"),
            ))

    rerun_y = 86
    rerun_start_x = x_positions[-1] + node_width / 2
    rerun_box_x = 302
    drawing.add(Line(
        rerun_start_x,
        y,
        rerun_start_x,
        rerun_y + 18,
        strokeColor=colors.HexColor("#DC2626"),
        strokeWidth=2,
    ))
    drawing.add(Line(
        rerun_start_x,
        rerun_y + 18,
        rerun_box_x + 86,
        rerun_y + 18,
        strokeColor=colors.HexColor("#DC2626"),
        strokeWidth=2,
    ))
    drawing.add(Polygon(
        points=[
            rerun_box_x + 86, rerun_y + 18,
            rerun_box_x + 79, rerun_y + 23,
            rerun_box_x + 79, rerun_y + 13,
        ],
        fillColor=colors.HexColor("#DC2626"),
        strokeColor=colors.HexColor("#DC2626"),
    ))
    drawing.add(Rect(
        rerun_box_x,
        rerun_y,
        86,
        36,
        rx=8,
        ry=8,
        fillColor=colors.HexColor("#FEF2F2"),
        strokeColor=colors.HexColor("#DC2626"),
        strokeWidth=1.5,
    ))
    drawing.add(String(
        rerun_box_x + 43,
        rerun_y + 22,
        "Failed?",
        textAnchor="middle",
        fontName="Helvetica-Bold",
        fontSize=8,
        fillColor=colors.HexColor("#991B1B"),
    ))
    drawing.add(String(
        rerun_box_x + 43,
        rerun_y + 9,
        ".last-run.json",
        textAnchor="middle",
        fontName="Helvetica",
        fontSize=7,
        fillColor=colors.HexColor("#991B1B"),
    ))
    drawing.add(Line(
        rerun_box_x,
        rerun_y + 18,
        rerun_box_x - 104,
        rerun_y + 18,
        strokeColor=colors.HexColor("#DC2626"),
        strokeWidth=2,
        strokeDashArray=[4, 3],
    ))
    drawing.add(Polygon(
        points=[
            rerun_box_x - 104, rerun_y + 18,
            rerun_box_x - 97, rerun_y + 23,
            rerun_box_x - 97, rerun_y + 13,
        ],
        fillColor=colors.HexColor("#DC2626"),
        strokeColor=colors.HexColor("#DC2626"),
    ))

    drawing.add(String(
        10,
        59,
        "GitHub Actions CI/CD  |  .github/workflows/playwright.yml",
        fontName="Helvetica-Bold",
        fontSize=8,
        fillColor=colors.HexColor("#1E293B"),
    ))
    ci_y = 5
    ci_height = 42
    ci_steps = [
        ("Workflow", "push / PR + monthly 1st"),
        ("Runner", "Ubuntu + Node LTS"),
        ("Install", "npm ci + browsers"),
        ("Test", "xvfb-run npm test"),
        ("Artifacts", "reports, 30 days"),
    ]
    for index, (x, (title, detail)) in enumerate(zip(x_positions, ci_steps)):
        drawing.add(Rect(
            x,
            ci_y,
            node_width,
            ci_height,
            rx=6,
            ry=6,
            fillColor=colors.HexColor("#F0FDF4"),
            strokeColor=colors.HexColor("#16A34A"),
            strokeWidth=1.2,
        ))
        drawing.add(String(
            x + node_width / 2,
            ci_y + 27,
            title,
            textAnchor="middle",
            fontName="Helvetica-Bold",
            fontSize=6.5,
            fillColor=colors.HexColor("#166534"),
        ))
        drawing.add(String(
            x + node_width / 2,
            ci_y + 12,
            detail,
            textAnchor="middle",
            fontName="Helvetica",
            fontSize=5.4,
            fillColor=colors.HexColor("#334155"),
        ))
        if index < len(x_positions) - 1:
            arrow_start = x + node_width + 1
            arrow_end = x_positions[index + 1] - 2
            arrow_y = ci_y + ci_height / 2
            drawing.add(Line(
                arrow_start,
                arrow_y,
                arrow_end,
                arrow_y,
                strokeColor=colors.HexColor("#16A34A"),
                strokeWidth=1.4,
            ))
            drawing.add(Polygon(
                points=[
                    arrow_end, arrow_y,
                    arrow_end - 5, arrow_y + 3,
                    arrow_end - 5, arrow_y - 3,
                ],
                fillColor=colors.HexColor("#16A34A"),
                strokeColor=colors.HexColor("#16A34A"),
            ))

    drawing.add(String(
        10,
        258,
        "How the framework works",
        fontName="Helvetica-Bold",
        fontSize=10,
        fillColor=colors.HexColor("#1E293B"),
    ))
    return drawing


def main() -> None:
    output_dir = PROJECT_ROOT / "testResults" / "reportGeneration"
    output_dir.mkdir(parents=True, exist_ok=True)

    styles = getSampleStyleSheet()
    title_style = ParagraphStyle(
        "DocumentTitle",
        parent=styles["Title"],
        fontName="Helvetica-Bold",
        fontSize=22,
        leading=26,
        textColor=colors.HexColor("#1E293B"),
        alignment=TA_LEFT,
        spaceAfter=12,
    )
    heading_style = ParagraphStyle(
        "SectionHeading",
        parent=styles["Heading1"],
        fontName="Helvetica-Bold",
        fontSize=14,
        leading=18,
        textColor=colors.HexColor("#1D4ED8"),
        spaceBefore=10,
        spaceAfter=7,
    )
    subtitle_style = ParagraphStyle(
        "DocumentSubtitle",
        parent=styles["Normal"],
        fontName="Helvetica",
        fontSize=12,
        leading=16,
        textColor=colors.HexColor("#475569"),
        spaceAfter=8,
    )
    body_style = ParagraphStyle(
        "DocumentBody",
        parent=styles["BodyText"],
        fontName="Helvetica",
        fontSize=9,
        leading=13,
        textColor=colors.HexColor("#334155"),
        spaceAfter=5,
    )
    code_style = ParagraphStyle(
        "Code",
        parent=styles["Code"],
        fontName="Courier",
        fontSize=7.5,
        leading=10,
        textColor=colors.HexColor("#1E293B"),
        leftIndent=8,
        rightIndent=8,
        borderColor=colors.HexColor("#CBD5E1"),
        borderWidth=0.6,
        borderPadding=8,
        backColor=colors.HexColor("#F8FAFC"),
        spaceAfter=8,
    )

    story = [
        Paragraph("Playwright BDD Framework", title_style),
        Paragraph("Structure and Execution Reference", subtitle_style),
        Spacer(1, 0.12 * inch),
        Paragraph(
            "Author: Vinay Kathi",
            body_style,
        ),
        Paragraph(
            "Project root: playWright",
            body_style,
        ),
        Spacer(1, 0.18 * inch),
        Paragraph("How It Works", heading_style),
        make_framework_diagram(),
        Spacer(1, 0.12 * inch),
        Paragraph("Overview", heading_style),
        Paragraph(
            "The framework combines Playwright Test, playwright-bdd, TypeScript "
            "step definitions, and page objects. Gherkin features are discovered "
            "from features/, generated specs are written to .features-gen/, and "
            "test execution artifacts are stored under testResults/.",
            body_style,
        ),
        Paragraph("Current Settings", heading_style),
        Preformatted(
            "\n".join(
                [
                    '"env": "Dev"',
                    '"browsers": ["WebKit", "Chromium", "Firefox"]',
                    '"headless": false',
                    '"parallel": true',
                    '"parallelCount": 2',
                    '"rerunFailedScenarios": true',
                    '"includeTags": []',
                    '"excludeTags": []',
                ]
            ),
            code_style,
        ),
        PageBreak(),
        Paragraph("Framework Directory", heading_style),
        Preformatted(
            "playWright/\n" + "\n".join(build_tree(PROJECT_ROOT)),
            code_style,
        ),
        PageBreak(),
        Paragraph("Source Organization", heading_style),
        Preformatted(
            "\n".join(
                [
                    "features/<area>/<name>.feature",
                    "  Gherkin scenarios and Scenario Outline examples",
                    "",
                    "stepDefinitions/<area>StepDef.ts",
                    "  Area-specific bindings; commonSteps.ts contains shared bindings",
                    "",
                    "pageObjects/<page>.ts",
                    "  Locators and page actions; assertions remain in step definitions",
                    "",
                    "helpers/",
                    "  commonFunctions.ts: logging and assertion diagnostics",
                    "  commonSteps.ts: shared Gherkin bindings",
                    "",
                    "hooks/hooks.ts",
                    "  Scenario setup and teardown; @skip-before can opt out",
                    "",
                    "fixtures/",
                    "  appSettings.ts: typed settings validation",
                    "  playwright.config.ts: BDD discovery and output configuration",
                    "  playwrightOptions.ts: projects, workers, retries, reporters",
                    "  globalSetup.ts / globalTeardown.ts: run lifecycle",
                    "",
                    "constants/uiConstants.ts",
                    "  Shared UI assertion timeout",
                ]
            ),
            code_style,
        ),
        Paragraph("Configuration and Discovery", heading_style),
        Paragraph(
            "appSettings.json is the runtime source for environment, browser "
            "projects, parallel settings, tags, feature globs, and failed-scenario "
            "reruns. fixtures/appSettings.ts validates and exports these values.",
            body_style,
        ),
        Paragraph(
            "fixtures/playwright.config.ts uses defineBddConfig to discover "
            "features and load step definitions and hooks. Generated Playwright "
            "specifications belong in .features-gen/ and must not be edited.",
            body_style,
        ),
        PageBreak(),
        Paragraph("GitHub Repository Guidance (.github)", heading_style),
        Preformatted(
            "\n".join(
                [
                    ".github/",
                    "  copilot-instructions.md",
                    "    Repository-wide Copilot guidance",
                    "  agents/",
                    "    Project-specific agent instructions",
                    "  knowledge/",
                    "    Framework conventions and design decisions",
                    "  skills/playwright-bdd-framework/",
                    "    Reusable workflow and framework guidance",
                    "  templates/",
                    "    Feature and step-definition starter templates",
                    "  workflows/playwright.yml",
                    "    GitHub Actions CI workflow",
                ]
            ),
            code_style,
        ),
        Paragraph("CI/CD: GitHub Actions", heading_style),
        Paragraph(
            "The workflow in .github/workflows/playwright.yml runs on pushes "
            "and pull requests targeting main or master, and on the first day "
            "of every month at 00:00 UTC. It uses ubuntu-latest with a 60-minute "
            "job timeout.",
            body_style,
        ),
        Preformatted(
            "\n".join(
                [
                    "1. Check out the repository (actions/checkout@v4).",
                    "2. Set up the latest Node.js LTS (actions/setup-node@v4).",
                    "3. Install locked dependencies with npm ci.",
                    "4. Install Playwright browsers and OS dependencies.",
                    "5. Run npm test under xvfb for headless CI execution.",
                    "6. Upload testResults/logs/ and testResults/playwright-report/",
                    "   as a playwright-report artifact for 30 days.",
                ]
            ),
            code_style,
        ),
        Paragraph(
            "The CI command runs the framework wrapper, so configured browser "
            "projects, failed-scenario reruns, and separate first-run/re-run "
            "artifacts use the same orchestration as local npm test runs.",
            body_style,
        ),
        PageBreak(),
        Paragraph("Execution and Rerun Flow", heading_style),
        Preformatted(
            "\n".join(
                [
                    "1. bddgen generates the Playwright specifications.",
                    "2. run-tests.js allocates the next date/index run folder.",
                    "3. The initial run writes firstRun artifacts.",
                    "4. If rerunFailedScenarios is true, Playwright writes failed test IDs.",
                    "5. The wrapper runs --last-failed once with retries disabled.",
                    "6. Rerun artifacts are written separately under re-run.",
                ]
            ),
            code_style,
        ),
        Paragraph("Run Directory Naming", heading_style),
        Preformatted(
            "\n".join(
                [
                    "testResults/logs/<YYYY-MM-DD>_<index>/",
                    "  firstRun/",
                    "    firstRun.html",
                    "    <scenario>_<environment>_<browser>.log",
                    "    <scenario>_<environment>_<browser>-failed-step.png",
                    "    test-results/",
                    "  re-run/",
                    "    reRun.html",
                    "    rerun logs, screenshots, and test-results/",
                    "",
                    "testResults/playwright-report/<YYYY-MM-DD>_<index>/",
                    "  firstRun/firstRun.html",
                    "  re-run/reRun.html",
                ]
            ),
            code_style,
        ),
        Paragraph(
            "Detailed report folders do not retain a generic index.html. "
            "firstRun.html and reRun.html are their canonical summary report names.",
            body_style,
        ),
        PageBreak(),
        Paragraph("Useful Commands", heading_style),
        Preformatted(
            "\n".join(
                [
                    "npm run bdd:generate",
                    "npm test -- --list",
                    "npm test",
                    "npm run test:chromium",
                    "npm run test:chromium:headed",
                    "npm run report",
                    "python3 testResults/reportGeneration/generate-framework-structure.py",
                ]
            ),
            code_style,
        ),
        Paragraph("Validation Notes", heading_style),
        Paragraph(
            "Use the full npm test command for cross-browser validation across "
            "Chromium, Firefox, and WebKit. Browser-specific scripts filter one "
            "project. Intentional negative scenarios should be checked through "
            "their diagnostics and rerun artifacts rather than treated as regressions.",
            body_style,
        ),
        Paragraph(
            "Preserve earlier run folders and do not manually edit .features-gen/ "
            "or generated test result data.",
            body_style,
        ),
    ]

    document = SimpleDocTemplate(
        str(OUTPUT_FILE),
        pagesize=LETTER,
        rightMargin=0.75 * inch,
        leftMargin=0.75 * inch,
        topMargin=0.65 * inch,
        bottomMargin=0.65 * inch,
        title="Playwright BDD Framework Structure",
        author="Vinay Kathi",
    )
    document.build(story, onFirstPage=make_header_footer, onLaterPages=make_header_footer)
    print(f"Generated {OUTPUT_FILE}")


if __name__ == "__main__":
    main()
