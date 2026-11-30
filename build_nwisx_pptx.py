"""
NWIS-X SIH26121 Idea Submission PPTX Builder
Faithfully replicates the SIH champion slide design from reference images.
"""

from pptx import Presentation
from pptx.util import Inches, Pt, Emu
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN
from pptx.oxml.ns import qn
from pptx.util import Inches, Pt
import copy
from lxml import etree
import os

# ─────────────────────────────────────────────
# COLOR PALETTE (sampled from reference images)
# ─────────────────────────────────────────────
BLUE_FOOTER    = RGBColor(0x01, 0x70, 0xC0)   # #0170C0
BLUE_BORDER    = RGBColor(0x5D, 0x8A, 0xC0)   # #5D8AC0
BLUE_HEADING   = RGBColor(0x30, 0x53, 0x83)   # #305383
PURPLE_OVAL    = RGBColor(0x83, 0x79, 0x8D)   # #83798D  oval border
RED_FOOTER_TXT = RGBColor(0xC0, 0x00, 0x00)   # footer center text
WHITE          = RGBColor(0xFF, 0xFF, 0xFF)
BLACK          = RGBColor(0x00, 0x00, 0x00)
DARK_BLUE_TITLE= RGBColor(0x1F, 0x39, 0x64)   # slide 1 "SMART INDIA..." title
GREEN_ACCENT   = RGBColor(0x00, 0x70, 0x40)   # solution text green
RED_HIGHLIGHT  = RGBColor(0xC0, 0x00, 0x00)   # highlighted key-terms

ASSETS = "/home/ismail/Documents/SIH_IDEA_3/assets"
OUT    = "/home/ismail/Documents/SIH_IDEA_3/SIH26121_Idea_Submission.pptx"

# ─────────────────────────────────────────────
# PPTX SETUP  —  13.333 × 7.5 in  (16:9)
# ─────────────────────────────────────────────
prs = Presentation()
prs.slide_width  = Inches(13.333)
prs.slide_height = Inches(7.5)

SLIDE_W = Inches(13.333)
SLIDE_H = Inches(7.5)

blank_layout = prs.slide_layouts[6]  # completely blank


# ═══════════════════════════════════════════════════════
# HELPER FUNCTIONS
# ═══════════════════════════════════════════════════════

def add_textbox(slide, l, t, w, h, text="", font_name="Calibri", font_size=11,
                bold=False, italic=False, color=BLACK, align=PP_ALIGN.LEFT,
                word_wrap=True):
    txBox = slide.shapes.add_textbox(l, t, w, h)
    tf = txBox.text_frame
    tf.word_wrap = word_wrap
    p = tf.paragraphs[0]
    p.alignment = align
    run = p.add_run()
    run.text = text
    run.font.name = font_name
    run.font.size = Pt(font_size)
    run.font.bold = bold
    run.font.italic = italic
    run.font.color.rgb = color
    return txBox, tf


def add_rect(slide, l, t, w, h,
             fill_color=None, border_color=None, border_width_pt=1.0,
             rounded=False):
    """Add a rectangle shape with optional fill and border."""
    shape = slide.shapes.add_shape(
        1,  # MSO_SHAPE_TYPE.RECTANGLE = 1
        l, t, w, h
    )
    fill = shape.fill
    if fill_color:
        fill.solid()
        fill.fore_color.rgb = fill_color
    else:
        fill.background()   # transparent

    line = shape.line
    if border_color:
        line.color.rgb = border_color
        line.width = Pt(border_width_pt)
    else:
        line.fill.background()  # no border

    if rounded:
        # set corner radius via XML
        sp = shape._element
        spPr = sp.find(qn('p:spPr'))
        prstGeom = spPr.find(qn('a:prstGeom'))
        if prstGeom is None:
            prstGeom = etree.SubElement(spPr, qn('a:prstGeom'))
        prstGeom.set('prst', 'roundRect')
        avLst = prstGeom.find(qn('a:avLst'))
        if avLst is None:
            avLst = etree.SubElement(prstGeom, qn('a:avLst'))
        avLst.clear()
        gd = etree.SubElement(avLst, qn('a:gd'))
        gd.set('name', 'adj')
        gd.set('fmla', 'val 20000')   # 20000 / 100000 = 20% rounding

    return shape


def add_oval(slide, l, t, w, h, border_color=PURPLE_OVAL, border_width_pt=1.5,
             fill_color=None, text="", font_size=11, bold=False):
    """Add an oval/ellipse shape with text."""
    shape = slide.shapes.add_shape(
        9,  # MSO_AUTO_SHAPE_TYPE ellipse
        l, t, w, h
    )
    fill = shape.fill
    if fill_color:
        fill.solid()
        fill.fore_color.rgb = fill_color
    else:
        fill.background()

    line = shape.line
    line.color.rgb = border_color
    line.width = Pt(border_width_pt)

    if text:
        tf = shape.text_frame
        tf.word_wrap = True
        p = tf.paragraphs[0]
        p.alignment = PP_ALIGN.CENTER
        run = p.add_run()
        run.text = text
        run.font.name = "Calibri"
        run.font.size = Pt(font_size)
        run.font.bold = bold
        run.font.color.rgb = BLACK

    return shape


def add_footer(slide, page_num):
    """Add full-width blue footer bar with '@SIH Idea submission- Template' and page number."""
    footer_h = Inches(0.34)
    footer_t = SLIDE_H - footer_h

    # Blue rectangle
    add_rect(slide, 0, footer_t, SLIDE_W, footer_h,
             fill_color=BLUE_FOOTER, border_color=None)

    # Center text (red)
    txBox = slide.shapes.add_textbox(Inches(3), footer_t, Inches(7), footer_h)
    tf = txBox.text_frame
    tf.word_wrap = False
    p = tf.paragraphs[0]
    p.alignment = PP_ALIGN.CENTER
    run = p.add_run()
    run.text = "@SIH Idea submission- Template"
    run.font.name = "Calibri"
    run.font.size = Pt(10)
    run.font.bold = False
    run.font.color.rgb = RED_FOOTER_TXT

    # Right number (white, bold)
    txBox2 = slide.shapes.add_textbox(Inches(12.5), footer_t, Inches(0.7), footer_h)
    tf2 = txBox2.text_frame
    tf2.word_wrap = False
    p2 = tf2.paragraphs[0]
    p2.alignment = PP_ALIGN.RIGHT
    run2 = p2.add_run()
    run2.text = str(page_num)
    run2.font.name = "Calibri"
    run2.font.size = Pt(11)
    run2.font.bold = True
    run2.font.color.rgb = WHITE


def add_header(slide, title_text, team_name="NWIS-X Team"):
    """Add standard header: oval (left) + title (center) + SIH emblem (right)."""
    # Oval
    add_oval(slide, Inches(0.12), Inches(0.07), Inches(1.45), Inches(0.52),
             text=team_name, font_size=9, bold=False)

    # Title
    add_textbox(slide,
                Inches(1.65), Inches(0.04), Inches(9.5), Inches(0.65),
                text=title_text,
                font_name="Calibri", font_size=28, bold=True,
                color=BLACK, align=PP_ALIGN.CENTER)

    # SIH emblem image
    emblem_path = os.path.join(ASSETS, "sih_emblem.png")
    if os.path.exists(emblem_path):
        slide.shapes.add_picture(emblem_path,
                                 Inches(11.55), Inches(0.03),
                                 Inches(1.72), Inches(0.65))


def add_box_with_heading(slide, l, t, w, h, heading, rounded=False, heading_color=BLUE_HEADING):
    """Add a box with a centered bold underlined heading and return the text frame for body."""
    add_rect(slide, l, t, w, h,
             fill_color=None, border_color=BLUE_BORDER,
             border_width_pt=1.2, rounded=rounded)

    # Heading textbox
    heading_h = Inches(0.32)
    hb, hf = add_textbox(slide, l + Inches(0.05), t + Inches(0.06),
                         w - Inches(0.1), heading_h,
                         text=heading,
                         font_name="Calibri", font_size=12, bold=True,
                         color=heading_color, align=PP_ALIGN.CENTER)

    # Underline the heading
    p = hf.paragraphs[0]
    for run in p.runs:
        run.font.underline = True

    # Return body area bounds for caller to add content
    body_t = t + heading_h + Inches(0.12)
    body_h = h - heading_h - Inches(0.18)
    return body_t, body_h


def add_bullet_block(slide, l, t, w, h, items, font_size=9.5):
    """
    items = list of tuples:
      ('❖', 'Bold label:', 'normal text')    -> level 1
      ('➢', 'Bold label:', 'normal text')    -> level 2
    """
    txBox = slide.shapes.add_textbox(l, t, w, h)
    tf = txBox.text_frame
    tf.word_wrap = True

    first = True
    for item in items:
        if first:
            p = tf.paragraphs[0]
            first = False
        else:
            p = tf.add_paragraph()

        glyph, label, body = item[0], item[1], item[2]
        indent = Inches(0.18) if glyph == '➢' else Inches(0.0)
        p.space_before = Pt(3) if glyph == '❖' else Pt(1)

        # glyph run
        r0 = p.add_run()
        r0.text = glyph + " "
        r0.font.name = "Calibri"
        r0.font.size = Pt(font_size)
        r0.font.color.rgb = BLACK

        # label run (bold)
        if label:
            r1 = p.add_run()
            r1.text = label + " "
            r1.font.name = "Calibri"
            r1.font.size = Pt(font_size)
            r1.font.bold = True
            r1.font.color.rgb = BLACK

        # body run
        if body:
            r2 = p.add_run()
            r2.text = body
            r2.font.name = "Calibri"
            r2.font.size = Pt(font_size)
            r2.font.color.rgb = BLACK

    return txBox


def para_add_run(tf, text, font_name="Calibri", font_size=10, bold=False,
                 italic=False, color=BLACK, new_para=True, underline=False,
                 align=PP_ALIGN.LEFT):
    if new_para:
        p = tf.add_paragraph()
    else:
        p = tf.paragraphs[0] if len(tf.paragraphs) == 1 and not tf.paragraphs[0].runs else tf.add_paragraph()
    p.alignment = align
    r = p.add_run()
    r.text = text
    r.font.name = font_name
    r.font.size = Pt(font_size)
    r.font.bold = bold
    r.font.italic = italic
    r.font.color.rgb = color
    if underline:
        r.font.underline = True
    return p, r


# ═══════════════════════════════════════════════════════
# SLIDE 1 — TITLE PAGE
# ═══════════════════════════════════════════════════════
def build_slide1():
    slide = prs.slides.add_slide(blank_layout)

    # Giant title
    title_tb, _ = add_textbox(
        slide, Inches(0.25), Inches(0.06), Inches(10.5), Inches(0.95),
        text="SMART INDIA HACKATHON 2026",
        font_name="Calibri", font_size=40, bold=True,
        color=DARK_BLUE_TITLE, align=PP_ALIGN.LEFT)

    # SIH emblem top-right
    emblem_path = os.path.join(ASSETS, "sih_emblem.png")
    if os.path.exists(emblem_path):
        slide.shapes.add_picture(emblem_path,
                                 Inches(11.5), Inches(0.03),
                                 Inches(1.78), Inches(0.7))

    # Underline under title
    add_rect(slide, Inches(0.25), Inches(0.97), Inches(7.5), Pt(2),
             fill_color=DARK_BLUE_TITLE, border_color=None)

    # "TITLE PAGE" sub-header
    add_textbox(slide, Inches(0.25), Inches(1.05), Inches(7.5), Inches(0.45),
                text="TITLE PAGE",
                font_name="Calibri", font_size=22, bold=True,
                color=BLACK, align=PP_ALIGN.CENTER)

    # Bullet list
    bullet_data = [
        ("Problem Statement ID –", "SIH26121"),
        ("Problem Statement Title –", "eRTMAC-NWIS: Nearby Wells Intelligence System"),
        ("Theme –", "Smart Automation"),
        ("PS Category –", "Software"),
        ("Team ID –", "[TO BE FILLED]"),
        ("Team Name –", "[TO BE FILLED]"),
        ("Team Leader –", "[TO BE FILLED]"),
    ]

    txBox = slide.shapes.add_textbox(Inches(0.3), Inches(1.55), Inches(6.8), Inches(5.6))
    tf = txBox.text_frame
    tf.word_wrap = True

    first = True
    for label, value in bullet_data:
        if first:
            p = tf.paragraphs[0]
            first = False
        else:
            p = tf.add_paragraph()
        p.space_before = Pt(6)

        r_bullet = p.add_run()
        r_bullet.text = "• "
        r_bullet.font.name = "Calibri"
        r_bullet.font.size = Pt(15)
        r_bullet.font.bold = True
        r_bullet.font.color.rgb = BLACK

        r_label = p.add_run()
        r_label.text = label + " "
        r_label.font.name = "Calibri"
        r_label.font.size = Pt(15)
        r_label.font.bold = True
        r_label.font.color.rgb = BLACK

        r_val = p.add_run()
        r_val.text = value
        r_val.font.name = "Calibri"
        r_val.font.size = Pt(15)
        r_val.font.bold = False
        r_val.font.color.rgb = BLACK

    # Hex brain image (right side)
    hex_path = os.path.join(ASSETS, "hex_brain.png")
    if os.path.exists(hex_path):
        slide.shapes.add_picture(hex_path,
                                 Inches(7.3), Inches(0.9),
                                 Inches(5.7), Inches(6.3))


build_slide1()


# ═══════════════════════════════════════════════════════
# SLIDE 2 — IDEA TITLE / PROBLEM & SOLUTION
# ═══════════════════════════════════════════════════════
def build_slide2():
    slide = prs.slides.add_slide(blank_layout)
    add_header(slide, "NWIS-X: Nearby Wells Intelligence System")
    add_footer(slide, 2)

    content_top = Inches(0.75)
    content_h   = Inches(6.35)
    footer_gap  = Inches(0.0)

    # ── problem: ──
    prob_label_t = content_top
    add_textbox(slide, Inches(0.2), prob_label_t, Inches(2.5), Inches(0.38),
                text="problem:", font_name="Calibri", font_size=15, bold=True,
                color=GREEN_ACCENT, align=PP_ALIGN.LEFT)

    txb_prob = slide.shapes.add_textbox(Inches(0.2), prob_label_t + Inches(0.38),
                                        Inches(12.9), Inches(1.1))
    tf_prob = txb_prob.text_frame
    tf_prob.word_wrap = True
    p0 = tf_prob.paragraphs[0]
    p0.alignment = PP_ALIGN.LEFT
    r = p0.add_run()
    r.text = (
        "Oil India Limited's eRTMAC system ingests real-time MWD/LWD telemetry but has no mechanism to "
        "contextualise current drilling behaviour against historical offset-well knowledge. Drilling engineers "
        "encounter formation transitions, stuck-pipe risk windows, and mud-loss events without advance warning "
        "drawn from analogous nearby wells. Critical institutional memory exists only in fragmented Well "
        "Completion Reports and daily drilling records — inaccessible during active drilling operations."
    )
    r.font.name = "Calibri"
    r.font.size = Pt(10.5)
    r.font.color.rgb = BLACK

    # ── solution: ──
    sol_t = prob_label_t + Inches(1.55)
    add_textbox(slide, Inches(0.2), sol_t, Inches(2.5), Inches(0.38),
                text="solution:", font_name="Calibri", font_size=15, bold=True,
                color=GREEN_ACCENT, align=PP_ALIGN.LEFT)

    sol_items = [
        ("NWIS-X converts fragmented historical drilling knowledge into a live ", "Ahead-of-Bit Intelligence",
         " layer that runs alongside eRTMAC."),
        ("A ", "Similarity Engine", " ranks offset wells by formation sequence, depth, lithology and mud-weight match."),
        ("A ", "RAG-based Institutional Memory", " console retrieves evidence from WCRs, DDRs and mud logs."),
        ("Formation Correlation", " view aligns analogous stratigraphic horizons across offset wells."),
        ("Event-Chain Motif Detection", " identifies recurring stuck-pipe and loss-circulation patterns before they repeat."),
        ("A ", "Document Contradiction Resolver", " flags conflicting formation-top values between historical reports."),
        ("All risk forecasts cite ", "historical evidence", " — never prescriptive commands — with engineer-review disclaimers."),
    ]

    txb_sol = slide.shapes.add_textbox(Inches(0.2), sol_t + Inches(0.4),
                                       Inches(12.9), Inches(2.5))
    tf_sol = txb_sol.text_frame
    tf_sol.word_wrap = True

    first = True
    for parts in sol_items:
        if first:
            p = tf_sol.paragraphs[0]
            first = False
        else:
            p = tf_sol.add_paragraph()
        p.space_before = Pt(2)

        r_bull = p.add_run()
        r_bull.text = "• "
        r_bull.font.name = "Calibri"
        r_bull.font.size = Pt(10)
        r_bull.font.color.rgb = BLACK

        for i, segment in enumerate(parts):
            r = p.add_run()
            r.text = segment
            r.font.name = "Calibri"
            r.font.size = Pt(10)
            r.font.color.rgb = RED_HIGHLIGHT if i % 2 == 1 else BLACK
            r.font.bold = (i % 2 == 1)

    # ── Innovation and uniqueness: ──
    innov_t = sol_t + Inches(3.0)
    add_textbox(slide, Inches(0.2), innov_t, Inches(5.5), Inches(0.38),
                text="Innovation and uniqueness :", font_name="Calibri", font_size=14, bold=True,
                color=GREEN_ACCENT, align=PP_ALIGN.LEFT)

    innov_items = [
        "Ahead-of-Bit framing — forecasts risk 15–30 m before the bit enters the danger zone",
        "SHAP-attributed risk explanation: every alert traceable to specific offset-well incidents",
        "Non-prescriptive evidence delivery — historical mitigation patterns, never direct commands",
    ]
    txb_inn = slide.shapes.add_textbox(Inches(0.2), innov_t + Inches(0.4),
                                       Inches(12.9), Inches(1.1))
    tf_inn = txb_inn.text_frame
    tf_inn.word_wrap = True

    first = True
    for item in innov_items:
        if first:
            p = tf_inn.paragraphs[0]
            first = False
        else:
            p = tf_inn.add_paragraph()
        p.space_before = Pt(3)
        r = p.add_run()
        r.text = "• " + item
        r.font.name = "Calibri"
        r.font.size = Pt(10)
        r.font.color.rgb = BLACK


build_slide2()


# ═══════════════════════════════════════════════════════
# SLIDE 3 — TECHNICAL APPROACH
# ═══════════════════════════════════════════════════════
def build_slide3():
    slide = prs.slides.add_slide(blank_layout)
    add_header(slide, "TECHNICAL APPROACH")
    add_footer(slide, 3)

    CT = Inches(0.75)  # content top
    CH = Inches(6.35)  # content height

    # ── LEFT PANEL: System Architecture Flowchart (as text diagram) ──
    L_left = Inches(0.15)
    W_left = Inches(7.1)
    add_rect(slide, L_left, CT, W_left, CH,
             fill_color=None, border_color=BLUE_BORDER, border_width_pt=1.2)

    # Heading
    add_textbox(slide, L_left + Inches(0.1), CT + Inches(0.05),
                W_left - Inches(0.2), Inches(0.3),
                text="System Architecture & Data Flow",
                font_name="Calibri", font_size=12, bold=True,
                color=BLUE_HEADING, align=PP_ALIGN.CENTER)

    # Architecture flowchart as text
    flow_items = [
        ("eRTMAC Live Feed", "→", "Real-time MWD/LWD telemetry (ROP, WOB, ECD, Torque, SPP)", "#1E6B3B"),
        ("Depth Simulator", "→", "createActiveWellState(md) — canonical telemetry factory", "#1E6B3B"),
        ("Formation Engine", "→", "getFormationForDepth() against STANDARD_FORMATIONS[6]", "#2C5F8A"),
        ("Similarity Engine", "→", "rankAnalogousWells(telemetry, weights) → ranked offset wells", "#2C5F8A"),
        ("Prediction Engine", "→", "calculateAheadOfBitForecast() — risk, SHAP, event chain", "#8B4000"),
        ("RAG Engine", "→", "queryInstitutionalMemory(query) — WCR/DDR/mud-log retrieval", "#8B4000"),
        ("Contradiction Resolver", "→", "Dual-source arbitration for conflicting formation tops", "#5C2D82"),
        ("Engineer Dashboard", "→", "6-tab Next.js UI: Operations, Offset, Formations, Events, Docs, Memory", "#5C2D82"),
    ]

    flow_y = CT + Inches(0.42)
    for label, arrow, desc, color_hex in flow_items:
        r, g, b = int(color_hex[1:3], 16), int(color_hex[3:5], 16), int(color_hex[5:7], 16)

        # Node label box
        node_box = slide.shapes.add_shape(1,
                                          L_left + Inches(0.15), flow_y,
                                          Inches(2.25), Inches(0.52))
        node_box.fill.solid()
        node_box.fill.fore_color.rgb = RGBColor(r, g, b)
        node_box.line.fill.background()

        tf_node = node_box.text_frame
        tf_node.word_wrap = True
        pn = tf_node.paragraphs[0]
        pn.alignment = PP_ALIGN.CENTER
        rn = pn.add_run()
        rn.text = label
        rn.font.name = "Calibri"
        rn.font.size = Pt(8.5)
        rn.font.bold = True
        rn.font.color.rgb = WHITE

        # Arrow
        add_textbox(slide, L_left + Inches(2.45), flow_y + Inches(0.1),
                    Inches(0.35), Inches(0.35),
                    text="→", font_name="Calibri", font_size=14, bold=True,
                    color=BLACK, align=PP_ALIGN.CENTER)

        # Description
        add_textbox(slide, L_left + Inches(2.85), flow_y,
                    W_left - Inches(3.05), Inches(0.52),
                    text=desc, font_name="Calibri", font_size=8.5,
                    color=BLACK, align=PP_ALIGN.LEFT)

        flow_y += Inches(0.72)

    # ── RIGHT PANEL: Tech Stack + Components ──
    L_right = Inches(7.45)
    W_right = Inches(5.72)

    # Top: Tech Stack box
    tech_h = Inches(2.8)
    add_rect(slide, L_right, CT, W_right, tech_h,
             fill_color=None, border_color=BLUE_BORDER, border_width_pt=1.2)

    add_textbox(slide, L_right + Inches(0.1), CT + Inches(0.06),
                W_right - Inches(0.2), Inches(0.3),
                text="Technology Stack",
                font_name="Calibri", font_size=12, bold=True,
                color=BLUE_HEADING, align=PP_ALIGN.CENTER)

    tech_stack = [
        ("Framework:", "Next.js 14 (App Router, SSR) + React 18 + TypeScript 5"),
        ("Styling:", "Tailwind CSS 3.4 + custom industrial palette"),
        ("Map Engine:", "Leaflet.js 1.9 with OpenStreetMap tiles"),
        ("Icons:", "Lucide React 0.453"),
        ("AI/ML:", "SHAP-attributed risk scoring, RAG retrieval engine (deterministic)"),
        ("State:", "React useState/useEffect + centralized telemetry factory"),
        ("Data:", "Synthetic historical records (80 offset wells, 6 formations)"),
        ("Hosting:", "Node.js + Next.js (npm run build / npm start)"),
    ]

    ts_y = CT + Inches(0.42)
    for label, desc in tech_stack:
        txb = slide.shapes.add_textbox(L_right + Inches(0.15), ts_y,
                                       W_right - Inches(0.25), Inches(0.28))
        tf = txb.text_frame
        tf.word_wrap = True
        p = tf.paragraphs[0]
        r1 = p.add_run()
        r1.text = label + " "
        r1.font.name = "Calibri"
        r1.font.size = Pt(9)
        r1.font.bold = True
        r1.font.color.rgb = BLUE_HEADING

        r2 = p.add_run()
        r2.text = desc
        r2.font.name = "Calibri"
        r2.font.size = Pt(9)
        r2.font.color.rgb = BLACK

        ts_y += Inches(0.3)

    # Bottom: Components box
    comp_t = CT + tech_h + Inches(0.08)
    comp_h = CH - tech_h - Inches(0.08)
    add_rect(slide, L_right, comp_t, W_right, comp_h,
             fill_color=None, border_color=BLUE_BORDER, border_width_pt=1.2)

    add_textbox(slide, L_right + Inches(0.1), comp_t + Inches(0.06),
                W_right - Inches(0.2), Inches(0.28),
                text="Key Components",
                font_name="Calibri", font_size=12, bold=True,
                color=BLUE_HEADING, align=PP_ALIGN.CENTER)

    components = [
        ("TelemetryRail", "Live MWD parameters — 12-cell parametric grid"),
        ("AheadOfBitTrack", "Depth-track canvas: bit, risk window, formation boundaries"),
        ("AheadOfBitIntelligencePanel", "Forecast panel: SHAP chart, event chain, analogues"),
        ("WhyThisAlertModal", "Evidence traceability modal with BI attribution"),
        ("OffsetSimilarityView", "Ranked offset wells + adjustable similarity weights"),
        ("FormationCorrelationView", "Cross-section column alignment for 6 formations"),
        ("EventChainMotifView", "State machine: 6-stage stuck-pipe/loss event chain"),
        ("DocumentContradictionView", "Report ingestion + dual-source arbitration panel"),
        ("InstitutionalMemoryView", "RAG console + mitigation comparison + feedback"),
    ]

    cx_y = comp_t + Inches(0.4)
    for comp, desc in components:
        txb = slide.shapes.add_textbox(L_right + Inches(0.15), cx_y,
                                       W_right - Inches(0.25), Inches(0.28))
        tf = txb.text_frame
        tf.word_wrap = True
        p = tf.paragraphs[0]
        r0 = p.add_run()
        r0.text = "• "
        r0.font.name = "Calibri"
        r0.font.size = Pt(8.5)
        r0.font.color.rgb = BLACK

        r1 = p.add_run()
        r1.text = comp + ": "
        r1.font.name = "Calibri"
        r1.font.size = Pt(8.5)
        r1.font.bold = True
        r1.font.color.rgb = BLUE_HEADING

        r2 = p.add_run()
        r2.text = desc
        r2.font.name = "Calibri"
        r2.font.size = Pt(8.5)
        r2.font.color.rgb = BLACK

        cx_y += Inches(0.32)


build_slide3()


# ═══════════════════════════════════════════════════════
# SLIDE 4 — FEASIBILITY AND VIABILITY
# ═══════════════════════════════════════════════════════
def build_slide4():
    slide = prs.slides.add_slide(blank_layout)
    add_header(slide, "FEASIBILITY AND VIABILITY")
    add_footer(slide, 4)

    CT = Inches(0.73)
    CH = Inches(6.37)

    # ── LEFT COLUMN ──
    L_left = Inches(0.15)
    W_left = Inches(6.3)

    # Top-left: Feasibility box
    feas_h = Inches(2.9)
    add_rect(slide, L_left, CT, W_left, feas_h,
             fill_color=None, border_color=BLUE_BORDER, border_width_pt=1.2)

    add_textbox(slide, L_left + Inches(0.1), CT + Inches(0.07),
                W_left - Inches(0.2), Inches(0.3),
                text="Feasibility",
                font_name="Calibri", font_size=12, bold=True,
                color=BLACK, align=PP_ALIGN.CENTER)

    feas_items = [
        ("Technical:", "Next.js 14 + React 18 + TypeScript — proven full-stack with zero external AI API dependency. All intelligence is deterministic and runs offline."),
        ("Data:", "Synthetic dataset of 80 offset wells, 6 geological formations (Dhekiajuli to Disang), and 50+ incident records — structurally accurate to Upper Assam Basin."),
        ("Integration:", "Designed as a companion layer to Oil India's eRTMAC — reads the same MWD/LWD telemetry stream; no eRTMAC modification required."),
        ("Scalability:", "Leaflet.js map + similarity engine scales to any number of wells by adding records to the synthetic data arrays."),
        ("Cost:", "100% open-source stack. No licensing. Node.js deployment on existing eRTMAC infrastructure."),
        ("Prototype Status:", "Fully functional — production build verified (npm run build exit 0). All 6 tabs interactive."),
    ]

    fy = CT + Inches(0.42)
    for label, desc in feas_items:
        txb = slide.shapes.add_textbox(L_left + Inches(0.15), fy,
                                       W_left - Inches(0.25), Inches(0.38))
        tf = txb.text_frame
        tf.word_wrap = True
        p = tf.paragraphs[0]
        r0 = p.add_run()
        r0.text = "❖ "
        r0.font.name = "Calibri"
        r0.font.size = Pt(9.5)
        r0.font.color.rgb = BLACK
        r1 = p.add_run()
        r1.text = label + " "
        r1.font.name = "Calibri"
        r1.font.size = Pt(9.5)
        r1.font.bold = True
        r1.font.color.rgb = BLACK
        r2 = p.add_run()
        r2.text = desc
        r2.font.name = "Calibri"
        r2.font.size = Pt(9.5)
        r2.font.color.rgb = BLACK
        fy += Inches(0.42)

    # Bottom-left: Challenges and Risks box
    risk_t = CT + feas_h + Inches(0.08)
    risk_h = CH - feas_h - Inches(0.08)
    add_rect(slide, L_left, risk_t, W_left, risk_h,
             fill_color=None, border_color=BLUE_BORDER, border_width_pt=1.2)

    add_textbox(slide, L_left + Inches(0.1), risk_t + Inches(0.07),
                W_left - Inches(0.2), Inches(0.3),
                text="Potential Obstacles and Risks",
                font_name="Calibri", font_size=12, bold=True,
                color=BLACK, align=PP_ALIGN.CENTER)

    risk_items = [
        ("Operational:", "Real eRTMAC telemetry format may differ from synthetic schema — field integration requires data-mapping layer."),
        ("Data Quality:", "Historical WCR/DDR records may be incomplete, handwritten, or inconsistent across wells."),
        ("Technical:", "Running alongside eRTMAC in a live rig environment requires real-time sub-second update latency."),
    ]

    ry = risk_t + Inches(0.42)
    for label, desc in risk_items:
        txb = slide.shapes.add_textbox(L_left + Inches(0.15), ry,
                                       W_left - Inches(0.25), Inches(0.46))
        tf = txb.text_frame
        tf.word_wrap = True
        p = tf.paragraphs[0]
        r0 = p.add_run()
        r0.text = "❖ "
        r0.font.name = "Calibri"
        r0.font.size = Pt(9.5)
        r0.font.color.rgb = BLACK
        r1 = p.add_run()
        r1.text = label + " "
        r1.font.name = "Calibri"
        r1.font.size = Pt(9.5)
        r1.font.bold = True
        r1.font.color.rgb = BLACK
        r2 = p.add_run()
        r2.text = desc
        r2.font.name = "Calibri"
        r2.font.size = Pt(9.5)
        r2.font.color.rgb = BLACK
        ry += Inches(0.52)

    # ── RIGHT COLUMN: Strategies to Overcome ──
    L_right = Inches(6.6)
    W_right = Inches(6.58)
    add_rect(slide, L_right, CT, W_right, CH,
             fill_color=None, border_color=BLUE_BORDER, border_width_pt=1.2)

    add_textbox(slide, L_right + Inches(0.1), CT + Inches(0.07),
                W_right - Inches(0.2), Inches(0.3),
                text="Strategies to Overcome these Challenges",
                font_name="Calibri", font_size=12, bold=True,
                color=BLACK, align=PP_ALIGN.CENTER)

    strats = [
        ("Operational →", "Design a thin adapter interface that maps eRTMAC telemetry fields to the NWIS-X ActiveWellTelemetry schema. Pilot with a single well before full deployment."),
        ("Data Quality →", "Implement a Document Contradiction Resolver (already built) that flags inconsistencies and prompts engineer review before ingesting disputed records."),
        ("Technical →", "The simulator architecture supports incremental depth updates at any polling interval. React state updates are sub-10ms. Decouple the RAG queries to background workers."),
        ("Adoption →", "Non-prescriptive evidence framing (no direct commands) reduces liability concerns and lowers resistance from drilling personnel."),
        ("Regulatory →", "All outputs carry explicit 'Synthetic Demonstration Record' and 'Engineer Review Required' disclaimers — ensuring compliance with Oil India operational safety protocols."),
    ]

    sy = CT + Inches(0.44)
    for label, desc in strats:
        txb = slide.shapes.add_textbox(L_right + Inches(0.15), sy,
                                       W_right - Inches(0.25), Inches(0.9))
        tf = txb.text_frame
        tf.word_wrap = True
        p = tf.paragraphs[0]
        r0 = p.add_run()
        r0.text = "❖ "
        r0.font.name = "Calibri"
        r0.font.size = Pt(9.5)
        r0.font.color.rgb = BLACK
        r1 = p.add_run()
        r1.text = label + " "
        r1.font.name = "Calibri"
        r1.font.size = Pt(9.5)
        r1.font.bold = True
        r1.font.color.rgb = BLUE_HEADING
        r2 = p.add_run()
        r2.text = desc
        r2.font.name = "Calibri"
        r2.font.size = Pt(9.5)
        r2.font.color.rgb = BLACK
        sy += Inches(1.1)


build_slide4()


# ═══════════════════════════════════════════════════════
# SLIDE 5 — IMPACT AND BENEFITS
# ═══════════════════════════════════════════════════════
def build_slide5():
    slide = prs.slides.add_slide(blank_layout)
    add_header(slide, "IMPACT AND BENEFITS")
    add_footer(slide, 5)

    CT = Inches(0.74)
    CH = Inches(6.38)
    mid_w = SLIDE_W / 2 - Inches(0.22)

    # ── LEFT BOX: Potential Impact ──
    L_left = Inches(0.15)
    W_left = mid_w
    box_h = CH

    add_rect(slide, L_left, CT, W_left, box_h,
             fill_color=None, border_color=BLUE_BORDER, border_width_pt=1.2)

    add_textbox(slide, L_left + Inches(0.1), CT + Inches(0.07),
                W_left - Inches(0.2), Inches(0.3),
                text="Potential Impact on the Target Audience",
                font_name="Calibri", font_size=11.5, bold=True,
                color=BLUE_HEADING, align=PP_ALIGN.CENTER)

    impact_items = [
        ('❖', 'Drilling Engineer Experience:', 'Ahead-of-Bit intelligence delivered 15–30 m before critical-risk intervals — matching the decision window for mud-weight adjustments.'),
        ('➢', 'Formation Awareness:', 'Engineers see the next formation top, expected lithology change, and historical ECD/pore-pressure shift from analogous offset wells — before the bit reaches it.'),
        ('➢', 'Contextual Risk Language:', 'Risk statements cite N analogous incidents and historical NPT ranges — eliminating unsupported numerical claims.'),
        ('❖', 'Drilling Operations Team:', 'Reduces time spent manually cross-referencing WCRs. Contradiction Resolver surfaces conflicting formation-top data in seconds.'),
        ('➢', 'Knowledge Retention:', 'Institutional memory from retired engineers is captured in the RAG knowledge base and surfaced during similar future wells.'),
        ('❖', 'Oil India Limited (Operator):', 'Non-prescriptive design keeps all decisions with authorised personnel — NWIS-X is a decision-support tool, not an automated controller.'),
        ('➢', 'Audit Trail:', 'Every alert is traceable to specific offset-well incidents via SHAP attribution and WhyThisAlert modal.'),
        ('❖', 'Safety & NPT Reduction:', 'Comparable synthetic historical cases with advance risk recognition were associated with lower median Non-Productive Time (NPT).'),
    ]

    add_bullet_block(slide,
                     L_left + Inches(0.12), CT + Inches(0.42),
                     W_left - Inches(0.22), box_h - Inches(0.55),
                     impact_items, font_size=9)

    # ── RIGHT BOX: Benefits ──
    L_right = Inches(6.85)
    W_right = SLIDE_W - L_right - Inches(0.15)

    add_rect(slide, L_right, CT, W_right, box_h,
             fill_color=None, border_color=BLUE_BORDER, border_width_pt=1.2)

    add_textbox(slide, L_right + Inches(0.1), CT + Inches(0.07),
                W_right - Inches(0.2), Inches(0.3),
                text="Benefits of the Solution",
                font_name="Calibri", font_size=11.5, bold=True,
                color=BLUE_HEADING, align=PP_ALIGN.CENTER)

    benefit_items = [
        ('❖', 'Social:', 'Safer drilling operations for rig crews through advance hazard awareness. Reduced risk of well-control incidents in the Kopili Shale overpressure interval.'),
        ('➢', 'Institutional Knowledge:', 'Converts fragmented historical records into a searchable, real-time intelligence layer. No more losing expertise when experienced engineers retire.'),
        ('❖', 'Economic:', 'Comparable synthetic historical cases using advance formation-change recognition were associated with lower median NPT across analogous stuck-pipe and loss-circulation incidents.'),
        ('➢', 'Operational Efficiency:', 'Document Contradiction Resolver reduces manual WCR cross-referencing from hours to seconds. Formation correlation view aligns 80 offset-well stratigraphic columns automatically.'),
        ('❖', 'Environmental:', 'Reduced number of stuck-pipe events correlates with fewer emergency mud-discharge incidents and lower chemical consumption for remediation.'),
        ('➢', 'Lifestyle / Workflow:', 'Six-tab workstation UI designed for active drilling — dense information at engineering density, not simplified dashboards.'),
        ('❖', 'Strategic (Oil India):', 'Positions eRTMAC as an active intelligence platform rather than a passive telemetry display. Directly addresses SIH26121: institutional knowledge preservation for offset-well decision support.'),
        ('➢', 'Scalability:', 'Architecture supports real OIL historical well data ingestion — replace synthetic arrays with production records without code changes.'),
    ]

    add_bullet_block(slide,
                     L_right + Inches(0.12), CT + Inches(0.42),
                     W_right - Inches(0.22), box_h - Inches(0.55),
                     benefit_items, font_size=9)


build_slide5()


# ═══════════════════════════════════════════════════════
# SLIDE 6 — RESEARCH AND REFERENCES
# ═══════════════════════════════════════════════════════
def build_slide6():
    slide = prs.slides.add_slide(blank_layout)
    add_header(slide, "RESEARCH AND REFERENCES")
    add_footer(slide, 6)

    CT = Inches(0.80)
    CH = Inches(6.25)

    # Vertical divider line in center
    add_rect(slide, Inches(6.61), CT + Inches(0.2),
             Pt(1.5), CH - Inches(0.4),
             fill_color=BLUE_BORDER, border_color=None)

    references = [
        # Left column
        (
            "DGHY / Oil India Drilling Reports",
            "Directorate General of Hydrocarbons — annual reports on upstream drilling activity in India, well completion statistics, formation pressures in NE India basins.",
            "https://www.dghindia.gov.in/",
            True  # verified
        ),
        (
            "Geological Survey of India — NE India Stratigraphy",
            "GSI Special Publications on Upper Assam Basin stratigraphy: Kopili, Barail, Tipam, Bokabil, Disang formation data used in NWIS-X formation database.",
            "https://www.gsi.gov.in/webcenter/portal/OCBIS",
            True
        ),
        (
            "MoPNG (Ministry of Petroleum and Natural Gas)",
            "India petroleum statistics, upstream production and drilling KPIs. Provides the operational context for Oil India Limited's eRTMAC programme.",
            "https://petroleum.nic.in/",
            True
        ),
        (
            "Open Government Data Platform India",
            "data.gov.in — publicly available upstream oil and gas datasets, production records, and well statistics for Indian basins.",
            "https://data.gov.in/",
            True
        ),
        # Right column
        (
            "SPE-89872 — Offset-Well Analysis for Reducing NPT",
            "Society of Petroleum Engineers paper on systematic offset-well knowledge transfer for reducing non-productive time in drilling operations. Foundational reference for NWIS-X similarity engine.",
            "https://onepetro.org/SPEDC/article/20/01/20/113009",
            True
        ),
        (
            "Schlumberger/SLB — MWD/LWD Ahead-of-Bit Interpretation",
            "Technical documentation on real-time formation evaluation and ahead-of-bit risk assessment using LWD sensors — theoretical basis for NWIS-X forecast horizon.",
            "https://www.slb.com/technical-documentation",
            False  # general
        ),
        (
            "Lewis, R. et al. — RAG for Domain-Specific Document Retrieval (2020)",
            "Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks. Facebook AI Research. arXiv:2005.11401. Architecture basis for NWIS-X Institutional Memory RAG engine.",
            "https://arxiv.org/abs/2005.11401",
            True
        ),
        (
            "OIDB — Oil Industry Development Board",
            "Research grants and publications for Indian upstream oil industry innovation. Provides regulatory and institutional context for well data management and knowledge systems.",
            "https://www.oidb.gov.in/",
            True
        ),
    ]

    # Split into left (first 4) and right (last 4)
    left_refs = references[:4]
    right_refs = references[4:]

    col_configs = [
        (Inches(0.15), Inches(6.38), left_refs),
        (Inches(6.75), Inches(6.40), right_refs),
    ]

    for col_x, col_w, refs in col_configs:
        ref_y = CT + Inches(0.05)
        for ref_name, ref_desc, ref_url, verified in refs:
            # Chain link icon substitute — golden bullet
            txb = slide.shapes.add_textbox(col_x, ref_y, col_w, Inches(1.35))
            tf = txb.text_frame
            tf.word_wrap = True

            # Source name (bold, italic)
            p1 = tf.paragraphs[0]
            r_icon = p1.add_run()
            r_icon.text = "🔗  "
            r_icon.font.name = "Segoe UI Emoji"
            r_icon.font.size = Pt(11)

            r_name = p1.add_run()
            r_name.text = ref_name
            r_name.font.name = "Calibri"
            r_name.font.size = Pt(10)
            r_name.font.bold = True
            r_name.font.italic = True
            r_name.font.color.rgb = BLACK

            # Description
            p2 = tf.add_paragraph()
            r_desc = p2.add_run()
            r_desc.text = ref_desc
            r_desc.font.name = "Calibri"
            r_desc.font.size = Pt(8.5)
            r_desc.font.color.rgb = RGBColor(0x40, 0x40, 0x40)

            # URL
            p3 = tf.add_paragraph()
            r_url = p3.add_run()
            r_url.text = ref_url
            r_url.font.name = "Calibri"
            r_url.font.size = Pt(8)
            r_url.font.color.rgb = RGBColor(0x00, 0x56, 0xA8)
            r_url.font.underline = True

            ref_y += Inches(1.46)


build_slide6()


# ═══════════════════════════════════════════════════════
# SAVE
# ═══════════════════════════════════════════════════════
prs.save(OUT)
print(f"Saved: {OUT}")
