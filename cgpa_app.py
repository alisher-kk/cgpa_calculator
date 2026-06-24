"""Streamlit CGPA calculator with semester GPA pie chart."""

import matplotlib.pyplot as plt
import streamlit as st

from cgpa_calculator import (
    SemesterRecord,
    StudentProfile,
    calculate_student_cgpa,
)


def parse_courses(raw_lines: str) -> tuple[tuple[float, float], ...]:
    """Parse lines like '3.7, 3' into course tuples."""
    courses: list[tuple[float, float]] = []

    for line_number, line in enumerate(raw_lines.strip().splitlines(), start=1):
        line = line.strip()
        if not line:
            continue

        parts = [part.strip() for part in line.replace(";", ",").split(",") if part.strip()]
        if len(parts) != 2:
            raise ValueError(
                f"Line {line_number}: use 'grade_point, credit_hours' (example: 3.7, 3)."
            )

        try:
            grade_point = float(parts[0])
            credit_hours = float(parts[1])
        except ValueError as exc:
            raise ValueError(f"Line {line_number}: grade point and credit hours must be numbers.") from exc

        courses.append((grade_point, credit_hours))

    if not courses:
        raise ValueError("Enter at least one course as 'grade_point, credit_hours'.")

    return tuple(courses)


def build_pie_chart(semester_results: list[dict]) -> plt.Figure:
    """Pie chart of GPA per semester (slice size = semester credit hours)."""
    labels = [f"Semester {item['semester']}\nGPA: {item['gpa']:.2f}" for item in semester_results]
    sizes = [item["credit_hours"] for item in semester_results]
    gpas = [item["gpa"] for item in semester_results]

    colors = plt.cm.YlOrRd([gpa / 4.0 for gpa in gpas])

    fig, ax = plt.subplots(figsize=(7, 7))
    ax.pie(
        sizes,
        labels=labels,
        colors=colors,
        autopct="%1.1f%%",
        startangle=90,
        textprops={"fontsize": 10},
    )
    ax.set_title("Semester GPA Distribution (weighted by credit hours)", fontsize=13, pad=16)
    fig.tight_layout()
    return fig


def main() -> None:
    st.set_page_config(page_title="CGPA Calculator", page_icon="🎓", layout="wide")
    st.title("CGPA Calculator")
    st.caption("Enter student profile, course grade points, and credit hours to calculate CGPA.")

    with st.sidebar:
        st.header("Student Profile")
        name = st.text_input("Student Name", placeholder="e.g. Ali Khan")
        semester = st.number_input("Current Semester", min_value=1, max_value=12, value=4, step=1)

    st.subheader("Semester Courses")
    st.write("For each semester, enter one course per line as: `grade_point, credit_hours`")

    semester_count = st.number_input(
        "Number of semesters to include",
        min_value=1,
        max_value=8,
        value=min(int(semester), 4),
        step=1,
    )

    semester_inputs: list[tuple[int, str]] = []
    for sem in range(1, int(semester_count) + 1):
        with st.expander(f"Semester {sem}", expanded=(sem == 1)):
            sample = "3.7, 3\n4.0, 4\n3.3, 3" if sem == 1 else "3.0, 3\n3.5, 3"
            raw_courses = st.text_area(
                f"Courses for Semester {sem}",
                value=sample if sem <= 2 else "",
                height=120,
                key=f"courses_sem_{sem}",
                help="Example line: 3.7, 3",
            )
            semester_inputs.append((sem, raw_courses))

    if st.button("Calculate CGPA", type="primary"):
        try:
            semesters: list[SemesterRecord] = []
            for sem, raw_courses in semester_inputs:
                if raw_courses.strip():
                    semesters.append(
                        SemesterRecord(semester=sem, courses=parse_courses(raw_courses))
                    )

            profile = StudentProfile(name=name, semester=int(semester))
            result = calculate_student_cgpa(profile, semesters)

            st.success("CGPA calculated successfully.")

            col1, col2, col3 = st.columns(3)
            col1.metric("Student", result["name"])
            col2.metric("Current Semester", result["current_semester"])
            col3.metric("CGPA", f"{result['cgpa']:.2f}")

            st.subheader("Semester Breakdown")
            for item in result["semesters"]:
                st.write(
                    f"- **Semester {item['semester']}**: GPA **{item['gpa']:.2f}** "
                    f"({item['credit_hours']:.0f} credit hours, {len(item['courses'])} courses)"
                )

            st.subheader("Semester GPA Pie Chart")
            fig = build_pie_chart(result["semesters"])
            st.pyplot(fig)
            plt.close(fig)

        except (ValueError, TypeError) as exc:
            st.error(str(exc))


if __name__ == "__main__":
    main()
