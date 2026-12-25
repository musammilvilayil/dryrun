/* q: question · keys: what a good answer mentions · tip: how to approach it · mcq: [question, options, right index, why] */
export const SECTORS = [
  { id: 'hr', name: 'HR', color: '#b8472a', line: 'Introductions, strengths, salary, why this company.',
    chat: [
      { q: 'Tell me about yourself.', keys: [['what you study or do', /stud|degree|bca|btech|college|graduat|work/i], ['something you made or did', /project|built|made|intern|led|develop/i], ['why this role', /role|position|company|job|team|opportun/i]], tip: 'Present, past, future. What you do now, one thing you did, why you are here.' },
      { q: 'Why should we hire you?', keys: [['a skill they need', /skill|know|experience|python|java|communicat|design/i], ['proof', /project|built|result|intern|when i|example/i]], tip: 'Pick one need from the job post. Show one time you met that need.' },
      { q: 'What is a weakness you are working on?', keys: [['a real weakness', /struggle|weak|difficult|hard for me|tend to|used to/i], ['what you do about it', /now|improv|practi|learn|started|working on/i]], tip: 'Name a real one. Spend most of the answer on what you changed.' },
      { q: 'Where do you see yourself in three years?', keys: [['a direction', /become|lead|grow|specialis|specializ|engineer|manager|developer/i], ['how this job helps', /here|this role|company|team|learn/i]], tip: 'Give a direction, not a job title. Tie it to the work you would do here.' },
    ],
    mcq: [
      ['The interviewer asks for your expected salary. What is the best first step?', ['Say any amount is fine', 'Give a range based on research', 'Refuse to answer', 'Ask what others earn'], 1, 'A researched range shows preparation and leaves room to talk.'],
      ['How long should "Tell me about yourself" take?', ['10 seconds', 'About 1 to 2 minutes', '5 minutes', 'As long as you like'], 1, 'One to two minutes covers the main points and keeps attention.'],
      ['You do not know an answer. What works best?', ['Guess with confidence', 'Stay silent', 'Say so, then explain how you would find out', 'Change the subject'], 2, 'Honesty plus a method shows how you work.'],
      ['Which question is good to ask at the end?', ['How soon can I take leave?', 'What would my first month look like?', 'Did I get the job?', 'None, I am fine'], 1, 'It shows interest in the actual work.'],
    ] },
  { id: 'coding', name: 'Coding', color: '#27416f', line: 'Data structures, algorithms, thinking out loud.',
    chat: [
      { q: 'How would you check if a string is a palindrome?', keys: [['the comparison', /compare|same|equal|revers/i], ['two pointers or reversing', /pointer|both ends|start.*end|revers/i], ['time complexity', /o\(|complexity|linear/i]], tip: 'Say the simple way first, then two pointers. Finish with O(n) time and O(1) extra space.' },
      { q: 'When would you use a hash map instead of an array?', keys: [['lookup by key', /key|look ?up|search|find/i], ['speed', /o\(1\)|constant|fast/i], ['a use case', /count|frequen|cache|duplicate|example/i]], tip: 'Talk about finding by key in O(1) on average. Give one example, such as counting words.' },
      { q: 'Explain recursion with an example.', keys: [['calling itself', /itself|same function/i], ['a base case', /base|stop|condition/i], ['an example', /factorial|fibonacci|tree|folder/i]], tip: 'Three parts: it calls itself, it has a base case, here is one example.' },
      { q: 'Your code works but is slow. What do you do?', keys: [['measure first', /measure|profil|find|time/i], ['improve the algorithm or data structure', /algorithm|structure|loop|complexity|cache|index/i], ['check again', /test|again|compare|verify/i]], tip: 'Measure, change one thing, measure again.' },
    ],
    mcq: [
      ['What is the worst-case time of binary search on n sorted items?', ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'], 1, 'Each step halves the part left to search.'],
      ['Which structure is last in, first out?', ['Queue', 'Stack', 'Linked list', 'Heap'], 1, 'The last item pushed on a stack is the first one popped.'],
      ['What does a recursive function need so that it stops?', ['A loop', 'A base case', 'A global variable', 'Two parameters'], 1, 'Without a base case it calls itself until the stack is full.'],
      ['Which sort has a worst case of O(n log n)?', ['Bubble sort', 'Insertion sort', 'Merge sort', 'Quick sort'], 2, 'Merge sort always splits in halves. Quick sort can fall to O(n²).'],
    ] },
  { id: 'technical', name: 'Technical', color: '#54693c', line: 'Databases, networks, operating systems, OOP.',
    chat: [
      { q: 'What happens when you type a web address and press Enter?', keys: [['DNS', /dns|ip address/i], ['the request', /request|http|tcp|server/i], ['the page being drawn', /render|html|browser|display/i]], tip: 'Go in order: DNS, connection, request, response, render.' },
      { q: 'Explain the four ideas of object-oriented programming.', keys: [['encapsulation', /encapsul/i], ['inheritance', /inherit/i], ['polymorphism', /polymorph/i], ['abstraction', /abstract/i]], tip: 'Name all four, then give one small example for each.' },
      { q: 'What is normalisation in a database?', keys: [['less repeated data', /redundan|duplicate|repeat/i], ['splitting tables', /table|split|divide/i], ['normal forms', /1nf|2nf|3nf|normal form/i]], tip: 'Say why first: less repeated data. Then 1NF to 3NF in one line each.' },
      { q: 'What is the difference between a process and a thread?', keys: [['memory', /memory|address space|share/i], ['a thread lives in a process', /inside|within|part of|lightweight/i]], tip: 'A process has its own memory. Threads share the memory of their process.' },
    ],
    mcq: [
      ['Which SQL clause filters groups after GROUP BY?', ['WHERE', 'HAVING', 'ORDER BY', 'LIMIT'], 1, 'WHERE filters rows before grouping. HAVING filters the groups.'],
      ['Which HTTP status code means "Not Found"?', ['200', '301', '404', '500'], 2, '404 means the server has nothing at that address.'],
      ['Which protocol turns a domain name into an IP address?', ['FTP', 'DNS', 'SMTP', 'SSH'], 1, 'DNS is the lookup system for names.'],
      ['A primary key must be:', ['A number', 'Unique and not null', 'The first column', 'Encrypted'], 1, 'It identifies each row, so it cannot repeat or be empty.'],
    ] },
  { id: 'aptitude', name: 'Aptitude', color: '#bd8d28', line: 'Numbers, logic and patterns, against the clock.',
    chat: [
      { q: 'How many cups of tea are sold in Kochi in a day? Talk me through your estimate.', keys: [['a population guess', /population|people|lakh|million/i], ['cups per person', /cup|each|per person/i], ['the final number', /\d/]], tip: 'The number matters less than the steps. State each guess, then multiply.' },
      { q: 'You have a 3 litre jug and a 5 litre jug. How do you measure 4 litres?', keys: [['filling the 5', /fill.*5|5.*fill/i], ['pouring into the 3', /pour|3/i], ['the 2 litres left', /2/]], tip: 'Fill 5, pour into 3, 2 left. Empty 3, pour in the 2, fill 5 again, top up the 3. 4 left.' },
      { q: 'A shirt costs 20% less after a discount and is now ₹800. What was the first price?', keys: [['the method', /80|0\.8|divide|\//i], ['the answer, 1000', /1,?000/]], tip: '₹800 is 80% of the price. 800 ÷ 0.8 = ₹1000.' },
      { q: 'How do you stay calm in a timed test?', keys: [['skipping and coming back', /skip|next|come back|later/i], ['practice', /practi|mock|time/i]], tip: 'Mention a rule you follow, such as moving on after a minute.' },
    ],
    mcq: [
      ['What comes next? 2, 6, 12, 20, …', ['26', '28', '30', '32'], 2, 'The gaps are 4, 6, 8, so the next gap is 10.'],
      ['A train covers 60 km in 45 minutes. What is its speed?', ['75 km/h', '80 km/h', '90 km/h', '45 km/h'], 1, '60 ÷ 0.75 hours = 80 km/h.'],
      ['5 people finish a job in 12 days. How long do 6 people take?', ['8 days', '9 days', '10 days', '14 days'], 2, '5 × 12 = 60 days of work. 60 ÷ 6 = 10.'],
      ['Two fair coins are tossed. What is the chance of two heads?', ['1/2', '1/3', '1/4', '1/8'], 2, '1/2 × 1/2 = 1/4.'],
    ] },
  { id: 'behavioural', name: 'Behavioural', color: '#a65f5d', line: 'Teamwork, conflict, failure. Real stories.',
    chat: [
      { q: 'Tell me about a time you disagreed with a teammate.', keys: [['the situation', /when|project|team|during/i], ['what you did', /\bi (said|asked|listen|talk|suggest|explain|decid)/i], ['how it ended', /result|finally|end|agreed|finished|learn/i]], tip: 'Situation, task, action, result. Most of the time on your action.' },
      { q: 'Describe a time you failed.', keys: [['what went wrong', /fail|wrong|miss|mistake|late/i], ['what you changed', /learn|now|since|next time|chang/i]], tip: 'Choose a real failure. Own it, then say what you do differently.' },
      { q: 'Tell me about a time you had too much to do.', keys: [['how you chose', /priorit|first|important|list|urgent/i], ['how it ended', /result|finish|complete|on time|submitted/i]], tip: 'Show how you picked what to do first.' },
      { q: 'When did you last help someone without being asked?', keys: [['a real person or moment', /friend|classmate|junior|team|when/i], ['what changed for them', /result|able|passed|thank|finish|help/i]], tip: 'Keep it small and true. One person, one moment.' },
    ],
    mcq: [
      ['What does the R in STAR stand for?', ['Reason', 'Result', 'Role', 'Review'], 1, 'Situation, Task, Action, Result.'],
      ['Which part of a STAR answer should be longest?', ['Situation', 'Task', 'Action', 'Result'], 2, 'They want to know what you did.'],
      ['A teammate misses a deadline. What is a good first move?', ['Tell the manager', 'Do their work quietly', 'Ask them what is blocking them', 'Leave them out next time'], 2, 'Find the cause before you act.'],
      ['When you talk about a failure, you should:', ['Blame the team', 'Say you have never failed', 'Own it and say what you learned', 'Make it sound small'], 2, 'Interviewers look for honesty and change.'],
    ] },
  { id: 'finance', name: 'Finance', color: '#562a42', line: 'Accounts, banking, markets.',
    chat: [
      { q: 'Walk me through the three main financial statements.', keys: [['income statement', /income|profit and loss|p&l/i], ['balance sheet', /balance sheet/i], ['cash flow', /cash flow/i]], tip: 'Name each one, say what question it answers, then how they connect.' },
      { q: 'Can a profitable company run out of cash?', keys: [['yes', /yes|can/i], ['timing of payments', /credit|receivable|late|paid|timing|inventory/i]], tip: 'Yes. Profit is booked at sale, cash arrives later.' },
      { q: 'What is working capital?', keys: [['current assets', /current asset/i], ['current liabilities', /liabilit/i]], tip: 'Current assets minus current liabilities. Then say why it matters day to day.' },
      { q: 'How does a change in the repo rate reach an ordinary borrower?', keys: [['RBI and banks', /rbi|bank/i], ['loan rates', /loan|emi|interest/i]], tip: 'RBI to banks, banks to loan rates, loan rates to EMI.' },
    ],
    mcq: [
      ['Assets equal liabilities plus:', ['Revenue', 'Equity', 'Expenses', 'Cash'], 1, 'This is the accounting equation.'],
      ['Which ratio shows short-term ability to pay?', ['Current ratio', 'P/E ratio', 'Dividend yield', 'Gross margin'], 0, 'Current assets divided by current liabilities.'],
      ['Depreciation is:', ['A cash payment', 'A non-cash expense', 'A liability', 'Income'], 1, 'It spreads the cost of an asset over time. No cash leaves.'],
      ['₹1,000 at 10% a year, compounded yearly, after 2 years is:', ['₹1,100', '₹1,200', '₹1,210', '₹1,220'], 2, '1,000 × 1.1 × 1.1 = 1,210.'],
    ] },
  { id: 'marketing', name: 'Marketing', color: '#55829a', line: 'Brands, campaigns, customers.',
    chat: [
      { q: 'Pick a brand you like. What does its marketing do well?', keys: [['a named brand', /[A-Z][a-z]+/], ['who it speaks to', /audience|customer|people|young|student|target/i], ['one campaign', /ad|campaign|post|reel|slogan/i]], tip: 'One brand, one audience, one campaign you remember.' },
      { q: 'How would you launch a snack brand with a small budget?', keys: [['a clear audience', /student|audience|target|local|family/i], ['a channel', /instagram|shop|whatsapp|sample|college|influencer/i], ['how you measure it', /measure|sales|track|repeat|number/i]], tip: 'Choose one audience and one channel. Say how you will know it worked.' },
      { q: 'A campaign got many views but few sales. What do you check?', keys: [['the audience', /audience|target|right people/i], ['the page or offer', /page|offer|price|checkout|website/i]], tip: 'Follow the path: right people, clear offer, easy checkout.' },
      { q: 'What is the difference between marketing and sales?', keys: [['interest or awareness', /aware|interest|attract|demand/i], ['closing the deal', /close|deal|convert|buy/i]], tip: 'Marketing brings the right people in. Sales helps them decide.' },
    ],
    mcq: [
      ['Which set is the classic 4 Ps?', ['Product, Price, Place, Promotion', 'People, Plan, Post, Profit', 'Product, Profit, Post, Place', 'Price, Pitch, Plan, People'], 0, 'Product, Price, Place, Promotion.'],
      ['CTR is clicks divided by:', ['Sales', 'Impressions', 'Followers', 'Cost'], 1, 'It is the share of views that led to a click.'],
      ['An A/B test compares:', ['Two brands', 'Two versions of one thing', 'Two years', 'Two teams'], 1, 'Change one thing and see which version does better.'],
      ['Splitting customers into groups is called:', ['Positioning', 'Segmentation', 'Branding', 'Retention'], 1, 'Segmentation comes before choosing a target.'],
    ] },
  { id: 'data', name: 'Data', color: '#34373e', line: 'Statistics, SQL, explaining a chart.',
    chat: [
      { q: 'Explain mean, median and mode. When does the median tell you more?', keys: [['outliers or skew', /outlier|skew|extreme/i], ['an example', /salary|income|price|example/i]], tip: 'Define each in a line. Use salaries to show why the median helps.' },
      { q: 'Your data has many missing values. What do you do?', keys: [['ask why', /why|reason|pattern|cause/i], ['remove or fill', /drop|remove|fill|impute|mean|median/i]], tip: 'First find out why they are missing. Then choose to remove, fill or flag.' },
      { q: 'What is overfitting?', keys: [['good on training data', /train/i], ['bad on new data', /new|unseen|test/i], ['a fix', /cross|regular|simpl|more data/i]], tip: 'It memorised the training data. Mention one way to prevent it.' },
      { q: 'How would you explain a falling sales chart to a manager?', keys: [['the main message', /fell|drop|down|decreas|fall/i], ['a cause to check', /because|cause|reason|season|price|region/i], ['a next step', /next|suggest|recommend|should/i]], tip: 'Message, likely cause, next step. Leave the method for later.' },
    ],
    mcq: [
      ['Which value changes most because of one huge outlier?', ['Median', 'Mode', 'Mean', 'None of them'], 2, 'The mean uses every value, so one extreme pulls it.'],
      ['Which SQL join keeps every row from the left table?', ['INNER JOIN', 'LEFT JOIN', 'CROSS JOIN', 'SELF JOIN'], 1, 'Rows without a match get NULL on the right side.'],
      ['Ice cream sales and drownings rise together. This is:', ['Causation', 'Correlation', 'A sampling error', 'Overfitting'], 1, 'Hot weather drives both. Neither causes the other.'],
      ['Which chart suits a change over 12 months?', ['Pie chart', 'Line chart', 'Scatter plot', 'Histogram'], 1, 'A line shows movement over time.'],
    ] },
];
export const sector = id => SECTORS.find(s => s.id === id) || SECTORS[0];

/* Simple checks that stand in for the AI until the backend is connected */
export function review(text, item, sectorId) {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  const hit = item.keys.filter(k => k[1].test(text)).map(k => k[0]), miss = item.keys.filter(k => !k[1].test(text)).map(k => k[0]);
  const story = ['hr', 'behavioural'].includes(sectorId);
  const next = words < 20 ? 'Too short to judge. Add one real example.' : words > 200 ? 'Long. Cut it to about a minute of talking.'
    : miss.length ? `Add ${miss[0]}.` : story && !/\d/.test(text) ? 'Add one number, so the story feels real.' : 'Good shape. Now say it aloud.';
  return { words, hit, miss, next, tip: item.tip };
}
