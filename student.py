#create a student class with name, age, and grade
class Student:
    def __init__(self, name, age, grade):
        self.name = name
        self.age = age
        self.grade = grade

    def get_name(self):
        return self.name
    
    def get_age(self):
        return self.age
    
    def get_grade(self):      

    def sum(a, b):
        for name, value in (("a", a), ("b", b)):
            if isinstance(value, bool) or not isinstance(value, (int, float)):
                raise TypeError(f"{name} must be a number, got {type(value).__name__}")
        return a + b
        