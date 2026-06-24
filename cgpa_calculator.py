"""Core CGPA calculation logic."""

from dataclasses import dataclass


def _validate_course(grade_point: float, credit_hours: float, index: int) -> None:
    if isinstance(grade_point, bool) or not isinstance(grade_point, (int, float)):
        raise TypeError(f"Course {index}: grade point must be a number.")
    if isinstance(credit_hours, bool) or not isinstance(credit_hours, (int, float)):
        raise TypeError(f"Course {index}: credit hours must be a number.")
    if grade_point < 0 or grade_point > 4:
        raise ValueError(f"Course {index}: grade point must be between 0 and 4.")
    if credit_hours <= 0:
        raise ValueError(f"Course {index}: credit hours must be greater than 0.")


def cgpa_calculator(courses: tuple[tuple[float, float], ...]) -> float:
    """
    Calculate GPA/CGPA from course tuples.

    Each course is (grade_point, credit_hours).
    """
    if not courses:
        raise ValueError("At least one course is required.")

    total_quality_points = 0.0
    total_credit_hours = 0.0

    for index, (grade_point, credit_hours) in enumerate(courses, start=1):
        _validate_course(grade_point, credit_hours, index)
        total_quality_points += float(grade_point) * float(credit_hours)
        total_credit_hours += float(credit_hours)

    return total_quality_points / total_credit_hours


@dataclass
class StudentProfile:
    name: str
    semester: int


@dataclass
class SemesterRecord:
    semester: int
    courses: tuple[tuple[float, float], ...]

    @property
    def gpa(self) -> float:
        return cgpa_calculator(self.courses)

    @property
    def credit_hours(self) -> float:
        return sum(float(ch) for _, ch in self.courses)


def calculate_student_cgpa(profile: StudentProfile, semesters: list[SemesterRecord]) -> dict:
    """Return profile info, per-semester GPAs, and overall CGPA."""
    if not profile.name.strip():
        raise ValueError("Student name is required.")
    if profile.semester < 1:
        raise ValueError("Semester must be 1 or greater.")
    if not semesters:
        raise ValueError("Add at least one semester with courses.")

    semester_results = []
    all_courses: list[tuple[float, float]] = []

    for record in sorted(semesters, key=lambda s: s.semester):
        if not record.courses:
            raise ValueError(f"Semester {record.semester} has no courses.")
        semester_results.append(
            {
                "semester": record.semester,
                "gpa": record.gpa,
                "credit_hours": record.credit_hours,
                "courses": record.courses,
            }
        )
        all_courses.extend(record.courses)

    cgpa = cgpa_calculator(tuple(all_courses))

    return {
        "name": profile.name.strip(),
        "current_semester": profile.semester,
        "semesters": semester_results,
        "cgpa": cgpa,
    }
