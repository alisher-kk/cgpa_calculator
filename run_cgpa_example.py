"""Example usage of the CGPA calculator module."""

from cgpa_calculator import SemesterRecord, StudentProfile, calculate_student_cgpa


def main() -> None:
    profile = StudentProfile(name="Ali Khan", semester=4)

    semesters = [
        SemesterRecord(
            semester=1,
            courses=((3.7, 3), (4.0, 4), (3.3, 3)),
        ),
        SemesterRecord(
            semester=2,
            courses=((3.5, 3), (3.8, 4), (3.0, 3)),
        ),
        SemesterRecord(
            semester=3,
            courses=((3.9, 3), (3.6, 3), (4.0, 4)),
        ),
        SemesterRecord(
            semester=4,
            courses=((3.4, 3), (3.7, 3)),
        ),
    ]

    result = calculate_student_cgpa(profile, semesters)

    print(f"Student: {result['name']}")
    print(f"Current Semester: {result['current_semester']}")
    print(f"CGPA: {result['cgpa']:.2f}\n")

    for item in result["semesters"]:
        print(
            f"Semester {item['semester']}: GPA {item['gpa']:.2f} "
            f"({item['credit_hours']:.0f} credits)"
        )


if __name__ == "__main__":
    main()
