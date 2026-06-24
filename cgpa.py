def cgpa_calculator(courses):
    """
    Calculate and display CGPA from course tuples.

    Each course is a (grade_point, credit_hours) tuple.
    CGPA = sum(grade_point * credit_hours) / sum(credit_hours)
    """
    total_quality_points = 0
    total_credit_hours = 0

    for grade_point, credit_hours in courses:
        total_quality_points += grade_point * credit_hours
        total_credit_hours += credit_hours

    if total_credit_hours == 0:
        raise ValueError("Total credit hours cannot be zero")

    cgpa = total_quality_points / total_credit_hours
    print(f"CGPA: {cgpa:.2f}")
    return cgpa


def main():
    courses = (
        (3.7, 3),  # grade point, credit hours
        (4.0, 4),
        (3.3, 3),
        (3.0, 2),
    )
    cgpa_calculator(courses)


if __name__ == "__main__":
    main()
