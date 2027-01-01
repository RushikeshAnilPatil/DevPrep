import type { LessonContent, PracticeQuestion } from "@/types/curriculum";

/**
 * Credit-saving rule: Rich static seed content for ONLY 1 flagship topic per subject (4 total).
 * All remaining topics are generated on demand via /api/ai/lesson and cached in Supabase.
 */
export const SEED_LESSONS: Record<string, LessonContent> = {
  "101FPJ::Memory Organization of a Computer": {
    subject_code: "101FPJ",
    module_name: "Java Fundamentals",
    topic_name: "Memory Organization of a Computer",
    source: "seed",
    simple_mode: `Imagine you are studying at a desk.

• **Bookshelf (SSD / HDD)** — Huge storage where all your textbooks live forever, even when you turn off the lights. Slow to walk over and grab a book.
• **Study Desk (RAM)** — Fast workspace right in front of you. You open only the books you are using right now. When you finish and shut the room (power off), the desk gets cleared.
• **Sticky Notes on your Hand (Cache)** — Tiny, ultra-fast spot for the formula you looked up 2 seconds ago so you don't even glance back at the textbook.
• **Active Thought in Your Brain (CPU Registers)** — Holds the exact single number you are adding right this millisecond.

**Loading** = copying a book from the Bookshelf (SSD) onto your Desk (RAM).
**Saving** = writing your notes from the Desk (RAM) back onto the Bookshelf (SSD) so you don't lose them!`,
    pro_mode: `Modern Von Neumann systems organize memory in a **cost–speed–volatility hierarchy**:

1. **Secondary Storage (SSD / HDD)** — Non-volatile, high capacity (hundreds of GB–TB), high latency (microseconds to milliseconds). Stores files, source code, and compiled \`.class\` bytecode.
2. **Primary Memory — RAM (DRAM)** — Volatile, byte-addressable, moderate capacity (8–64 GB), nanosecond access. Capacitors store bits as charge and must be refreshed periodically (**Dynamic RAM**).
3. **CPU Cache (L1/L2/L3 — SRAM)** — Volatile flip-flop circuits (**Static RAM**). No refresh cycle needed, ~1–15 ns latency, expensive per bit, small capacity (KB–MB).
4. **CPU Registers** — Fastest storage on-chip (<1 ns), word-sized (32/64-bit), holds active operands, instruction pointer, and status flags.

**Mapping back to the analogy:**
- Bookshelf → SSD/HDD (persistent, slow)
- Study Desk → DRAM (volatile workspace; OS *loads* executables here)
- Sticky Notes → SRAM Cache (exploits temporal & spatial locality)
- Active Thought → Registers (direct ALU inputs)

**ROM vs. RAM:** ROM is non-volatile firmware storage (e.g., BIOS/UEFI bootstrap); RAM is read-write volatile working memory.`,
    exam_mode: `• **Memory Hierarchy (Slowest → Fastest):** HDD/SSD → RAM (DRAM) → L3/L2/L1 Cache (SRAM) → CPU Registers.
• **Primary vs. Secondary:** Primary (RAM, Cache, Registers) is directly addressable by CPU & mostly volatile; Secondary (SSD, HDD) is non-volatile & accessed via I/O.
• **Loading vs. Saving:** *Loading* transfers program/data from Secondary → Primary (RAM). *Saving* persists data from Primary → Secondary.
• **DRAM vs. SRAM:** DRAM uses capacitors (needs refresh, slower, cheaper → Main RAM). SRAM uses flip-flops (no refresh, faster, costlier → CPU Cache).
• **RAM vs. ROM:** RAM is volatile R/W; ROM is non-volatile read-only (stores boot firmware).
• **Common Exam Trap:** Registers are *inside* the CPU and hold individual words, NOT entire files. \`byte\` (8 bits) is the smallest addressable unit in RAM.`,
    syntax_example: `// Conceptual Java view: local primitives live in Stack frame (RAM/Cache/Registers)
// while compiled Hello.class lives on SSD until the JVM loads it into RAM.
public class MemoryDemo {
    public static void main(String[] args) {
        int a = 10;      // Loaded into CPU register during ALU addition
        int b = 20;
        int sum = a + b; // Stored in RAM (Stack slot)
        System.out.println(sum); // 30
    }
}`,
    memory_map_json: {
      visualizerId: "memory-hierarchy",
      caption: "Click Next to trace how a Java program moves from SSD → RAM → Cache → CPU Registers.",
    },
    practical_json: {
      kind: "trace_lab",
      title: "Trace Lab: Loading & Executing `a + b`",
      instructions:
        "Walk through each step showing where the bytecode and variables live as the CPU executes `sum = a + b`.",
      language: "java",
      code: `public class SumDemo {
    public static void main(String[] args) {
        int a = 12;
        int b = 8;
        int sum = a + b;
        System.out.println(sum);
    }
}`,
      traceColumns: ["Step", "Action", "SSD/HDD", "RAM (DRAM)", "Cache (SRAM)", "Registers"],
      traceRows: [
        ["1", "Program saved", "SumDemo.class", "—", "—", "—"],
        ["2", "JVM loads class", "SumDemo.class", "Bytecode + main() frame", "—", "PC = line 3"],
        ["3", "int a = 12; int b = 8;", "SumDemo.class", "a=12, b=8", "a, b fetched", "R1=12, R2=8"],
        ["4", "ALU computes a + b", "SumDemo.class", "a=12, b=8, sum=20", "sum=20", "R3=20"],
        ["5", "println(sum)", "SumDemo.class", "Output buffer: '20'", "—", "—"],
      ],
    },
  },

  "102FOP::Lists": {
    subject_code: "102FOP",
    module_name: "Python Data Structures",
    topic_name: "Lists",
    source: "seed",
    simple_mode: `Think of a Python **List** like a **numbered train of boxes**.

• Each box sits at a seat number starting from **0** (\`0, 1, 2, ...\`).
• You can also count backward from the last box using **-1, -2, ...**.
• Unlike a sealed gift box (tuple), a list is **mutable** — you can swap what's inside box #1, attach a new box at the end (\`append\`), or remove a box (\`pop\`).
• Every box can hold *anything*: an int, a string, or even another mini-train (nested list)!`,
    pro_mode: `In Python, a \`list\` is a **dynamic, ordered, mutable array of object references** (implemented in CPython as an over-allocated pointer array).

• **Indexing & Slicing:** \`arr[i]\` takes $O(1)$ time. Slicing \`arr[start:stop:step]\` returns a *shallow copy* (new list object) in $O(k)$ time where $k$ is slice length.
• **Amortized Growth:** \`append()\` is amortized $O(1)$ because Python over-allocates buffer capacity when resizing.
• **Core Methods:** \`append(x)\`, \`insert(i, x)\`, \`extend(iter)\`, \`pop(i)\`, \`remove(val)\`, \`sort()\`, \`reverse()\`.
• **Aliasing Trap:** \`b = a\` copies the *reference*, not the boxes! Mutating \`b[0]\` mutates \`a[0]\`. Use \`b = a.copy()\` or \`a[:]\` to copy.`,
    exam_mode: `• **Definition:** Ordered, mutable, heterogeneous sequence enclosed in square brackets \`[]\`.
• **Negative Indexing:** \`lst[-1]\` returns the last element; \`lst[::-1]\` returns a reversed shallow copy.
• **\`append()\` vs \`extend()\`:** \`append([4,5])\` adds ONE nested list element; \`extend([4,5])\` unpacks and adds two separate elements.
• **\`remove(val)\` vs \`pop(idx)\`:** \`remove\` deletes the *first matching value* (returns \`None\`); \`pop\` deletes by *index* and *returns* the removed item.
• **Common Exam Trap:** \`sort()\` mutates in-place and returns \`None\`, whereas \`sorted(lst)\` returns a new sorted list.`,
    syntax_example: `marks = [85, 90, 78]
marks.append(95)        # [85, 90, 78, 95]
marks[1] = 92           # Mutable update
top_two = marks[-2:]    # [78, 95] (slice = new list)
print(marks, top_two)`,
    memory_map_json: {
      visualizerId: "arrays-string-pool",
      caption: "Python lists store contiguous pointers on the heap to immutable/mutable objects.",
    },
    practical_json: {
      kind: "trace_lab",
      title: "Trace Lab: List Aliasing vs. Shallow Copy",
      instructions:
        "Trace why changing `alias[0]` updates `nums`, while `copy_list` stays independent.",
      language: "python",
      code: `nums = [10, 20, 30]
alias = nums
copy_list = nums.copy()
alias.append(40)
copy_list[0] = 99
print("nums:", nums)
print("copy:", copy_list)`,
      traceColumns: ["Line", "nums", "alias", "copy_list", "Same Reference?"],
      traceRows: [
        ["1", "[10, 20, 30]", "—", "—", "—"],
        ["2", "[10, 20, 30]", "→ nums", "—", "alias IS nums (True)"],
        ["3", "[10, 20, 30]", "→ nums", "[10, 20, 30] (new)", "copy_list IS nums (False)"],
        ["4", "[10, 20, 30, 40]", "→ nums", "[10, 20, 30]", "alias mutated nums!"],
        ["5", "[10, 20, 30, 40]", "→ nums", "[99, 20, 30]", "nums untouched!"],
      ],
    },
  },

  "103PSP::1D Arrays 5": {
    subject_code: "103PSP",
    module_name: "1D Arrays",
    topic_name: "1D Arrays 5",
    source: "seed",
    simple_mode: `Problem: **How many elements in a list have at least one element strictly greater than themselves?**

**Slow idea (Check everyone against everyone):**
Pick a student and ask *every* other student in the classroom, "Are you taller than me?" For 1,000 students, that's **1,000,000 questions** ($O(N^2)$)!

**Smart idea (Find the tallest student first):**
Only the **tallest** students have *nobody* taller than them!
So just walk the line **once** to find \`max_val\` and count how many times \`max_val\` appears (\`max_count\`).
Answer = **Total students − max_count**. Done in a single walk ($O(N)$)!`,
    pro_mode: `**Optimal Reduction from $O(N^2)$ to $O(N)$:**

Let $A$ be an array of length $N$.
An element $A[i]$ has *at least one* element strictly greater than itself **iff** $A[i] < \max(A)$.

- **Brute Force ($O(N^2)$ time, $O(1)$ space):** Nested loops check \`∃ j : A[j] > A[i]\` for every \`i\`.
- **Single/Two-Pass Optimal ($O(N)$ time, $O(1)$ space):**
  1. Compute \`mx = max(A)\`.
  2. Count \`freq = count(x == mx for x in A)\`.
  3. Return \`N - freq\`.

**Edge Case:** If all elements are equal (e.g., \`[5, 5, 5]\`), \`freq == N\`, so answer is \`0\`. If \`N == 0\`, return \`0\`.

**Bonus — Rotating Array by \`k\` times:** Normalize \`k = k % N\`, then use the 3-reverse trick (\`reverse(0, N-1)\`, \`reverse(0, k-1)\`, \`reverse(k, N-1)\`) in $O(N)$ time and $O(1)$ extra space.`,
    exam_mode: `• **Key Observation:** Every element *except* occurrences of the global maximum has a greater element.
• **Formula:** \`answer = N - count(max_element)\`.
• **Complexity:** Brute force = $O(N^2)$ time, $O(1)$ space. Optimized = $O(N)$ time, $O(1)$ space.
• **Edge Cases to write in exam:** Empty array (\`N=0 → 0\`), single element (\`N=1 → 0\`), all elements identical (\`→ 0\`), negative numbers (initialize \`max_val = arr[0]\`, NEVER \`0\`!).
• **Array Rotation by k:** Always do \`k = k % n\` first to handle \`k >= n\`.`,
    syntax_example: `def count_with_greater(arr):
    if not arr:
        return 0
    max_val = arr[0]
    max_count = 0
    for x in arr:
        if x > max_val:
            max_val = x
            max_count = 1
        elif x == max_val:
            max_count += 1
    return len(arr) - max_count

print(count_with_greater([-3, 7, 2, 7, 4]))  # 3`,
    memory_map_json: {
      visualizerId: "arrays-string-pool",
      caption: "Track max_val and max_count in a single O(N) pass with O(1) extra memory.",
    },
    practical_json: {
      kind: "trace_lab",
      title: "Trace Lab: Single-Pass O(N) Count",
      instructions:
        "Trace `max_val` and `max_count` across `arr = [-3, 7, 2, 7, 4]`.",
      language: "python",
      code: `arr = [-3, 7, 2, 7, 4]
max_val = arr[0]
max_count = 0
for x in arr:
    if x > max_val:
        max_val = x
        max_count = 1
    elif x == max_val:
        max_count += 1
ans = len(arr) - max_count  # 5 - 2 = 3`,
      traceColumns: ["Iteration", "x", "x > max_val?", "x == max_val?", "max_val", "max_count"],
      traceRows: [
        ["0", "-3", "False", "True", "-3", "1"],
        ["1", "7", "True (reset!)", "—", "7", "1"],
        ["2", "2", "False", "False", "7", "1"],
        ["3", "7", "False", "True", "7", "2"],
        ["4", "4", "False", "False", "7", "2"],
      ],
    },
  },

  "106FRD::Header Practical": {
    subject_code: "106FRD",
    module_name: "HTML Fundamentals and Semantic Structure",
    topic_name: "Header Practical",
    source: "seed",
    simple_mode: `Think of a **Netflix Header Clone** like the signboard at the top of a movie theater.

• On the **left**, you put the bold red brand name (**NETFLIX**).
• On the **right**, you put two action controls: a **Language picker** and a bright red **Sign In** button.
• **\`<header>\`** tells browsers and screen readers: *"This bar is the top banner of the page."*
• **Flexbox** (\`display: flex; justify-content: space-between\`) pushes the logo cleanly to the far left and the buttons cleanly to the far right!`,
    pro_mode: `Semantic header construction pairs accessible HTML5 landmarks with CSS Flexbox layout:

• Use **\`<header>\`** as the top-level banner landmark containing the brand identity and **\`<nav>\`** action group.
• Use **\`<select>\`** with an explicit \`aria-label\` for language selection, and a semantic **\`<button>\`** (not a clickable \`<div>\`) for *Sign In*.
• CSS Box Model: apply \`box-sizing: border-box\` so padding and borders stay inside declared widths.
• Flexbox alignment: \`display: flex; align-items: center; justify-content: space-between;\` aligns items along both main (horizontal) and cross (vertical) axes without floats.`,
    exam_mode: `• **Semantic Landmark:** \`<header>\` improves SEO & screen-reader accessibility over generic \`<div>\`.
• **Navbar Alignment:** \`display: flex; justify-content: space-between; align-items: center;\`
• **Accessible Controls:** Always pair form controls with \`<label>\` or \`aria-label\`.
• **Gradient Overlay:** Use \`linear-gradient(to bottom, rgba(0,0,0,0.85), transparent)\` so white text stays readable over hero posters.
• **Common Exam Trap:** Inline elements (\`<span>\`, \`<a>\`) ignore top/bottom \`margin\` and \`height\` until set to \`inline-block\` or placed inside a \`flex\` container.`,
    syntax_example: `<header class="navbar">
  <span class="brand">NETFLIX</span>
  <nav class="actions">
    <select aria-label="Language"><option>English</option></select>
    <button class="signin-btn">Sign In</button>
  </nav>
</header>`,
    memory_map_json: {
      visualizerId: "browser-pipeline",
      caption: "Watch how the browser parses your <header> HTML into DOM, CSS into CSSOM, and paints pixels.",
    },
    practical_json: {
      kind: "web_sandbox",
      title: "Live Practical: Netflix Header Clone",
      instructions:
        "Edit the HTML, CSS, or JS below and watch the live sandboxed preview update instantly. Try changing the brand color or adding a navigation link!",
      starterHtml: `<div class="hero">
  <header class="navbar">
    <div class="brand">NETFLIX</div>
    <nav class="actions">
      <select aria-label="Select Language" id="langSelect">
        <option value="en">🌐 English</option>
        <option value="hi">🌐 हिन्दी</option>
      </select>
      <button class="btn-signin" id="signInBtn">Sign In</button>
    </nav>
  </header>
  <div class="hero-copy">
    <h1>Unlimited movies, TV shows and more</h1>
    <p id="statusMsg">Built with semantic &lt;header&gt;, &lt;nav&gt; and Flexbox.</p>
  </div>
</div>`,
      starterCss: `* { box-sizing: border-box; margin: 0; padding: 0; }
body { font-family: system-ui, sans-serif; background: #0f0f10; color: #fff; }
.hero {
  min-height: 280px;
  background: radial-gradient(circle at top right, #7f1d1d, #09090b 65%);
  padding: 20px 28px;
}
.navbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}
.brand {
  color: #e50914;
  font-size: 1.8rem;
  font-weight: 900;
  letter-spacing: 2px;
}
.actions { display: flex; align-items: center; gap: 10px; }
select {
  background: rgba(0,0,0,0.65);
  color: #fff;
  border: 1px solid #6b7280;
  padding: 6px 12px;
  border-radius: 6px;
}
.btn-signin {
  background: #e50914;
  color: #fff;
  border: none;
  padding: 7px 16px;
  border-radius: 6px;
  font-weight: 600;
  cursor: pointer;
}
.hero-copy { margin-top: 64px; max-width: 480px; }
.hero-copy h1 { font-size: 1.9rem; line-height: 1.2; margin-bottom: 10px; }
.hero-copy p { color: #d4d4d8; font-size: 0.95rem; }`,
      starterJs: `document.getElementById("signInBtn").addEventListener("click", () => {
  const msg = document.getElementById("statusMsg");
  msg.textContent = "Sign In modal triggered! (Try switching language too.)";
});
document.getElementById("langSelect").addEventListener("change", (e) => {
  const msg = document.getElementById("statusMsg");
  msg.textContent = e.target.value === "hi"
    ? "भाषा बदलकर हिन्दी हो गई!"
    : "Language switched to English.";
});`,
    },
  },
};

export function getSeedLesson(subjectCode: string, topicName: string): LessonContent | null {
  return SEED_LESSONS[`${subjectCode}::${topicName}`] ?? null;
}

export const SEED_QUESTIONS: PracticeQuestion[] = [
  // 101FPJ — Memory Organization of a Computer
  {
    id: "seed-101fpj-1",
    subject_code: "101FPJ",
    topic_name: "Memory Organization of a Computer",
    difficulty: 1,
    type: "mcq",
    prompt: "Which memory component is the fastest and located directly inside the CPU?",
    options_json: ["SSD", "DRAM (RAM)", "CPU Registers", "Hard Disk Drive"],
    solution: "CPU Registers",
    explanation:
      "Simple: Registers are the active thought in your brain (<1 ns). Pro: On-chip word-sized storage directly feeding the ALU.",
    hint: "Think smaller than L1 Cache.",
  },
  {
    id: "seed-101fpj-2",
    subject_code: "101FPJ",
    topic_name: "Memory Organization of a Computer",
    difficulty: 2,
    type: "mcq",
    prompt: "What happens during 'Loading' when you run a Java program?",
    options_json: [
      "Data moves from RAM to SSD",
      "Bytecode moves from Secondary Storage (SSD/HDD) to Primary Memory (RAM)",
      "Source code is deleted from disk",
      "CPU writes variables permanently into ROM",
    ],
    solution: "Bytecode moves from Secondary Storage (SSD/HDD) to Primary Memory (RAM)",
    explanation:
      "Loading brings the program from the Bookshelf (SSD) onto your Study Desk (RAM) so the CPU can execute it quickly.",
    hint: "Saving goes RAM → SSD. Loading is the opposite.",
  },
  {
    id: "seed-101fpj-3",
    subject_code: "101FPJ",
    topic_name: "Memory Organization of a Computer",
    difficulty: 3,
    type: "mcq",
    prompt: "Why is SRAM used for CPU Cache instead of DRAM?",
    options_json: [
      "SRAM is cheaper per gigabyte",
      "SRAM uses flip-flops and needs no periodic refresh cycle",
      "SRAM is non-volatile like SSD",
      "SRAM has larger storage capacity than HDD",
    ],
    solution: "SRAM uses flip-flops and needs no periodic refresh cycle",
    explanation:
      "DRAM stores bits as capacitor charge that leaks and must be refreshed. SRAM uses bistable flip-flops — faster but pricier and lower density.",
    hint: "Compare capacitors vs flip-flops.",
  },
  {
    id: "seed-101fpj-4",
    subject_code: "101FPJ",
    topic_name: "Memory Organization of a Computer",
    difficulty: 4,
    type: "short_answer",
    prompt: "Order these 5 storage types from highest latency to lowest latency: L1 Cache, SSD, Registers, L3 Cache, DRAM.",
    options_json: [
      "SSD → DRAM → L3 Cache → L1 Cache → Registers",
      "Registers → L1 Cache → L3 Cache → DRAM → SSD",
      "SSD → L3 Cache → DRAM → L1 Cache → Registers",
      "DRAM → SSD → L3 Cache → L1 Cache → Registers",
    ],
    solution: "SSD → DRAM → L3 Cache → L1 Cache → Registers",
    explanation:
      "Latency drops dramatically as you move closer to the ALU: SSD (~100 μs) → DRAM (~50–100 ns) → L3 (~15 ns) → L1 (~1 ns) → Registers (<1 ns).",
    hint: "Remember: highest latency means SLOWEST.",
  },

  // 102FOP — Lists
  {
    id: "seed-102fop-1",
    subject_code: "102FOP",
    topic_name: "Lists",
    difficulty: 1,
    type: "output",
    prompt: "What does the following Python code print?",
    code_snippet: "nums = [10, 20, 30, 40]\nprint(nums[-2])",
    options_json: ["20", "30", "40", "IndexError"],
    solution: "30",
    explanation:
      "Negative indices count from the end: -1 is 40, -2 is 30.",
    hint: "Start counting from the right at -1.",
  },
  {
    id: "seed-102fop-2",
    subject_code: "102FOP",
    topic_name: "Lists",
    difficulty: 2,
    type: "bug_spot",
    prompt: "What is the output of this code?",
    code_snippet: "a = [1, 2]\na.append([3, 4])\nprint(len(a))",
    options_json: ["4", "3", "2", "TypeError"],
    solution: "3",
    explanation:
      "append([3, 4]) adds the entire list [3, 4] as a single nested element! Use extend([3, 4]) to get length 4.",
    hint: "append adds ONE box at the end.",
  },
  {
    id: "seed-102fop-3",
    subject_code: "102FOP",
    topic_name: "Lists",
    difficulty: 3,
    type: "output",
    prompt: "What is printed by `x = [3, 1, 2]; print(x.sort())`?",
    code_snippet: "x = [3, 1, 2]\nprint(x.sort())",
    options_json: ["[1, 2, 3]", "None", "[3, 1, 2]", "TypeError"],
    solution: "None",
    explanation:
      "list.sort() sorts in-place and returns None. Use sorted(x) when you want a new sorted list returned.",
    hint: "In-place mutators in Python usually return None.",
  },
  {
    id: "seed-102fop-4",
    subject_code: "102FOP",
    topic_name: "Lists",
    difficulty: 4,
    type: "output",
    prompt: "Predict the output after mutating a shallow copy vs an alias:",
    code_snippet: "a = [1, 2, 3]\nb = a\nc = a[:]\nb[0] = 9\nc[1] = 8\nprint(a)",
    options_json: ["[1, 2, 3]", "[9, 2, 3]", "[9, 8, 3]", "[1, 8, 3]"],
    solution: "[9, 2, 3]",
    explanation:
      "b is an alias pointing to the exact same list object as a, so b[0] = 9 updates a. c = a[:] is a shallow copy, so c[1] = 8 does NOT change a.",
    hint: "Does slicing create a new list?",
  },

  // 103PSP — 1D Arrays 5
  {
    id: "seed-103psp-1",
    subject_code: "103PSP",
    topic_name: "1D Arrays 5",
    difficulty: 1,
    type: "mcq",
    prompt: "In `[3, 9, 5, 9, 1]`, how many elements have at least one element strictly greater than themselves?",
    options_json: ["2", "3", "4", "5"],
    solution: "3",
    explanation:
      "Max is 9, appearing 2 times. Total elements = 5. Answer = 5 - 2 = 3 (the elements 3, 5, and 1).",
    hint: "Count how many elements are NOT equal to the maximum.",
  },
  {
    id: "seed-103psp-2",
    subject_code: "103PSP",
    topic_name: "1D Arrays 5",
    difficulty: 2,
    type: "bug_spot",
    prompt: "Why does `max_val = 0` fail on the array `[-10, -5, -2]`?",
    options_json: [
      "SyntaxError in Python",
      "0 is larger than every element in the array",
      "Negative numbers cannot be stored in lists",
      "max_val becomes a string",
    ],
    solution: "0 is larger than every element in the array",
    explanation:
      "Initializing max_val = 0 assumes at least one non-negative element exists. Always initialize max_val = arr[0]!",
    hint: "Compare -2 > 0.",
  },
  {
    id: "seed-103psp-3",
    subject_code: "103PSP",
    topic_name: "1D Arrays 5",
    difficulty: 3,
    type: "mcq",
    prompt: "What is the time and space complexity of the optimal count-with-greater algorithm?",
    options_json: ["O(N²) time, O(1) space", "O(N log N) time, O(N) space", "O(N) time, O(1) space", "O(1) time, O(1) space"],
    solution: "O(N) time, O(1) space",
    explanation:
      "We iterate once over the array tracking only two scalar variables (max_val and max_count).",
    hint: "Count loops and extra variables.",
  },
  {
    id: "seed-103psp-4",
    subject_code: "103PSP",
    topic_name: "1D Arrays 5",
    difficulty: 4,
    type: "mcq",
    prompt: "To rotate an array of size N = 5 to the right by k = 12 steps, how many effective positions does it rotate?",
    options_json: ["0", "2", "3", "5"],
    solution: "2",
    explanation:
      "Rotating by N brings the array back to the original order, so k_effective = k % N = 12 % 5 = 2.",
    hint: "Use modulo (%).",
  },

  // 106FRD — Header Practical
  {
    id: "seed-106frd-1",
    subject_code: "106FRD",
    topic_name: "Header Practical",
    difficulty: 1,
    type: "mcq",
    prompt: "Which HTML5 semantic tag best represents the top navigation banner of a website?",
    options_json: ["<top>", "<header>", "<head>", "<banner>"],
    solution: "<header>",
    explanation:
      "<head> stores metadata (not visible content). <header> is the semantic landmark for visible page banners.",
    hint: "Do not confuse <head> with <header>!",
  },
  {
    id: "seed-106frd-2",
    subject_code: "106FRD",
    topic_name: "Header Practical",
    difficulty: 2,
    type: "mcq",
    prompt: "Which Flexbox property pushes the logo to the left edge and the Sign In button to the right edge?",
    options_json: [
      "align-items: space-between;",
      "justify-content: space-between;",
      "text-align: split;",
      "flex-wrap: nowrap;",
    ],
    solution: "justify-content: space-between;",
    explanation:
      "In a row flex container, justify-content controls horizontal spacing along the main axis.",
    hint: "Main axis = justify-content.",
  },
  {
    id: "seed-106frd-3",
    subject_code: "106FRD",
    topic_name: "Header Practical",
    difficulty: 3,
    type: "mcq",
    prompt: "What does `box-sizing: border-box;` guarantee on a card or navbar?",
    options_json: [
      "Margins are added inside the element",
      "Padding and border are included inside the declared width and height",
      "Borders become invisible",
      "Elements automatically become flex items",
    ],
    solution: "Padding and border are included inside the declared width and height",
    explanation:
      "With border-box, setting width: 100% + padding: 20px won't overflow the viewport horizontally.",
    hint: "Prevents unexpected layout overflow.",
  },
  {
    id: "seed-106frd-4",
    subject_code: "106FRD",
    topic_name: "Header Practical",
    difficulty: 4,
    type: "mcq",
    prompt: "Why should a 'Sign In' control use `<button>` instead of `<div onclick=...>`?",
    options_json: [
      "<div> cannot be styled with CSS",
      "<button> provides native keyboard focus, Enter/Space activation, and screen-reader role",
      "<div> cannot contain text",
      "<button> loads CSS faster",
    ],
    solution: "<button> provides native keyboard focus, Enter/Space activation, and screen-reader role",
    explanation:
      "Semantic interactive elements give accessibility and keyboard navigation out of the box without extra ARIA hacks.",
    hint: "Think about accessibility and keyboard users.",
  },
];

export function getSeedQuestions(subjectCode: string, topicName: string): PracticeQuestion[] {
  return SEED_QUESTIONS.filter(
    (q) => q.subject_code === subjectCode && q.topic_name === topicName
  );
}
