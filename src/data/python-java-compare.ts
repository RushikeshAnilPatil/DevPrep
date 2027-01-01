export interface ConceptComparison {
  id: string;
  concept: string;
  simpleNote: string;
  pythonCode: string;
  javaCode: string;
  keyTrap: string;
}

export const PYTHON_JAVA_COMPARISONS: ConceptComparison[] = [
  {
    id: "variables",
    concept: "Variables & Data Types",
    simpleNote:
      "Python checks types automatically at runtime (dynamic). Java asks you to label the box before putting anything inside (static).",
    pythonCode: `age = 19          # int
cgpa = 8.9        # float
name = "Aarav"    # str
is_pass = True    # bool`,
    javaCode: `int age = 19;
double cgpa = 8.9;
String name = "Aarav";
boolean isPass = true;`,
    keyTrap: "Java uses lowercase `true`/`false` and semicolons `;`. Python uses `True`/`False` and no semicolons.",
  },
  {
    id: "conditionals",
    concept: "Conditionals (if / else)",
    simpleNote:
      "Both branch your code based on a true/false question. Python uses indentation and `:`, while Java uses parentheses `()` and braces `{}`.",
    pythonCode: `if score >= 90:
    grade = "A+"
elif score >= 75:
    grade = "A"
else:
    grade = "B"`,
    javaCode: `if (score >= 90) {
    grade = "A+";
} else if (score >= 75) {
    grade = "A";
} else {
    grade = "B";
}`,
    keyTrap: "Python writes `elif`, Java writes `else if`. Logical operators: `and/or/not` (Python) vs `&&/||/!` (Java).",
  },
  {
    id: "loops",
    concept: "Loops (for & while)",
    simpleNote:
      "Use `for` when you know the count, and `while` when you loop until a condition changes.",
    pythonCode: `for i in range(1, 6):
    print(i, end=" ")

count = 3
while count > 0:
    print(count)
    count -= 1`,
    javaCode: `for (int i = 1; i <= 5; i++) {
    System.out.print(i + " ");
}

int count = 3;
while (count > 0) {
    System.out.println(count);
    count--;
}`,
    keyTrap: "Python `range(1, 6)` stops at `5` (exclusive end). Java has `i++` and `do-while`, whereas Python has neither.",
  },
  {
    id: "arrays",
    concept: "Arrays vs Lists",
    simpleNote:
      "Python lists are flexible and hold mixed types. Java arrays have a fixed size and store one strict type.",
    pythonCode: `nums = [10, 20, 30]
nums.append(40)
print(len(nums))      # 4
print(nums[-1])       # 40`,
    javaCode: `int[] nums = {10, 20, 30};
// Fixed size! Cannot append directly
System.out.println(nums.length);          // 3
System.out.println(nums[nums.length - 1]); // 30`,
    keyTrap: "Negative index `nums[-1]` works in Python, but throws `ArrayIndexOutOfBoundsException` in Java!",
  },
  {
    id: "functions",
    concept: "Functions vs Methods",
    simpleNote:
      "Python lets functions live standalone. Java requires every method to live inside a `class`.",
    pythonCode: `def add(a, b=0):
    return a + b

print(add(5, 3))  # 8`,
    javaCode: `class MathUtil {
    static int add(int a, int b) {
        return a + b;
    }
}
// Call: MathUtil.add(5, 3);`,
    keyTrap: "Java supports method overloading (same name, different parameters). Python replaces earlier defs with the latest one.",
  },
  {
    id: "strings",
    concept: "Strings & Immutability",
    simpleNote:
      "In BOTH languages, strings are immutable — changing a character creates a brand-new string in memory.",
    pythonCode: `s = "CodePath"
print(len(s))         # 8
print(s[0:4])         # "Code"
print(s == "CodePath") # True (content)`,
    javaCode: `String s = "CodePath";
System.out.println(s.length());          // 8
System.out.println(s.substring(0, 4));   // "Code"
System.out.println(s.equals("CodePath")); // true`,
    keyTrap: "In Java, `==` compares memory addresses (references), NOT characters! Always use `.equals()` for String content.",
  },
  {
    id: "oop",
    concept: "Classes & Objects (OOP)",
    simpleNote:
      "A class is a blueprint; an object is a real house built from it. Python passes `self` explicitly; Java hides `this`.",
    pythonCode: `class Student:
    def __init__(self, name):
        self.name = name

    def greet(self):
        return f"Hi, {self.name}"

s = Student("Riya")`,
    javaCode: `class Student {
    private String name;

    Student(String name) {
        this.name = name;
    }

    String greet() {
        return "Hi, " + this.name;
    }
}
Student s = new Student("Riya");`,
    keyTrap: "Java requires the `new` keyword to allocate an object on the Heap; Python just calls `Student(...)`.",
  },
];
