"""
Generates the weekly PDF report: date-range summary table, an embedded
matplotlib bar chart (calories/day vs target), weight trend if logged,
and a few rule-based recommendation lines.
"""
import io
import os
from datetime import datetime, timedelta

import matplotlib
matplotlib.use("Agg")  # headless - no display backend needed
import matplotlib.pyplot as plt

from reportlab.lib import colors
from reportlab.lib.pagesizes import letter
from reportlab.lib.units import inch
from reportlab.platypus import (
    SimpleDocTemplate, Table, TableStyle, Paragraph, Spacer, Image as RLImage
)
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle


def _build_chart_png(daily_data: list[dict], daily_target: float) -> bytes:
    days = [d["date"] for d in daily_data]
    calories = [d["calories"] for d in daily_data]

    fig, ax = plt.subplots(figsize=(6, 3))
    bars = ax.bar(days, calories, color="#4f46e5")
    ax.axhline(y=daily_target, color="#ef4444", linestyle="--", label="Target")
    ax.set_ylabel("Calories")
    ax.set_title("Calories Logged vs Target (This Week)")
    ax.legend()
    plt.xticks(rotation=30, ha="right")
    plt.tight_layout()

    buf = io.BytesIO()
    fig.savefig(buf, format="png", dpi=150)
    plt.close(fig)
    buf.seek(0)
    return buf.read()


def _recommendations(daily_data: list[dict], daily_target: float, goal: str) -> list[str]:
    avg_cal = sum(d["calories"] for d in daily_data) / max(len(daily_data), 1)
    diff = avg_cal - daily_target
    recs = []

    if abs(diff) < 100:
        recs.append(
            "Your average intake was within ~100 kcal of your daily target all week - "
            "solid consistency, keep this pattern going."
        )
    elif diff > 0:
        recs.append(
            f"You averaged about {diff:.0f} kcal/day over your target. "
            + ("Consider trimming portion sizes or swapping in lower-calorie snacks."
               if goal == "lose_weight" else
               "This is fine if intentional, but worth double-checking meal logging accuracy.")
        )
    else:
        recs.append(
            f"You averaged about {abs(diff):.0f} kcal/day under your target. "
            + ("Good progress toward your deficit goal - just watch for excessive restriction."
               if goal == "lose_weight" else
               "If your goal is to gain or maintain weight, try adding a nutrient-dense snack.")
        )

    logged_days = sum(1 for d in daily_data if d["calories"] > 0)
    if logged_days < len(daily_data):
        recs.append(
            f"You logged meals on {logged_days}/{len(daily_data)} days this week - "
            "more consistent logging will make these reports and your dashboard trends more accurate."
        )

    recs.append(
        "Aim to spread protein across meals rather than front- or back-loading it, "
        "which tends to improve satiety through the day."
    )
    return recs[:3]


def generate_weekly_report_pdf(
    output_path: str,
    user_name: str,
    week_start: str,
    week_end: str,
    daily_data: list[dict],
    daily_target: float,
    goal: str,
    weight_trend: list[dict] | None = None,
):
    """
    daily_data: [{"date": "Mon", "calories": 1900, "protein_g": .., "carbs_g": .., "fat_g": ..}, ...]
    weight_trend: [{"date": "2026-07-20", "weight_kg": 70.2}, ...] or None
    """
    doc = SimpleDocTemplate(output_path, pagesize=letter,
                             topMargin=0.6 * inch, bottomMargin=0.6 * inch)
    styles = getSampleStyleSheet()
    title_style = ParagraphStyle("TitleX", parent=styles["Title"], fontSize=18)
    elements = []

    elements.append(Paragraph("Weekly Nutrition Report", title_style))
    elements.append(Paragraph(f"{user_name} &bull; {week_start} – {week_end}", styles["Normal"]))
    elements.append(Spacer(1, 0.2 * inch))

    # Daily table
    table_data = [["Day", "Calories", "Protein (g)", "Carbs (g)", "Fat (g)"]]
    for d in daily_data:
        table_data.append([
            d["date"], f"{d['calories']:.0f}", f"{d.get('protein_g', 0):.0f}",
            f"{d.get('carbs_g', 0):.0f}", f"{d.get('fat_g', 0):.0f}",
        ])
    tbl = Table(table_data, hAlign="LEFT")
    tbl.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#4f46e5")),
        ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
        ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
        ("GRID", (0, 0), (-1, -1), 0.5, colors.grey),
        ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, colors.HexColor("#f3f4f6")]),
        ("FONTSIZE", (0, 0), (-1, -1), 9),
    ]))
    elements.append(tbl)
    elements.append(Spacer(1, 0.25 * inch))

    # Chart
    chart_bytes = _build_chart_png(daily_data, daily_target)
    chart_buf = io.BytesIO(chart_bytes)
    elements.append(RLImage(chart_buf, width=6 * inch, height=3 * inch))
    elements.append(Spacer(1, 0.2 * inch))

    # Weight trend
    if weight_trend:
        elements.append(Paragraph("Weight Trend", styles["Heading3"]))
        wt_data = [["Date", "Weight (kg)"]] + [
            [w["date"], f"{w['weight_kg']:.1f}"] for w in weight_trend
        ]
        wt_tbl = Table(wt_data, hAlign="LEFT")
        wt_tbl.setStyle(TableStyle([
            ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#111827")),
            ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
            ("GRID", (0, 0), (-1, -1), 0.5, colors.grey),
            ("FONTSIZE", (0, 0), (-1, -1), 9),
        ]))
        elements.append(wt_tbl)
        elements.append(Spacer(1, 0.2 * inch))

    # Recommendations
    elements.append(Paragraph("Recommendations", styles["Heading3"]))
    for rec in _recommendations(daily_data, daily_target, goal):
        elements.append(Paragraph(f"&bull; {rec}", styles["Normal"]))
        elements.append(Spacer(1, 0.05 * inch))

    doc.build(elements)
    return output_path
