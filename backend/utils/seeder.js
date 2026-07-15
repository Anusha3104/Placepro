const mongoose = require('mongoose');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');
dotenv.config();

const User = require('../models/User');
const Company = require('../models/Company');
const Question = require('../models/Question');

const connectDB = async () => {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log('MongoDB connected for seeding');
};

const companies = [
  { companyName: 'Infosys', aptitudeWeight: 40, codingWeight: 30, coreWeight: 30, description: 'India\'s leading IT services company focusing on digital transformation.', difficultyLevel: 'Medium', package: '3.6-6.5 LPA', logoColor: '#007CC3' },
  { companyName: 'TCS', aptitudeWeight: 45, codingWeight: 25, coreWeight: 30, description: 'Tata Consultancy Services - world\'s largest IT companies by market cap.', difficultyLevel: 'Medium', package: '3.5-7 LPA', logoColor: '#0066CC' },
  { companyName: 'Accenture', aptitudeWeight: 35, codingWeight: 35, coreWeight: 30, description: 'Global professional services company with leading capabilities in digital, cloud and security.', difficultyLevel: 'Hard', package: '4.5-8 LPA', logoColor: '#A100FF' },
  { companyName: 'Cognizant', aptitudeWeight: 40, codingWeight: 30, coreWeight: 30, description: 'American multinational IT services and consulting company.', difficultyLevel: 'Medium', package: '3.5-6 LPA', logoColor: '#1B4F9B' },
  { companyName: 'Capgemini', aptitudeWeight: 35, codingWeight: 30, coreWeight: 35, description: 'French multinational IT services and consulting company.', difficultyLevel: 'Medium', package: '3.8-7 LPA', logoColor: '#0070AD' },
  { companyName: 'Deloitte', aptitudeWeight: 25, codingWeight: 35, coreWeight: 40, description: 'Global professional services network with strong analytics and tech practices.', difficultyLevel: 'Hard', package: '6-12 LPA', logoColor: '#86BC25' },
  { companyName: 'EXL', aptitudeWeight: 30, codingWeight: 35, coreWeight: 35, description: 'Data analytics and digital operations company.', difficultyLevel: 'Medium', package: '4-8 LPA', logoColor: '#E63946' },
];

const questions = [
  // ===== APTITUDE - Quantitative =====
  { questionText: 'A train travels 360 km in 4 hours. What is its speed in m/s?', options: ['25 m/s', '30 m/s', '22.5 m/s', '35 m/s'], correctAnswer: 0, category: 'Quantitative Aptitude', topic: 'Speed & Distance', difficulty: 'Easy', type: 'aptitude', explanation: '360 km in 4 hrs = 90 km/hr = 90 × (1000/3600) = 25 m/s' },
  { questionText: 'If 15 men can do a work in 20 days, in how many days can 20 men do the same work?', options: ['12 days', '15 days', '10 days', '18 days'], correctAnswer: 1, category: 'Quantitative Aptitude', topic: 'Work & Time', difficulty: 'Medium', type: 'aptitude', explanation: '15×20 = 20×D => D = 15 days' },
  { questionText: 'What is 15% of 850?', options: ['127.5', '130', '125', '120'], correctAnswer: 0, category: 'Quantitative Aptitude', topic: 'Percentages', difficulty: 'Easy', type: 'aptitude' },
  { questionText: 'A sum of money becomes Rs. 1323 in 2 years at 5% compound interest. Find the principal.', options: ['Rs. 1200', 'Rs. 1150', 'Rs. 1100', 'Rs. 1250'], correctAnswer: 0, category: 'Quantitative Aptitude', topic: 'Compound Interest', difficulty: 'Medium', type: 'aptitude', explanation: 'P(1.05)² = 1323, P = 1323/1.1025 = 1200' },
  { questionText: 'Two numbers are in the ratio 3:5. If both are increased by 10, the ratio becomes 5:7. Find the numbers.', options: ['15 and 25', '12 and 20', '9 and 15', '18 and 30'], correctAnswer: 0, category: 'Quantitative Aptitude', topic: 'Ratio & Proportion', difficulty: 'Medium', type: 'aptitude' },
  { questionText: 'Find the HCF of 84 and 120.', options: ['12', '24', '6', '8'], correctAnswer: 1, category: 'Quantitative Aptitude', topic: 'HCF & LCM', difficulty: 'Easy', type: 'aptitude' },
  { questionText: 'The average of 5 consecutive numbers is 15. What is the largest number?', options: ['17', '16', '18', '19'], correctAnswer: 0, category: 'Quantitative Aptitude', topic: 'Averages', difficulty: 'Easy', type: 'aptitude' },
  { questionText: 'A boat travels 20 km upstream in 4 hours. If the speed of stream is 2 km/h, what is the speed of boat in still water?', options: ['7 km/h', '8 km/h', '6 km/h', '9 km/h'], correctAnswer: 0, category: 'Quantitative Aptitude', topic: 'Boats & Streams', difficulty: 'Medium', type: 'aptitude', explanation: 'Upstream speed = 20/4 = 5 km/h. Speed of boat = 5 + 2 = 7 km/h' },

  // ===== APTITUDE - Logical =====
  { questionText: 'All cats are animals. All animals are living beings. Conclusion: All cats are living beings. This is:', options: ['Valid', 'Invalid', 'Partially valid', 'Cannot determine'], correctAnswer: 0, category: 'Logical Reasoning', topic: 'Syllogism', difficulty: 'Easy', type: 'aptitude' },
  { questionText: 'Find the next term: 2, 6, 12, 20, 30, ?', options: ['40', '42', '44', '46'], correctAnswer: 1, category: 'Logical Reasoning', topic: 'Series', difficulty: 'Medium', type: 'aptitude', explanation: 'Differences: 4,6,8,10,12. Next = 30+12 = 42' },
  { questionText: 'If TEACHER is coded as VGCEJGT, how is STUDENT coded?', options: ['UVWFGPV', 'UVWFGPW', 'UUVFGPV', 'UVWGGPV'], correctAnswer: 0, category: 'Logical Reasoning', topic: 'Coding-Decoding', difficulty: 'Medium', type: 'aptitude' },
  { questionText: 'A is the father of B. B is the sister of C. D is the husband of C. What is A to D?', options: ['Father-in-law', 'Father', 'Brother-in-law', 'Uncle'], correctAnswer: 0, category: 'Logical Reasoning', topic: 'Blood Relations', difficulty: 'Medium', type: 'aptitude' },
  { questionText: 'Which of the following Venn diagrams best represents: Doctors, Engineers, Professionals?', options: ['Two circles inside one big circle', 'Three separate circles', 'One circle inside another', 'Three overlapping circles'], correctAnswer: 0, category: 'Logical Reasoning', topic: 'Venn Diagrams', difficulty: 'Easy', type: 'aptitude' },
  { questionText: 'Pointing to a man, a woman says "His mother is the only daughter of my mother." How is the woman related to the man?', options: ['Mother', 'Daughter', 'Sister', 'Grandmother'], correctAnswer: 0, category: 'Logical Reasoning', topic: 'Blood Relations', difficulty: 'Hard', type: 'aptitude' },

  // ===== APTITUDE - Verbal =====
  { questionText: 'Choose the word most similar in meaning to BENEVOLENT:', options: ['Cruel', 'Kind', 'Strict', 'Indifferent'], correctAnswer: 1, category: 'Verbal Ability', topic: 'Synonyms', difficulty: 'Easy', type: 'aptitude' },
  { questionText: 'Choose the word opposite in meaning to VERBOSE:', options: ['Talkative', 'Wordy', 'Concise', 'Loquacious'], correctAnswer: 2, category: 'Verbal Ability', topic: 'Antonyms', difficulty: 'Medium', type: 'aptitude' },
  { questionText: 'Select the grammatically correct sentence:', options: ['He don\'t know anything', 'He doesn\'t knows anything', 'He doesn\'t know anything', 'He not know anything'], correctAnswer: 2, category: 'Verbal Ability', topic: 'Grammar', difficulty: 'Easy', type: 'aptitude' },
  { questionText: 'Identify the error: "The committee have decided to postpone their meeting."', options: ['The committee', 'have decided', 'to postpone', 'their meeting'], correctAnswer: 1, category: 'Verbal Ability', topic: 'Error Detection', difficulty: 'Medium', type: 'aptitude', explanation: '"committee" is a collective noun; use "has" not "have"' },

  // ===== TECHNICAL - Arrays =====
  { questionText: 'What is the time complexity of binary search on a sorted array of n elements?', options: ['O(n)', 'O(log n)', 'O(n²)', 'O(1)'], correctAnswer: 1, category: 'Arrays', topic: 'Searching', difficulty: 'Easy', type: 'technical' },
  { questionText: 'Which operation has O(1) average time complexity in an array?', options: ['Search', 'Insert at beginning', 'Access by index', 'Delete from middle'], correctAnswer: 2, category: 'Arrays', topic: 'Time Complexity', difficulty: 'Easy', type: 'technical' },
  { questionText: 'Given array [3,1,4,1,5,9,2,6], what is the output of bubble sort after 1st pass?', options: ['[1,3,4,1,5,9,2,6]', '[1,1,2,3,4,5,6,9]', '[3,1,4,1,5,2,6,9]', '[1,3,1,4,5,2,6,9]'], correctAnswer: 2, category: 'Arrays', topic: 'Sorting', difficulty: 'Medium', type: 'technical', explanation: 'After first pass of bubble sort, the largest element (9) moves to its final position' },
  { questionText: 'What is a 2D array also known as?', options: ['Vector', 'Matrix', 'Linked List', 'Tuple'], correctAnswer: 1, category: 'Arrays', topic: 'Basics', difficulty: 'Easy', type: 'technical' },
  { questionText: 'Find maximum subarray sum of [-2,1,-3,4,-1,2,1,-5,4]. Answer using Kadane\'s algorithm:', options: ['4', '5', '6', '7'], correctAnswer: 2, category: 'Arrays', topic: 'Dynamic Programming', difficulty: 'Hard', type: 'technical', explanation: 'Kadane\'s: subarray [4,-1,2,1] has sum 6' },

  // ===== TECHNICAL - Strings =====
  { questionText: 'What is the time complexity of finding a substring using KMP algorithm?', options: ['O(m*n)', 'O(m+n)', 'O(log n)', 'O(n²)'], correctAnswer: 1, category: 'Strings', topic: 'Pattern Matching', difficulty: 'Hard', type: 'technical' },
  { questionText: 'Which method checks if a string contains a specific substring in Python?', options: ['contains()', 'includes()', 'in operator', 'find() only'], correctAnswer: 2, category: 'Strings', topic: 'String Methods', difficulty: 'Easy', type: 'technical' },
  { questionText: 'What is an anagram? "listen" and "silent" are:', options: ['Palindromes', 'Anagrams', 'Synonyms', 'Homophones'], correctAnswer: 1, category: 'Strings', topic: 'String Concepts', difficulty: 'Easy', type: 'technical' },

  // ===== TECHNICAL - Linked Lists =====
  { questionText: 'What is the time complexity to insert a node at the beginning of a singly linked list?', options: ['O(n)', 'O(log n)', 'O(1)', 'O(n²)'], correctAnswer: 2, category: 'Linked Lists', topic: 'Operations', difficulty: 'Easy', type: 'technical' },
  { questionText: 'Which of the following is a disadvantage of linked list over arrays?', options: ['Dynamic size', 'No random access', 'Efficient insertion', 'Memory utilization'], correctAnswer: 1, category: 'Linked Lists', topic: 'Concepts', difficulty: 'Easy', type: 'technical' },
  { questionText: 'How do you detect a cycle in a linked list efficiently?', options: ['Use a visited array', 'Floyd\'s cycle detection algorithm', 'Count nodes and compare', 'Reverse the list'], correctAnswer: 1, category: 'Linked Lists', topic: 'Cycle Detection', difficulty: 'Medium', type: 'technical' },

  // ===== TECHNICAL - Stack & Queue =====
  { questionText: 'Which data structure follows LIFO principle?', options: ['Queue', 'Stack', 'Array', 'Linked List'], correctAnswer: 1, category: 'Stack', topic: 'Basics', difficulty: 'Easy', type: 'technical' },
  { questionText: 'What is the time complexity of push and pop operations in a stack?', options: ['O(n)', 'O(log n)', 'O(1)', 'O(n²)'], correctAnswer: 2, category: 'Stack', topic: 'Time Complexity', difficulty: 'Easy', type: 'technical' },
  { questionText: 'Evaluate the postfix expression: 5 3 + 2 *', options: ['13', '16', '11', '10'], correctAnswer: 1, category: 'Stack', topic: 'Applications', difficulty: 'Medium', type: 'technical', explanation: '(5+3)*2 = 16' },
  { questionText: 'Queue follows which principle?', options: ['LIFO', 'FIFO', 'FILO', 'LILO'], correctAnswer: 1, category: 'Queue', topic: 'Basics', difficulty: 'Easy', type: 'technical' },

  // ===== TECHNICAL - Trees =====
  { questionText: 'What is the maximum number of nodes at level 3 of a binary tree? (Root is level 0)', options: ['4', '8', '6', '16'], correctAnswer: 1, category: 'Trees', topic: 'Basics', difficulty: 'Easy', type: 'technical', explanation: 'At level k, max nodes = 2^k. Level 3 = 2^3 = 8' },
  { questionText: 'In which order does Inorder traversal of BST produce elements?', options: ['Descending', 'Ascending', 'Random', 'Level by level'], correctAnswer: 1, category: 'Trees', topic: 'Traversal', difficulty: 'Easy', type: 'technical' },
  { questionText: 'What is the height of a complete binary tree with n nodes?', options: ['O(n)', 'O(log n)', 'O(n log n)', 'O(√n)'], correctAnswer: 1, category: 'Trees', topic: 'Properties', difficulty: 'Medium', type: 'technical' },
  { questionText: 'In AVL tree, the balance factor of any node must be:', options: ['0 only', '-1, 0, or 1', '-2 to 2', 'Any value'], correctAnswer: 1, category: 'Trees', topic: 'AVL Trees', difficulty: 'Hard', type: 'technical' },

  // ===== TECHNICAL - Graphs =====
  { questionText: 'Which algorithm is used for finding the shortest path in a weighted graph?', options: ['DFS', 'BFS', 'Dijkstra\'s', 'Prim\'s'], correctAnswer: 2, category: 'Graphs', topic: 'Shortest Path', difficulty: 'Medium', type: 'technical' },
  { questionText: 'BFS uses which data structure internally?', options: ['Stack', 'Queue', 'Priority Queue', 'Heap'], correctAnswer: 1, category: 'Graphs', topic: 'BFS', difficulty: 'Easy', type: 'technical' },
  { questionText: 'What is the time complexity of DFS on a graph with V vertices and E edges?', options: ['O(V)', 'O(E)', 'O(V+E)', 'O(V*E)'], correctAnswer: 2, category: 'Graphs', topic: 'DFS', difficulty: 'Medium', type: 'technical' },

  // ===== TECHNICAL - Dynamic Programming =====
  { questionText: 'The Fibonacci series using dynamic programming has time complexity:', options: ['O(2^n)', 'O(n)', 'O(n²)', 'O(n log n)'], correctAnswer: 1, category: 'Dynamic Programming', topic: 'Memoization', difficulty: 'Easy', type: 'technical' },
  { questionText: 'Which of these problems is NOT typically solved by dynamic programming?', options: ['Longest Common Subsequence', 'Knapsack Problem', 'Binary Search', 'Matrix Chain Multiplication'], correctAnswer: 2, category: 'Dynamic Programming', topic: 'Applications', difficulty: 'Medium', type: 'technical' },
  { questionText: 'What is the optimal substructure property in dynamic programming?', options: ['Problem can be divided equally', 'Optimal solution contains optimal solutions to subproblems', 'Subproblems overlap', 'Uses greedy approach'], correctAnswer: 1, category: 'Dynamic Programming', topic: 'Concepts', difficulty: 'Medium', type: 'technical' },

  // ===== CORE - DBMS =====
  { questionText: 'Which normal form eliminates transitive dependencies?', options: ['1NF', '2NF', '3NF', 'BCNF'], correctAnswer: 2, category: 'DBMS', topic: 'Normalization', difficulty: 'Medium', type: 'core' },
  { questionText: 'ACID properties in database transactions stand for:', options: ['Atomicity, Consistency, Isolation, Durability', 'Accuracy, Concurrency, Integrity, Data', 'Atomicity, Concurrency, Isolation, Data', 'Accuracy, Consistency, Integrity, Durability'], correctAnswer: 0, category: 'DBMS', topic: 'Transactions', difficulty: 'Easy', type: 'core' },
  { questionText: 'Which type of join returns all records from both tables?', options: ['INNER JOIN', 'LEFT JOIN', 'RIGHT JOIN', 'FULL OUTER JOIN'], correctAnswer: 3, category: 'DBMS', topic: 'Joins', difficulty: 'Easy', type: 'core' },
  { questionText: 'A primary key constraint ensures:', options: ['Uniqueness only', 'Non-null only', 'Both uniqueness and non-null', 'Foreign key reference'], correctAnswer: 2, category: 'DBMS', topic: 'Constraints', difficulty: 'Easy', type: 'core' },
  { questionText: 'What is a deadlock in database?', options: ['When a query takes too long', 'When two transactions wait for each other indefinitely', 'When database connection fails', 'When disk is full'], correctAnswer: 1, category: 'DBMS', topic: 'Concurrency', difficulty: 'Medium', type: 'core' },

  // ===== CORE - OS =====
  { questionText: 'Which page replacement algorithm gives optimal results theoretically?', options: ['FIFO', 'LRU', 'Optimal', 'Clock'], correctAnswer: 2, category: 'Operating Systems', topic: 'Memory Management', difficulty: 'Medium', type: 'core' },
  { questionText: 'Semaphores are used to:', options: ['Manage memory', 'Synchronize processes', 'Schedule CPU', 'Handle I/O'], correctAnswer: 1, category: 'Operating Systems', topic: 'Process Synchronization', difficulty: 'Medium', type: 'core' },
  { questionText: 'Which scheduling algorithm can cause starvation?', options: ['Round Robin', 'FCFS', 'Priority Scheduling', 'SJF'], correctAnswer: 2, category: 'Operating Systems', topic: 'CPU Scheduling', difficulty: 'Easy', type: 'core' },
  { questionText: 'Thrashing in operating system occurs due to:', options: ['Too many CPU cores', 'Excessive page faults causing low CPU utilization', 'High memory speed', 'Too many I/O devices'], correctAnswer: 1, category: 'Operating Systems', topic: 'Virtual Memory', difficulty: 'Hard', type: 'core' },
  { questionText: 'Which is NOT a process state?', options: ['Ready', 'Running', 'Blocked', 'Compiled'], correctAnswer: 3, category: 'Operating Systems', topic: 'Processes', difficulty: 'Easy', type: 'core' },

  // ===== CORE - Computer Networks =====
  { questionText: 'Which layer of OSI model is responsible for end-to-end communication?', options: ['Network', 'Transport', 'Session', 'Application'], correctAnswer: 1, category: 'Computer Networks', topic: 'OSI Model', difficulty: 'Easy', type: 'core' },
  { questionText: 'TCP differs from UDP because TCP:', options: ['Is faster', 'Is connectionless', 'Guarantees delivery', 'Uses less bandwidth'], correctAnswer: 2, category: 'Computer Networks', topic: 'TCP/IP', difficulty: 'Easy', type: 'core' },
  { questionText: 'What does HTTPS add over HTTP?', options: ['Speed', 'SSL/TLS encryption', 'Compression', 'Caching'], correctAnswer: 1, category: 'Computer Networks', topic: 'Protocols', difficulty: 'Easy', type: 'core' },
  { questionText: 'The IP address 192.168.1.1 belongs to which class?', options: ['Class A', 'Class B', 'Class C', 'Class D'], correctAnswer: 2, category: 'Computer Networks', topic: 'IP Addressing', difficulty: 'Medium', type: 'core' },
  { questionText: 'DNS translates:', options: ['IP to MAC addresses', 'Domain names to IP addresses', 'HTTP to HTTPS', 'Packets to frames'], correctAnswer: 1, category: 'Computer Networks', topic: 'DNS', difficulty: 'Easy', type: 'core' },

  // ===== CORE - OOPs =====
  { questionText: 'Which OOP concept hides implementation details from the user?', options: ['Inheritance', 'Polymorphism', 'Encapsulation', 'Abstraction'], correctAnswer: 3, category: 'OOPs', topic: 'Concepts', difficulty: 'Easy', type: 'core' },
  { questionText: 'Method overloading is an example of:', options: ['Runtime polymorphism', 'Compile-time polymorphism', 'Inheritance', 'Abstraction'], correctAnswer: 1, category: 'OOPs', topic: 'Polymorphism', difficulty: 'Medium', type: 'core' },
  { questionText: 'Which keyword is used to prevent inheritance in Java?', options: ['static', 'private', 'final', 'abstract'], correctAnswer: 2, category: 'OOPs', topic: 'Inheritance', difficulty: 'Easy', type: 'core' },
  { questionText: 'An interface in Java can have:', options: ['Only method bodies', 'Only abstract methods (pre-Java 8)', 'Only static methods', 'Concrete and abstract methods'], correctAnswer: 1, category: 'OOPs', topic: 'Interfaces', difficulty: 'Medium', type: 'core' },

  // ===== CORE - SQL =====
  { questionText: 'Which SQL clause is used to filter groups?', options: ['WHERE', 'HAVING', 'GROUP BY', 'ORDER BY'], correctAnswer: 1, category: 'SQL', topic: 'Clauses', difficulty: 'Easy', type: 'core' },
  { questionText: 'What does the following return: SELECT COUNT(*) FROM employees WHERE salary > 50000?', options: ['Sum of salaries', 'Number of employees with salary > 50000', 'Average salary', 'Maximum salary'], correctAnswer: 1, category: 'SQL', topic: 'Aggregate Functions', difficulty: 'Easy', type: 'core' },
  { questionText: 'Which SQL statement is used to remove all rows from a table without logging?', options: ['DELETE', 'DROP', 'TRUNCATE', 'REMOVE'], correctAnswer: 2, category: 'SQL', topic: 'DML', difficulty: 'Medium', type: 'core' },
  { questionText: 'What is the purpose of the INDEX in a database?', options: ['Enforce constraints', 'Speed up data retrieval', 'Ensure uniqueness', 'Create relationships'], correctAnswer: 1, category: 'SQL', topic: 'Indexes', difficulty: 'Medium', type: 'core' },
  { questionText: 'SELECT * FROM orders WHERE order_date BETWEEN \'2024-01-01\' AND \'2024-12-31\' - this returns:', options: ['Orders before 2024', 'Orders in 2024', 'Orders after 2024', 'All orders'], correctAnswer: 1, category: 'SQL', topic: 'Queries', difficulty: 'Easy', type: 'core' },
];

const seedDB = async () => {
  try {
    await connectDB();

    // Clear existing data
    await User.deleteMany({});
    await Company.deleteMany({});
    await Question.deleteMany({});
    console.log('Cleared existing data');

    // Seed companies
    await Company.insertMany(companies);
    console.log(`Seeded ${companies.length} companies`);

    // Seed questions
    await Question.insertMany(questions);
    console.log(`Seeded ${questions.length} questions`);

    // Create admin user
    const adminPassword = await bcrypt.hash('admin123', 12);
    await User.create({
      name: 'Admin User',
      email: 'admin@placement.com',
      password: adminPassword,
      college: 'IIT Delhi',
      branch: 'Computer Science',
      graduationYear: 2024,
      role: 'admin',
    });

    // Create demo student
    const studentPassword = await bcrypt.hash('student123', 12);
    await User.create({
      name: 'Demo Student',
      email: 'student@placement.com',
      password: studentPassword,
      college: 'NIT Trichy',
      branch: 'Information Technology',
      graduationYear: 2025,
      role: 'student',
    });

    console.log('Seeded admin and demo student');
    console.log('\n✅ Database seeded successfully!');
    console.log('Admin: admin@placement.com / admin123');
    console.log('Student: student@placement.com / student123');

    process.exit(0);
  } catch (err) {
    console.error('Seeding failed:', err);
    process.exit(1);
  }
};

seedDB();
